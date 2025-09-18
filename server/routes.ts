import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertUserSchema, insertActivitySchema, ROLE_MAPPINGS } from "@shared/schema";
import { getDiscordUser, getGuildMember, exchangeCodeForTokens } from "./discord";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // WebSocket server for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  const connectedClients = new Map<string, WebSocket>();

  wss.on('connection', (ws, request) => {
    const url = new URL(request.url || '', `http://${request.headers.host}`);
    const userId = url.searchParams.get('userId');
    
    if (userId) {
      connectedClients.set(userId, ws);
      
      ws.on('close', () => {
        connectedClients.delete(userId);
      });
    }
  });

  function notifyUser(userId: string, data: any) {
    const client = connectedClients.get(userId);
    if (client && client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(data));
    }
  }

  // Discord OAuth callback
  app.post('/api/auth/discord/callback', async (req, res) => {
    try {
      const { code } = req.body;
      if (!code) {
        return res.status(400).json({ message: 'Authorization code required' });
      }

      const tokens = await exchangeCodeForTokens(code);
      const discordUser = await getDiscordUser(tokens.access_token);
      
      let user = await storage.getUserByDiscordId(discordUser.id);
      
      if (!user) {
        user = await storage.createUser({
          discordId: discordUser.id,
          username: `${discordUser.username}#${discordUser.discriminator}`,
          avatar: discordUser.avatar,
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token,
          credits: 0,
        });
        
        await storage.createActivity({
          userId: user.id,
          type: 'sync_completed',
          description: 'Account created and synchronized with Discord',
        });
      } else {
        await storage.updateUser(user.id, {
          username: `${discordUser.username}#${discordUser.discriminator}`,
          avatar: discordUser.avatar,
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token,
        });
      }

      res.json({ user, tokens });
    } catch (error) {
      console.error('Discord OAuth error:', error);
      res.status(500).json({ message: 'Authentication failed' });
    }
  });

  // Get current user
  app.get('/api/user/:id', async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: 'Failed to get user' });
    }
  });

  // Get user badges
  app.get('/api/user/:id/badges', async (req, res) => {
    try {
      const badges = await storage.getUserBadges(req.params.id);
      res.json(badges);
    } catch (error) {
      res.status(500).json({ message: 'Failed to get badges' });
    }
  });

  // Get user activities
  app.get('/api/user/:id/activities', async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const activities = await storage.getUserActivities(req.params.id, limit);
      res.json(activities);
    } catch (error) {
      res.status(500).json({ message: 'Failed to get activities' });
    }
  });

  // Sync Discord roles
  app.post('/api/user/:id/sync', async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user || !user.accessToken) {
        return res.status(404).json({ message: 'User not found or not authenticated' });
      }

      const serverId = process.env.DISCORD_SERVER_ID;
      if (!serverId) {
        return res.status(500).json({ message: 'Discord server not configured' });
      }

      const member = await getGuildMember(serverId, user.discordId, user.accessToken);
      
      // Clear existing badges
      await storage.deleteBadgesByUserId(user.id);
      
      // Add new badges based on roles
      for (const roleId of member.roles) {
        const roleMapping = ROLE_MAPPINGS[roleId as keyof typeof ROLE_MAPPINGS];
        if (roleMapping) {
          await storage.createBadge({
            userId: user.id,
            roleId,
            badgeName: roleMapping.name,
            multiplier: roleMapping.multiplier,
            isActive: true,
          });
        }
      }

      await storage.createActivity({
        userId: user.id,
        type: 'sync_completed',
        description: 'Discord roles synchronized successfully',
      });

      const badges = await storage.getUserBadges(user.id);
      
      // Notify user via WebSocket
      notifyUser(user.id, { type: 'badges_updated', badges });
      
      res.json({ badges });
    } catch (error) {
      console.error('Sync error:', error);
      res.status(500).json({ message: 'Failed to sync Discord roles' });
    }
  });

  // Earn credits
  app.post('/api/user/:id/earn-credits', async (req, res) => {
    try {
      const { baseAmount } = req.body;
      const amount = baseAmount || 10;
      
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      const badges = await storage.getUserBadges(req.params.id);
      const multiplier = badges.reduce((max, badge) => 
        badge.isActive ? Math.max(max, badge.multiplier) : max, 100
      ) / 100;
      
      const earnedAmount = Math.floor(amount * multiplier);
      const updatedUser = await storage.addCredits(req.params.id, earnedAmount);
      
      await storage.createActivity({
        userId: req.params.id,
        type: 'credit_earned',
        description: `Earned ${earnedAmount} credits from daily task (${amount} base + ${earnedAmount - amount} bonus)`,
        creditsEarned: earnedAmount,
      });

      // Notify user via WebSocket
      notifyUser(req.params.id, { 
        type: 'credits_updated', 
        credits: updatedUser?.credits,
        earnedAmount 
      });

      res.json({ credits: updatedUser?.credits, earnedAmount });
    } catch (error) {
      console.error('Earn credits error:', error);
      res.status(500).json({ message: 'Failed to earn credits' });
    }
  });

  // Bot API - Add credits to user
  app.post('/api/bot/add-credits', async (req, res) => {
    try {
      const { discordId, amount, description } = req.body;
      
      if (!discordId || !amount || amount <= 0) {
        return res.status(400).json({ message: 'Discord ID and positive amount required' });
      }

      const user = await storage.getUserByDiscordId(discordId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      await storage.addCredits(user.id, amount);
      
      await storage.createActivity({
        userId: user.id,
        type: 'credit_earned',
        description: description || `Earned ${amount} credits via Discord bot`,
        creditsEarned: amount,
      });

      // Notify user via WebSocket
      const updatedUser = await storage.getUser(user.id);
      notifyUser(user.id, { 
        type: 'credits_updated', 
        credits: updatedUser?.credits,
        earnedAmount: amount 
      });

      res.json({ success: true, credits: updatedUser?.credits });
    } catch (error) {
      console.error('Bot add credits error:', error);
      res.status(500).json({ message: 'Failed to add credits' });
    }
  });

  // Bot API - Update badges
  app.post('/api/bot/update-badges', async (req, res) => {
    try {
      const { discordId, roles } = req.body;
      
      if (!discordId || !Array.isArray(roles)) {
        return res.status(400).json({ message: 'Discord ID and roles array required' });
      }

      const user = await storage.getUserByDiscordId(discordId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Clear existing badges
      await storage.deleteBadgesByUserId(user.id);
      
      // Add new badges
      for (const roleId of roles) {
        const roleMapping = ROLE_MAPPINGS[roleId as keyof typeof ROLE_MAPPINGS];
        if (roleMapping) {
          await storage.createBadge({
            userId: user.id,
            roleId,
            badgeName: roleMapping.name,
            multiplier: roleMapping.multiplier,
            isActive: true,
          });
        }
      }

      await storage.createActivity({
        userId: user.id,
        type: 'badge_added',
        description: 'Badges updated via Discord bot',
      });

      const badges = await storage.getUserBadges(user.id);
      
      // Notify user via WebSocket
      notifyUser(user.id, { type: 'badges_updated', badges });

      res.json({ success: true, badges });
    } catch (error) {
      console.error('Bot update badges error:', error);
      res.status(500).json({ message: 'Failed to update badges' });
    }
  });

  // Bot API - Get leaderboard
  app.get('/api/bot/leaderboard', async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const users = await storage.getLeaderboard(limit);
      res.json({ users });
    } catch (error) {
      console.error('Bot leaderboard error:', error);
      res.status(500).json({ message: 'Failed to get leaderboard' });
    }
  });

  return httpServer;
}

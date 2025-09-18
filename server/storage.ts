import { type User, type InsertUser, type Badge, type InsertBadge, type Activity, type InsertActivity, users, badges, activities } from "@shared/schema";
import { requireDb } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByDiscordId(discordId: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  // Badge methods
  getUserBadges(userId: string): Promise<Badge[]>;
  createBadge(badge: InsertBadge): Promise<Badge>;
  deleteBadgesByUserId(userId: string): Promise<void>;
  deleteBadgeByUserAndRole(userId: string, roleId: string): Promise<void>;
  
  // Activity methods
  getUserActivities(userId: string, limit?: number): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;
  
  // Credit methods
  addCredits(userId: string, amount: number): Promise<User | undefined>;
  getLeaderboard(limit?: number): Promise<User[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await requireDb().select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByDiscordId(discordId: string): Promise<User | undefined> {
    const [user] = await requireDb().select().from(users).where(eq(users.discordId, discordId));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await requireDb()
      .insert(users)
      .values({
        ...insertUser,
        avatar: insertUser.avatar || null,
        accessToken: insertUser.accessToken || null,
        refreshToken: insertUser.refreshToken || null,
        credits: insertUser.credits || 0,
      })
      .returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const [user] = await requireDb()
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async getUserBadges(userId: string): Promise<Badge[]> {
    return await requireDb().select().from(badges).where(eq(badges.userId, userId));
  }

  async createBadge(insertBadge: InsertBadge): Promise<Badge> {
    const [badge] = await requireDb()
      .insert(badges)
      .values({
        ...insertBadge,
        multiplier: insertBadge.multiplier || 100,
        isActive: insertBadge.isActive !== undefined ? insertBadge.isActive : true,
      })
      .returning();
    return badge;
  }

  async deleteBadgesByUserId(userId: string): Promise<void> {
    await requireDb().delete(badges).where(eq(badges.userId, userId));
  }

  async deleteBadgeByUserAndRole(userId: string, roleId: string): Promise<void> {
    await requireDb().delete(badges).where(and(eq(badges.userId, userId), eq(badges.roleId, roleId)));
  }

  async getUserActivities(userId: string, limit = 10): Promise<Activity[]> {
    return await requireDb()
      .select()
      .from(activities)
      .where(eq(activities.userId, userId))
      .orderBy(desc(activities.createdAt))
      .limit(limit);
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const [activity] = await requireDb()
      .insert(activities)
      .values({
        ...insertActivity,
        creditsEarned: insertActivity.creditsEarned || null,
      })
      .returning();
    return activity;
  }

  async addCredits(userId: string, amount: number): Promise<User | undefined> {
    const user = await this.getUser(userId);
    if (!user) return undefined;
    
    const [updatedUser] = await requireDb()
      .update(users)
      .set({ 
        credits: user.credits + amount, 
        updatedAt: new Date() 
      })
      .where(eq(users.id, userId))
      .returning();
    return updatedUser || undefined;
  }

  async getLeaderboard(limit = 10): Promise<User[]> {
    return await requireDb()
      .select()
      .from(users)
      .orderBy(desc(users.credits))
      .limit(limit);
  }
}

export const storage = new DatabaseStorage();
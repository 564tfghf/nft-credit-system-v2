# NFT Project Credit & Badge System

A comprehensive Discord bot and website integration system for managing credits and badges based on Discord roles.

## 🚀 Features

- **Discord Bot** with slash commands (`/addcredits`, `/checkcredits`, `/syncroles`, `/syncall`, `/leaderboard`)
- **Website Dashboard** with real-time updates via WebSocket
- **Credit System** with role-based multipliers
- **Badge System** synced with Discord roles
- **Task System** for earning credits
- **Real-time Synchronization** between Discord and website

## 🛠️ Tech Stack

- **Frontend**: React + TypeScript + Tailwind CSS + Vite
- **Backend**: Node.js + Express + TypeScript
- **Database**: PostgreSQL (Neon)
- **Bot**: Discord.js v14
- **Real-time**: WebSocket
- **ORM**: Drizzle

## 📋 Prerequisites

- Node.js 18+
- Discord Bot Token
- Discord Application (Client ID & Secret)
- PostgreSQL Database (Neon recommended)

## 🔧 Setup

1. **Clone and Install**
   ```bash
   git clone <your-repo>
   cd DiscordCreditBot1111
   npm install
   ```

2. **Environment Configuration**
   Copy `.env.example` to `.env` and fill in your credentials:
   ```env
   DISCORD_BOT_TOKEN=your_bot_token
   DISCORD_CLIENT_ID=your_client_id
   DISCORD_CLIENT_SECRET=your_client_secret
   DISCORD_SERVER_ID=your_server_id
   DATABASE_URL=your_neon_database_url
   SESSION_SECRET=your_session_secret
   ```

3. **Database Setup**
   ```bash
   npm run db:push
   ```

4. **Development**
   ```bash
   npm run dev
   ```

## 🤖 Discord Bot Commands

- `/addcredits <user> <amount> [description]` - Add credits to a user (Admin only)
- `/checkcredits [user]` - Check credits for yourself or another user
- `/syncroles [user]` - Sync Discord roles to website badges
- `/syncall` - Bulk sync all server members (Admin only)
- `/leaderboard` - Show top 10 users by credits

## 🎯 Role Mappings

Configure role mappings in `shared/schema.ts`:

```typescript
export const ROLE_MAPPINGS = {
  'role_id': { name: 'Badge Name', multiplier: 150, icon: 'fas fa-crown' },
  // Add more role mappings...
};
```

## 🌐 Deployment

### Frontend (Netlify/Vercel)
- Build command: `npm run build`
- Publish directory: `client/dist`

### Backend (Replit/Railway)
- Start command: `npm start`
- Port: 5000

### Discord Bot
- Can be hosted on the same server as the backend
- Requires GuildMembers intent enabled in Discord Developer Portal

## 🔄 API Endpoints

- `POST /api/auth/discord/callback` - Discord OAuth callback
- `GET /api/user/:id` - Get user data
- `GET /api/user/:id/badges` - Get user badges
- `GET /api/user/:id/activities` - Get user activities
- `POST /api/user/:id/sync` - Sync Discord roles
- `POST /api/user/:id/earn-credits` - Earn credits from tasks
- `POST /api/bot/add-credits` - Bot API to add credits
- `POST /api/bot/update-badges` - Bot API to update badges
- `GET /api/bot/leaderboard` - Get leaderboard

## 🎮 Usage

1. **Setup Discord Bot**: Invite bot to your server with necessary permissions
2. **User Registration**: Users login via Discord OAuth on the website
3. **Role Assignment**: Assign roles in Discord server
4. **Automatic Sync**: Bot automatically syncs roles when changed
5. **Manual Sync**: Users can manually sync via website or `/syncroles` command
6. **Earn Credits**: Complete tasks on website or receive from admins
7. **View Progress**: Check dashboard for credits, badges, and activities

## 🔒 Permissions Required

### Discord Bot Permissions:
- Send Messages
- Use Slash Commands
- Read Message History
- View Channels
- Manage Roles (for role checking)

### Discord Intents:
- Guilds
- Guild Members

## 🐛 Troubleshooting

1. **Bot not responding**: Check bot token and permissions
2. **Sync not working**: Verify GuildMembers intent is enabled
3. **Database errors**: Check DATABASE_URL and connection
4. **OAuth errors**: Verify Discord client credentials and redirect URI

## 📝 License

MIT License - feel free to use for your NFT project!

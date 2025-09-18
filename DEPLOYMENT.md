# 🚀 Deployment Guide: Vercel + Render

## 📋 Prerequisites
- GitHub account
- Vercel account (free)
- Render account (free)
- Your Discord credentials from `.env`

## 🌐 Step 1: Deploy Frontend to Vercel

### 1.1 Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit: NFT Credit System"
git branch -M main
git remote add origin https://github.com/yourusername/nft-credit-system.git
git push -u origin main
```

### 1.2 Deploy to Vercel
1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "New Project"
3. Import your GitHub repository
4. Configure project:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `client/dist`
   - **Install Command**: `npm install`

### 1.3 Add Environment Variables in Vercel
Go to Project Settings → Environment Variables and add:
```
VITE_DISCORD_CLIENT_ID=1417457262829768716
VITE_DISCORD_REDIRECT_URI=https://your-app.vercel.app/auth/discord/callback
```

## 🖥️ Step 2: Deploy Backend + Bot to Render

### 2.1 Deploy to Render
1. Go to [render.com](https://render.com) and sign in
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure service:
   - **Name**: `nft-credit-bot`
   - **Environment**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Plan**: Free

### 2.2 Add Environment Variables in Render
Go to Environment tab and add:
```
NODE_ENV=production
PORT=10000
DISCORD_BOT_TOKEN=your_discord_bot_token_here
DISCORD_CLIENT_ID=your_discord_client_id_here
DISCORD_CLIENT_SECRET=your_discord_client_secret_here
DISCORD_SERVER_ID=your_discord_server_id_here
DATABASE_URL=your_neon_database_url_here
SESSION_SECRET=your_session_secret_here
API_BASE_URL=https://your-render-app.onrender.com
```

## 🔗 Step 3: Update Discord Application

### 3.1 Update Redirect URIs
1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Select your application (ID: 1417457262829768716)
3. Go to OAuth2 → General
4. Add redirect URIs:
   ```
   https://your-vercel-app.vercel.app/auth/discord/callback
   https://your-render-app.onrender.com/auth/discord/callback
   ```

### 3.2 Enable Bot Intents
1. Go to Bot section
2. Enable these Privileged Gateway Intents:
   - ✅ **Server Members Intent** (Required for role sync)
   - ✅ **Message Content Intent** (Optional)

## 🎯 Step 4: Update Production URLs

### 4.1 Update Frontend Environment
After Vercel deployment, update your Vercel environment variables:
```
VITE_DISCORD_CLIENT_ID=1417457262829768716
VITE_DISCORD_REDIRECT_URI=https://your-actual-vercel-url.vercel.app/auth/discord/callback
```

### 4.2 Update Backend API URL
In your frontend code, update API calls to point to Render:
```typescript
// In client/src/lib/queryClient.ts or similar
const API_BASE_URL = 'https://your-render-app.onrender.com';
```

## ✅ Step 5: Test Deployment

### 5.1 Test Frontend
1. Visit your Vercel URL
2. Click "Login with Discord"
3. Authorize the application
4. Should redirect to dashboard

### 5.2 Test Discord Bot
1. Invite bot to your Discord server with permissions:
   - Send Messages
   - Use Slash Commands
   - Read Message History
   - View Channels
2. Test commands:
   ```
   /checkcredits
   /syncroles
   /leaderboard
   ```

### 5.3 Test Integration
1. Assign roles in Discord
2. Use `/syncroles` command
3. Check website dashboard for updated badges
4. Complete tasks on website
5. Check credits with `/checkcredits`

## 🔧 Troubleshooting

### Common Issues:
1. **Bot not responding**: Check bot token and server permissions
2. **OAuth errors**: Verify redirect URIs match exactly
3. **Database errors**: Ensure DATABASE_URL is correct
4. **CORS errors**: Check API_BASE_URL configuration

### Logs:
- **Vercel**: Check Function Logs in dashboard
- **Render**: Check Logs tab in service dashboard

## 🎉 You're Live!

Your NFT Credit System is now deployed:
- **Frontend**: `https://your-app.vercel.app`
- **Backend**: `https://your-app.onrender.com`
- **Bot**: Running 24/7 on Render

Both services are on free tiers and will handle your NFT community perfectly!

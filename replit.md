# Overview

This is a Discord-integrated NFT credit and badge management system built as a full-stack TypeScript web application. The system connects a React web dashboard with a Discord server, allowing users to earn credits, collect badges based on Discord roles, and track their activities. Users authenticate via Discord OAuth, and their roles automatically sync to provide badge multipliers for credit earning.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development tooling
- **UI Library**: Radix UI components with shadcn/ui design system
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Routing**: Wouter for client-side routing (lightweight alternative to React Router)
- **State Management**: TanStack Query (React Query) for server state and caching
- **Authentication**: Custom auth context with localStorage persistence

## Backend Architecture
- **Runtime**: Node.js with Express.js REST API
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon serverless PostgreSQL (configured for cloud deployment)
- **Real-time Communication**: WebSocket server for live updates to the frontend
- **API Design**: RESTful endpoints with JSON responses and error handling middleware

## Database Design
The schema uses three main tables:
- **Users**: Stores Discord user info, credits, and OAuth tokens
- **Badges**: Links users to Discord roles with multiplier values
- **Activities**: Activity log for credit earning and badge changes

Key design decisions:
- UUID primary keys with PostgreSQL's `gen_random_uuid()`
- Foreign key relationships with cascade deletes
- Timestamp tracking for audit trails
- Multiplier system stored as integers (100 = 1.0x, 150 = 1.5x)

## Authentication & Authorization
- **OAuth Flow**: Discord OAuth2 with `identify` and `guilds.members.read` scopes
- **Token Management**: Access and refresh tokens stored securely in database
- **Session Handling**: Stateless authentication using localStorage on frontend
- **Permission Model**: Admin-level Discord permissions required for credit management commands

## Real-time Features
- **WebSocket Integration**: Live updates for credit changes and badge sync
- **Event Broadcasting**: Server pushes updates to connected clients by user ID
- **Connection Management**: Automatic reconnection and cleanup handling

# External Dependencies

## Third-party Services
- **Discord API**: OAuth authentication, user profile data, guild member information, and bot interactions
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Replit Deployment**: Development environment with hot reloading and error overlay plugins

## Discord Bot Integration
- **Discord.js Library**: Bot framework for slash commands and guild management
- **Bot Permissions**: Requires Administrator permissions for credit management commands
- **Role Synchronization**: Automatic badge sync based on Discord role assignments
- **Command System**: Slash commands for adding credits with admin verification

## Development Tools
- **Vite**: Build tool with React plugin and development server
- **TypeScript**: Strict type checking across full stack
- **Drizzle Kit**: Database migrations and schema management
- **ESBuild**: Production bundling for server-side code

## Key Integrations
- **Role Mapping System**: Predefined Discord role IDs mapped to badge names and multipliers
- **Credit Multipliers**: Badge-based earning bonuses applied automatically
- **Activity Logging**: Comprehensive tracking of user actions and system events
- **Cross-platform Sync**: Bidirectional data flow between web dashboard and Discord bot
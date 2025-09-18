import type { User } from "@shared/schema";

interface SidebarProps {
  user: User;
  onLogout: () => void;
}

export default function Sidebar({ user, onLogout }: SidebarProps) {
  const avatarUrl = user.avatar 
    ? `https://cdn.discordapp.com/avatars/${user.discordId}/${user.avatar}.png`
    : `https://cdn.discordapp.com/embed/avatars/${parseInt(user.discordId) % 5}.png`;

  return (
    <div className="fixed left-0 top-0 h-full w-64 bg-card border-r border-border">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
            <i className="fab fa-discord text-primary-foreground"></i>
          </div>
          <div>
            <h2 className="font-bold text-foreground">NFT System</h2>
            <p className="text-xs text-muted-foreground">Credit Manager</p>
          </div>
        </div>
        
        <nav className="space-y-2">
          <a 
            href="#" 
            className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary text-primary-foreground"
            data-testid="nav-dashboard"
          >
            <i className="fas fa-home"></i>
            <span>Dashboard</span>
          </a>
          <a 
            href="#" 
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            data-testid="nav-tasks"
          >
            <i className="fas fa-tasks"></i>
            <span>Tasks</span>
          </a>
          <a 
            href="#" 
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            data-testid="nav-badges"
          >
            <i className="fas fa-medal"></i>
            <span>Badges</span>
          </a>
          <a 
            href="#" 
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            data-testid="nav-statistics"
          >
            <i className="fas fa-chart-line"></i>
            <span>Statistics</span>
          </a>
        </nav>
      </div>
      
      <div className="absolute bottom-6 left-6 right-6">
        <div className="bg-muted rounded-lg p-4">
          <div className="flex items-center gap-3 mb-3">
            <img 
              src={avatarUrl} 
              alt="User avatar" 
              className="w-8 h-8 rounded-full"
              data-testid="img-user-avatar"
            />
            <div>
              <p className="font-semibold text-foreground text-sm" data-testid="text-username">
                {user.username}
              </p>
              <p className="text-xs text-muted-foreground">Member</p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="w-full text-left text-sm text-muted-foreground hover:text-foreground transition-colors"
            data-testid="button-logout"
          >
            <i className="fas fa-sign-out-alt mr-2"></i>
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

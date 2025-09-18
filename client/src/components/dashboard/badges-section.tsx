import type { Badge } from "@shared/schema";
import { ROLE_MAPPINGS } from "@shared/schema";

interface BadgesSectionProps {
  badges: Badge[];
  isLoading?: boolean;
}

export default function BadgesSection({ badges, isLoading }: BadgesSectionProps) {
  if (isLoading) {
    return (
      <div className="bg-card border border-border rounded-lg p-6" data-testid="badges-section">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-foreground">Your Badges</h2>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="w-2 h-2 bg-accent rounded-full animate-pulse"></div>
            <span>Loading...</span>
          </div>
        </div>
        
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="p-4 bg-muted/50 rounded-lg animate-pulse">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-muted rounded-lg"></div>
                <div className="flex-1">
                  <div className="h-4 bg-muted rounded mb-2 w-1/3"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const getBadgeIcon = (badgeName: string) => {
    const mapping = Object.values(ROLE_MAPPINGS).find(m => m.name === badgeName);
    return mapping?.icon || 'fas fa-star';
  };

  const getBadgeGradient = (badgeName: string) => {
    switch (badgeName) {
      case 'Gold Booster':
        return 'bg-gradient-to-br from-yellow-400 to-orange-500';
      case 'Silver Booster':
        return 'bg-gradient-to-br from-gray-300 to-gray-500';
      case 'Verified Member':
        return 'bg-gradient-to-br from-blue-400 to-purple-500';
      case 'Early Supporter':
        return 'bg-gradient-to-br from-green-400 to-emerald-500';
      default:
        return 'bg-gradient-to-br from-purple-400 to-pink-500';
    }
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6" data-testid="badges-section">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-foreground">Your Badges</h2>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="w-2 h-2 bg-accent rounded-full"></div>
          <span>Synced with Discord</span>
        </div>
      </div>
      
      <div className="space-y-4">
        {badges.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-medal text-muted-foreground text-xl"></i>
            </div>
            <p className="text-muted-foreground">No badges found</p>
            <p className="text-sm text-muted-foreground mt-2">
              Join our Discord server and get some roles to earn badges!
            </p>
          </div>
        ) : (
          badges.map((badge) => (
            <div 
              key={badge.id} 
              className={`flex items-center gap-4 p-4 bg-muted/50 rounded-lg ${badge.multiplier > 100 ? 'badge-glow' : ''}`}
              data-testid={`badge-${badge.badgeName.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <div className={`w-12 h-12 ${getBadgeGradient(badge.badgeName)} rounded-lg flex items-center justify-center`}>
                <i className={`${getBadgeIcon(badge.badgeName)} text-white`}></i>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground">{badge.badgeName}</h3>
                <p className="text-sm text-muted-foreground">
                  {badge.multiplier > 100 ? `${(badge.multiplier / 100).toFixed(1)}x credit multiplier` : 'Base role'} • Active
                </p>
              </div>
              <div className="text-right">
                <span className={`text-sm font-medium ${badge.multiplier > 100 ? 'text-accent' : 'text-muted-foreground'}`}>
                  {badge.multiplier > 100 ? `+${badge.multiplier - 100}% Credits` : 'Base Role'}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

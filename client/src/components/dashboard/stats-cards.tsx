interface StatsCardsProps {
  credits: number;
  badgeCount: number;
  multiplier: number;
  isLoading?: boolean;
}

export default function StatsCards({ credits, badgeCount, multiplier, isLoading }: StatsCardsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-card border border-border rounded-lg p-6 animate-pulse">
            <div className="h-12 bg-muted rounded mb-4"></div>
            <div className="h-6 bg-muted rounded mb-2"></div>
            <div className="h-4 bg-muted rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="stats-cards">
      <div className="bg-card border border-border rounded-lg p-6" data-testid="card-credits">
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center">
            <i className="fas fa-coins text-accent text-xl"></i>
          </div>
          <span className="text-2xl credit-counter font-bold" data-testid="text-credits">
            {credits.toLocaleString()}
          </span>
        </div>
        <h3 className="font-semibold text-foreground">Total Credits</h3>
        <p className="text-muted-foreground text-sm">Lifetime earned</p>
      </div>
      
      <div className="bg-card border border-border rounded-lg p-6" data-testid="card-badges">
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center">
            <i className="fas fa-medal text-primary text-xl"></i>
          </div>
          <span className="text-2xl font-bold text-foreground" data-testid="text-badge-count">
            {badgeCount}
          </span>
        </div>
        <h3 className="font-semibold text-foreground">Active Badges</h3>
        <p className="text-muted-foreground text-sm">
          {badgeCount > 0 ? `${Math.floor((multiplier - 1) * 100)}% bonus` : 'No bonuses'}
        </p>
      </div>
      
      <div className="bg-card border border-border rounded-lg p-6" data-testid="card-multiplier">
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 bg-destructive/20 rounded-lg flex items-center justify-center">
            <i className="fas fa-rocket text-destructive text-xl"></i>
          </div>
          <span className="text-2xl font-bold text-foreground" data-testid="text-multiplier">
            {multiplier.toFixed(1)}x
          </span>
        </div>
        <h3 className="font-semibold text-foreground">Current Multiplier</h3>
        <p className="text-muted-foreground text-sm">
          {multiplier > 1 ? 'Booster active' : 'Base rate'}
        </p>
      </div>
      
      <div className="bg-card border border-border rounded-lg p-6" data-testid="card-activity">
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 bg-secondary/20 rounded-lg flex items-center justify-center">
            <i className="fas fa-calendar text-muted-foreground text-xl"></i>
          </div>
          <span className="text-2xl font-bold text-foreground">Active</span>
        </div>
        <h3 className="font-semibold text-foreground">Status</h3>
        <p className="text-muted-foreground text-sm">Ready to earn</p>
      </div>
    </div>
  );
}

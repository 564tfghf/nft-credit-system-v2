import type { Activity } from "@shared/schema";
import { formatDistance } from "date-fns";

interface ActivityFeedProps {
  activities: Activity[];
  isLoading?: boolean;
}

export default function ActivityFeed({ activities, isLoading }: ActivityFeedProps) {
  if (isLoading) {
    return (
      <div className="mt-8 bg-card border border-border rounded-lg p-6">
        <h2 className="text-xl font-bold text-foreground mb-6">Recent Activity</h2>
        
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-center gap-4 p-4 border-l-4 border-muted bg-muted/30 animate-pulse">
              <div className="w-8 h-8 bg-muted rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-muted rounded mb-2 w-3/4"></div>
                <div className="h-3 bg-muted rounded w-1/4"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'credit_earned':
        return 'fas fa-plus';
      case 'badge_added':
        return 'fas fa-medal';
      case 'sync_completed':
        return 'fas fa-sync-alt';
      default:
        return 'fas fa-info-circle';
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'credit_earned':
        return 'border-accent bg-accent';
      case 'badge_added':
        return 'border-primary bg-primary';
      case 'sync_completed':
        return 'border-secondary bg-secondary';
      default:
        return 'border-muted bg-muted';
    }
  };

  const getBorderColor = (type: string) => {
    switch (type) {
      case 'credit_earned':
        return 'border-accent';
      case 'badge_added':
        return 'border-primary';
      case 'sync_completed':
        return 'border-secondary';
      default:
        return 'border-muted';
    }
  };

  return (
    <div className="mt-8 bg-card border border-border rounded-lg p-6" data-testid="activity-feed">
      <h2 className="text-xl font-bold text-foreground mb-6">Recent Activity</h2>
      
      <div className="space-y-4">
        {activities.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-history text-muted-foreground text-xl"></i>
            </div>
            <p className="text-muted-foreground">No recent activity</p>
            <p className="text-sm text-muted-foreground mt-2">
              Complete tasks or sync with Discord to see activity here
            </p>
          </div>
        ) : (
          activities.map((activity) => (
            <div 
              key={activity.id} 
              className={`flex items-center gap-4 p-4 border-l-4 ${getBorderColor(activity.type)} bg-muted/30`}
              data-testid={`activity-${activity.type}`}
            >
              <div className={`w-8 h-8 ${getActivityColor(activity.type)} rounded-full flex items-center justify-center`}>
                <i className={`${getActivityIcon(activity.type)} ${activity.type === 'sync_completed' ? 'text-secondary-foreground' : activity.type === 'badge_added' ? 'text-primary-foreground' : 'text-accent-foreground'} text-sm`}></i>
              </div>
              <div className="flex-1">
                <p className="text-foreground">
                  {activity.description}
                  {activity.creditsEarned && activity.creditsEarned > 0 && (
                    <span className="font-semibold text-accent ml-1">
                      (+{activity.creditsEarned} credits)
                    </span>
                  )}
                </p>
                <p className="text-sm text-muted-foreground">
                  {formatDistance(new Date(activity.createdAt), new Date(), { addSuffix: true })}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
      
      {activities.length > 0 && (
        <div className="mt-6 text-center">
          <button className="text-primary hover:underline" disabled>
            View Full Activity History (Coming Soon)
          </button>
        </div>
      )}
    </div>
  );
}

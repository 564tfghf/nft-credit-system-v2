import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useWebSocket } from "@/hooks/use-websocket";
import Sidebar from "@/components/ui/sidebar";
import StatsCards from "@/components/dashboard/stats-cards";
import BadgesSection from "@/components/dashboard/badges-section";
import TasksSection from "@/components/dashboard/tasks-section";
import ActivityFeed from "@/components/dashboard/activity-feed";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { User, Badge, Activity } from "@shared/schema";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // WebSocket connection for real-time updates
  useWebSocket(user?.id);

  useEffect(() => {
    if (!user) {
      navigate('/');
    }
  }, [user, navigate]);

  // Fetch user data
  const { data: userData, isLoading: userLoading } = useQuery<User>({
    queryKey: ['/api/user', user?.id],
    enabled: !!user?.id,
  });

  // Fetch badges
  const { data: badges = [], isLoading: badgesLoading } = useQuery<Badge[]>({
    queryKey: ['/api/user', user?.id, 'badges'],
    enabled: !!user?.id,
  });

  // Fetch activities
  const { data: activities = [], isLoading: activitiesLoading } = useQuery<Activity[]>({
    queryKey: ['/api/user', user?.id, 'activities'],
    enabled: !!user?.id,
  });

  // Sync with Discord mutation
  const syncMutation = useMutation({
    mutationFn: () => apiRequest('POST', `/api/user/${user?.id}/sync`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/user', user?.id] });
      toast({
        title: "Success!",
        description: "Discord roles synchronized successfully",
      });
    },
    onError: () => {
      toast({
        title: "Sync Failed",
        description: "Failed to sync with Discord. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Comprehensive refresh mutation
  const refreshMutation = useMutation({
    mutationFn: async () => {
      // First sync with Discord
      await apiRequest('POST', `/api/user/${user?.id}/sync`);
      // Then refresh all data
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['/api/user', user?.id] }),
        queryClient.invalidateQueries({ queryKey: ['/api/user', user?.id, 'badges'] }),
        queryClient.invalidateQueries({ queryKey: ['/api/user', user?.id, 'activities'] }),
      ]);
    },
    onSuccess: () => {
      toast({
        title: "Refreshed!",
        description: "All data synchronized and refreshed successfully",
      });
    },
    onError: () => {
      toast({
        title: "Refresh Failed",
        description: "Failed to refresh data. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Earn credits mutation
  const earnCreditsMutation = useMutation({
    mutationFn: () => apiRequest('POST', `/api/user/${user?.id}/earn-credits`, { baseAmount: 10 }),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['/api/user', user?.id] });
      toast({
        title: "Credits Earned!",
        description: `You earned credits from the daily task`,
      });
    },
    onError: () => {
      toast({
        title: "Task Failed",
        description: "Failed to complete the task. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (!user) {
    return null; // Will redirect to login
  }

  const currentCredits = userData?.credits || 0;
  const activeBadges = badges.filter(badge => badge.isActive);
  const currentMultiplier = activeBadges.reduce((max, badge) => 
    Math.max(max, badge.multiplier), 100) / 100;

  const handleSync = () => {
    syncMutation.mutate();
  };

  const handleRefresh = () => {
    refreshMutation.mutate();
  };

  const handleEarnCredits = () => {
    earnCreditsMutation.mutate();
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen bg-background" data-testid="dashboard-page">
      <Sidebar user={user} onLogout={handleLogout} />
      
      <div className="flex-1 ml-64">
        {/* Header */}
        <header className="bg-card border-b border-border px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
              <p className="text-muted-foreground">Manage your credits and view your progress</p>
            </div>
            <div className="flex items-center gap-4">
              <Button 
                onClick={handleRefresh}
                disabled={refreshMutation.isPending}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:opacity-90 transition-opacity"
                data-testid="button-refresh-all"
              >
                <i className={`fas fa-refresh ${refreshMutation.isPending ? 'animate-spin' : ''}`}></i>
                <span>{refreshMutation.isPending ? 'Refreshing...' : 'Refresh All'}</span>
              </Button>
              <Button 
                onClick={handleSync}
                disabled={syncMutation.isPending}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
                data-testid="button-sync-discord"
              >
                <i className={`fas fa-sync-alt ${syncMutation.isPending ? 'animate-spin' : ''}`}></i>
                <span>{syncMutation.isPending ? 'Syncing...' : 'Sync Discord'}</span>
              </Button>
              <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center">
                <i className="fas fa-bell text-accent-foreground text-sm"></i>
              </div>
            </div>
          </div>
        </header>

        <div className="p-8">
          {/* Stats Cards */}
          <StatsCards 
            credits={currentCredits}
            badgeCount={activeBadges.length}
            multiplier={currentMultiplier}
            isLoading={userLoading}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
            {/* Badges Section */}
            <BadgesSection 
              badges={activeBadges}
              isLoading={badgesLoading}
            />

            {/* Tasks Section */}
            <TasksSection 
              multiplier={currentMultiplier}
              onEarnCredits={handleEarnCredits}
              isEarning={earnCreditsMutation.isPending}
            />
          </div>

          {/* Activity Feed */}
          <ActivityFeed 
            activities={activities}
            isLoading={activitiesLoading}
          />
        </div>
      </div>
    </div>
  );
}

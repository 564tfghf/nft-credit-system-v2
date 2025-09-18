import { Button } from "@/components/ui/button";
import { useState } from "react";

interface TasksSectionProps {
  multiplier: number;
  onEarnCredits: () => void;
  isEarning?: boolean;
}

interface Task {
  id: string;
  title: string;
  description: string;
  baseCredits: number;
  icon: string;
  available: boolean;
  cooldown?: string;
}

export default function TasksSection({ multiplier, onEarnCredits, isEarning }: TasksSectionProps) {
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());

  const tasks: Task[] = [
    {
      id: 'daily-checkin',
      title: 'Daily Check-in',
      description: 'Click to earn daily credits',
      baseCredits: 10,
      icon: 'fas fa-calendar-check',
      available: true,
    },
    {
      id: 'social-share',
      title: 'Share on Social',
      description: 'Share our project on social media',
      baseCredits: 25,
      icon: 'fas fa-share-alt',
      available: true,
    },
    {
      id: 'community-engage',
      title: 'Community Engagement',
      description: 'Participate in Discord discussions',
      baseCredits: 15,
      icon: 'fab fa-discord',
      available: true,
    },
    {
      id: 'weekly-challenge',
      title: 'Weekly Challenge',
      description: 'Complete special weekly tasks',
      baseCredits: 75,
      icon: 'fas fa-trophy',
      available: false,
      cooldown: '2 days',
    },
  ];

  const handleTaskComplete = (taskId: string, baseCredits: number) => {
    if (taskId === 'daily-checkin') {
      onEarnCredits();
    } else {
      // For other tasks, we'll simulate completion for now
      setCompletedTasks(prev => new Set([...prev, taskId]));
      // In a real implementation, you'd call an API endpoint for each task type
    }
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6" data-testid="tasks-section">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-foreground">Earn Credits</h2>
        <div className="text-sm text-muted-foreground">
          Current Multiplier: <span className="text-accent font-semibold">{multiplier.toFixed(1)}x</span>
        </div>
      </div>
      
      <div className="space-y-4">
        {tasks.map((task) => {
          const earnedAmount = Math.floor(task.baseCredits * multiplier);
          const bonusAmount = earnedAmount - task.baseCredits;
          const isCompleted = completedTasks.has(task.id);
          const isTaskEarning = isEarning && task.id === 'daily-checkin';

          return (
            <div 
              key={task.id}
              className={`border border-border rounded-lg p-4 transition-colors ${
                task.available && !isCompleted 
                  ? 'hover:bg-muted/50' 
                  : 'opacity-50'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    task.available && !isCompleted
                      ? 'bg-accent/20'
                      : 'bg-muted'
                  }`}>
                    <i className={`${task.icon} ${
                      task.available && !isCompleted 
                        ? 'text-accent' 
                        : 'text-muted-foreground'
                    }`}></i>
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground flex items-center gap-2">
                      {task.title}
                      {isCompleted && <i className="fas fa-check-circle text-green-500 text-sm"></i>}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {task.available ? task.description : `Available in ${task.cooldown}`}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-lg font-bold ${
                    task.available && !isCompleted 
                      ? 'text-accent' 
                      : 'text-muted-foreground'
                  }`} data-testid={`text-earn-amount-${task.id}`}>
                    +{earnedAmount}
                  </span>
                  <p className="text-xs text-muted-foreground">
                    ({task.baseCredits} base {bonusAmount > 0 && `+ ${bonusAmount} bonus`})
                  </p>
                </div>
              </div>
              <Button 
                onClick={() => handleTaskComplete(task.id, task.baseCredits)}
                disabled={!task.available || isCompleted || isTaskEarning}
                className={`w-full py-2 px-4 rounded-lg transition-opacity ${
                  task.available && !isCompleted
                    ? 'bg-primary text-primary-foreground hover:opacity-90'
                    : 'bg-muted text-muted-foreground cursor-not-allowed'
                }`}
                data-testid={`button-task-${task.id}`}
              >
                {isCompleted 
                  ? 'Completed ✓' 
                  : isTaskEarning 
                    ? 'Completing Task...' 
                    : task.available 
                      ? 'Complete Task' 
                      : 'Coming Soon'
                }
              </Button>
            </div>
          );
        })}
        
        {multiplier > 1 && (
          <div className="bg-primary/10 border border-primary/20 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                <i className="fas fa-gift text-primary"></i>
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Bonus Opportunity</h3>
                <p className="text-sm text-muted-foreground">Limited time offer</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              Your active badges give you access to special bonus tasks!
            </p>
            <Button 
              className="w-full py-2 px-4 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
              disabled
            >
              View Special Tasks (Coming Soon)
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

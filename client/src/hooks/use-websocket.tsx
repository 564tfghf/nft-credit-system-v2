import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';

interface WebSocketMessage {
  type: 'credits_updated' | 'badges_updated';
  credits?: number;
  earnedAmount?: number;
  badges?: any[];
}

export function useWebSocket(userId?: string) {
  const wsRef = useRef<WebSocket | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  useEffect(() => {
    if (!userId) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws?userId=${userId}`;

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('WebSocket connected');
    };

    ws.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data);

        switch (message.type) {
          case 'credits_updated':
            // Invalidate user queries to refresh data
            queryClient.invalidateQueries({ queryKey: ['/api/user', userId] });
            queryClient.invalidateQueries({ queryKey: ['/api/user', userId, 'activities'] });
            
            if (message.earnedAmount) {
              toast({
                title: "Credits Updated!",
                description: `You earned ${message.earnedAmount} credits`,
              });
            }
            break;

          case 'badges_updated':
            // Invalidate badge queries
            queryClient.invalidateQueries({ queryKey: ['/api/user', userId, 'badges'] });
            queryClient.invalidateQueries({ queryKey: ['/api/user', userId, 'activities'] });
            
            toast({
              title: "Badges Updated!",
              description: "Your Discord roles have been synchronized",
            });
            break;
        }
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
    };

    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, [userId, queryClient, toast]);

  return wsRef.current;
}

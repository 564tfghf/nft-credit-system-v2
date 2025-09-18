import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useEffect } from "react";

export default function Login() {
  const { user, login, isLoading } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleDiscordLogin = () => {
    const clientId = import.meta.env.VITE_DISCORD_CLIENT_ID || '1417457262829768716';
    const redirectUri = encodeURIComponent(
      import.meta.env.VITE_DISCORD_REDIRECT_URI || `${window.location.origin}/auth/discord/callback`
    );
    const scopes = encodeURIComponent('identify guilds.members.read');
    
    const authUrl = `https://discord.com/oauth2/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scopes}`;
    
    // Debug logging
    console.log('Frontend OAuth URL:', authUrl);
    console.log('Frontend clientId:', clientId);
    console.log('Frontend redirectUri (decoded):', decodeURIComponent(redirectUri));
    
    window.location.href = authUrl;
  };

  // Handle OAuth callback
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    
    if (code && !user && !isLoading) {
      login(code);
      // Clean up URL
      window.history.replaceState({}, document.title, '/');
    }
  }, []);

  if (user) {
    return null; // Will redirect to dashboard
  }

  return (
    <div className="min-h-screen flex items-center justify-center gradient-bg" data-testid="login-page">
      <Card className="w-full max-w-md mx-4">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fab fa-discord text-2xl text-primary-foreground"></i>
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">NFT Credit System</h1>
            <p className="text-muted-foreground">Connect your Discord account to manage credits and badges</p>
          </div>
          
          <Button 
            onClick={handleDiscordLogin}
            className="w-full discord-purple text-white py-3 px-4 rounded-lg font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
            disabled={isLoading}
            data-testid="button-discord-login"
          >
            {isLoading ? (
              <div className="loading-spinner"></div>
            ) : (
              <i className="fab fa-discord text-xl"></i>
            )}
            {isLoading ? 'Logging in...' : 'Login with Discord'}
          </Button>
          
          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              By logging in, you agree to sync your Discord roles and profile information
            </p>
          </div>
          
          <div className="mt-8 space-y-4">
            <div className="bg-muted rounded-lg p-4">
              <h3 className="font-semibold text-foreground mb-2">Features:</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Earn credits through tasks</li>
                <li>• Role-based badge system</li>
                <li>• Booster multipliers</li>
                <li>• Real-time Discord sync</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

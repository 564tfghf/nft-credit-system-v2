import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";

export default function AuthCallback() {
  const [, navigate] = useLocation();
  const { login } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const errorParam = urlParams.get('error');

    if (errorParam) {
      setError('Authorization denied or failed');
      setTimeout(() => navigate('/login'), 3000);
      return;
    }

    if (code) {
      login(code).then(() => {
        navigate('/dashboard');
      }).catch((err) => {
        console.error('Login failed:', err);
        setError('Login failed. Please try again.');
        setTimeout(() => navigate('/login'), 3000);
      });
    } else {
      setError('No authorization code received');
      setTimeout(() => navigate('/login'), 3000);
    }
  }, [navigate, login]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="auth-error">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">Authentication Error</div>
          <div className="text-muted-foreground mb-4">{error}</div>
          <div className="text-sm text-muted-foreground">Redirecting to login...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center" data-testid="auth-loading">
      <div className="text-center">
        <div className="loading-spinner mb-4"></div>
        <div className="text-muted-foreground">Completing authentication...</div>
      </div>
    </div>
  );
}
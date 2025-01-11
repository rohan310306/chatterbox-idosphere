import { Auth as SupabaseAuth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { supabase } from '@/integrations/supabase/client';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { AuthError } from '@supabase/supabase-js';

export default function Auth() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      navigate('/');
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN') {
        navigate('/');
      } else if (event === 'SIGNED_OUT') {
        setAuthError(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [user, navigate]);

  const handleError = (error: AuthError) => {
    console.error('Auth error:', error);
    let errorMessage = 'An error occurred during authentication.';
    
    if (error.message.includes('Email not confirmed')) {
      errorMessage = 'Please verify your email address before signing in.';
    } else if (error.message.includes('Invalid login credentials')) {
      errorMessage = 'Invalid email or password. Please check your credentials.';
    } else if (error.message.includes('Email rate limit exceeded')) {
      errorMessage = 'Too many attempts. Please try again later.';
    }

    setAuthError(errorMessage);
    toast({
      variant: "destructive",
      title: "Authentication Error",
      description: errorMessage
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="max-w-md w-full space-y-8 p-8 bg-card rounded-lg shadow-lg">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-bold text-foreground">Welcome to ChatBox</h2>
          <p className="mt-2 text-sm text-muted-foreground">Sign in to start chatting</p>
          {authError && (
            <div className="mt-4 p-3 bg-destructive/15 text-destructive rounded-md text-sm">
              {authError}
            </div>
          )}
        </div>
        <SupabaseAuth 
          supabaseClient={supabase}
          appearance={{ 
            theme: ThemeSupa,
            variables: {
              default: {
                colors: {
                  brand: 'rgb(var(--primary))',
                  brandAccent: 'rgb(var(--primary))',
                }
              }
            },
            className: {
              container: 'w-full',
              button: 'w-full px-4 py-2 rounded-md',
              input: 'w-full px-3 py-2 border rounded-md',
            }
          }}
          providers={[]}
          theme="light"
          onError={handleError}
        />
      </div>
    </div>
  );
}
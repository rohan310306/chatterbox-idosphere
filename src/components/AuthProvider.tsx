
import { useEffect, useState, useRef } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { AuthContext } from '@/lib/auth';
import { useToast } from "@/hooks/use-toast";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const mounted = useRef(true);
  const updateInProgress = useRef(false);

  const updateUserStatus = async (userId: string, isOnline: boolean, retryCount = 3) => {
    if (!mounted.current || updateInProgress.current) return;
    
    updateInProgress.current = true;
    
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.access_token) {
        console.error('No valid session found');
        updateInProgress.current = false;
        return;
      }

      const { error } = await supabase
        .from('profiles')
        .update({ 
          last_seen: new Date().toISOString(),
          is_online: isOnline 
        })
        .eq('id', userId);

      if (error) {
        console.error('Error updating user status:', error);
        
        if (error.message.includes('Failed to fetch') && retryCount > 0) {
          const backoffTime = Math.min(1000 * Math.pow(2, 3 - retryCount) + Math.random() * 1000, 10000);
          setTimeout(() => {
            if (mounted.current) {
              updateInProgress.current = false;
              updateUserStatus(userId, isOnline, retryCount - 1);
            }
          }, backoffTime);
          return;
        }

        if (mounted.current) {
          toast({
            variant: "destructive",
            title: "Error updating status",
            description: "Your online status might not be accurate. Please check your connection.",
          });
        }
      }
    } catch (error) {
      console.error('Error in updateUserStatus:', error);
      if (mounted.current) {
        toast({
          variant: "destructive",
          title: "Connection Error",
          description: "Failed to update online status. Please check your internet connection.",
        });
      }
    } finally {
      if (mounted.current) {
        updateInProgress.current = false;
      }
    }
  };

  useEffect(() => {
    let authSubscription: { unsubscribe: () => void } | null = null;

    const initAuth = async () => {
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) {
          console.error('Session error:', sessionError);
          throw sessionError;
        }

        if (mounted.current) {
          setUser(session?.user ?? null);
          setLoading(false);
          
          if (session?.user) {
            await updateUserStatus(session.user.id, true);
          }
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        if (mounted.current) {
          setLoading(false);
          toast({
            variant: "destructive",
            title: "Authentication Error",
            description: "There was a problem connecting to the service. Please try refreshing the page.",
          });
        }
      }
    };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (mounted.current) {
        setUser(session?.user ?? null);
        setLoading(false);

        if (session?.user) {
          await updateUserStatus(session.user.id, true);
        }
      }
    });

    authSubscription = subscription;

    // Set up automatic status updates and cleanup
    const statusInterval = setInterval(() => {
      if (user?.id) {
        updateUserStatus(user.id, true);
      }
    }, 60000); // Update status every minute

    // Handle page visibility changes
    const handleVisibilityChange = () => {
      if (user?.id) {
        updateUserStatus(user.id, !document.hidden);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Cleanup function
    return () => {
      mounted.current = false;
      clearInterval(statusInterval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      
      const cleanup = async () => {
        if (user) {
          try {
            updateInProgress.current = false; // Reset the flag before final update
            await updateUserStatus(user.id, false);
          } finally {
            if (authSubscription) {
              authSubscription.unsubscribe();
            }
          }
        } else if (authSubscription) {
          authSubscription.unsubscribe();
        }
      };
      
      cleanup();
    };
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

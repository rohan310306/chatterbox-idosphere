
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
        updateInProgress.current = false;
        
        if (error.message.includes('Failed to fetch') && retryCount > 0) {
          setTimeout(() => {
            if (mounted.current) {
              updateUserStatus(userId, isOnline, retryCount - 1);
            }
          }, Math.min(1000 * (4 - retryCount), 5000));
        }
        return;
      }
    } catch (error) {
      console.error('Error in updateUserStatus:', error);
    } finally {
      if (mounted.current) {
        updateInProgress.current = false;
      }
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) {
          console.error('Session error:', sessionError);
          setLoading(false);
          return;
        }

        if (mounted.current) {
          setUser(session?.user ?? null);
          
          if (session?.user) {
            await updateUserStatus(session.user.id, true);
          }
          
          // Important: Set loading to false after handling the session
          setLoading(false);
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        if (mounted.current) {
          setLoading(false);
        }
      }
    };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (mounted.current) {
        setUser(session?.user ?? null);
        
        if (session?.user) {
          await updateUserStatus(session.user.id, true);
        }
        
        // Important: Always update loading state after auth changes
        setLoading(false);
      }
    });

    // Set up automatic status updates
    const statusInterval = setInterval(() => {
      if (user?.id) {
        updateUserStatus(user.id, true);
      }
    }, 60000);

    // Handle page visibility changes
    const handleVisibilityChange = () => {
      if (user?.id) {
        updateUserStatus(user.id, !document.hidden);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      mounted.current = false;
      clearInterval(statusInterval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      
      if (user?.id) {
        updateUserStatus(user.id, false);
      }
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

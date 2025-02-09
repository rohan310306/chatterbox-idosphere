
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

  const updateUserStatus = async (userId: string, isOnline: boolean) => {
    if (!mounted.current || updateInProgress.current) return;
    
    updateInProgress.current = true;
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ 
          last_seen: new Date().toISOString(),
          is_online: isOnline 
        })
        .eq('id', userId);

      if (error) {
        console.error('Error updating user status:', error);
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
        const { data: { session } } = await supabase.auth.getSession();
        
        if (mounted.current) {
          setUser(session?.user ?? null);
          setLoading(false); // Set loading to false after getting initial session
          
          if (session?.user) {
            await updateUserStatus(session.user.id, true);
          }
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        if (mounted.current) {
          setLoading(false);
        }
      }
    };

    // Initialize auth immediately
    initAuth();

    // Set up auth state change listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (mounted.current) {
        setUser(session?.user ?? null);
        
        if (session?.user) {
          await updateUserStatus(session.user.id, true);
        }
        
        setLoading(false); // Ensure loading is set to false after auth state changes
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

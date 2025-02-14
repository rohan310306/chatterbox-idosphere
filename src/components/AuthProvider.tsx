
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
      updateInProgress.current = false;
    }
  };

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
      
      if (session?.user) {
        updateUserStatus(session.user.id, true);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (mounted.current) {
        console.log('Auth state changed:', event, session?.user?.id);
        setUser(session?.user ?? null);
        
        // Update user status if logged in
        if (session?.user) {
          updateUserStatus(session.user.id, true);
        }
        
        // Always set loading to false after auth state change
        setLoading(false);
      }
    });

    // Set up presence updates
    const statusInterval = setInterval(() => {
      if (user?.id) {
        updateUserStatus(user.id, true);
      }
    }, 60000);

    // Handle visibility changes
    const handleVisibilityChange = () => {
      if (user?.id) {
        updateUserStatus(user.id, !document.hidden);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Cleanup
    return () => {
      mounted.current = false;
      clearInterval(statusInterval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      
      if (user?.id) {
        updateUserStatus(user.id, false);
      }
      subscription.unsubscribe();
    };
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

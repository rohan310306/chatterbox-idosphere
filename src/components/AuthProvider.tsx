import { useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { AuthContext } from '@/lib/auth';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check active sessions and sets the user
    const initAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setUser(session?.user ?? null);
        
        // Update last_seen for the user if they're logged in
        if (session?.user) {
          await supabase
            .from('profiles')
            .update({ 
              last_seen: new Date().toISOString(),
              is_online: true 
            })
            .eq('id', session.user.id);
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
      } finally {
        setLoading(false);
      }
    };

    initAuth();

    // Listen for changes on auth state (logged in, signed out, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);

      // Update user status when auth state changes
      if (session?.user) {
        await supabase
          .from('profiles')
          .update({ 
            last_seen: new Date().toISOString(),
            is_online: true 
          })
          .eq('id', session.user.id);
      }
    });

    // Cleanup function to mark user as offline
    return () => {
      if (user) {
        supabase
          .from('profiles')
          .update({ 
            last_seen: new Date().toISOString(),
            is_online: false 
          })
          .eq('id', user.id)
          .then(() => subscription.unsubscribe());
      } else {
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
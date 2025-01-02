import { useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { AuthContext } from '@/lib/auth';
import { useToast } from "@/components/ui/use-toast";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const updateUserStatus = async (userId: string, isOnline: boolean) => {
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
        toast({
          variant: "destructive",
          title: "Error updating status",
          description: "Your online status might not be accurate",
        });
      }
    } catch (error) {
      console.error('Error in updateUserStatus:', error);
    }
  };

  useEffect(() => {
    let isSubscribed = true;

    // Check active sessions and sets the user
    const initAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (isSubscribed) {
          setUser(session?.user ?? null);
          
          // Update last_seen for the user if they're logged in
          if (session?.user) {
            await updateUserStatus(session.user.id, true);
          }
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        toast({
          variant: "destructive",
          title: "Authentication Error",
          description: "There was a problem connecting to the service",
        });
      } finally {
        if (isSubscribed) {
          setLoading(false);
        }
      }
    };

    initAuth();

    // Listen for changes on auth state (logged in, signed out, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (isSubscribed) {
        setUser(session?.user ?? null);
        setLoading(false);

        // Update user status when auth state changes
        if (session?.user) {
          await updateUserStatus(session.user.id, true);
        }
      }
    });

    // Cleanup function to mark user as offline
    return () => {
      isSubscribed = false;
      
      const cleanup = async () => {
        if (user) {
          try {
            await updateUserStatus(user.id, false);
          } finally {
            subscription.unsubscribe();
          }
        } else {
          subscription.unsubscribe();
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
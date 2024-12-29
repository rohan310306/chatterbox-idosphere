import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { UserHeader } from "@/components/chat/UserHeader";
import { ContactList } from "@/components/chat/ContactList";
import { useIsMobile } from "@/hooks/use-mobile";
import { Navigation } from "@/components/layout/Navigation";
import { LoadingSkeleton } from "@/components/layout/LoadingSkeleton";
import { ChatArea } from "@/components/chat/ChatArea";

const Index = () => {
  const { user, loading: authLoading } = useAuth();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const isMobile = useIsMobile();
  const [showChat, setShowChat] = useState(false);

  useEffect(() => {
    const updatePresence = async () => {
      if (user) {
        await supabase
          .from('profiles')
          .update({ 
            last_seen: new Date().toISOString(),
            is_online: true 
          })
          .eq('id', user.id);
      }
    };

    const interval = setInterval(updatePresence, 30000);
    updatePresence();

    return () => {
      clearInterval(interval);
      if (user) {
        supabase
          .from('profiles')
          .update({ 
            last_seen: new Date().toISOString(),
            is_online: false 
          })
          .eq('id', user.id);
      }
    };
  }, [user]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const handleSelectUser = (userId: string) => {
    setSelectedUserId(userId);
    if (isMobile) {
      setShowChat(true);
    }
  };

  const handleBack = () => {
    if (isMobile) {
      setShowChat(false);
      setSelectedUserId(null);
    }
  };

  if (authLoading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="min-h-screen bg-gradient-snow transition-colors duration-300">
      <div className="max-w-7xl mx-auto h-screen flex flex-col">
        <UserHeader user={user} onSignOut={handleSignOut} />
        <div className="flex-1 flex overflow-hidden">
          <div className={`${isMobile && showChat ? 'hidden' : 'flex'} w-full md:w-1/3 flex-col border-r bg-gradient-card`}>
            <div className="p-4 flex-1 overflow-y-auto">
              <ContactList 
                onSelectUser={handleSelectUser} 
                selectedUserId={selectedUserId}
              />
            </div>
          </div>
          
          <ChatArea 
            isMobile={isMobile}
            showChat={showChat}
            selectedUserId={selectedUserId}
            currentUserId={user?.id}
            onBack={handleBack}
            onViewContacts={() => setShowChat(false)}
          />
        </div>
      </div>
      <Navigation />
    </div>
  );
};

export default Index;
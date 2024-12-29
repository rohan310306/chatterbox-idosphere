import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { UserHeader } from "@/components/chat/UserHeader";
import { ContactList } from "@/components/chat/ContactList";
import { ChatContainer } from "@/components/chat/ChatContainer";
import { VoiceCall } from "@/components/chat/VoiceCall";
import { useIsMobile } from "@/hooks/use-mobile";
import { Navigation } from "@/components/layout/Navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft, MessageSquare } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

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
    return (
      <div className="min-h-screen bg-gradient-snow p-4">
        <div className="max-w-7xl mx-auto space-y-4">
          <Skeleton className="h-16 w-full" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Skeleton className="h-[calc(100vh-8rem)]" />
            <Skeleton className="h-[calc(100vh-8rem)] md:col-span-2" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-snow transition-colors duration-300">
      <div className="max-w-7xl mx-auto h-screen flex flex-col">
        <UserHeader user={user} onSignOut={handleSignOut} />
        <div className="flex-1 flex overflow-hidden">
          {/* Contact List */}
          <div className={`${isMobile && showChat ? 'hidden' : 'flex'} w-full md:w-1/3 flex-col border-r bg-gradient-card`}>
            <div className="p-4 flex-1 overflow-y-auto">
              <ContactList 
                onSelectUser={handleSelectUser} 
                selectedUserId={selectedUserId}
              />
            </div>
          </div>
          
          {/* Chat Area */}
          <div className={`${isMobile && !showChat ? 'hidden' : 'flex'} flex-1 flex-col bg-gradient-card`}>
            {selectedUserId ? (
              <>
                {isMobile && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="m-2"
                    onClick={handleBack}
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </Button>
                )}
                {user && (
                  <VoiceCall 
                    receiverId={selectedUserId} 
                    currentUserId={user.id} 
                  />
                )}
                <ChatContainer 
                  currentUserId={user?.id}
                  selectedUserId={selectedUserId}
                  onBack={handleBack}
                />
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground space-y-4">
                <MessageSquare className="h-12 w-12" />
                <p>Select a contact to start chatting</p>
                {isMobile && (
                  <Button onClick={() => setShowChat(false)}>
                    View Contacts
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      <Navigation />
    </div>
  );
};

export default Index;
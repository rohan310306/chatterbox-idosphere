import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { UserHeader } from "@/components/chat/UserHeader";
import { ContactList } from "@/components/chat/ContactList";
import { ChatContainer } from "@/components/chat/ChatContainer";
import { StoryViewer } from "@/components/stories/StoryViewer";
import { StoryUploader } from "@/components/stories/StoryUploader";
import { VoiceCall } from "@/components/chat/VoiceCall";
import { useIsMobile } from "@/hooks/use-mobile";

const Index = () => {
  const { user } = useAuth();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const isMobile = useIsMobile();
  const [showChat, setShowChat] = useState(!isMobile);

  // Update user's online status and last seen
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

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto h-screen flex flex-col">
        <UserHeader user={user} onSignOut={handleSignOut} />
        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar */}
          <div className={`${isMobile && showChat ? 'hidden' : 'flex'} w-full md:w-1/3 flex-col border-r`}>
            <div className="p-4">
              <StoryUploader />
              <StoryViewer />
              <ContactList 
                onSelectUser={handleSelectUser} 
                selectedUserId={selectedUserId}
              />
            </div>
          </div>
          
          {/* Chat Area */}
          <div className={`${isMobile && !showChat ? 'hidden' : 'flex'} flex-1 flex-col`}>
            {selectedUserId ? (
              <>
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
              <div className="flex items-center justify-center h-full text-muted-foreground">
                Select a contact to start chatting
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
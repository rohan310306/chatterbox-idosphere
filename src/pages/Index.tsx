import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { UserHeader } from "@/components/chat/UserHeader";
import { ContactList } from "@/components/chat/ContactList";
import { ChatContainer } from "@/components/chat/ChatContainer";
import { StoryViewer } from "@/components/stories/StoryViewer";
import { StoryUploader } from "@/components/stories/StoryUploader";
import { VoiceCall } from "@/components/chat/VoiceCall";

const Index = () => {
  const { user } = useAuth();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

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

  return (
    <div className="min-h-screen p-4 bg-background">
      <div className="max-w-4xl mx-auto">
        <UserHeader user={user} onSignOut={handleSignOut} />
        <StoryUploader />
        <StoryViewer />
        <ContactList 
          onSelectUser={setSelectedUserId} 
          selectedUserId={selectedUserId}
        />
        {selectedUserId && user && (
          <VoiceCall 
            receiverId={selectedUserId} 
            currentUserId={user.id} 
          />
        )}
        <ChatContainer 
          currentUserId={user?.id} 
        />
      </div>
    </div>
  );
};

export default Index;
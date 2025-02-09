
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useIsMobile } from "@/hooks/use-mobile";
import { Navigation } from "@/components/layout/Navigation";
import { ChatArea } from "@/components/chat/ChatArea";
import { ContactList } from "@/components/chat/ContactList";
import { ContactProfile } from "@/components/chat/ContactProfile";
import { CameraDialog } from "@/components/chat/CameraDialog";
import { Button } from "@/components/ui/button";
import { Camera, ArrowLeft } from "lucide-react";
import { Loading } from "@/components/ui/loading";

const ContactSearch = () => {
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const location = useLocation();
  const navigate = useNavigate();
  const [showChat, setShowChat] = useState(location.state?.showChat || false);
  const [showCamera, setShowCamera] = useState(false);

  const { data: selectedUserProfile, isLoading: profileLoading } = useQuery({
    queryKey: ['selected-user', selectedUserId],
    queryFn: async () => {
      if (!selectedUserId) return null;
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', selectedUserId)
        .single();
      return data;
    },
    enabled: !!selectedUserId,
  });

  const handleSelectUser = (userId: string) => {
    setSelectedUserId(userId);
    if (isMobile) {
      setShowChat(true);
    }
  };

  const handleBack = () => {
    setShowChat(false);
    setSelectedUserId(null);
  };

  const handleMessage = () => {
    setShowChat(true);
  };

  return (
    <div className="min-h-screen bg-gradient-snow">
      <div className="flex h-[calc(100vh-4rem)]">
        <div className={`${isMobile && showChat ? 'hidden' : 'flex-1'} p-4`}>
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="sticky top-0 bg-gradient-card neo-blur z-10 p-4 rounded-lg border border-border">
              <div className="flex items-center gap-4 mb-4">
                {isMobile && location.state?.from && (
                  <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
                    <ArrowLeft className="h-5 w-5" />
                  </Button>
                )}
                <h1 className="text-2xl font-bold text-gradient">
                  Contacts
                </h1>
                <Button variant="outline" size="icon" onClick={() => setShowCamera(true)}>
                  <Camera className="h-5 w-5" />
                </Button>
              </div>

              <ContactList
                onSelectUser={handleSelectUser}
                selectedUserId={selectedUserId}
              />

              {selectedUserProfile && !isMobile && (
                <div className="mt-6 animate-in fade-in slide-in-from-bottom-4">
                  {profileLoading ? (
                    <div className="flex justify-center p-4">
                      <Loading />
                    </div>
                  ) : (
                    <ContactProfile
                      profile={selectedUserProfile}
                      onMessage={handleMessage}
                    />
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {(showChat || !isMobile) && (
          <div className={`${isMobile ? 'w-full' : 'w-1/2'} border-l border-border bg-gradient-card`}>
            <ChatArea
              isMobile={isMobile}
              showChat={showChat}
              selectedUserId={selectedUserId}
              currentUserId={user?.id}
              onBack={handleBack}
              onViewContacts={() => setShowChat(false)}
            />
          </div>
        )}
      </div>

      <CameraDialog
        open={showCamera}
        onOpenChange={setShowCamera}
      />

      <Navigation />
    </div>
  );
};

export default ContactSearch;

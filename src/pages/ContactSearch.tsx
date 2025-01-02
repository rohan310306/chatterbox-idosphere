import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, MessageSquare, Camera, ArrowLeft } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { Navigation } from "@/components/layout/Navigation";
import { useAuth } from "@/lib/auth";
import { ChatArea } from "@/components/chat/ChatArea";
import { ContactList } from "@/components/chat/ContactList";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";

const ContactSearch = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const location = useLocation();
  const navigate = useNavigate();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [showChat, setShowChat] = useState(location.state?.showChat || false);
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useState<HTMLVideoElement | null>(null);
  const { toast } = useToast();

  const { data: selectedUserProfile } = useQuery({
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

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setShowCamera(true);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Camera Error",
        description: "Could not access camera",
      });
    }
  };

  const takePicture = () => {
    if (!videoRef.current) return;
    
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.drawImage(videoRef.current, 0, 0);
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      
      try {
        const file = new File([blob], "camera-photo.jpg", { type: "image/jpeg" });
        const fileExt = file.name.split('.').pop();
        const filePath = `${crypto.randomUUID()}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from('chat-attachments')
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('chat-attachments')
          .getPublicUrl(filePath);

        // Close camera and handle the uploaded image URL
        setShowCamera(false);
        if (videoRef.current?.srcObject instanceof MediaStream) {
          videoRef.current.srcObject.getTracks().forEach(track => track.stop());
        }
        
        toast({
          title: "Success",
          description: "Photo captured and uploaded successfully!",
        });
      } catch (error) {
        toast({
          variant: "destructive",
          title: "Upload Error",
          description: "Failed to upload photo",
        });
      }
    }, 'image/jpeg', 0.8);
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
                <Button variant="outline" size="icon" onClick={startCamera}>
                  <Camera className="h-5 w-5" />
                </Button>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-background/50"
                />
              </div>
            </div>

            <ContactList
              onSelectUser={handleSelectUser}
              selectedUserId={selectedUserId}
            />

            {selectedUserProfile && !isMobile && (
              <div className="p-4 bg-gradient-card neo-blur rounded-lg border border-border">
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={selectedUserProfile.avatar_url} />
                    <AvatarFallback>
                      {selectedUserProfile.username?.[0]?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h2 className="text-xl font-semibold">{selectedUserProfile.username}</h2>
                    {selectedUserProfile.bio && (
                      <p className="text-muted-foreground">{selectedUserProfile.bio}</p>
                    )}
                    <Button 
                      className="mt-2"
                      onClick={() => setShowChat(true)}
                    >
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Message
                    </Button>
                  </div>
                </div>
              </div>
            )}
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

      <Dialog open={showCamera} onOpenChange={setShowCamera}>
        <DialogContent className="sm:max-w-[425px]">
          <div className="relative">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full rounded-lg"
            />
            <Button
              className="absolute bottom-4 left-1/2 transform -translate-x-1/2"
              onClick={takePicture}
            >
              Take Photo
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Navigation />
    </div>
  );
};

export default ContactSearch;
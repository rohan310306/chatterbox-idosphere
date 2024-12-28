import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Phone, Video } from "lucide-react";
import { OnlineStatus } from "./OnlineStatus";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

interface ChatHeaderProps {
  selectedUser: {
    username: string;
    avatar_url: string;
    last_seen: string;
  } | null;
  onBack?: () => void;
}

export const ChatHeader = ({ selectedUser, onBack }: ChatHeaderProps) => {
  const [isInCall, setIsInCall] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const handleVideoCall = async () => {
    if (!user || !selectedUser) return;

    try {
      const { data, error } = await supabase
        .from('calls')
        .insert([
          {
            caller_id: user.id,
            receiver_id: selectedUser.id,
            status: 'active',
            room_id: `${user.id}-${selectedUser.id}-${Date.now()}`
          }
        ])
        .select()
        .single();

      if (error) throw error;

      setIsInCall(true);
      toast({
        title: "Video call started",
        description: "Connecting to peer...",
      });

      // Here you would initialize WebRTC connection
      // This is a placeholder for the actual WebRTC implementation
      console.log("Starting video call with room ID:", data.room_id);

    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to start video call",
      });
    }
  };

  return (
    <div className="border-b p-4 flex items-center gap-4">
      {onBack && (
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
      )}
      {selectedUser && (
        <>
          <Avatar>
            <AvatarImage src={selectedUser.avatar_url} />
            <AvatarFallback>{selectedUser.username?.[0]?.toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h2 className="font-semibold">{selectedUser.username}</h2>
            <OnlineStatus lastSeen={selectedUser.last_seen} />
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="icon">
              <Phone className="h-5 w-5" />
            </Button>
            <Button 
              variant={isInCall ? "destructive" : "ghost"} 
              size="icon"
              onClick={handleVideoCall}
            >
              <Video className="h-5 w-5" />
            </Button>
          </div>
        </>
      )}
    </div>
  );
};
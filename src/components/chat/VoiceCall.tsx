import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Phone, PhoneOff, Monitor } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";

export const VoiceCall = ({ receiverId, currentUserId }: { receiverId: string; currentUserId: string }) => {
  const [isInCall, setIsInCall] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const { toast } = useToast();

  const startScreenShare = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      setIsScreenSharing(true);
      toast({
        title: "Screen sharing started",
        description: "You are now sharing your screen",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to start screen sharing",
      });
    }
  };

  const stopScreenShare = () => {
    setIsScreenSharing(false);
    toast({
      title: "Screen sharing stopped",
      description: "You have stopped sharing your screen",
    });
  };

  const handleCall = async () => {
    try {
      if (currentUserId === receiverId) {
        toast({
          variant: "destructive",
          title: "Invalid action",
          description: "You cannot call yourself",
        });
        return;
      }

      if (!isInCall) {
        const { error } = await supabase.from("calls").insert([
          {
            caller_id: currentUserId,
            receiver_id: receiverId,
            status: "active",
          },
        ]);
        if (error) throw error;
        setIsInCall(true);
        toast({
          title: "Call started",
          description: "You are now in a call",
        });
      } else {
        const { error } = await supabase
          .from("calls")
          .update({ status: "ended", ended_at: new Date().toISOString() })
          .match({ caller_id: currentUserId, receiver_id: receiverId, status: "active" });
        if (error) throw error;
        setIsInCall(false);
        if (isScreenSharing) {
          stopScreenShare();
        }
        toast({
          title: "Call ended",
          description: "The call has been ended",
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to manage call",
      });
      console.error("Call error:", error);
    }
  };

  return (
    <div className="flex gap-2 p-4">
      <Button
        variant={isInCall ? "destructive" : "default"}
        size="icon"
        onClick={handleCall}
      >
        {isInCall ? <PhoneOff className="h-4 w-4" /> : <Phone className="h-4 w-4" />}
      </Button>
      {isInCall && (
        <Button
          variant={isScreenSharing ? "destructive" : "outline"}
          size="icon"
          onClick={isScreenSharing ? stopScreenShare : startScreenShare}
        >
          <Monitor className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
};
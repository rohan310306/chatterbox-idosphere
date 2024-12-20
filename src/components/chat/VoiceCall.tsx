import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Phone, PhoneOff } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface VoiceCallProps {
  receiverId: string;
  currentUserId: string;
}

export const VoiceCall = ({ receiverId, currentUserId }: VoiceCallProps) => {
  const [isCallActive, setIsCallActive] = useState(false);
  const { toast } = useToast();

  const initiateCall = async () => {
    try {
      const { data, error } = await supabase
        .from('calls')
        .insert([
          {
            caller_id: currentUserId,
            receiver_id: receiverId,
            room_id: `${currentUserId}-${receiverId}-${Date.now()}`,
            status: 'initiated'
          }
        ])
        .select()
        .single();

      if (error) throw error;

      setIsCallActive(true);
      toast({
        title: "Call Initiated",
        description: "Waiting for user to accept...",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to initiate call",
      });
    }
  };

  const endCall = async () => {
    try {
      const { error } = await supabase
        .from('calls')
        .update({ 
          status: 'ended',
          ended_at: new Date().toISOString()
        })
        .eq('caller_id', currentUserId)
        .eq('receiver_id', receiverId)
        .eq('status', 'initiated');

      if (error) throw error;

      setIsCallActive(false);
      toast({
        title: "Call Ended",
        description: "Call has been terminated",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to end call",
      });
    }
  };

  return (
    <div className="flex items-center gap-2">
      {!isCallActive ? (
        <Button
          variant="ghost"
          size="icon"
          onClick={initiateCall}
          className="hover:bg-green-100 text-green-600"
        >
          <Phone className="h-4 w-4" />
        </Button>
      ) : (
        <Button
          variant="ghost"
          size="icon"
          onClick={endCall}
          className="hover:bg-red-100 text-red-600"
        >
          <PhoneOff className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
};
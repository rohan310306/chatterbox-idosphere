import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { ChatHeader } from "./ChatHeader";
import { ChatMessages } from "./ChatMessages";
import { ChatContactManager } from "./ChatContactManager";

interface ChatContainerProps {
  currentUserId: string | undefined;
  selectedUserId: string;
  onBack?: () => void;
}

export const ChatContainer = ({ currentUserId, selectedUserId, onBack }: ChatContainerProps) => {
  const [privateKey, setPrivateKey] = useState<CryptoKey>();
  const queryClient = useQueryClient();
  
  // Real-time updates
  useEffect(() => {
    if (!currentUserId || !selectedUserId) return;

    const channel = supabase
      .channel('messages-channel')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'messages',
          filter: `user_id=in.(${currentUserId},${selectedUserId})`
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['messages'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient, currentUserId, selectedUserId]);

  return (
    <div className="flex flex-col h-full">
      <ChatHeader userId={selectedUserId} onBack={onBack} />
      <ChatContactManager currentUserId={currentUserId} selectedUserId={selectedUserId} />
      <ChatMessages 
        currentUserId={currentUserId}
        selectedUserId={selectedUserId}
        onPrivateKeyGenerated={setPrivateKey}
      />
    </div>
  );
};
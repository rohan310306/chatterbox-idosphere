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
  
  const { data: selectedUser } = useQuery({
    queryKey: ["profile", selectedUserId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", selectedUserId)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!selectedUserId,
  });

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

  if (!selectedUser) return null;

  return (
    <div className="flex flex-col h-full">
      <ChatHeader 
        user={selectedUser} 
        currentUserId={currentUserId || ''} 
        onBack={onBack}
      />
      <ChatContactManager currentUserId={currentUserId} selectedUserId={selectedUserId} />
      <ChatMessages 
        currentUserId={currentUserId}
        selectedUserId={selectedUserId}
        onPrivateKeyGenerated={setPrivateKey}
      />
    </div>
  );
};
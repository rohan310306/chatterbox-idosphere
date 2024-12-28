import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MessageList } from "./MessageList";
import { MessageInput } from "./MessageInput";
import { useMessageHandler } from "./MessageHandler";
import { Snowfall } from "../ui/snowfall";

interface ChatMessagesProps {
  currentUserId: string | undefined;
  selectedUserId: string;
  onPrivateKeyGenerated: (key: CryptoKey) => void;
}

export const ChatMessages = ({ 
  currentUserId, 
  selectedUserId,
  onPrivateKeyGenerated 
}: ChatMessagesProps) => {
  const [privateKey, setPrivateKey] = useState<CryptoKey>();

  const { data: messages = [] } = useQuery({
    queryKey: ['messages', selectedUserId, currentUserId],
    queryFn: async () => {
      if (!currentUserId || !selectedUserId) return [];

      const { data, error } = await supabase
        .from('messages')
        .select(`
          id,
          content,
          encrypted_content,
          public_key,
          user_id,
          created_at,
          status,
          file_url,
          profiles (
            username,
            avatar_url,
            last_seen
          )
        `)
        .is('group_id', null)
        .or(`user_id.eq.${currentUserId},user_id.eq.${selectedUserId}`)
        .order('created_at', { ascending: true });

      if (error) throw error;
      return data;
    },
    enabled: !!currentUserId && !!selectedUserId,
  });

  const { sendMessage } = useMessageHandler({ 
    currentUserId, 
    selectedUserId,
    onPrivateKeyGenerated: (key) => {
      setPrivateKey(key);
      onPrivateKeyGenerated(key);
    }
  });

  return (
    <div className="relative flex-1 flex flex-col bg-gradient-to-b from-blue-50 to-white dark:from-blue-950 dark:to-gray-950">
      <Snowfall />
      <div className="flex-1 overflow-hidden">
        <MessageList 
          messages={messages} 
          currentUserId={currentUserId} 
          privateKey={privateKey}
        />
      </div>
      <MessageInput onSendMessage={(content, fileUrl) => sendMessage({ content, fileUrl })} />
    </div>
  );
};
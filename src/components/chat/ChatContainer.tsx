import { MessageList } from "./MessageList";
import { MessageInput } from "./MessageInput";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { encryptMessage, generateKeyPair } from "@/utils/encryption";

interface ChatContainerProps {
  currentUserId: string | undefined;
  selectedGroupId?: string;
}

export const ChatContainer = ({ currentUserId, selectedGroupId }: ChatContainerProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [privateKey, setPrivateKey] = useState<CryptoKey>();

  const { data: messages = [] } = useQuery({
    queryKey: ['messages', selectedGroupId],
    queryFn: async () => {
      const query = supabase
        .from('messages')
        .select(`
          *,
          profiles (
            username,
            avatar_url,
            last_seen
          )
        `)
        .order('created_at', { ascending: true });

      if (selectedGroupId) {
        query.eq('group_id', selectedGroupId);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  const { mutate: sendMessage } = useMutation({
    mutationFn: async (params: { content: string; fileUrl?: string }) => {
      const { publicKey, privateKey } = await generateKeyPair();
      setPrivateKey(privateKey);
      
      const encryptedContent = await encryptMessage(params.content, publicKey);

      const { error } = await supabase
        .from('messages')
        .insert([{ 
          content: params.content,
          encrypted_content: encryptedContent,
          public_key: publicKey,
          user_id: currentUserId,
          status: 'sent',
          file_url: params.fileUrl,
          group_id: selectedGroupId
        }]);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to send message",
      });
    },
  });

  useEffect(() => {
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'messages'
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['messages'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  const handleSendMessage = (content: string, fileUrl?: string) => {
    sendMessage({ content, fileUrl });
  };

  return (
    <div className="border rounded-lg bg-background overflow-hidden">
      <MessageList 
        messages={messages} 
        currentUserId={currentUserId} 
        privateKey={privateKey}
      />
      <MessageInput onSendMessage={handleSendMessage} />
    </div>
  );
};
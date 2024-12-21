import { MessageList } from "./MessageList";
import { MessageInput } from "./MessageInput";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { encryptMessage, generateKeyPair } from "@/utils/encryption";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft, Phone, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OnlineStatus } from "./OnlineStatus";

interface ChatContainerProps {
  currentUserId: string | undefined;
  selectedUserId: string;
  onBack?: () => void;
}

export const ChatContainer = ({ currentUserId, selectedUserId, onBack }: ChatContainerProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [privateKey, setPrivateKey] = useState<CryptoKey>();

  const { data: selectedUser } = useQuery({
    queryKey: ['user', selectedUserId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('username, avatar_url, last_seen')
        .eq('id', selectedUserId)
        .single();
      
      if (error) throw error;
      return data;
    },
  });

  const { data: messages = [] } = useQuery({
    queryKey: ['messages', selectedUserId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          profiles (
            username,
            avatar_url,
            last_seen
          )
        `)
        .or(`user_id.eq.${currentUserId},user_id.eq.${selectedUserId}`)
        .order('created_at', { ascending: true });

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
          file_url: params.fileUrl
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

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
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
              <Button variant="ghost" size="icon">
                <Video className="h-5 w-5" />
              </Button>
            </div>
          </>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-hidden">
        <MessageList 
          messages={messages} 
          currentUserId={currentUserId} 
          privateKey={privateKey}
        />
      </div>

      {/* Message Input */}
      <MessageInput onSendMessage={(content, fileUrl) => sendMessage({ content, fileUrl })} />
    </div>
  );
};
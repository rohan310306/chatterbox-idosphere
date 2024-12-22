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

  // Fetch selected user's profile
  const { data: selectedUser } = useQuery({
    queryKey: ['user', selectedUserId],
    queryFn: async () => {
      console.log('Fetching user data for:', selectedUserId);
      const { data, error } = await supabase
        .from('profiles')
        .select('username, avatar_url, last_seen')
        .eq('id', selectedUserId)
        .single();
      
      if (error) {
        console.error('Error fetching user:', error);
        throw error;
      }
      return data;
    },
  });

  // First, ensure contact exists or create it
  const ensureContact = async () => {
    if (!currentUserId) return;
    
    const { data: existingContact } = await supabase
      .from('contacts')
      .select()
      .eq('user_id', currentUserId)
      .eq('contact_id', selectedUserId)
      .maybeSingle();

    if (!existingContact) {
      await supabase
        .from('contacts')
        .insert([
          { user_id: currentUserId, contact_id: selectedUserId }
        ]);
    }
  };

  // Fetch messages
  const { data: messages = [], error: messagesError } = useQuery({
    queryKey: ['messages', selectedUserId],
    queryFn: async () => {
      console.log('Fetching messages between:', currentUserId, 'and', selectedUserId);
      
      // Ensure contact exists before fetching messages
      await ensureContact();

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

      if (error) {
        console.error('Error fetching messages:', error);
        throw error;
      }
      console.log('Messages fetched:', data?.length);
      return data;
    },
  });

  // Handle message sending
  const { mutate: sendMessage } = useMutation({
    mutationFn: async (params: { content: string; fileUrl?: string }) => {
      if (!currentUserId) {
        throw new Error('User not authenticated');
      }

      console.log('Sending message to:', selectedUserId);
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
      
      if (error) {
        console.error('Error sending message:', error);
        throw error;
      }
      console.log('Message sent successfully');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
    },
    onError: (error) => {
      console.error('Send message error:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to send message",
      });
    },
  });

  // Real-time updates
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
        (payload) => {
          console.log('Real-time update received:', payload);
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
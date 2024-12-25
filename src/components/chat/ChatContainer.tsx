import { MessageList } from "./MessageList";
import { MessageInput } from "./MessageInput";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft, Phone, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OnlineStatus } from "./OnlineStatus";
import { useMessageHandler } from "./MessageHandler";
import { useToast } from "@/components/ui/use-toast";

interface ChatContainerProps {
  currentUserId: string | undefined;
  selectedUserId: string;
  onBack?: () => void;
}

export const ChatContainer = ({ currentUserId, selectedUserId, onBack }: ChatContainerProps) => {
  const [privateKey, setPrivateKey] = useState<CryptoKey>();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  // Fetch selected user's profile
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

  // Ensure contact exists
  useEffect(() => {
    const createContact = async () => {
      if (!currentUserId) return;
      
      const { error } = await supabase
        .from('contacts')
        .upsert(
          { user_id: currentUserId, contact_id: selectedUserId },
          { onConflict: 'user_id,contact_id' }
        );

      if (error && !error.message.includes('duplicate')) {
        console.error('Error creating contact:', error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to establish contact",
        });
      }
    };

    createContact();
  }, [currentUserId, selectedUserId, toast]);

  // Fetch messages with a simpler query
  const { data: messages = [] } = useQuery({
    queryKey: ['messages', selectedUserId, currentUserId],
    queryFn: async () => {
      if (!currentUserId) return [];

      // First check if contact exists
      const { data: contact } = await supabase
        .from('contacts')
        .select()
        .eq('user_id', currentUserId)
        .eq('contact_id', selectedUserId)
        .maybeSingle();

      if (!contact) return [];

      // Then fetch messages with a simpler query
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
        .eq('group_id', null)
        .in('user_id', [currentUserId, selectedUserId])
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching messages:', error);
        throw error;
      }
      return data;
    },
    enabled: !!currentUserId,
  });

  const { sendMessage } = useMessageHandler({ 
    currentUserId, 
    selectedUserId,
    onPrivateKeyGenerated: setPrivateKey
  });

  // Real-time updates with simplified filter
  useEffect(() => {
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
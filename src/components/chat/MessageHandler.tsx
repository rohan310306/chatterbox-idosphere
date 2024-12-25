import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { generateKeyPair, encryptMessage } from "@/utils/encryption";

interface MessageHandlerProps {
  currentUserId: string | undefined;
  selectedUserId: string;
  onPrivateKeyGenerated: (key: CryptoKey) => void;
}

export const useMessageHandler = ({ 
  currentUserId, 
  selectedUserId,
  onPrivateKeyGenerated 
}: MessageHandlerProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { mutate: sendMessage } = useMutation({
    mutationFn: async (params: { content: string; fileUrl?: string }) => {
      if (!currentUserId) {
        throw new Error('User not authenticated');
      }

      console.log('Attempting to send message to:', selectedUserId);

      // First ensure contact exists
      const { data: existingContact, error: contactError } = await supabase
        .from('contacts')
        .select()
        .eq('user_id', currentUserId)
        .eq('contact_id', selectedUserId)
        .maybeSingle();

      if (contactError) {
        console.error('Error checking contact:', contactError);
        throw new Error('Failed to check contact status');
      }

      // If contact doesn't exist, create it
      if (!existingContact) {
        console.log('Creating new contact relationship');
        const { error: insertError } = await supabase
          .from('contacts')
          .upsert([
            { user_id: currentUserId, contact_id: selectedUserId }
          ]);

        if (insertError) {
          console.error('Error creating contact:', insertError);
          throw new Error('Failed to create contact');
        }
      }

      // Generate encryption keys
      const { publicKey, privateKey } = await generateKeyPair();
      onPrivateKeyGenerated(privateKey);
      
      // Encrypt the message content
      const encryptedContent = await encryptMessage(params.content, publicKey);

      // Send the message with simplified query
      const messageData = {
        content: params.content,
        encrypted_content: encryptedContent,
        public_key: publicKey,
        user_id: currentUserId,
        status: 'sent',
        file_url: params.fileUrl,
        group_id: null // Explicitly set to null for direct messages
      };

      const { error: messageError } = await supabase
        .from('messages')
        .insert([messageData]);
      
      if (messageError) {
        console.error('Error sending message:', messageError);
        throw messageError;
      }

      console.log('Message sent successfully');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      toast({
        title: "Success",
        description: "Message sent successfully",
      });
    },
    onError: (error) => {
      console.error('Send message error:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to send message. Please try again.",
      });
    },
  });

  return { sendMessage };
};
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { generateKeyPair, encryptMessage } from "@/utils/encryption";
import { ensureContactExists } from "@/utils/contactUtils";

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

      // Ensure contact exists before sending message
      const contactExists = await ensureContactExists(currentUserId, selectedUserId);
      if (!contactExists) {
        throw new Error('Failed to establish contact');
      }

      console.log('Sending message to:', selectedUserId);
      const { publicKey, privateKey } = await generateKeyPair();
      onPrivateKeyGenerated(privateKey);
      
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

  return { sendMessage };
};
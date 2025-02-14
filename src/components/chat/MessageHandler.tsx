
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { createMessage } from "@/utils/messageUtils";
import { supabase } from "@/integrations/supabase/client";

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

      // Prevent sending messages to self
      if (currentUserId === selectedUserId) {
        throw new Error('Cannot send messages to yourself');
      }

      console.log('Attempting to send message to:', selectedUserId);

      // First ensure contact exists
      const { data: existingContacts, error: contactCheckError } = await supabase
        .from('contacts')
        .select('*')
        .or(`and(user_id.eq.${currentUserId},contact_id.eq.${selectedUserId}),and(user_id.eq.${selectedUserId},contact_id.eq.${currentUserId})`)
        .maybeSingle();

      if (contactCheckError) {
        console.error('Error checking contact:', contactCheckError);
        throw new Error('Failed to check contact');
      }

      if (!existingContacts) {
        // Create bidirectional contact relationship
        const { error: contactError } = await supabase
          .from('contacts')
          .insert([
            { user_id: currentUserId, contact_id: selectedUserId },
            { user_id: selectedUserId, contact_id: currentUserId }
          ]);

        if (contactError) {
          console.error('Error creating contact:', contactError);
          if (contactError.message.includes('different_users')) {
            throw new Error('Cannot add yourself as a contact');
          }
          throw new Error('Failed to establish contact');
        }
      }

      await createMessage({
        content: params.content,
        currentUserId,
        fileUrl: params.fileUrl,
        onPrivateKeyGenerated
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      toast({
        title: "Success",
        description: "Message sent successfully",
      });
    },
    onError: (error: Error) => {
      console.error('Send message error:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to send message. Please try again.",
      });
    },
  });

  return { sendMessage };
};

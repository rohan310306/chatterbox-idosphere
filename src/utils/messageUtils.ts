
import { supabase } from "@/integrations/supabase/client";
import { generateKeyPair, encryptMessage } from "@/utils/encryption";

export const createMessage = async ({
  content,
  currentUserId,
  fileUrl,
  onPrivateKeyGenerated
}: {
  content: string;
  currentUserId: string;
  fileUrl?: string;
  onPrivateKeyGenerated: (key: CryptoKey) => void;
}) => {
  // Generate encryption keys for this message
  const { publicKey, privateKey } = await generateKeyPair();
  
  // Store the private key for later decryption
  onPrivateKeyGenerated(privateKey);
  
  // Encrypt the message content
  const encryptedContent = await encryptMessage(content, publicKey);

  // Send the message with both encrypted and plain content
  const { error: messageError } = await supabase
    .from('messages')
    .insert([{
      content,
      encrypted_content: encryptedContent,
      public_key: publicKey,
      user_id: currentUserId,
      status: 'sent',
      file_url: fileUrl,
      group_id: null,
      created_at: new Date().toISOString() // Add timestamp
    }]);

  if (messageError) {
    console.error('Error sending message:', messageError);
    throw messageError;
  }

  console.log('Message sent successfully');
};

export const deleteMessage = async (messageId: string) => {
  const { error } = await supabase
    .from('messages')
    .delete()
    .eq('id', messageId);

  if (error) throw error;
};

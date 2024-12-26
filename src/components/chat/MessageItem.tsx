import { useEffect, useState } from "react";
import { decryptMessage } from "@/utils/encryption";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { MessageAvatar } from "./message/MessageAvatar";
import { MessageContent } from "./message/MessageContent";
import { MessageStatus } from "./MessageStatus";
import { DeleteMessageDialog } from "./message/DeleteMessageDialog";

interface MessageItemProps {
  message: {
    id: string;
    content: string;
    encrypted_content: string | null;
    public_key: string | null;
    user_id: string;
    created_at: string;
    status: string;
    file_url: string | null;
    profiles: {
      username: string;
      avatar_url: string;
      last_seen: string;
    };
  };
  currentUserId: string | undefined;
  privateKey?: CryptoKey;
}

export const MessageItem = ({ message, currentUserId, privateKey }: MessageItemProps) => {
  const [decryptedContent, setDecryptedContent] = useState<string | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const isOwnMessage = message.user_id === currentUserId;
  const { toast } = useToast();

  const handleDelete = async () => {
    try {
      const { error } = await supabase
        .from('messages')
        .delete()
        .eq('id', message.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Message deleted successfully",
      });
    } catch (error) {
      console.error('Error deleting message:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete message",
      });
    }
  };

  useEffect(() => {
    const decryptMessageContent = async () => {
      if (message.encrypted_content && privateKey) {
        try {
          const decrypted = await decryptMessage(message.encrypted_content, privateKey);
          setDecryptedContent(decrypted);
        } catch (error) {
          console.error('Failed to decrypt message:', error);
          // If decryption fails, fall back to plain content
          setDecryptedContent(message.content);
        }
      } else {
        // If no encryption, use plain content
        setDecryptedContent(message.content);
      }
    };

    const getFileUrl = async () => {
      if (message.file_url) {
        try {
          const fileName = message.file_url.split('/').pop();
          if (!fileName) {
            console.error('Invalid file URL format:', message.file_url);
            return;
          }

          const { data } = supabase.storage
            .from('chat-attachments')
            .getPublicUrl(fileName);
          
          if (data?.publicUrl) {
            setFileUrl(data.publicUrl);
          } else {
            console.error('Failed to get public URL for:', fileName);
          }
        } catch (error) {
          console.error('Failed to get file URL:', error);
        }
      }
    };

    decryptMessageContent();
    getFileUrl();
  }, [message.encrypted_content, message.content, message.file_url, privateKey]);

  return (
    <div
      className={`flex items-start gap-3 group ${
        isOwnMessage ? "flex-row-reverse" : ""
      }`}
    >
      <MessageAvatar 
        avatarUrl={message.profiles?.avatar_url}
        username={message.profiles?.username}
        lastSeen={message.profiles?.last_seen}
      />
      <div className={`flex flex-col ${isOwnMessage ? "items-end" : ""}`}>
        <span className="text-sm text-muted-foreground mb-1">
          {message.profiles?.username || "Anonymous"}
        </span>
        <div className="flex items-start gap-2">
          <MessageContent 
            content={decryptedContent || "Decrypting..."}
            fileUrl={fileUrl}
            isOwnMessage={isOwnMessage}
          />
          {isOwnMessage && (
            <>
              <MessageStatus status={message.status} timestamp={message.created_at} />
              <DeleteMessageDialog onDelete={handleDelete} />
            </>
          )}
        </div>
      </div>
    </div>
  );
};
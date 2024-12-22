import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { OnlineStatus } from "./OnlineStatus";
import { MessageStatus } from "./MessageStatus";
import { FileIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { decryptMessage } from "@/utils/encryption";
import { supabase } from "@/integrations/supabase/client";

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

  useEffect(() => {
    const decryptMessageContent = async () => {
      if (message.encrypted_content && privateKey) {
        try {
          const decrypted = await decryptMessage(message.encrypted_content, privateKey);
          setDecryptedContent(decrypted);
        } catch (error) {
          console.error('Failed to decrypt message:', error);
          setDecryptedContent('Unable to decrypt message');
        }
      }
    };

    const getFileUrl = async () => {
      if (message.file_url) {
        try {
          // Extract just the filename from the full path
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
  }, [message.encrypted_content, message.file_url, privateKey]);

  const displayContent = decryptedContent || message.content;
  const isImage = fileUrl?.match(/\.(jpg|jpeg|png|gif|webp)$/i);

  return (
    <div
      className={`flex items-start gap-3 ${
        isOwnMessage ? "flex-row-reverse" : ""
      }`}
    >
      <div className="flex flex-col items-center">
        <Avatar className="mt-1">
          <AvatarImage src={message.profiles?.avatar_url} />
          <AvatarFallback>
            {message.profiles?.username?.[0]?.toUpperCase() || 'U'}
          </AvatarFallback>
        </Avatar>
        <OnlineStatus lastSeen={message.profiles?.last_seen} />
      </div>
      <div
        className={`flex flex-col ${
          isOwnMessage ? "items-end" : ""
        }`}
      >
        <span className="text-sm text-muted-foreground mb-1">
          {message.profiles?.username || "Anonymous"}
        </span>
        <div
          className={`p-3 rounded-lg ${
            isOwnMessage
              ? "bg-primary text-primary-foreground"
              : "bg-muted"
          } max-w-[80%] break-words`}
        >
          {fileUrl && (
            isImage ? (
              <img
                src={fileUrl}
                alt="Shared image"
                className="max-w-full rounded-lg mb-2 max-h-[300px] object-contain"
                onError={(e) => {
                  console.error('Image failed to load:', fileUrl);
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <a
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-blue-500 hover:text-blue-600"
              >
                <FileIcon className="h-4 w-4" />
                Download Attachment
              </a>
            )
          )}
          {displayContent}
          {isOwnMessage && (
            <MessageStatus status={message.status} timestamp={message.created_at} />
          )}
        </div>
      </div>
    </div>
  );
};
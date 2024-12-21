import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageItem } from "./MessageItem";

interface Message {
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
}

interface MessageListProps {
  messages: Message[];
  currentUserId: string | undefined;
  privateKey?: CryptoKey;
}

export const MessageList = ({ messages, currentUserId, privateKey }: MessageListProps) => (
  <ScrollArea className="h-[60vh] mb-4">
    <div className="space-y-4">
      {messages.map((message) => (
        <MessageItem
          key={message.id}
          message={message}
          currentUserId={currentUserId}
          privateKey={privateKey}
        />
      ))}
    </div>
  </ScrollArea>
);
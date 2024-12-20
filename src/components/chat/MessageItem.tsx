import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { OnlineStatus } from "./OnlineStatus";
import { MessageStatus } from "./MessageStatus";

interface MessageItemProps {
  message: {
    id: string;
    content: string;
    user_id: string;
    created_at: string;
    status: string;
    profiles: {
      username: string;
      avatar_url: string;
      last_seen: string;
    };
  };
  currentUserId: string | undefined;
}

export const MessageItem = ({ message, currentUserId }: MessageItemProps) => {
  const isOwnMessage = message.user_id === currentUserId;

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
          {message.content}
          {isOwnMessage && (
            <MessageStatus status={message.status} timestamp={message.created_at} />
          )}
        </div>
      </div>
    </div>
  );
};
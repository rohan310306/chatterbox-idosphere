import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { OnlineStatus } from "../OnlineStatus";

interface MessageAvatarProps {
  avatarUrl?: string;
  username?: string;
  lastSeen?: string;
}

export const MessageAvatar = ({ avatarUrl, username, lastSeen }: MessageAvatarProps) => (
  <div className="flex flex-col items-center">
    <Avatar className="h-8 w-8">
      <AvatarImage src={avatarUrl} />
      <AvatarFallback>{username?.[0]?.toUpperCase() || 'U'}</AvatarFallback>
    </Avatar>
    <OnlineStatus lastSeen={lastSeen} />
  </div>
);
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { OnlineStatus } from "./OnlineStatus";
import { VoiceCall } from "./VoiceCall";
import { Link } from "react-router-dom";

interface ChatHeaderProps {
  user: {
    id: string;
    username: string;
    avatar_url: string;
    is_online?: boolean;
    last_seen?: string;
  };
  currentUserId: string;
}

export const ChatHeader = ({ user, currentUserId }: ChatHeaderProps) => {
  return (
    <div className="flex items-center justify-between border-b p-4">
      <Link to={`/profile/${user.id}`} className="flex items-center gap-3">
        <Avatar>
          <AvatarImage src={user.avatar_url} />
          <AvatarFallback>{user.username?.[0]}</AvatarFallback>
        </Avatar>
        <div>
          <div className="font-semibold">{user.username}</div>
          <OnlineStatus isOnline={user.is_online} lastSeen={user.last_seen} />
        </div>
      </Link>
      <VoiceCall receiverId={user.id} currentUserId={currentUserId} />
    </div>
  );
};
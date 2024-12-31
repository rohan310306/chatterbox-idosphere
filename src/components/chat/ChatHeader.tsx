import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { OnlineStatus } from "./OnlineStatus";
import { VoiceCall } from "./VoiceCall";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

interface ChatHeaderProps {
  user: {
    id: string;
    username: string;
    avatar_url: string;
    last_seen?: string;
  };
  currentUserId: string;
  onBack?: () => void;
}

export const ChatHeader = ({ user, currentUserId, onBack }: ChatHeaderProps) => {
  return (
    <div className="flex items-center justify-between border-b p-4">
      <div className="flex items-center gap-3">
        {onBack && (
          <Button variant="ghost" size="icon" onClick={onBack} className="mr-2">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        )}
        <Link to={`/profile/${user.id}`} className="flex items-center gap-3">
          <Avatar>
            <AvatarImage src={user.avatar_url} />
            <AvatarFallback>{user.username?.[0]}</AvatarFallback>
          </Avatar>
          <div>
            <div className="font-semibold">{user.username}</div>
            <OnlineStatus userId={user.id} />
          </div>
        </Link>
      </div>
      <VoiceCall receiverId={user.id} currentUserId={currentUserId} />
    </div>
  );
};
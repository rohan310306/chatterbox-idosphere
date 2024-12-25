import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Phone, Video } from "lucide-react";
import { OnlineStatus } from "./OnlineStatus";

interface ChatHeaderProps {
  selectedUser: {
    username: string;
    avatar_url: string;
    last_seen: string;
  } | null;
  onBack?: () => void;
}

export const ChatHeader = ({ selectedUser, onBack }: ChatHeaderProps) => {
  return (
    <div className="border-b p-4 flex items-center gap-4">
      {onBack && (
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
      )}
      {selectedUser && (
        <>
          <Avatar>
            <AvatarImage src={selectedUser.avatar_url} />
            <AvatarFallback>{selectedUser.username?.[0]?.toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h2 className="font-semibold">{selectedUser.username}</h2>
            <OnlineStatus lastSeen={selectedUser.last_seen} />
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="icon">
              <Phone className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon">
              <Video className="h-5 w-5" />
            </Button>
          </div>
        </>
      )}
    </div>
  );
};
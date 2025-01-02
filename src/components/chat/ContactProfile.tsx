import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { MessageSquare } from "lucide-react";
import { OnlineStatus } from "./OnlineStatus";

interface ContactProfileProps {
  profile: {
    id: string;
    username: string | null;
    avatar_url: string | null;
    bio?: string | null;
  };
  onMessage: () => void;
}

export const ContactProfile = ({ profile, onMessage }: ContactProfileProps) => {
  return (
    <div className="p-4 bg-gradient-card neo-blur rounded-lg border border-border">
      <div className="flex items-center gap-4">
        <Avatar className="h-16 w-16">
          <AvatarImage src={profile.avatar_url ?? undefined} />
          <AvatarFallback>{profile.username?.[0]?.toUpperCase()}</AvatarFallback>
        </Avatar>
        <div>
          <h2 className="text-xl font-semibold">{profile.username}</h2>
          <OnlineStatus userId={profile.id} />
          {profile.bio && (
            <p className="text-muted-foreground mt-1">{profile.bio}</p>
          )}
          <Button 
            className="mt-2"
            onClick={onMessage}
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            Message
          </Button>
        </div>
      </div>
    </div>
  );
};
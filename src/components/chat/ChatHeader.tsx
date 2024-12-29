import { Link } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { OnlineStatus } from "./OnlineStatus";
import { Button } from "@/components/ui/button";
import { ArrowLeft, User } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface ChatHeaderProps {
  userId: string;
  onBack?: () => void;
}

export const ChatHeader = ({ userId, onBack }: ChatHeaderProps) => {
  const { data: profile } = useQuery({
    queryKey: ["profile", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (error) throw error;
      return data;
    },
  });

  if (!profile) return null;

  return (
    <div className="border-b p-4 flex items-center gap-4">
      {onBack && (
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
      )}
      <Avatar>
        <AvatarImage src={profile.avatar_url} />
        <AvatarFallback>{profile.username?.[0]}</AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <div className="font-semibold">{profile.username}</div>
        <OnlineStatus userId={userId} />
      </div>
      <Link to={`/profile/${userId}`}>
        <Button variant="ghost" size="icon">
          <User className="h-5 w-5" />
        </Button>
      </Link>
    </div>
  );
};
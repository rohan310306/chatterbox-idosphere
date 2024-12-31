import { format } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface OnlineStatusProps {
  userId: string;
}

export const OnlineStatus = ({ userId }: OnlineStatusProps) => {
  const { data: profile } = useQuery({
    queryKey: ["profile", userId, "lastSeen"],
    queryFn: async () => {
      if (!userId) return null;
      
      const { data, error } = await supabase
        .from("profiles")
        .select("last_seen, is_online")
        .eq("id", userId)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });

  if (!profile?.last_seen) return <span className="text-xs text-muted-foreground mt-1">Offline</span>;
  
  const lastSeenDate = new Date(profile.last_seen);
  const now = new Date();
  const diff = now.getTime() - lastSeenDate.getTime();
  const minutes = Math.floor(diff / 60000);
  
  let status = "Offline";
  if (profile.is_online) status = "Online";
  else if (minutes < 1) status = "Just now";
  else if (minutes < 60) status = `Last seen ${minutes} min ago`;
  else status = `Last seen ${format(lastSeenDate, 'h:mm a')}`;

  return <span className="text-xs text-muted-foreground mt-1">{status}</span>;
};
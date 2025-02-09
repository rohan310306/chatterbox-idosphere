
import { format } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

interface OnlineStatusProps {
  userId: string;
}

export const OnlineStatus = ({ userId }: OnlineStatusProps) => {
  const { user } = useAuth();

  const { data: profile } = useQuery({
    queryKey: ["profile", userId, "online-status"],
    queryFn: async () => {
      if (!userId || !user) return null;
      
      const { data, error } = await supabase
        .from("profiles")
        .select("last_seen, is_online")
        .eq("id", userId)
        .maybeSingle();

      if (error) {
        console.error("Error fetching online status:", error);
        return null;
      }
      
      return data;
    },
    enabled: !!userId && !!user,
    refetchInterval: 30000, // Refetch every 30 seconds
    staleTime: 25000, // Consider data stale after 25 seconds
  });

  if (!profile?.last_seen) {
    return (
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-gray-400" />
        <span className="text-xs text-muted-foreground">Offline</span>
      </div>
    );
  }
  
  const lastSeenDate = new Date(profile.last_seen);
  const now = new Date();
  const diff = now.getTime() - lastSeenDate.getTime();
  const minutes = Math.floor(diff / 60000);
  
  let status = "Offline";
  let indicatorColor = "bg-gray-400";
  
  if (profile.is_online) {
    status = "Online";
    indicatorColor = "bg-green-500";
  } else if (minutes < 1) {
    status = "Just now";
    indicatorColor = "bg-yellow-500";
  } else if (minutes < 60) {
    status = `${minutes}m ago`;
    indicatorColor = "bg-yellow-500";
  } else {
    status = format(lastSeenDate, 'h:mm a');
  }

  return (
    <div className="flex items-center gap-2">
      <span className={cn("h-2 w-2 rounded-full", indicatorColor)} />
      <span className="text-xs text-muted-foreground">{status}</span>
    </div>
  );
};

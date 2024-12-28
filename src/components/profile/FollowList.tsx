import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Link } from "react-router-dom";
import { FollowButton } from "./FollowButton";
import { useAuth } from "@/lib/auth";

interface FollowListProps {
  userId: string;
  type: 'followers' | 'following';
}

export const FollowList = ({ userId, type }: FollowListProps) => {
  const { user } = useAuth();
  
  const { data: follows } = useQuery({
    queryKey: ['follows', userId, type],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('follows')
        .select(`
          follower_id,
          following_id,
          profiles!follows_${type === 'followers' ? 'follower' : 'following'}_id_fkey (
            id,
            username,
            avatar_url
          )
        `)
        .eq(type === 'followers' ? 'following_id' : 'follower_id', userId);

      if (error) throw error;
      return data;
    },
  });

  return (
    <ScrollArea className="h-[300px] w-full">
      <div className="space-y-4 p-4">
        {follows?.map((follow) => {
          const profile = follow.profiles;
          return (
            <div key={profile.id} className="flex items-center justify-between">
              <Link to={`/profile/${profile.id}`} className="flex items-center gap-2">
                <Avatar>
                  <AvatarImage src={profile.avatar_url} />
                  <AvatarFallback>{profile.username?.[0]}</AvatarFallback>
                </Avatar>
                <span className="font-medium">{profile.username}</span>
              </Link>
              {user && user.id !== profile.id && (
                <FollowButton userId={profile.id} currentUserId={user.id} />
              )}
            </div>
          );
        })}
      </div>
    </ScrollArea>
  );
};
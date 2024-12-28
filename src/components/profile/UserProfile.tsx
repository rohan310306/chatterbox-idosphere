import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FollowList } from "./FollowList";
import { useAuth } from "@/lib/auth";
import { FollowButton } from "./FollowButton";

export const UserProfile = ({ profile }: { profile: any }) => {
  const { user } = useAuth();
  const { data: stats } = useQuery({
    queryKey: ["profile-stats", profile.id],
    queryFn: async () => {
      const [postsCount, followersCount, followingCount] = await Promise.all([
        supabase
          .from("posts")
          .select("id", { count: "exact" })
          .eq("user_id", profile.id)
          .then(({ count }) => count),
        supabase
          .from("follows")
          .select("id", { count: "exact" })
          .eq("following_id", profile.id)
          .then(({ count }) => count),
        supabase
          .from("follows")
          .select("id", { count: "exact" })
          .eq("follower_id", profile.id)
          .then(({ count }) => count),
      ]);
      return { postsCount, followersCount, followingCount };
    },
  });

  return (
    <div className="mb-8">
      <div className="flex items-center gap-8">
        <Avatar className="h-32 w-32">
          <AvatarImage src={profile.avatar_url} />
          <AvatarFallback>{profile.username?.[0]}</AvatarFallback>
        </Avatar>
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold">{profile.username}</h1>
            {user && user.id !== profile.id && (
              <FollowButton userId={profile.id} currentUserId={user.id} />
            )}
          </div>
          <div className="flex gap-8">
            <div>
              <div className="font-bold">{stats?.postsCount ?? 0}</div>
              <div className="text-muted-foreground">posts</div>
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="ghost" className="p-0">
                  <div>
                    <div className="font-bold">{stats?.followersCount ?? 0}</div>
                    <div className="text-muted-foreground">followers</div>
                  </div>
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Followers</DialogTitle>
                </DialogHeader>
                <FollowList userId={profile.id} type="followers" />
              </DialogContent>
            </Dialog>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="ghost" className="p-0">
                  <div>
                    <div className="font-bold">{stats?.followingCount ?? 0}</div>
                    <div className="text-muted-foreground">following</div>
                  </div>
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Following</DialogTitle>
                </DialogHeader>
                <FollowList userId={profile.id} type="following" />
              </DialogContent>
            </Dialog>
          </div>
          {profile.bio && <p>{profile.bio}</p>}
        </div>
      </div>
    </div>
  );
};
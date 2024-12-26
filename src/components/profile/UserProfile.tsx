import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const UserProfile = ({ profile }: { profile: any }) => {
  const { data: stats } = useQuery({
    queryKey: ["profile-stats", profile.id],
    queryFn: async () => {
      const [postsCount, followersCount] = await Promise.all([
        supabase
          .from("posts")
          .select("id", { count: "exact" })
          .eq("user_id", profile.id)
          .then(({ count }) => count),
        supabase
          .from("contacts")
          .select("id", { count: "exact" })
          .eq("contact_id", profile.id)
          .then(({ count }) => count),
      ]);
      return { postsCount, followersCount };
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
          <h1 className="text-2xl font-bold">{profile.username}</h1>
          <div className="flex gap-8">
            <div>
              <div className="font-bold">{stats?.postsCount ?? 0}</div>
              <div className="text-muted-foreground">posts</div>
            </div>
            <div>
              <div className="font-bold">{stats?.followersCount ?? 0}</div>
              <div className="text-muted-foreground">followers</div>
            </div>
          </div>
          {profile.bio && <p>{profile.bio}</p>}
        </div>
      </div>
    </div>
  );
};
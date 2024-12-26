import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PostGrid } from "@/components/posts/PostGrid";
import { UserProfile } from "@/components/profile/UserProfile";

const Profile = () => {
  const { userId } = useParams();

  const { data: profile } = useQuery({
    queryKey: ["profile", userId],
    queryFn: async () => {
      if (!userId) throw new Error("No user ID provided");
      
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });

  if (!userId) return <div>User ID is required</div>;

  return (
    <div className="container mx-auto py-8">
      {profile && <UserProfile profile={profile} />}
      <PostGrid userId={userId} />
    </div>
  );
};

export default Profile;
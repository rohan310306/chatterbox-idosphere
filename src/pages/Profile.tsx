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
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="container mx-auto py-8">
      {profile && <UserProfile profile={profile} />}
      <PostGrid userId={userId} />
    </div>
  );
};

export default Profile;
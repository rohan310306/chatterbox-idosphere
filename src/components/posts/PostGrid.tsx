import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PostCard } from "./PostCard";
import { CreatePostButton } from "./CreatePostButton";
import { useAuth } from "@/lib/auth";

export const PostGrid = ({ userId }: { userId?: string }) => {
  const { user } = useAuth();
  const isOwnProfile = user?.id === userId;

  const { data: posts, isLoading } = useQuery({
    queryKey: ["posts", userId],
    queryFn: async () => {
      if (!userId) throw new Error("User ID is required");

      const { data, error } = await supabase
        .from("posts")
        .select(`
          *,
          profiles!posts_user_id_fkey (username, avatar_url),
          post_likes (user_id)
        `)
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });

  if (isLoading) return <div>Loading posts...</div>;

  return (
    <div className="space-y-8">
      {isOwnProfile && <CreatePostButton />}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {posts?.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
};
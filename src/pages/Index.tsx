import { useAuth } from "@/lib/auth";
import { Navigation } from "@/components/layout/Navigation";
import { LoadingSkeleton } from "@/components/layout/LoadingSkeleton";
import { PostGrid } from "@/components/posts/PostGrid";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const Index = () => {
  const { user, loading: authLoading } = useAuth();

  const { data: posts, isLoading } = useQuery({
    queryKey: ['feed-posts'],
    queryFn: async () => {
      // First get users we follow
      const { data: following } = await supabase
        .from('follows')
        .select('following_id')
        .eq('follower_id', user?.id);

      const followingIds = following?.map(f => f.following_id) || [];
      
      // Include our own posts too
      const userIds = [...followingIds, user?.id];

      const { data } = await supabase
        .from('posts')
        .select(`
          *,
          profiles!posts_user_id_fkey (username, avatar_url),
          post_likes (user_id)
        `)
        .in('user_id', userIds)
        .order('created_at', { ascending: false })
        .limit(20);

      return data;
    },
    enabled: !!user?.id
  });

  if (authLoading || isLoading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="min-h-screen bg-gradient-snow transition-colors duration-300">
      <div className="max-w-3xl mx-auto pt-4 px-4">
        <div className="space-y-6">
          {posts?.map((post) => (
            <div key={post.id} className="bg-card rounded-lg shadow-sm">
              <PostGrid posts={[post]} />
            </div>
          ))}
        </div>
      </div>
      <Navigation />
    </div>
  );
};

export default Index;
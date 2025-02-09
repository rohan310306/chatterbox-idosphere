
import { useAuth } from "@/lib/auth";
import { Navigation } from "@/components/layout/Navigation";
import { LoadingSkeleton } from "@/components/layout/LoadingSkeleton";
import { PostGrid } from "@/components/posts/PostGrid";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { FeedHeader } from "@/components/feed/FeedHeader";
import { EmptyFeed } from "@/components/feed/EmptyFeed";
import { PostActions } from "@/components/feed/PostActions";
import { ChatDialog } from "@/components/feed/ChatDialog";
import { Loading } from "@/components/ui/loading";
import { Navigate } from "react-router-dom";

const Index = () => {
  const { user, loading: authLoading } = useAuth();
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [showChat, setShowChat] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [view, setView] = useState<'grid' | 'list'>('list');

  // If not authenticated and not loading, redirect to auth page
  if (!authLoading && !user) {
    return <Navigate to="/auth" />;
  }

  const { data: posts, isLoading, refetch, error } = useQuery({
    queryKey: ['feed-posts'],
    queryFn: async () => {
      if (!user?.id) return null;

      const { data: following, error: followingError } = await supabase
        .from('follows')
        .select('following_id')
        .eq('follower_id', user.id);

      if (followingError) {
        console.error('Error fetching following:', followingError);
        throw followingError;
      }

      const followingIds = following?.map(f => f.following_id) || [];
      const userIds = [...followingIds, user.id];

      const { data, error: postsError } = await supabase
        .from('posts')
        .select(`
          *,
          profiles!posts_user_id_fkey (username, avatar_url),
          post_likes (user_id)
        `)
        .in('user_id', userIds)
        .order('created_at', { ascending: false })
        .limit(20);

      if (postsError) {
        console.error('Error fetching posts:', postsError);
        toast({
          title: "Error loading feed",
          description: "Please try refreshing the page",
          variant: "destructive",
        });
        throw postsError;
      }

      return data;
    },
    enabled: !!user?.id,
    retry: 2,
    staleTime: 30000, // Consider data fresh for 30 seconds
  });

  const handleRefreshFeed = async () => {
    try {
      await refetch();
      toast({
        title: "Feed Refreshed! ✨",
        description: "New content has been loaded for you.",
      });
    } catch (err) {
      console.error('Error refreshing feed:', err);
      toast({
        title: "Refresh failed",
        description: "Please try again later",
        variant: "destructive",
      });
    }
  };

  const handleSelectUser = (userId: string) => {
    setSelectedUserId(userId);
    setShowChat(true);
  };

  // Show loading skeleton while authentication is being checked
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-snow flex items-center justify-center">
        <LoadingSkeleton />
      </div>
    );
  }

  // Show loading component while posts are being fetched
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-snow">
        <Navigation />
        <div className="container mx-auto py-8 flex items-center justify-center">
          <Loading />
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-snow">
        <Navigation />
        <div className="flex items-center justify-center py-12">
          <div className="text-center p-4">
            <h2 className="text-xl font-semibold mb-2">Unable to load feed</h2>
            <button
              onClick={() => refetch()}
              className="text-primary hover:text-primary/80 underline"
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-snow transition-colors duration-300">
      <div className={cn(
        "mx-auto pt-6 px-4 relative space-y-8",
        isMobile ? "max-w-full pb-20" : "max-w-4xl md:pl-24"
      )}>
        <FeedHeader
          onRefresh={handleRefreshFeed}
          onViewChange={() => setView(view === 'grid' ? 'list' : 'grid')}
          onChatOpen={() => setIsDialogOpen(true)}
          isMobile={isMobile}
        />

        <div className={cn(
          "grid gap-6",
          view === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
        )}>
          {posts?.map((post) => (
            <div 
              key={post.id} 
              className="group bg-gradient-card rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <PostGrid posts={[post]} />
              <PostActions postId={post.id} />
            </div>
          ))}
          {(!posts || posts.length === 0) && <EmptyFeed />}
        </div>
      </div>

      <ChatDialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        showChat={showChat}
        selectedUserId={selectedUserId}
        currentUserId={user?.id}
        onSelectUser={handleSelectUser}
        onBack={() => setShowChat(false)}
      />

      <Navigation />
    </div>
  );
};

export default Index;

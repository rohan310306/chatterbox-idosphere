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

const Index = () => {
  const { user, loading: authLoading } = useAuth();
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [showChat, setShowChat] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [view, setView] = useState<'grid' | 'list'>('list');

  const { data: posts, isLoading, refetch } = useQuery({
    queryKey: ['feed-posts'],
    queryFn: async () => {
      const { data: following } = await supabase
        .from('follows')
        .select('following_id')
        .eq('follower_id', user?.id);

      const followingIds = following?.map(f => f.following_id) || [];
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

  const handleRefreshFeed = async () => {
    await refetch();
    toast({
      title: "Feed Refreshed! ✨",
      description: "New content has been loaded for you.",
    });
  };

  const handleSelectUser = (userId: string) => {
    setSelectedUserId(userId);
    setShowChat(true);
  };

  if (authLoading || isLoading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-purple-100 dark:from-purple-900 dark:via-gray-900 dark:to-purple-950 transition-colors duration-300">
      <div className="max-w-4xl mx-auto pt-6 px-4 relative space-y-8">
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
              className="group bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <PostGrid posts={[post]} />
              <PostActions postId={post.id} />
            </div>
          ))}
          {posts?.length === 0 && <EmptyFeed />}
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
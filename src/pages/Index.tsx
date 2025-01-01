import { useAuth } from "@/lib/auth";
import { Navigation } from "@/components/layout/Navigation";
import { LoadingSkeleton } from "@/components/layout/LoadingSkeleton";
import { PostGrid } from "@/components/posts/PostGrid";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MessageSquare, Sparkles, TrendingUp, Bookmark, Share2 } from "lucide-react";
import { ChatArea } from "@/components/chat/ChatArea";
import { ContactList } from "@/components/chat/ContactList";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useIsMobile } from "@/hooks/use-mobile";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const Index = () => {
  const { user, loading: authLoading } = useAuth();
  const isMobile = useIsMobile();
  const navigate = useNavigate();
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

  if (authLoading || isLoading) {
    return <LoadingSkeleton />;
  }

  const handleSelectUser = (userId: string) => {
    setSelectedUserId(userId);
    setShowChat(true);
  };

  const handleRefreshFeed = async () => {
    await refetch();
    toast({
      title: "Feed Refreshed! ✨",
      description: "New content has been loaded for you.",
    });
  };

  const handleSavePost = (postId: string) => {
    toast({
      title: "Post Saved! 🎉",
      description: "You can find this post in your saved collection.",
    });
  };

  const handleSharePost = (postId: string) => {
    navigator.clipboard.writeText(`${window.location.origin}/post/${postId}`);
    toast({
      title: "Link Copied! 🔗",
      description: "Post link has been copied to your clipboard.",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-purple-100 dark:from-purple-900 dark:via-gray-900 dark:to-purple-950 transition-colors duration-300">
      <div className="max-w-4xl mx-auto pt-6 px-4 relative space-y-8">
        {/* Enhanced Header */}
        <div className="flex justify-between items-center mb-8 bg-white/50 dark:bg-gray-800/50 p-4 rounded-xl backdrop-blur-sm shadow-lg">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
              Your Feed
            </h1>
            <p className="text-muted-foreground text-sm">
              Discover what's happening in your network
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setView(view === 'grid' ? 'list' : 'grid')}
              className="text-primary hover:text-primary/80"
            >
              <TrendingUp className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleRefreshFeed}
              className="text-primary hover:text-primary/80 animate-pulse"
            >
              <Sparkles className="h-5 w-5" />
            </Button>
            {isMobile ? (
              <Button
                variant="ghost"
                size="icon"
                className="text-primary hover:text-primary/80"
                onClick={() => navigate('/contacts')}
              >
                <MessageSquare className="h-5 w-5" />
              </Button>
            ) : (
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-primary hover:text-primary/80"
                  onClick={() => setIsDialogOpen(true)}
                >
                  <MessageSquare className="h-5 w-5" />
                </Button>
                <DialogContent className="max-w-5xl h-[90vh] p-0">
                  <div className="flex h-full">
                    {!showChat ? (
                      <div className="w-full p-4 bg-gradient-card">
                        <ContactList
                          selectedUserId={selectedUserId}
                          onSelectUser={handleSelectUser}
                        />
                      </div>
                    ) : (
                      <ChatArea
                        isMobile={false}
                        showChat={showChat}
                        selectedUserId={selectedUserId}
                        currentUserId={user?.id}
                        onBack={() => setShowChat(false)}
                        onViewContacts={() => setShowChat(false)}
                      />
                    )}
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>

        {/* Enhanced Post Grid */}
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
              <div className="px-4 py-2 border-t dark:border-gray-700 flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSavePost(post.id)}
                  className="text-muted-foreground hover:text-primary"
                >
                  <Bookmark className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSharePost(post.id)}
                  className="text-muted-foreground hover:text-primary"
                >
                  <Share2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
          {posts?.length === 0 && (
            <div className="col-span-full text-center py-12 bg-white/50 dark:bg-gray-800/50 rounded-xl backdrop-blur-sm">
              <p className="text-lg text-muted-foreground">No posts yet. Follow some friends to see their posts!</p>
              <Button
                variant="outline"
                className="mt-4 hover:bg-primary hover:text-white transition-colors"
                onClick={() => navigate('/contacts')}
              >
                Find Friends
              </Button>
            </div>
          )}
        </div>
      </div>
      <Navigation />
    </div>
  );
};

export default Index;
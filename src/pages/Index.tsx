import { useAuth } from "@/lib/auth";
import { Navigation } from "@/components/layout/Navigation";
import { LoadingSkeleton } from "@/components/layout/LoadingSkeleton";
import { PostGrid } from "@/components/posts/PostGrid";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MessageSquare, Sparkles } from "lucide-react";
import { ChatArea } from "@/components/chat/ChatArea";
import { ContactList } from "@/components/chat/ContactList";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useIsMobile } from "@/hooks/use-mobile";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const { user, loading: authLoading } = useAuth();
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [showChat, setShowChat] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: posts, isLoading } = useQuery({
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

  const handleRefreshFeed = () => {
    toast({
      title: "Feed Refreshed! ✨",
      description: "New content has been loaded for you.",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-purple-100 dark:from-purple-900 dark:via-gray-900 dark:to-purple-950 transition-colors duration-300">
      <div className="max-w-3xl mx-auto pt-4 px-4 relative">
        {/* Header with Refresh Button */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
            Your Feed
          </h1>
          <div className="flex items-center gap-2">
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
                <DialogContent className="max-w-4xl h-[80vh] p-0">
                  <div className="flex h-full">
                    {!showChat ? (
                      <div className="w-full p-4">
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

        <div className="space-y-6">
          {posts?.map((post) => (
            <div 
              key={post.id} 
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <PostGrid posts={[post]} />
            </div>
          ))}
          {posts?.length === 0 && (
            <div className="text-center py-12">
              <p className="text-lg text-muted-foreground">No posts yet. Follow some friends to see their posts!</p>
            </div>
          )}
        </div>
      </div>
      <Navigation />
    </div>
  );
};

export default Index;
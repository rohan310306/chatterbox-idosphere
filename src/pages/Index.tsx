import { useAuth } from "@/lib/auth";
import { Navigation } from "@/components/layout/Navigation";
import { LoadingSkeleton } from "@/components/layout/LoadingSkeleton";
import { PostGrid } from "@/components/posts/PostGrid";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { MessageSquare } from "lucide-react";
import { ChatArea } from "@/components/chat/ChatArea";
import { ContactList } from "@/components/chat/ContactList";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useIsMobile } from "@/hooks/use-mobile";

const Index = () => {
  const { user, loading: authLoading } = useAuth();
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [showChat, setShowChat] = useState(false);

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

  const handleSelectUser = (userId: string) => {
    setSelectedUserId(userId);
    setShowChat(true);
  };

  return (
    <div className="min-h-screen bg-gradient-snow transition-colors duration-300">
      <div className="max-w-3xl mx-auto pt-4 px-4 relative">
        {/* Message Icon in top right */}
        <div className="absolute right-4 top-4 z-10">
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
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-primary hover:text-primary/80"
                >
                  <MessageSquare className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="p-0 w-[400px]">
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
              </SheetContent>
            </Sheet>
          )}
        </div>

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
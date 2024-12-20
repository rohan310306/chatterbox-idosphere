import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { UserHeader } from "@/components/chat/UserHeader";
import { MessageList } from "@/components/chat/MessageList";
import { MessageInput } from "@/components/chat/MessageInput";
import { StoryViewer } from "@/components/stories/StoryViewer";
import { StoryUploader } from "@/components/stories/StoryUploader";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { VoiceCall } from "@/components/chat/VoiceCall";

interface Message {
  id: string;
  content: string;
  user_id: string;
  created_at: string;
  status: string;
  file_url: string | null;
  profiles: {
    username: string;
    avatar_url: string;
    last_seen: string;
  };
}

const Index = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  // Update user's online status and last seen
  useEffect(() => {
    const updatePresence = async () => {
      if (user) {
        await supabase
          .from('profiles')
          .update({ 
            last_seen: new Date().toISOString(),
            is_online: true 
          })
          .eq('id', user.id);
      }
    };

    const interval = setInterval(updatePresence, 30000);
    updatePresence();

    // Set offline status when component unmounts
    return () => {
      clearInterval(interval);
      if (user) {
        supabase
          .from('profiles')
          .update({ 
            last_seen: new Date().toISOString(),
            is_online: false 
          })
          .eq('id', user.id);
      }
    };
  }, [user]);

  // Search users
  const { data: searchResults } = useQuery({
    queryKey: ['users', searchQuery],
    queryFn: async () => {
      if (!searchQuery) return [];
      const { data, error } = await supabase
        .from('profiles')
        .select('username, avatar_url, id, is_online, last_seen')
        .ilike('username', `%${searchQuery}%`)
        .limit(5);
      
      if (error) throw error;
      return data;
    },
    enabled: searchQuery.length > 0,
  });

  // Fetch messages with profile information
  const { data: messages = [] } = useQuery({
    queryKey: ['messages'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          profiles (
            username,
            avatar_url,
            last_seen
          )
        `)
        .order('created_at', { ascending: true });
      
      if (error) throw error;
      return data as Message[];
    },
  });

  // Send message mutation
  const { mutate: sendMessage } = useMutation({
    mutationFn: async ({ content, fileUrl }: { content: string; fileUrl?: string }) => {
      const { error } = await supabase
        .from('messages')
        .insert([{ 
          content, 
          user_id: user?.id, 
          status: 'sent',
          file_url: fileUrl 
        }]);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to send message",
      });
    },
  });

  // Subscribe to new messages and status updates
  useEffect(() => {
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'messages'
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['messages'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const handleSendMessage = ({ content, fileUrl }: { content: string; fileUrl?: string }) => {
    sendMessage({ content, fileUrl });
  };

  return (
    <div className="min-h-screen p-4 bg-background">
      <div className="max-w-4xl mx-auto">
        <UserHeader user={user} onSignOut={handleSignOut} />
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              type="text"
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          {searchResults && searchResults.length > 0 && (
            <div className="mt-2 p-2 bg-background border rounded-lg shadow-lg">
              {searchResults.map((profile) => (
                <div 
                  key={profile.id} 
                  className="flex items-center justify-between p-2 hover:bg-muted rounded cursor-pointer"
                  onClick={() => setSelectedUserId(profile.id)}
                >
                  <div className="flex items-center gap-2">
                    <Avatar>
                      <AvatarImage src={profile.avatar_url} />
                      <AvatarFallback>{profile.username?.[0]?.toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span>{profile.username}</span>
                      <span className="text-xs text-muted-foreground">
                        {profile.is_online ? 'Online' : `Last seen ${new Date(profile.last_seen).toLocaleString()}`}
                      </span>
                    </div>
                  </div>
                  {selectedUserId === profile.id && user && (
                    <VoiceCall receiverId={profile.id} currentUserId={user.id} />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        <StoryUploader />
        <StoryViewer />
        <div className="border rounded-lg bg-background overflow-hidden">
          <MessageList messages={messages} currentUserId={user?.id} />
          <MessageInput onSendMessage={handleSendMessage} />
        </div>
      </div>
    </div>
  );
};

export default Index;

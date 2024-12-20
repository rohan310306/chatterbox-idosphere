import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format } from "date-fns";

interface Message {
  id: string;
  content: string;
  user_id: string;
  created_at: string;
  status: string;
  profiles: {
    username: string;
    avatar_url: string;
    last_seen: string;
  };
}

const Index = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [newMessage, setNewMessage] = useState("");
  const queryClient = useQueryClient();

  // Update user's last seen
  useEffect(() => {
    const updateLastSeen = async () => {
      if (user) {
        await supabase
          .from('profiles')
          .update({ last_seen: new Date().toISOString() })
          .eq('id', user.id);
      }
    };

    const interval = setInterval(updateLastSeen, 30000); // Update every 30 seconds
    updateLastSeen(); // Initial update

    return () => clearInterval(interval);
  }, [user]);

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
    mutationFn: async (content: string) => {
      const { error } = await supabase
        .from('messages')
        .insert([{ content, user_id: user?.id, status: 'sent' }]);
      
      if (error) throw error;
    },
    onSuccess: () => {
      setNewMessage("");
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    sendMessage(newMessage);
  };

  const getOnlineStatus = (lastSeen: string | null) => {
    if (!lastSeen) return "Offline";
    const lastSeenDate = new Date(lastSeen);
    const now = new Date();
    const diff = now.getTime() - lastSeenDate.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return "Online";
    if (minutes < 60) return `Last seen ${minutes} min ago`;
    return `Last seen ${format(lastSeenDate, 'h:mm a')}`;
  };

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={user?.user_metadata?.avatar_url} />
              <AvatarFallback>{user?.email?.[0].toUpperCase()}</AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-bold">
                {user?.user_metadata?.username || user?.email}
              </h1>
            </div>
          </div>
          <Button variant="outline" onClick={handleSignOut}>
            Sign Out
          </Button>
        </div>

        <div className="border rounded-lg p-4 bg-background">
          <ScrollArea className="h-[60vh] mb-4">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex items-start gap-3 ${
                    message.user_id === user?.id ? "flex-row-reverse" : ""
                  }`}
                >
                  <div className="flex flex-col items-center">
                    <Avatar className="mt-1">
                      <AvatarImage src={message.profiles?.avatar_url} />
                      <AvatarFallback>
                        {message.profiles?.username?.[0]?.toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-xs text-muted-foreground mt-1">
                      {getOnlineStatus(message.profiles?.last_seen)}
                    </span>
                  </div>
                  <div
                    className={`flex flex-col ${
                      message.user_id === user?.id ? "items-end" : ""
                    }`}
                  >
                    <span className="text-sm text-muted-foreground mb-1">
                      {message.profiles?.username || "Anonymous"}
                    </span>
                    <div
                      className={`p-3 rounded-lg ${
                        message.user_id === user?.id
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted"
                      } max-w-[80%] break-words`}
                    >
                      {message.content}
                      <div className="flex items-center justify-end gap-1 mt-1">
                        <span className="text-xs opacity-70">
                          {format(new Date(message.created_at), 'h:mm a')}
                        </span>
                        {message.user_id === user?.id && (
                          <span className="text-xs opacity-70">
                            {message.status === 'sent' ? '✓' : '✓✓'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>

          <form onSubmit={handleSubmit} className="flex gap-2">
            <Textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message..."
              className="resize-none"
              rows={2}
            />
            <Button type="submit">Send</Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Index;
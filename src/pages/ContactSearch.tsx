import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search } from "lucide-react";
import { useLocation } from "react-router-dom";
import { Navigation } from "@/components/layout/Navigation";
import { useAuth } from "@/lib/auth";
import { ChatArea } from "@/components/chat/ChatArea";
import { ContactList } from "@/components/chat/ContactList";
import { useIsMobile } from "@/hooks/use-mobile";

const ContactSearch = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const location = useLocation();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [showChat, setShowChat] = useState(location.state?.showChat || false);

  const { data: searchResults } = useQuery({
    queryKey: ['user-search', searchQuery],
    queryFn: async () => {
      if (!searchQuery) return [];
      
      const { data } = await supabase
        .from('profiles')
        .select(`
          *,
          followers:follows!follows_following_id_fkey(follower_id)
        `)
        .neq('id', user?.id)
        .ilike('username', `%${searchQuery}%`)
        .limit(20);
      
      return data;
    },
    enabled: searchQuery.length > 0
  });

  const { data: suggestedUsers } = useQuery({
    queryKey: ['suggested-users'],
    queryFn: async () => {
      const { data } = await supabase
        .from('profiles')
        .select(`
          *,
          followers:follows!follows_following_id_fkey(follower_id)
        `)
        .neq('id', user?.id)
        .limit(10);
      
      return data;
    },
    enabled: !searchQuery
  });

  const handleSelectUser = (userId: string) => {
    setSelectedUserId(userId);
    setShowChat(true);
  };

  const handleBack = () => {
    setShowChat(false);
    setSelectedUserId(null);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <div className="flex h-[calc(100vh-4rem)]">
        <div className={`${isMobile && showChat ? 'hidden' : 'flex-1'} p-4 bg-gray-900/50`}>
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="sticky top-0 bg-gray-900/80 backdrop-blur-sm z-10 p-4 rounded-lg border border-gray-800">
              <h1 className="text-2xl font-bold mb-4 bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent">
                Contacts
              </h1>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-gray-800 border-gray-700 text-gray-100 placeholder:text-gray-500"
                />
              </div>
            </div>

            <div className="space-y-4">
              {searchQuery ? (
                <div className="space-y-2">
                  <h2 className="text-sm font-medium text-gray-400 px-2">Search Results</h2>
                  {searchResults?.map((profile) => (
                    <div 
                      key={profile.id} 
                      className="flex items-center gap-3 p-4 hover:bg-gray-800/50 rounded-lg cursor-pointer transition-colors border border-gray-800/50 backdrop-blur-sm"
                      onClick={() => handleSelectUser(profile.id)}
                    >
                      <Avatar>
                        <AvatarImage src={profile.avatar_url} />
                        <AvatarFallback className="bg-gray-700 text-gray-200">
                          {profile.username?.[0]?.toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium text-gray-200">{profile.username}</p>
                        <p className="text-sm text-gray-400">
                          {profile.followers?.length || 0} followers
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  <h2 className="text-lg font-semibold text-gray-200 px-2">Suggested for you</h2>
                  {suggestedUsers?.map((profile) => (
                    <div 
                      key={profile.id} 
                      className="flex items-center gap-3 p-4 hover:bg-gray-800/50 rounded-lg cursor-pointer transition-colors border border-gray-800/50 backdrop-blur-sm"
                      onClick={() => handleSelectUser(profile.id)}
                    >
                      <Avatar>
                        <AvatarImage src={profile.avatar_url} />
                        <AvatarFallback className="bg-gray-700 text-gray-200">
                          {profile.username?.[0]?.toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium text-gray-200">{profile.username}</p>
                        <p className="text-sm text-gray-400">
                          {profile.followers?.length || 0} followers
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {(showChat || !isMobile) && (
          <div className={`${isMobile ? 'w-full' : 'w-1/2'} border-l border-gray-800 bg-gray-900/50`}>
            <ChatArea
              isMobile={isMobile}
              showChat={showChat}
              selectedUserId={selectedUserId}
              currentUserId={user?.id}
              onBack={handleBack}
              onViewContacts={() => setShowChat(false)}
            />
          </div>
        )}
      </div>
      <Navigation />
    </div>
  );
};

export default ContactSearch;
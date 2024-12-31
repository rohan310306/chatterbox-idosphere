import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search } from "lucide-react";
import { Link } from "react-router-dom";
import { Navigation } from "@/components/layout/Navigation";
import { useAuth } from "@/lib/auth";

const ContactSearch = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const { user } = useAuth();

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

  return (
    <div className="min-h-screen bg-gradient-snow">
      <div className="max-w-3xl mx-auto pt-4 px-4">
        <div className="sticky top-0 bg-background/80 backdrop-blur-sm z-10 pb-4">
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
        </div>

        <div className="space-y-4">
          {searchQuery ? (
            searchResults?.map((profile) => (
              <Link 
                key={profile.id} 
                to={`/profile/${profile.id}`}
                className="flex items-center gap-3 p-3 hover:bg-muted rounded-lg"
              >
                <Avatar>
                  <AvatarImage src={profile.avatar_url} />
                  <AvatarFallback>{profile.username?.[0]?.toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-medium">{profile.username}</p>
                  <p className="text-sm text-muted-foreground">
                    {profile.followers?.length || 0} followers
                  </p>
                </div>
              </Link>
            ))
          ) : (
            <div className="space-y-4">
              <h2 className="font-semibold text-lg">Suggested for you</h2>
              {suggestedUsers?.map((profile) => (
                <Link 
                  key={profile.id} 
                  to={`/profile/${profile.id}`}
                  className="flex items-center gap-3 p-3 hover:bg-muted rounded-lg"
                >
                  <Avatar>
                    <AvatarImage src={profile.avatar_url} />
                    <AvatarFallback>{profile.username?.[0]?.toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-medium">{profile.username}</p>
                    <p className="text-sm text-muted-foreground">
                      {profile.followers?.length || 0} followers
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
      <Navigation />
    </div>
  );
};

export default ContactSearch;
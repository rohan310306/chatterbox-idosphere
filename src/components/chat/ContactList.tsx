import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface ContactListProps {
  onSelectUser: (userId: string) => void;
  selectedUserId: string | null;
}

export const ContactList = ({ onSelectUser, selectedUserId }: ContactListProps) => {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: contacts } = useQuery({
    queryKey: ['contacts', searchQuery],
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

  return (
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
      {contacts && contacts.length > 0 && (
        <div className="mt-2 p-2 bg-background border rounded-lg shadow-lg">
          {contacts.map((profile) => (
            <div 
              key={profile.id} 
              className="flex items-center justify-between p-2 hover:bg-muted rounded cursor-pointer"
              onClick={() => onSelectUser(profile.id)}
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
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
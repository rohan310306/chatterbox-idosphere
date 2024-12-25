import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Search, MessageSquare, Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { OnlineStatus } from "./OnlineStatus";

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

  const { data: recentChats } = useQuery({
    queryKey: ['recent-chats'],
    queryFn: async () => {
      const { data: userContacts, error: contactsError } = await supabase
        .from('contacts')
        .select('contact_id');

      if (contactsError) throw contactsError;

      const contactIds = userContacts.map(contact => contact.contact_id);

      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, username, avatar_url, last_seen')
        .in('id', contactIds)
        .limit(10);

      if (profilesError) throw profilesError;

      return profiles;
    },
  });

  return (
    <div className="space-y-4">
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

      <Tabs defaultValue="chats" className="w-full">
        <TabsList className="w-full">
          <TabsTrigger value="chats" className="flex-1">
            <MessageSquare className="h-4 w-4 mr-2" />
            Chats
          </TabsTrigger>
          <TabsTrigger value="contacts" className="flex-1">
            <Users className="h-4 w-4 mr-2" />
            Contacts
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="chats" className="mt-4">
          {recentChats?.map((profile) => (
            <div 
              key={profile.id}
              className={`flex items-center justify-between p-3 hover:bg-muted rounded-lg cursor-pointer ${
                selectedUserId === profile.id ? 'bg-muted' : ''
              }`}
              onClick={() => onSelectUser(profile.id)}
            >
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={profile.avatar_url} />
                  <AvatarFallback>{profile.username?.[0]?.toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <span className="font-medium">{profile.username}</span>
                  <OnlineStatus lastSeen={profile.last_seen} />
                </div>
              </div>
            </div>
          ))}
          {!recentChats?.length && (
            <p className="text-center text-muted-foreground">No recent chats</p>
          )}
        </TabsContent>

        <TabsContent value="contacts" className="mt-4">
          {contacts?.map((profile) => (
            <div 
              key={profile.id}
              className={`flex items-center justify-between p-3 hover:bg-muted rounded-lg cursor-pointer ${
                selectedUserId === profile.id ? 'bg-muted' : ''
              }`}
              onClick={() => onSelectUser(profile.id)}
            >
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={profile.avatar_url} />
                  <AvatarFallback>{profile.username?.[0]?.toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <span className="font-medium">{profile.username}</span>
                  <OnlineStatus lastSeen={profile.last_seen} />
                </div>
              </div>
            </div>
          ))}
          {searchQuery && contacts?.length === 0 && (
            <p className="text-center text-muted-foreground">No users found</p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};
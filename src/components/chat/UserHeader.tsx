import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "@supabase/supabase-js";
import { Pencil } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface UserHeaderProps {
  user: User | null;
  onSignOut: () => void;
}

export const UserHeader = ({ user, onSignOut }: UserHeaderProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [username, setUsername] = useState(user?.user_metadata?.username || "");
  const [bio, setBio] = useState("");
  const { toast } = useToast();

  const handleUpdateProfile = async () => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ username, bio })
        .eq('id', user?.id);

      if (error) throw error;

      await supabase.auth.updateUser({
        data: { username }
      });

      setIsEditing(false);
      toast({
        title: "Success",
        description: "Profile updated successfully!",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update profile",
      });
    }
  };

  return (
    <div className="flex flex-col gap-4 mb-8">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Avatar className="h-16 w-16">
            <AvatarImage src={user?.user_metadata?.avatar_url} />
            <AvatarFallback>{user?.email?.[0].toUpperCase()}</AvatarFallback>
          </Avatar>
          <div>
            {isEditing ? (
              <Input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username"
                className="mb-2"
              />
            ) : (
              <h1 className="text-2xl font-bold">
                {user?.user_metadata?.username || user?.email}
              </h1>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          {isEditing ? (
            <Button onClick={handleUpdateProfile}>Save</Button>
          ) : (
            <Button variant="ghost" onClick={() => setIsEditing(true)}>
              <Pencil className="h-4 w-4" />
            </Button>
          )}
          <Button variant="outline" onClick={onSignOut}>
            Sign Out
          </Button>
        </div>
      </div>
      {isEditing && (
        <Textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Write a bio..."
          className="resize-none"
        />
      )}
    </div>
  );
};
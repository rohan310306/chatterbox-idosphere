import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "@supabase/supabase-js";
import { Pencil, MapPin, Globe, Phone } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";

interface UserHeaderProps {
  user: User | null;
  onSignOut: () => void;
}

export const UserHeader = ({ user, onSignOut }: UserHeaderProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [username, setUsername] = useState(user?.user_metadata?.username || "");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [website, setWebsite] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const { toast } = useToast();

  const handleUpdateProfile = async () => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ 
          username, 
          bio,
          location,
          website,
          phone_number: phoneNumber
        })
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
      <div className="flex justify-between items-start">
        <div className="flex items-start gap-4">
          <Link to={`/profile/${user?.id}`}>
            <Avatar className="h-20 w-20">
              <AvatarImage src={user?.user_metadata?.avatar_url} />
              <AvatarFallback>{user?.email?.[0].toUpperCase()}</AvatarFallback>
            </Avatar>
          </Link>
          <div className="flex flex-col gap-1">
            {isEditing ? (
              <>
                <Input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username"
                  className="mb-2"
                />
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <Input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Location"
                  />
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <Input
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="Website"
                  />
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <Input
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="Phone Number"
                  />
                </div>
              </>
            ) : (
              <>
                <h1 className="text-2xl font-bold">
                  {user?.user_metadata?.username || user?.email}
                </h1>
                {location && (
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{location}</span>
                  </div>
                )}
                {website && (
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Globe className="h-4 w-4" />
                    <a href={website} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      {website}
                    </a>
                  </div>
                )}
                {phoneNumber && (
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    <span>{phoneNumber}</span>
                  </div>
                )}
              </>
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

export default UserHeader;

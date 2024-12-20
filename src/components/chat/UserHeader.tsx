import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "@supabase/supabase-js";

interface UserHeaderProps {
  user: User | null;
  onSignOut: () => void;
}

export const UserHeader = ({ user, onSignOut }: UserHeaderProps) => (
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
    <Button variant="outline" onClick={onSignOut}>
      Sign Out
    </Button>
  </div>
);
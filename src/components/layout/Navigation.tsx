import { Link } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Home, MessageSquare, Settings, User, Camera } from "lucide-react";

export const Navigation = () => {
  const { user } = useAuth();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-background border-t md:top-0 md:left-0 md:h-screen md:w-16 md:border-r">
      <div className="flex justify-around md:flex-col md:justify-start md:gap-4 md:p-4">
        <Link to="/">
          <Button variant="ghost" size="icon">
            <Home className="h-5 w-5" />
          </Button>
        </Link>
        <Link to="/stories">
          <Button variant="ghost" size="icon">
            <Camera className="h-5 w-5" />
          </Button>
        </Link>
        <Link to="/contacts">
          <Button variant="ghost" size="icon">
            <MessageSquare className="h-5 w-5" />
          </Button>
        </Link>
        {user && (
          <Link to={`/profile/${user.id}`}>
            <Button variant="ghost" size="icon">
              <User className="h-5 w-5" />
            </Button>
          </Link>
        )}
        <Link to="/settings">
          <Button variant="ghost" size="icon">
            <Settings className="h-5 w-5" />
          </Button>
        </Link>
      </div>
    </nav>
  );
};
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Home, MessageSquare, Settings, User, Camera, Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";
import { useIsMobile } from "@/hooks/use-mobile";

export const Navigation = () => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const isMobile = useIsMobile();
  const navigate = useNavigate();

  const handleMessageClick = () => {
    if (isMobile) {
      navigate('/contacts', { state: { showChat: true } });
    } else {
      navigate('/contacts');
    }
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-gradient-card border-t md:top-0 md:left-0 md:h-screen md:w-16 md:border-r transition-colors duration-300">
      <div className="flex justify-around md:flex-col md:justify-start md:gap-4 md:p-4">
        <Link to="/">
          <Button variant="ghost" size="icon" className="text-primary hover:text-primary/80">
            <Home className="h-5 w-5" />
          </Button>
        </Link>
        <Link to="/stories">
          <Button variant="ghost" size="icon" className="text-primary hover:text-primary/80">
            <Camera className="h-5 w-5" />
          </Button>
        </Link>
        <Button 
          variant="ghost" 
          size="icon" 
          className="text-primary hover:text-primary/80"
          onClick={handleMessageClick}
        >
          <MessageSquare className="h-5 w-5" />
        </Button>
        {user && (
          <Link to={`/profile/${user.id}`}>
            <Button variant="ghost" size="icon" className="text-primary hover:text-primary/80">
              <User className="h-5 w-5" />
            </Button>
          </Link>
        )}
        <Link to="/settings">
          <Button variant="ghost" size="icon" className="text-primary hover:text-primary/80">
            <Settings className="h-5 w-5" />
          </Button>
        </Link>
        <Button
          variant="ghost"
          size="icon"
          className="text-primary hover:text-primary/80"
          onClick={toggleTheme}
        >
          {theme === 'dark' ? (
            <Sun className="h-5 w-5" />
          ) : (
            <Moon className="h-5 w-5" />
          )}
        </Button>
      </div>
    </nav>
  );
};
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Home, MessageSquare, Settings, User, Camera, Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

export const Navigation = () => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const location = useLocation();

  const handleMessageClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isMobile) {
      // On mobile, directly navigate to contacts with chat showing
      navigate('/contacts', { state: { showChat: true, from: location.pathname } });
    } else {
      // On desktop, show chat dialog if already on contacts page
      if (location.pathname === '/contacts') {
        navigate('/contacts', { state: { showChat: true } });
      } else {
        // Otherwise navigate to contacts with chat showing
        navigate('/contacts', { state: { showChat: true, from: location.pathname } });
      }
    }
  };

  return (
    <nav className={cn(
      "fixed z-50 transition-all duration-300 backdrop-blur-md bg-gradient-card border-t md:border-r",
      isMobile ? "bottom-0 left-0 right-0" : "top-0 left-0 h-screen w-16"
    )}>
      <div className={cn(
        "flex gap-1 p-2",
        isMobile ? "justify-around" : "flex-col justify-start md:gap-4 md:p-4"
      )}>
        <Link to="/">
          <Button 
            variant="ghost" 
            size="icon" 
            className={cn(
              "text-primary hover:text-primary/80 transition-colors",
              location.pathname === "/" && "bg-primary/10"
            )}
          >
            <Home className="h-5 w-5" />
          </Button>
        </Link>
        <Link to="/stories">
          <Button 
            variant="ghost" 
            size="icon" 
            className={cn(
              "text-primary hover:text-primary/80 transition-colors",
              location.pathname === "/stories" && "bg-primary/10"
            )}
          >
            <Camera className="h-5 w-5" />
          </Button>
        </Link>
        <Button 
          variant="ghost" 
          size="icon" 
          className={cn(
            "text-primary hover:text-primary/80 transition-colors",
            location.pathname === "/contacts" && "bg-primary/10"
          )}
          onClick={handleMessageClick}
        >
          <MessageSquare className="h-5 w-5" />
        </Button>
        {user && (
          <Link to={`/profile/${user.id}`}>
            <Button 
              variant="ghost" 
              size="icon" 
              className={cn(
                "text-primary hover:text-primary/80 transition-colors",
                location.pathname.startsWith("/profile") && "bg-primary/10"
              )}
            >
              <User className="h-5 w-5" />
            </Button>
          </Link>
        )}
        <Link to="/settings">
          <Button 
            variant="ghost" 
            size="icon" 
            className={cn(
              "text-primary hover:text-primary/80 transition-colors",
              location.pathname === "/settings" && "bg-primary/10"
            )}
          >
            <Settings className="h-5 w-5" />
          </Button>
        </Link>
        <Button
          variant="ghost"
          size="icon"
          className="text-primary hover:text-primary/80 transition-colors"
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

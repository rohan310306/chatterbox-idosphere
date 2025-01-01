import { Button } from "@/components/ui/button";
import { MessageSquare, Sparkles, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface FeedHeaderProps {
  onRefresh: () => void;
  onViewChange: () => void;
  onChatOpen: () => void;
  isMobile: boolean;
}

export const FeedHeader = ({ onRefresh, onViewChange, onChatOpen, isMobile }: FeedHeaderProps) => {
  const navigate = useNavigate();

  return (
    <div className="flex justify-between items-center mb-8 bg-white/50 dark:bg-gray-800/50 p-4 rounded-xl backdrop-blur-sm shadow-lg">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
          Your Feed
        </h1>
        <p className="text-muted-foreground text-sm">
          Discover what's happening in your network
        </p>
      </div>
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onViewChange}
          className="text-primary hover:text-primary/80"
        >
          <TrendingUp className="h-5 w-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onRefresh}
          className="text-primary hover:text-primary/80 animate-pulse"
        >
          <Sparkles className="h-5 w-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="text-primary hover:text-primary/80"
          onClick={isMobile ? () => navigate('/contacts') : onChatOpen}
        >
          <MessageSquare className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
};
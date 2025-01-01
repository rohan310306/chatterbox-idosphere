import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export const EmptyFeed = () => {
  const navigate = useNavigate();
  
  return (
    <div className="col-span-full text-center py-12 bg-white/50 dark:bg-gray-800/50 rounded-xl backdrop-blur-sm">
      <p className="text-lg text-muted-foreground">No posts yet. Follow some friends to see their posts!</p>
      <Button
        variant="outline"
        className="mt-4 hover:bg-primary hover:text-white transition-colors"
        onClick={() => navigate('/contacts')}
      >
        Find Friends
      </Button>
    </div>
  );
};
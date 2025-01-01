import { Button } from "@/components/ui/button";
import { Bookmark, Share2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PostActionsProps {
  postId: string;
}

export const PostActions = ({ postId }: PostActionsProps) => {
  const { toast } = useToast();

  const handleSavePost = () => {
    toast({
      title: "Post Saved! 🎉",
      description: "You can find this post in your saved collection.",
    });
  };

  const handleSharePost = () => {
    navigator.clipboard.writeText(`${window.location.origin}/post/${postId}`);
    toast({
      title: "Link Copied! 🔗",
      description: "Post link has been copied to your clipboard.",
    });
  };

  return (
    <div className="px-4 py-2 border-t dark:border-gray-700 flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleSavePost()}
        className="text-muted-foreground hover:text-primary"
      >
        <Bookmark className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleSharePost()}
        className="text-muted-foreground hover:text-primary"
      >
        <Share2 className="h-4 w-4" />
      </Button>
    </div>
  );
};
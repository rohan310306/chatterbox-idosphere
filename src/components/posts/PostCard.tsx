import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { Heart, MessageCircle, Share2, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";

export const PostCard = ({ post }: { post: any }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isLiked, setIsLiked] = useState(
    post.post_likes?.some((like: any) => like.user_id === user?.id)
  );
  const [isSaved, setIsSaved] = useState(false);

  const handleLike = async () => {
    try {
      if (isLiked) {
        await supabase
          .from("post_likes")
          .delete()
          .match({ post_id: post.id, user_id: user?.id });
      } else {
        await supabase
          .from("post_likes")
          .insert({ post_id: post.id, user_id: user?.id });
      }
      setIsLiked(!isLiked);
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to like post",
      });
    }
  };

  const handleSave = () => {
    setIsSaved(!isSaved);
    toast({
      title: isSaved ? "Post removed from collection" : "Post saved to collection",
      description: isSaved ? "The post has been removed from your saved items" : "You can find this post in your saved collection",
    });
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({
      title: "Link copied!",
      description: "Post link has been copied to your clipboard",
    });
  };

  return (
    <div className="border rounded-lg overflow-hidden bg-card animate-fade-in">
      <div className="p-4 flex items-center justify-between">
        <Link to={`/profile/${post.profiles.id}`} className="flex items-center space-x-4">
          <Avatar className="ring-2 ring-primary/20">
            <AvatarImage src={post.profiles.avatar_url} />
            <AvatarFallback>{post.profiles.username?.[0]}</AvatarFallback>
          </Avatar>
          <span className="font-medium hover:text-primary transition-colors">
            {post.profiles.username}
          </span>
        </Link>
      </div>
      
      <div className="relative group">
        <img
          src={post.media_url}
          alt={post.caption}
          className="w-full aspect-square object-cover"
        />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:scale-110 transition-transform"
            onClick={handleLike}
          >
            <Heart className={`h-8 w-8 ${isLiked ? "fill-red-500 text-red-500" : ""}`} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:scale-110 transition-transform"
          >
            <MessageCircle className="h-8 w-8" />
          </Button>
        </div>
      </div>

      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLike}
              className={isLiked ? "text-red-500" : ""}
            >
              <Heart className={`h-6 w-6 ${isLiked ? "fill-current" : ""}`} />
            </Button>
            <Button variant="ghost" size="icon">
              <MessageCircle className="h-6 w-6" />
            </Button>
            <Button variant="ghost" size="icon" onClick={handleShare}>
              <Share2 className="h-6 w-6" />
            </Button>
          </div>
          <Button variant="ghost" size="icon" onClick={handleSave}>
            <Bookmark className={`h-6 w-6 ${isSaved ? "fill-current" : ""}`} />
          </Button>
        </div>
        
        <div className="space-y-2">
          <p className="text-sm font-medium">
            {post.post_likes?.length || 0} likes
          </p>
          <p className="text-sm">
            <Link to={`/profile/${post.profiles.id}`} className="font-medium hover:text-primary transition-colors">
              {post.profiles.username}
            </Link>{" "}
            {post.caption}
          </p>
        </div>
      </div>
    </div>
  );
};
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { Heart, MessageCircle, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/components/ui/use-toast";
import { Link } from "react-router-dom";

export const PostCard = ({ post }: { post: any }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isLiked, setIsLiked] = useState(
    post.post_likes?.some((like: any) => like.user_id === user?.id)
  );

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

  return (
    <div className="border rounded-lg overflow-hidden bg-card">
      <div className="p-4 flex items-center space-x-4">
        <Link to={`/profile/${post.profiles.id}`}>
          <Avatar>
            <AvatarImage src={post.profiles.avatar_url} />
            <AvatarFallback>{post.profiles.username?.[0]}</AvatarFallback>
          </Avatar>
        </Link>
        <Link to={`/profile/${post.profiles.id}`} className="font-medium">
          {post.profiles.username}
        </Link>
      </div>
      <img
        src={post.media_url}
        alt={post.caption}
        className="w-full aspect-square object-cover"
      />
      <div className="p-4 space-y-2">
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
          <Button variant="ghost" size="icon">
            <Share2 className="h-6 w-6" />
          </Button>
        </div>
        <p className="text-sm">
          <span className="font-medium">{post.profiles.username}</span>{" "}
          {post.caption}
        </p>
      </div>
    </div>
  );
};
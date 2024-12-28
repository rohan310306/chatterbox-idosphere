import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";

interface FollowButtonProps {
  userId: string;
  currentUserId: string;
  isFollowing: boolean;
}

export const FollowButton = ({ userId, currentUserId, isFollowing }: FollowButtonProps) => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleFollow = async () => {
    if (!currentUserId || loading) return;
    
    setLoading(true);
    try {
      if (isFollowing) {
        const { error } = await supabase
          .from('follows')
          .delete()
          .eq('follower_id', currentUserId)
          .eq('following_id', userId);
          
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('follows')
          .insert({
            follower_id: currentUserId,
            following_id: userId
          });
          
        if (error) throw error;
      }
      
      queryClient.invalidateQueries({ queryKey: ['profile', userId] });
      queryClient.invalidateQueries({ queryKey: ['follows'] });
      
      toast({
        title: isFollowing ? "Unfollowed" : "Following",
        description: isFollowing ? "You have unfollowed this user" : "You are now following this user",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update follow status",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant={isFollowing ? "outline" : "default"}
      onClick={handleFollow}
      disabled={loading || userId === currentUserId}
    >
      {isFollowing ? "Following" : "Follow"}
    </Button>
  );
};
import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { UserPlus, UserMinus } from "lucide-react";

interface FollowButtonProps {
  userId: string;
  currentUserId: string;
}

export const FollowButton = ({ userId, currentUserId }: FollowButtonProps) => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: isFollowing } = useQuery({
    queryKey: ['isFollowing', currentUserId, userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('follows')
        .select('follower_id, following_id')
        .eq('follower_id', currentUserId)
        .eq('following_id', userId)
        .maybeSingle();
      
      if (error) throw error;
      return !!data;
    },
  });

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
      
      queryClient.invalidateQueries({ queryKey: ['isFollowing'] });
      queryClient.invalidateQueries({ queryKey: ['profile-stats'] });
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
      size="sm"
    >
      {isFollowing ? (
        <>
          <UserMinus className="h-4 w-4 mr-2" />
          Following
        </>
      ) : (
        <>
          <UserPlus className="h-4 w-4 mr-2" />
          Follow
        </>
      )}
    </Button>
  );
};
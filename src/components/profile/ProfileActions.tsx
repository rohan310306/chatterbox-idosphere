import { useState } from 'react';
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { Ban, Flag, UserPlus, UserMinus } from "lucide-react";
import { FollowButton } from "./FollowButton";

interface ProfileActionsProps {
  userId: string;
  currentUserId: string;
}

export const ProfileActions = ({ userId, currentUserId }: ProfileActionsProps) => {
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [isBlocking, setIsBlocking] = useState(false);
  const { toast } = useToast();

  const handleBlock = async () => {
    try {
      setIsBlocking(true);
      const { error } = await supabase
        .from('blocked_users')
        .insert([
          { blocker_id: currentUserId, blocked_id: userId }
        ]);

      if (error) throw error;

      toast({
        title: "User blocked",
        description: "You have successfully blocked this user",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to block user",
      });
    } finally {
      setIsBlocking(false);
    }
  };

  const handleReport = async () => {
    try {
      if (!reportReason.trim()) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Please provide a reason for reporting",
        });
        return;
      }

      const { error } = await supabase
        .from('user_reports')
        .insert([
          {
            reporter_id: currentUserId,
            reported_id: userId,
            reason: reportReason.trim()
          }
        ]);

      if (error) throw error;

      setReportReason("");
      setIsReportDialogOpen(false);
      toast({
        title: "Report submitted",
        description: "Thank you for helping keep our community safe",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to submit report",
      });
    }
  };

  if (currentUserId === userId) return null;

  return (
    <div className="flex gap-2">
      <FollowButton userId={userId} currentUserId={currentUserId} />
      
      <Button
        variant="outline"
        size="sm"
        onClick={handleBlock}
        disabled={isBlocking}
      >
        <Ban className="h-4 w-4 mr-2" />
        Block
      </Button>

      <Dialog open={isReportDialogOpen} onOpenChange={setIsReportDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <Flag className="h-4 w-4 mr-2" />
            Report
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report User</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Textarea
              placeholder="Please provide details about why you're reporting this user..."
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
            />
            <Button onClick={handleReport}>Submit Report</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
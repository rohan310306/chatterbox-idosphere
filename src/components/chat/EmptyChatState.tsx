import { MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyChatStateProps {
  isMobile: boolean;
  onViewContacts: () => void;
}

export const EmptyChatState = ({ isMobile, onViewContacts }: EmptyChatStateProps) => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-muted-foreground space-y-4">
      <MessageSquare className="h-12 w-12" />
      <p>Select a contact to start chatting</p>
      {isMobile && (
        <Button onClick={onViewContacts}>
          View Contacts
        </Button>
      )}
    </div>
  );
};
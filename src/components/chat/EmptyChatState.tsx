import { MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyChatStateProps {
  isMobile: boolean;
  onViewContacts: () => void;
}

export const EmptyChatState = ({ isMobile, onViewContacts }: EmptyChatStateProps) => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-muted-foreground space-y-6 p-8 bg-gradient-snow animate-fade-in">
      <div className="relative">
        <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full"></div>
        <MessageSquare className="h-16 w-16 text-primary relative" />
      </div>
      <div className="text-center space-y-2">
        <h3 className="text-xl font-semibold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
          Start a Conversation
        </h3>
        <p className="text-sm text-muted-foreground">
          Select a contact to start chatting
        </p>
      </div>
      {isMobile && (
        <Button 
          onClick={onViewContacts}
          className="bg-gradient-to-r from-primary to-purple-500 hover:opacity-90 transition-opacity"
        >
          View Contacts
        </Button>
      )}
    </div>
  );
};
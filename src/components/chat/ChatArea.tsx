import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { ChatContainer } from "./ChatContainer";
import { VoiceCall } from "./VoiceCall";
import { EmptyChatState } from "./EmptyChatState";

interface ChatAreaProps {
  isMobile: boolean;
  showChat: boolean;
  selectedUserId: string | null;
  currentUserId: string | undefined;
  onBack: () => void;
  onViewContacts: () => void;
}

export const ChatArea = ({
  isMobile,
  showChat,
  selectedUserId,
  currentUserId,
  onBack,
  onViewContacts,
}: ChatAreaProps) => {
  return (
    <div className={`${isMobile && !showChat ? 'hidden' : 'flex'} flex-1 flex-col bg-gradient-card`}>
      {selectedUserId ? (
        <>
          {isMobile && (
            <Button
              variant="ghost"
              size="icon"
              className="m-2"
              onClick={onBack}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
          )}
          {currentUserId && (
            <VoiceCall 
              receiverId={selectedUserId} 
              currentUserId={currentUserId} 
            />
          )}
          <ChatContainer 
            currentUserId={currentUserId}
            selectedUserId={selectedUserId}
            onBack={onBack}
          />
        </>
      ) : (
        <EmptyChatState 
          isMobile={isMobile} 
          onViewContacts={onViewContacts} 
        />
      )}
    </div>
  );
};
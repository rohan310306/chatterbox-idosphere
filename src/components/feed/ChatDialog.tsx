
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ChatArea } from "@/components/chat/ChatArea";
import { ContactList } from "@/components/chat/ContactList";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { AIChatDialog } from "@/components/chat/AIChatDialog";

interface ChatDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  showChat: boolean;
  selectedUserId: string | null;
  currentUserId: string | undefined;
  onSelectUser: (userId: string) => void;
  onBack: () => void;
}

export const ChatDialog = ({
  isOpen,
  onOpenChange,
  showChat,
  selectedUserId,
  currentUserId,
  onSelectUser,
  onBack,
}: ChatDialogProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl h-[90vh] p-0 bg-gradient-card">
        <VisuallyHidden>
          <DialogTitle>Chat</DialogTitle>
        </VisuallyHidden>
        <div className="flex h-full">
          {!showChat ? (
            <div className="w-full p-4">
              <div className="flex justify-end mb-4">
                <AIChatDialog />
              </div>
              <ContactList
                selectedUserId={selectedUserId}
                onSelectUser={onSelectUser}
              />
            </div>
          ) : (
            <ChatArea
              isMobile={false}
              showChat={showChat}
              selectedUserId={selectedUserId}
              currentUserId={currentUserId}
              onBack={onBack}
              onViewContacts={onBack}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

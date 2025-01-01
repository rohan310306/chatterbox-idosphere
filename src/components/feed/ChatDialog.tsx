import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ChatArea } from "@/components/chat/ChatArea";
import { ContactList } from "@/components/chat/ContactList";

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
      <DialogContent className="max-w-5xl h-[90vh] p-0">
        <div className="flex h-full">
          {!showChat ? (
            <div className="w-full p-4 bg-gradient-card">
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
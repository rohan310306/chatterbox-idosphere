import { useState } from "react";
import { ChatHeader } from "./ChatHeader";
import { MessageList } from "./MessageList";
import { MessageInput } from "./MessageInput";
import { TicTacToe } from "../game/TicTacToe";
import { Button } from "../ui/button";
import { Gamepad2 } from "lucide-react";

interface ChatContainerProps {
  currentUserId?: string;
  selectedUserId: string;
  onBack: () => void;
}

export const ChatContainer = ({ currentUserId, selectedUserId, onBack }: ChatContainerProps) => {
  const [showGame, setShowGame] = useState(false);
  const [gameId, setGameId] = useState<string>();

  return (
    <div className="flex-1 flex flex-col h-full">
      <ChatHeader userId={selectedUserId} onBack={onBack} />
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {showGame && (
          <TicTacToe
            gameId={gameId}
            opponentId={selectedUserId}
            onClose={() => {
              setShowGame(false);
              setGameId(undefined);
            }}
          />
        )}
        <MessageList 
          messages={[]} 
          currentUserId={currentUserId} 
        />
      </div>

      <div className="p-4 border-t dark:border-gray-800">
        <div className="flex gap-2 mb-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowGame(true)}
            className="flex items-center gap-2"
          >
            <Gamepad2 className="w-4 h-4" />
            {showGame ? "Hide Game" : "Play Game"}
          </Button>
        </div>
        <MessageInput onSendMessage={() => {}} />
      </div>
    </div>
  );
};
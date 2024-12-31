import { useState } from "react";
import { ChatHeader } from "./ChatHeader";
import { MessageList } from "./MessageList";
import { MessageInput } from "./MessageInput";
import { TicTacToe } from "../game/TicTacToe";
import { Button } from "../ui/button";
import { GameController } from "lucide-react";

interface ChatContainerProps {
  userId: string;
  onBack: () => void;
}

export const ChatContainer = ({ userId, onBack }: ChatContainerProps) => {
  const [showGame, setShowGame] = useState(false);
  const [gameId, setGameId] = useState<string>();

  return (
    <div className="flex-1 flex flex-col h-full">
      <ChatHeader userId={userId} onBack={onBack} />
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {showGame && (
          <TicTacToe
            gameId={gameId}
            opponentId={userId}
            onClose={() => {
              setShowGame(false);
              setGameId(undefined);
            }}
          />
        )}
        <MessageList userId={userId} />
      </div>

      <div className="p-4 border-t dark:border-gray-800">
        <div className="flex gap-2 mb-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowGame(true)}
            className="flex items-center gap-2"
          >
            <GameController className="w-4 h-4" />
            {showGame ? "Hide Game" : "Play Game"}
          </Button>
        </div>
        <MessageInput userId={userId} />
      </div>
    </div>
  );
};
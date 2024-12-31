import { Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";

interface GameStatusProps {
  status: string;
  winnerId: string | null;
  currentUserId: string;
  currentTurn: string;
  onClose: () => void;
}

export const GameStatus = ({ status, winnerId, currentUserId, currentTurn, onClose }: GameStatusProps) => {
  return (
    <>
      <div className="text-center mb-4">
        <h3 className="text-lg font-semibold">
          {status === "completed"
            ? winnerId
              ? winnerId === currentUserId
                ? "You Won! 🎉"
                : "You Lost!"
              : "It's a Draw!"
            : currentTurn === currentUserId
            ? "Your Turn"
            : "Opponent's Turn"}
        </h3>
      </div>

      {status === "completed" && (
        <div className="flex justify-center">
          <Button
            onClick={onClose}
            className="bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white"
          >
            {winnerId ? (
              <>
                <Trophy className="w-4 h-4 mr-2" />
                {winnerId === currentUserId ? "Play Again" : "Try Again"}
              </>
            ) : (
              "New Game"
            )}
          </Button>
        </div>
      )}
    </>
  );
};
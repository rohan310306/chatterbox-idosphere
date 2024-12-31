import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { X, Circle, Trophy } from "lucide-react";

interface GameProps {
  gameId?: string;
  opponentId?: string;
  onClose: () => void;
}

export const TicTacToe = ({ gameId, opponentId, onClose }: GameProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [game, setGame] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!gameId && opponentId) {
      createGame();
    } else if (gameId) {
      loadGame();
      subscribeToGame();
    }
  }, [gameId, opponentId]);

  const createGame = async () => {
    try {
      const { data, error } = await supabase
        .from("games")
        .insert({
          player1_id: user?.id,
          player2_id: opponentId,
          current_turn: user?.id,
          status: "in_progress",
        })
        .select()
        .single();

      if (error) throw error;
      setGame(data);
      setLoading(false);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to create game",
      });
    }
  };

  const loadGame = async () => {
    try {
      const { data, error } = await supabase
        .from("games")
        .select("*")
        .eq("id", gameId)
        .single();

      if (error) throw error;
      setGame(data);
      setLoading(false);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load game",
      });
    }
  };

  const subscribeToGame = () => {
    const channel = supabase
      .channel(`game_${gameId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "games",
          filter: `id=eq.${gameId}`,
        },
        (payload) => {
          setGame(payload.new);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const makeMove = async (index: number) => {
    if (
      game.status === "completed" ||
      game.current_turn !== user?.id ||
      game.board[index]
    ) {
      return;
    }

    const newBoard = [...game.board];
    newBoard[index] = game.player1_id === user?.id ? "X" : "O";

    const winner = checkWinner(newBoard);
    const isDraw = !winner && newBoard.every((cell) => cell !== null);

    try {
      const { error } = await supabase
        .from("games")
        .update({
          board: newBoard,
          current_turn:
            game.player1_id === user?.id ? game.player2_id : game.player1_id,
          status: winner || isDraw ? "completed" : "in_progress",
          winner_id: winner
            ? game.player1_id === user?.id
              ? game.player1_id
              : game.player2_id
            : null,
        })
        .eq("id", game.id);

      if (error) throw error;
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to make move",
      });
    }
  };

  const checkWinner = (board: string[]) => {
    const lines = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];

    for (const [a, b, c] of lines) {
      if (
        board[a] &&
        board[a] === board[b] &&
        board[a] === board[c]
      ) {
        return true;
      }
    }

    return false;
  };

  if (loading) {
    return <div className="flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="p-4 bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-900 dark:to-indigo-900 rounded-lg shadow-xl">
      <div className="text-center mb-4">
        <h3 className="text-lg font-semibold">
          {game.status === "completed"
            ? game.winner_id
              ? game.winner_id === user?.id
                ? "You Won! 🎉"
                : "You Lost!"
              : "It's a Draw!"
            : game.current_turn === user?.id
            ? "Your Turn"
            : "Opponent's Turn"}
        </h3>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4">
        {game.board.map((cell: string | null, index: number) => (
          <button
            key={index}
            onClick={() => makeMove(index)}
            disabled={
              game.status === "completed" ||
              game.current_turn !== user?.id ||
              cell !== null
            }
            className={`h-20 w-20 flex items-center justify-center rounded-lg 
              ${
                cell
                  ? "bg-white dark:bg-gray-800"
                  : "bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600"
              } 
              transition-colors duration-200 shadow-md`}
          >
            {cell === "X" ? (
              <X className="w-8 h-8 text-blue-500" />
            ) : cell === "O" ? (
              <Circle className="w-8 h-8 text-red-500" />
            ) : null}
          </button>
        ))}
      </div>

      {game.status === "completed" && (
        <div className="flex justify-center">
          <Button
            onClick={onClose}
            className="bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white"
          >
            {game.winner_id ? (
              <>
                <Trophy className="w-4 h-4 mr-2" />
                {game.winner_id === user?.id ? "Play Again" : "Try Again"}
              </>
            ) : (
              "New Game"
            )}
          </Button>
        </div>
      )}
    </div>
  );
};
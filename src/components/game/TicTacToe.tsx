import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { GameBoard } from "./GameBoard";
import { GameStatus } from "./GameStatus";

interface TicTacToeProps {
  gameId?: string;
  opponentId?: string;
  onClose: () => void;
}

export const TicTacToe = ({ gameId, opponentId, onClose }: TicTacToeProps) => {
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
          board: Array(9).fill(null)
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
        .select()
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
    if (!user?.id || !game) return;

    const newBoard = [...game.board];
    newBoard[index] = game.player1_id === user.id ? "X" : "O";

    const winner = checkWinner(newBoard);
    const isDraw = !winner && newBoard.every((cell) => cell !== null);

    try {
      const { error } = await supabase
        .from("games")
        .update({
          board: newBoard,
          current_turn:
            game.player1_id === user.id ? game.player2_id : game.player1_id,
          status: winner || isDraw ? "completed" : "in_progress",
          winner_id: winner
            ? game.player1_id === user.id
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
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return true;
      }
    }

    return false;
  };

  const isMovePossible = (index: number) => {
    if (!user?.id || !game) return true;
    return (
      game.status === "completed" ||
      game.current_turn !== user.id ||
      game.board[index] !== null
    );
  };

  if (loading) {
    return <div className="flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="p-4 bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-900 dark:to-indigo-900 rounded-lg shadow-xl">
      <GameStatus
        status={game.status}
        winnerId={game.winner_id}
        currentUserId={user?.id}
        currentTurn={game.current_turn}
        onClose={onClose}
      />
      
      <GameBoard
        board={game.board}
        onMove={makeMove}
        isDisabled={isMovePossible}
      />
    </div>
  );
};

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
  const [channel, setChannel] = useState<any>(null);

  useEffect(() => {
    if (!gameId && opponentId) {
      createGame();
    } else if (gameId) {
      loadGame();
    }

    return () => {
      if (channel) {
        channel.unsubscribe();
      }
    };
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
          board: Array(9).fill(null),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) throw error;
      
      setGame(data);
      setLoading(false);
      subscribeToGame(data.id);
      
      toast({
        title: "Game created",
        description: "Game started successfully!",
      });
    } catch (error) {
      console.error('Error creating game:', error);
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
      subscribeToGame(gameId);
    } catch (error) {
      console.error('Error loading game:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load game",
      });
    }
  };

  const subscribeToGame = (id: string) => {
    console.log('Subscribing to game:', id);
    
    const newChannel = supabase
      .channel(`game_${id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'games',
          filter: `id=eq.${id}`,
        },
        (payload) => {
          console.log('Game updated:', payload);
          setGame(payload.new);
        }
      )
      .subscribe((status) => {
        console.log('Subscription status:', status);
        if (status === 'SUBSCRIBED') {
          toast({
            title: "Connected",
            description: "Real-time updates enabled",
          });
        }
      });

    setChannel(newChannel);
  };

  const makeMove = async (index: number) => {
    if (!user?.id || !game) return;

    // Check if it's the player's turn
    if (game.current_turn !== user.id) {
      toast({
        variant: "destructive",
        title: "Not your turn",
        description: "Please wait for your opponent",
      });
      return;
    }

    // Check if the cell is already occupied
    if (game.board[index] !== null) {
      toast({
        variant: "destructive",
        title: "Invalid move",
        description: "This cell is already occupied",
      });
      return;
    }

    const newBoard = [...game.board];
    newBoard[index] = game.player1_id === user.id ? "X" : "O";

    const winner = checkWinner(newBoard);
    const isDraw = !winner && newBoard.every((cell) => cell !== null);

    try {
      const { error } = await supabase
        .from("games")
        .update({
          board: newBoard,
          current_turn: game.player1_id === user.id ? game.player2_id : game.player1_id,
          status: winner || isDraw ? "completed" : "in_progress",
          winner_id: winner ? user.id : null,
          updated_at: new Date().toISOString()
        })
        .eq("id", game.id);

      if (error) throw error;

      // Don't need to setGame here as the subscription will handle it
    } catch (error) {
      console.error('Error making move:', error);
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
    <div className="p-4 bg-gradient-card rounded-lg shadow-lg">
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

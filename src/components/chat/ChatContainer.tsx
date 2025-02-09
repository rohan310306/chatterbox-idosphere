
import { useState } from "react";
import { ChatHeader } from "./ChatHeader";
import { ChatMessages } from "./ChatMessages";
import { TicTacToe } from "../game/TicTacToe";
import { Button } from "../ui/button";
import { Gamepad2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Loading } from "@/components/ui/loading";

interface ChatContainerProps {
  currentUserId?: string;
  selectedUserId: string;
  onBack: () => void;
}

export const ChatContainer = ({ currentUserId, selectedUserId, onBack }: ChatContainerProps) => {
  const [showGame, setShowGame] = useState(false);
  const [gameId, setGameId] = useState<string>();
  const [privateKey, setPrivateKey] = useState<CryptoKey>();

  const { data: selectedUser, isLoading } = useQuery({
    queryKey: ['user', selectedUserId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, avatar_url, last_seen')
        .eq('id', selectedUserId)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!selectedUserId,
  });

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loading />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      {selectedUser && (
        <ChatHeader 
          user={selectedUser} 
          currentUserId={currentUserId || ''} 
          onBack={onBack} 
        />
      )}
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {showGame && (
          <div className="bg-gradient-card rounded-lg p-4 shadow-lg mb-4">
            <TicTacToe
              gameId={gameId}
              opponentId={selectedUserId}
              onClose={() => {
                setShowGame(false);
                setGameId(undefined);
              }}
            />
          </div>
        )}
        {currentUserId && (
          <ChatMessages 
            currentUserId={currentUserId}
            selectedUserId={selectedUserId}
            onPrivateKeyGenerated={setPrivateKey}
          />
        )}
      </div>

      <div className="p-4 border-t dark:border-gray-800 bg-gradient-card/50">
        <div className="flex gap-2 mb-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowGame(true)}
            className="flex items-center gap-2 hover:bg-primary/10"
          >
            <Gamepad2 className="w-4 h-4" />
            {showGame ? "Hide Game" : "Play Game"}
          </Button>
        </div>
      </div>
    </div>
  );
};

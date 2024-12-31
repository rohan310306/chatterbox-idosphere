import { X, Circle } from "lucide-react";

interface GameBoardProps {
  board: (string | null)[];
  onMove: (index: number) => void;
  isDisabled: (index: number) => boolean;
}

export const GameBoard = ({ board, onMove, isDisabled }: GameBoardProps) => {
  return (
    <div className="grid grid-cols-3 gap-2 mb-4">
      {board.map((cell: string | null, index: number) => (
        <button
          key={index}
          onClick={() => onMove(index)}
          disabled={isDisabled(index)}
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
  );
};
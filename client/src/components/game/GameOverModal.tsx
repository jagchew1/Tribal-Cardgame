import { Button } from '@/components/ui/button';
import { Trophy, Skull, RotateCcw, Home } from 'lucide-react';

interface GameOverModalProps {
  winner: 1 | 2;
  currentPlayer: 1 | 2;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

export default function GameOverModal({
  winner,
  currentPlayer,
  onPlayAgain,
  onMainMenu,
}: GameOverModalProps) {
  const isWinner = winner === currentPlayer;

  return (
    <div 
      data-testid="game-over-modal"
      className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50"
    >
      <div className="flex flex-col items-center gap-8 p-12 rounded-2xl bg-gradient-to-b from-slate-800 to-slate-900 border-2 border-slate-600 shadow-2xl">
        <div className={isWinner 
          ? 'w-24 h-24 rounded-full bg-amber-600 flex items-center justify-center animate-bounce'
          : 'w-24 h-24 rounded-full bg-slate-700 flex items-center justify-center'
        }>
          {isWinner ? (
            <Trophy className="w-12 h-12 text-amber-200" />
          ) : (
            <Skull className="w-12 h-12 text-slate-400" />
          )}
        </div>
        
        <div className="text-center">
          <h2 className={`font-display text-5xl font-bold mb-2 ${isWinner ? 'text-amber-400' : 'text-slate-400'}`}>
            {isWinner ? 'VICTORY!' : 'DEFEAT'}
          </h2>
          <p className="text-slate-400">
            Player {winner} wins the match
          </p>
        </div>
        
        <div className="flex gap-4">
          <Button 
            onClick={onPlayAgain}
            data-testid="button-play-again"
            className="gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Play Again
          </Button>
          <Button 
            variant="outline"
            onClick={onMainMenu}
            data-testid="button-main-menu"
            className="gap-2"
          >
            <Home className="w-4 h-4" />
            Main Menu
          </Button>
        </div>
      </div>
    </div>
  );
}

import { cn } from '@/lib/utils';
import { Clock } from 'lucide-react';

interface TurnIndicatorProps {
  isYourTurn: boolean;
  turnNumber: number;
}

export default function TurnIndicator({ isYourTurn, turnNumber }: TurnIndicatorProps) {
  return (
    <div 
      data-testid="turn-indicator"
      className={cn(
        'flex items-center gap-4 px-6 py-3 rounded-xl',
        isYourTurn 
          ? 'bg-green-900/50 border-2 border-green-500' 
          : 'bg-red-900/50 border-2 border-red-500'
      )}
    >
      <Clock className={cn(
        'w-5 h-5',
        isYourTurn ? 'text-green-400' : 'text-red-400'
      )} />
      <span className={cn(
        'font-game text-xl font-bold',
        isYourTurn ? 'text-green-400' : 'text-red-400'
      )}>
        {isYourTurn ? "Your Turn" : "Opponent's Turn"}
      </span>
      <div className="text-slate-400 text-sm">
        Turn {turnNumber}
      </div>
    </div>
  );
}

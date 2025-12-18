import { cn } from '@/lib/utils';
import { Coins } from 'lucide-react';

interface GoldDisplayProps {
  current: number;
  max: number;
  isCurrentPlayer: boolean;
}

export default function GoldDisplay({ current, max, isCurrentPlayer }: GoldDisplayProps) {
  return (
    <div 
      data-testid="gold-display"
      className={cn(
        'flex items-center gap-2 px-4 py-2 rounded-lg',
        isCurrentPlayer ? 'bg-amber-900/50 border border-amber-600' : 'bg-slate-800/50 border border-slate-600'
      )}
    >
      <Coins className={cn(
        'w-6 h-6',
        isCurrentPlayer ? 'text-amber-400' : 'text-slate-400'
      )} />
      <div className="flex items-baseline gap-1">
        <span className={cn(
          'font-game text-3xl font-bold',
          isCurrentPlayer ? 'text-amber-400' : 'text-slate-400'
        )}>
          {current}
        </span>
        <span className="text-muted-foreground">/ {max}</span>
      </div>
      
      <div className="flex gap-1 ml-2">
        {Array.from({ length: max }).map((_, i) => (
          <div
            key={i}
            className={cn(
              'w-3 h-3 rounded-full border',
              i < current 
                ? 'bg-amber-500 border-amber-400' 
                : 'bg-slate-700 border-slate-600'
            )}
          />
        ))}
      </div>
    </div>
  );
}

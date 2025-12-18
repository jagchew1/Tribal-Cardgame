import { cn } from '@/lib/utils';
import { Heart, User } from 'lucide-react';

interface HeroPortraitProps {
  playerNumber: 1 | 2;
  health: number;
  maxHealth: number;
  isCurrentPlayer: boolean;
  isTargetable?: boolean;
  onClick?: () => void;
}

export default function HeroPortrait({
  playerNumber,
  health,
  maxHealth,
  isCurrentPlayer,
  isTargetable = false,
  onClick,
}: HeroPortraitProps) {
  const healthPercent = (health / maxHealth) * 100;
  const isDamaged = health < maxHealth;
  const isCritical = health <= maxHealth * 0.3;

  return (
    <div
      onClick={onClick}
      data-testid={`hero-player-${playerNumber}`}
      className={cn(
        'relative flex flex-col items-center gap-2 p-3 rounded-xl transition-all',
        isCurrentPlayer && 'ring-2 ring-yellow-400',
        isTargetable && 'ring-2 ring-red-400 cursor-pointer animate-pulse',
        onClick && 'cursor-pointer hover:scale-105'
      )}
    >
      <div className={cn(
        'relative w-16 h-16 rounded-full border-4 flex items-center justify-center',
        playerNumber === 1 
          ? 'bg-gradient-to-br from-blue-600 to-blue-800 border-blue-400' 
          : 'bg-gradient-to-br from-red-600 to-red-800 border-red-400'
      )}>
        <User className="w-8 h-8 text-white" />
        
        <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-slate-800 border-2 border-slate-600 flex items-center justify-center text-xs font-bold text-white">
          P{playerNumber}
        </div>
      </div>
      
      <div className="flex items-center gap-1">
        <Heart className={cn(
          'w-5 h-5',
          isCritical ? 'text-red-500 animate-pulse' : 'text-red-400'
        )} />
        <span className={cn(
          'font-game text-2xl font-bold',
          isCritical ? 'text-red-400' : isDamaged ? 'text-yellow-400' : 'text-white'
        )}>
          {health}
        </span>
        <span className="text-muted-foreground text-sm">/{maxHealth}</span>
      </div>
      
      <div className="w-20 h-2 bg-slate-700 rounded-full overflow-hidden">
        <div 
          className={cn(
            'h-full transition-all duration-300',
            isCritical ? 'bg-red-500' : isDamaged ? 'bg-yellow-500' : 'bg-green-500'
          )}
          style={{ width: `${healthPercent}%` }}
        />
      </div>
    </div>
  );
}

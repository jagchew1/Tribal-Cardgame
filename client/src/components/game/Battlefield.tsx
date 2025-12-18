import { cn } from '@/lib/utils';
import { MinionInstance } from './gameData';
import MinionCard from './MinionCard';

interface BattlefieldProps {
  minions: MinionInstance[];
  isCurrentPlayer: boolean;
  selectedMinion: string | null;
  attackTargets: string[];
  onMinionClick: (instanceId: string) => void;
  onEmptySlotClick?: () => void;
}

const MAX_MINIONS = 7;

export default function Battlefield({
  minions,
  isCurrentPlayer,
  selectedMinion,
  attackTargets,
  onMinionClick,
  onEmptySlotClick,
}: BattlefieldProps) {
  const emptySlots = MAX_MINIONS - minions.length;

  return (
    <div 
      data-testid="battlefield"
      className={cn(
        'flex items-center justify-center gap-3 p-4 min-h-48 rounded-xl',
        isCurrentPlayer 
          ? 'bg-gradient-to-t from-blue-950/30 to-transparent' 
          : 'bg-gradient-to-b from-red-950/30 to-transparent'
      )}
    >
      {minions.map((minion) => (
        <MinionCard
          key={minion.instanceId}
          card={minion}
          size="battlefield"
          selected={selectedMinion === minion.instanceId}
          canAttack={isCurrentPlayer && minion.canAttack && !minion.justPlayed}
          isTarget={attackTargets.includes(minion.instanceId)}
          onClick={() => onMinionClick(minion.instanceId)}
        />
      ))}
      
      {isCurrentPlayer && emptySlots > 0 && (
        <div
          onClick={onEmptySlotClick}
          data-testid="empty-battlefield-slot"
          className={cn(
            'w-28 h-40 rounded-xl border-2 border-dashed border-slate-600',
            'flex items-center justify-center text-slate-500 text-sm',
            'transition-colors hover:border-slate-400 hover:text-slate-400 cursor-pointer'
          )}
        >
          Drop card
        </div>
      )}
      
      {minions.length === 0 && !isCurrentPlayer && (
        <div className="text-slate-500 text-sm italic">No minions</div>
      )}
    </div>
  );
}

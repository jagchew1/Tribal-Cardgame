import { cn } from '@/lib/utils';
import { CardData, MinionInstance, TRIBE_COLORS, TRIBE_NAMES, Tribe, TRIBE_STRENGTHS } from './gameData';
import { Sword, Shield, Coins, Sprout } from 'lucide-react';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';

interface MinionCardProps {
  card: CardData | MinionInstance;
  size?: 'hand' | 'battlefield';
  disabled?: boolean;
  selected?: boolean;
  canAttack?: boolean;
  isTarget?: boolean;
  onClick?: () => void;
}

function isMinionInstance(card: CardData | MinionInstance): card is MinionInstance {
  return 'instanceId' in card;
}

export default function MinionCard({
  card,
  size = 'hand',
  disabled = false,
  selected = false,
  canAttack = false,
  isTarget = false,
  onClick,
}: MinionCardProps) {
  const colors = TRIBE_COLORS[card.tribe];
  const isInstance = isMinionInstance(card);
  const currentDefense = isInstance ? card.currentDefense : card.defense;
  const damaged = isInstance && card.currentDefense < card.defense;
  const isSeed = card.id === 'seed';
  
  const sizeClasses = size === 'hand' 
    ? 'w-36 h-52' 
    : 'w-28 h-40';
  
  const statSize = size === 'hand' ? 'text-xl' : 'text-lg';
  const nameSize = size === 'hand' ? 'text-sm' : 'text-xs';

  const hoverText = isSeed
    ? 'Seed: Enables forest growth (+1/+1) at end of turn.'
    : TRIBE_STRENGTHS[card.tribe];

  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <div
          onClick={disabled ? undefined : onClick}
          data-testid={`card-${card.id}`}
          className={cn(
            'relative rounded-xl border-2 overflow-hidden transition-all duration-200 cursor-pointer select-none',
            sizeClasses,
            colors.border,
            disabled && 'opacity-50 grayscale cursor-not-allowed',
            selected && 'ring-4 ring-yellow-400 scale-105 z-10',
            canAttack && !selected && 'ring-2 ring-green-400 animate-pulse',
            isTarget && 'ring-2 ring-red-400',
            !disabled && !selected && 'hover:scale-105 hover:z-10'
          )}
        >
      <div className={cn('absolute inset-0 bg-gradient-to-b', colors.bg)} />
      
      <div className="absolute top-1 left-1 w-8 h-8 rounded-full bg-amber-600 border-2 border-amber-400 flex items-center justify-center shadow-lg z-10">
        <span className="font-game font-bold text-white text-lg">{card.cost}</span>
      </div>
      
      <div className={cn('absolute top-1 right-1 px-2 py-0.5 rounded text-xs font-game uppercase tracking-wide', colors.accent)}>
        {TRIBE_NAMES[card.tribe]}
      </div>
      
      <div className="relative h-24 mt-8 mx-2 rounded-lg overflow-hidden border border-white/20">
        {isSeed ? (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-800 to-green-900">
            <Sprout className="w-10 h-10 text-emerald-300" />
          </div>
        ) : (
          <img 
            src={card.image} 
            alt={card.name}
            className="w-full h-full object-cover"
          />
        )}
      </div>
      
      <div className={cn(
        'relative px-2 py-1 text-center font-display font-bold text-white truncate',
        nameSize
      )}>
        {card.name}
      </div>
      
      <div className="absolute bottom-1 left-0 right-0 flex justify-between px-2">
        <div className="w-10 h-10 rounded-full bg-red-700 border-2 border-red-500 flex items-center justify-center shadow-lg">
          <Sword className="w-3 h-3 text-white absolute -top-0.5 -right-0.5" />
          <span className={cn('font-game font-bold text-white', statSize)}>{card.attack}</span>
        </div>
        
        <div className="w-10 h-10 rounded-full bg-blue-700 border-2 border-blue-500 flex items-center justify-center shadow-lg">
          <Shield className="w-3 h-3 text-white absolute -top-0.5 -right-0.5" />
          <span className={cn(
            'font-game font-bold',
            statSize,
            damaged ? 'text-red-300' : 'text-white'
          )}>
            {currentDefense}
          </span>
        </div>
      </div>
        </div>
      </HoverCardTrigger>
      <HoverCardContent>
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded bg-slate-800 flex items-center justify-center">
            {isSeed ? (
              <Sprout className="w-5 h-5 text-emerald-300" />
            ) : (
              <img src={card.image} alt={card.name} className="w-8 h-8 object-cover rounded" />
            )}
          </div>
          <div className="flex-1">
            <div className="font-display text-sm text-white">{TRIBE_NAMES[card.tribe]}</div>
            <div className="text-xs text-slate-300">{hoverText}</div>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}

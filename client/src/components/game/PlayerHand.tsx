import { cn } from '@/lib/utils';
import { CardData } from './gameData';
import MinionCard from './MinionCard';

interface PlayerHandProps {
  cards: CardData[];
  currentGold: number;
  isCurrentPlayer: boolean;
  selectedCard: string | null;
  onCardClick: (cardId: string) => void;
  hidden?: boolean;
}

export default function PlayerHand({
  cards,
  currentGold,
  isCurrentPlayer,
  selectedCard,
  onCardClick,
  hidden = false,
}: PlayerHandProps) {
  if (hidden) {
    return (
      <div 
        data-testid="opponent-hand"
        className="flex items-center justify-center gap-2 p-4"
      >
        {cards.map((_, index) => (
          <div
            key={index}
            className="w-24 h-32 rounded-xl bg-gradient-to-br from-slate-700 to-slate-900 border-2 border-slate-600 flex items-center justify-center"
          >
            <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-slate-500 flex items-center justify-center text-2xl">
              ?
            </div>
          </div>
        ))}
        <span className="text-slate-500 ml-2 text-sm">{cards.length} cards</span>
      </div>
    );
  }

  return (
    <div 
      data-testid="player-hand"
      className="flex items-end justify-center gap-2 p-4"
    >
      {cards.map((card, index) => {
        const canAfford = card.cost <= currentGold;
        const isSelected = selectedCard === card.id;
        
        return (
          <div
            key={`${card.id}-${index}`}
            className={cn(
              'transition-transform',
              isSelected && '-translate-y-4'
            )}
          >
            <MinionCard
              card={card}
              size="hand"
              disabled={!isCurrentPlayer || !canAfford}
              selected={isSelected}
              onClick={() => onCardClick(card.id)}
            />
          </div>
        );
      })}
      
      {cards.length === 0 && (
        <div className="text-slate-500 text-sm italic py-20">No cards in hand</div>
      )}
    </div>
  );
}

import { useState } from 'react';
import PlayerHand from '../game/PlayerHand';
import { CARD_DEFINITIONS } from '../game/gameData';

export default function PlayerHandExample() {
  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  
  const handCards = [
    CARD_DEFINITIONS[0],
    CARD_DEFINITIONS[5],
    CARD_DEFINITIONS[11],
    CARD_DEFINITIONS[3],
  ];

  const opponentCards = [
    CARD_DEFINITIONS[1],
    CARD_DEFINITIONS[2],
    CARD_DEFINITIONS[3],
  ];

  return (
    <div className="flex flex-col gap-4 bg-slate-900">
      <div className="text-center text-slate-400 text-sm">Opponent's Hand (Hidden)</div>
      <PlayerHand
        cards={opponentCards}
        currentGold={5}
        isCurrentPlayer={false}
        selectedCard={null}
        onCardClick={() => {}}
        hidden
      />
      
      <div className="h-px bg-slate-700" />
      
      <div className="text-center text-slate-400 text-sm">Your Hand (3 Gold Available)</div>
      <PlayerHand
        cards={handCards}
        currentGold={3}
        isCurrentPlayer={true}
        selectedCard={selectedCard}
        onCardClick={(id) => setSelectedCard(selectedCard === id ? null : id)}
      />
    </div>
  );
}

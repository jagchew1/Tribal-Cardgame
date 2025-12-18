import { useState } from 'react';
import Battlefield from '../game/Battlefield';
import { CARD_DEFINITIONS, MinionInstance } from '../game/gameData';

export default function BattlefieldExample() {
  const [selected, setSelected] = useState<string | null>(null);

  const mockMinions: MinionInstance[] = [
    { ...CARD_DEFINITIONS[0], instanceId: 'p1-1', currentDefense: 2, canAttack: true, justPlayed: false },
    { ...CARD_DEFINITIONS[2], instanceId: 'p1-2', currentDefense: 1, canAttack: false, justPlayed: true },
  ];

  const enemyMinions: MinionInstance[] = [
    { ...CARD_DEFINITIONS[10], instanceId: 'p2-1', currentDefense: 3, canAttack: false, justPlayed: false },
    { ...CARD_DEFINITIONS[12], instanceId: 'p2-2', currentDefense: 1, canAttack: false, justPlayed: false },
  ];

  return (
    <div className="flex flex-col gap-4 p-4 bg-slate-900">
      <div className="text-center text-slate-400 text-sm">Opponent's Battlefield</div>
      <Battlefield
        minions={enemyMinions}
        isCurrentPlayer={false}
        selectedMinion={null}
        attackTargets={selected ? ['p2-1', 'p2-2'] : []}
        onMinionClick={(id) => console.log('Attack target:', id)}
      />
      
      <div className="h-px bg-slate-700" />
      
      <div className="text-center text-slate-400 text-sm">Your Battlefield</div>
      <Battlefield
        minions={mockMinions}
        isCurrentPlayer={true}
        selectedMinion={selected}
        attackTargets={[]}
        onMinionClick={(id) => setSelected(selected === id ? null : id)}
        onEmptySlotClick={() => console.log('Empty slot clicked')}
      />
    </div>
  );
}

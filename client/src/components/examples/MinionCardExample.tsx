import MinionCard from '../game/MinionCard';
import { CARD_DEFINITIONS } from '../game/gameData';

export default function MinionCardExample() {
  const alienCard = CARD_DEFINITIONS.find(c => c.id === 'cosmic-horror')!;
  const forestCard = CARD_DEFINITIONS.find(c => c.id === 'ancient-owl')!;
  const robotCard = CARD_DEFINITIONS.find(c => c.id === 'tank-mech')!;

  return (
    <div className="flex flex-wrap gap-4 items-center justify-center p-4 bg-slate-900">
      <MinionCard card={alienCard} size="hand" onClick={() => console.log('Clicked alien')} />
      <MinionCard card={forestCard} size="hand" selected onClick={() => console.log('Clicked forest')} />
      <MinionCard card={robotCard} size="hand" canAttack onClick={() => console.log('Clicked robot')} />
      <MinionCard card={CARD_DEFINITIONS[0]} size="hand" disabled />
    </div>
  );
}

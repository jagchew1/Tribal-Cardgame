import GoldDisplay from '../game/GoldDisplay';

export default function GoldDisplayExample() {
  return (
    <div className="flex flex-col gap-4 items-center justify-center p-8 bg-slate-900">
      <GoldDisplay current={5} max={7} isCurrentPlayer={true} />
      <GoldDisplay current={3} max={10} isCurrentPlayer={false} />
    </div>
  );
}

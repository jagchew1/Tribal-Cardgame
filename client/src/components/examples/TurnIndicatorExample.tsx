import TurnIndicator from '../game/TurnIndicator';

export default function TurnIndicatorExample() {
  return (
    <div className="flex flex-col gap-4 items-center justify-center p-8 bg-slate-900">
      <TurnIndicator isYourTurn={true} turnNumber={5} />
      <TurnIndicator isYourTurn={false} turnNumber={6} />
    </div>
  );
}

import HeroPortrait from '../game/HeroPortrait';

export default function HeroPortraitExample() {
  return (
    <div className="flex gap-8 items-center justify-center p-8 bg-slate-900">
      <HeroPortrait 
        playerNumber={1} 
        health={30} 
        maxHealth={30} 
        isCurrentPlayer={true}
        onClick={() => console.log('Clicked P1 hero')}
      />
      <HeroPortrait 
        playerNumber={2} 
        health={18} 
        maxHealth={30} 
        isCurrentPlayer={false}
        isTargetable
        onClick={() => console.log('Clicked P2 hero')}
      />
      <HeroPortrait 
        playerNumber={1} 
        health={5} 
        maxHealth={30} 
        isCurrentPlayer={false}
      />
    </div>
  );
}

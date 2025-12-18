import { useState } from 'react';
import { Button } from '@/components/ui/button';
import GameOverModal from '../game/GameOverModal';

export default function GameOverModalExample() {
  const [showWin, setShowWin] = useState(false);
  const [showLose, setShowLose] = useState(false);

  return (
    <div className="flex gap-4 items-center justify-center p-8 bg-slate-900">
      <Button onClick={() => setShowWin(true)}>Show Victory</Button>
      <Button variant="secondary" onClick={() => setShowLose(true)}>Show Defeat</Button>
      
      {showWin && (
        <GameOverModal
          winner={1}
          currentPlayer={1}
          onPlayAgain={() => setShowWin(false)}
          onMainMenu={() => setShowWin(false)}
        />
      )}
      
      {showLose && (
        <GameOverModal
          winner={2}
          currentPlayer={1}
          onPlayAgain={() => setShowLose(false)}
          onMainMenu={() => setShowLose(false)}
        />
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CARD_DEFINITIONS, TRIBE_COLORS, TRIBE_NAMES, Tribe } from '@/components/game/gameData';
import MinionCard from '@/components/game/MinionCard';
import GameBoard from '@/components/game/GameBoard';
import MultiplayerGameBoard from '@/components/game/MultiplayerGameBoard';
import GameLobby from '@/components/game/GameLobby';
import { Swords, Users, BookOpen, Play, ChevronLeft, Monitor } from 'lucide-react';

type Screen = 'menu' | 'local-game' | 'multiplayer-lobby' | 'multiplayer-game' | 'cards';

function generatePlayerId(): string {
  const stored = localStorage.getItem('playerId');
  if (stored) return stored;
  const newId = `player-${Math.random().toString(36).substr(2, 9)}`;
  localStorage.setItem('playerId', newId);
  return newId;
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [selectedTribe, setSelectedTribe] = useState<Tribe>('alien');
  const [playerId] = useState(generatePlayerId);
  const [currentGameId, setCurrentGameId] = useState<string | null>(null);

  const tribes: Tribe[] = ['alien', 'forest', 'robot'];
  const filteredCards = CARD_DEFINITIONS.filter(c => c.tribe === selectedTribe);

  if (screen === 'local-game') {
    return <GameBoard />;
  }

  if (screen === 'multiplayer-lobby') {
    return (
      <GameLobby
        playerId={playerId}
        onGameStart={(gameId) => {
          setCurrentGameId(gameId);
          setScreen('multiplayer-game');
        }}
        onBack={() => setScreen('menu')}
      />
    );
  }

  if (screen === 'multiplayer-game' && currentGameId) {
    return (
      <MultiplayerGameBoard
        gameId={currentGameId}
        playerId={playerId}
        onLeave={() => {
          setCurrentGameId(null);
          setScreen('menu');
        }}
      />
    );
  }

  if (screen === 'cards') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setScreen('menu')}
              data-testid="button-back"
            >
              <ChevronLeft className="w-6 h-6" />
            </Button>
            <h1 className="font-display text-3xl text-amber-400">Card Collection</h1>
          </div>

          <div className="flex gap-4 mb-8">
            {tribes.map(tribe => (
              <Button
                key={tribe}
                variant={selectedTribe === tribe ? 'default' : 'outline'}
                onClick={() => setSelectedTribe(tribe)}
                data-testid={`button-tribe-${tribe}`}
                className="capitalize"
              >
                {TRIBE_NAMES[tribe]}
              </Button>
            ))}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 justify-items-center">
            {filteredCards.map(card => (
              <MinionCard 
                key={card.id} 
                card={card} 
                size="hand"
                onClick={() => console.log('Viewing', card.name)}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex flex-col items-center justify-center p-6">
      <div className="text-center mb-12">
        <div className="flex items-center justify-center gap-4 mb-4">
          <Swords className="w-12 h-12 text-amber-500" />
        </div>
        <h1 className="font-display text-5xl md:text-7xl text-amber-400 mb-2">
          Tribal Clash
        </h1>
        <p className="text-slate-400 text-lg">
          A strategic card battle game
        </p>
      </div>

      <div className="flex flex-col gap-4 w-full max-w-sm">
        <Button 
          size="lg"
          onClick={() => setScreen('multiplayer-lobby')}
          data-testid="button-multiplayer"
          className="gap-3 text-lg py-6 bg-gradient-to-r from-amber-600 to-amber-700"
        >
          <Users className="w-6 h-6" />
          Play Online (2 Players)
        </Button>

        <Button 
          size="lg"
          variant="secondary"
          onClick={() => setScreen('local-game')}
          data-testid="button-local"
          className="gap-3 text-lg py-6"
        >
          <Monitor className="w-6 h-6" />
          Local Game (Same Screen)
        </Button>

        <Button 
          size="lg"
          variant="outline"
          onClick={() => setScreen('cards')}
          data-testid="button-collection"
          className="gap-3 text-lg py-6"
        >
          <BookOpen className="w-6 h-6" />
          Card Collection
        </Button>
      </div>

      <div className="mt-16 grid grid-cols-3 gap-8 max-w-3xl">
        {tribes.map(tribe => {
          const colors = TRIBE_COLORS[tribe];
          const tribeCards = CARD_DEFINITIONS.filter(c => c.tribe === tribe);
          return (
            <Card 
              key={tribe}
              className={`bg-gradient-to-b ${colors.bg} border-2 ${colors.border}`}
            >
              <CardContent className="p-4 text-center">
                <h3 className={`font-display text-xl mb-2 ${colors.accent}`}>
                  {TRIBE_NAMES[tribe]}
                </h3>
                <p className="text-slate-400 text-sm">
                  {tribeCards.length} minions
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-12 text-center text-slate-500 text-sm">
        <p>Your Player ID: <span className="font-mono text-slate-400">{playerId.slice(0, 12)}...</span></p>
      </div>
    </div>
  );
}

import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { queryClient } from '@/lib/queryClient';
import { 
  GameState, 
  PlayerState,
  getGame, 
  playCard as apiPlayCard, 
  attackTarget as apiAttack, 
  endTurn as apiEndTurn 
} from '@/lib/gameApi';
import { CARD_DEFINITIONS, CardData, MinionInstance as LocalMinionInstance, TRIBE_COLORS } from './gameData';
import HeroPortrait from './HeroPortrait';
import GoldDisplay from './GoldDisplay';
import Battlefield from './Battlefield';
import PlayerHand from './PlayerHand';
import TurnIndicator from './TurnIndicator';
import GameOverModal from './GameOverModal';
import { Swords, SkipForward, RefreshCw, ArrowLeft } from 'lucide-react';

interface MultiplayerGameBoardProps {
  gameId: string;
  playerId: string;
  onLeave: () => void;
}

function convertToLocalCard(card: { id: string; name: string; tribe: string; attack: number; defense: number; cost: number }): CardData {
  const definition = CARD_DEFINITIONS.find(c => c.id === card.id);
  return {
    id: card.id,
    name: card.name,
    tribe: card.tribe as 'alien' | 'forest' | 'robot',
    attack: card.attack,
    defense: card.defense,
    cost: card.cost,
    image: definition?.image || CARD_DEFINITIONS[0].image,
  };
}

function convertToLocalMinion(minion: any): LocalMinionInstance {
  const definition = CARD_DEFINITIONS.find(c => c.id === minion.cardId);
  return {
    id: minion.cardId,
    instanceId: minion.instanceId,
    name: minion.name,
    tribe: minion.tribe as 'alien' | 'forest' | 'robot',
    attack: minion.attack,
    defense: minion.defense,
    cost: minion.cost,
    currentDefense: minion.currentDefense,
    canAttack: minion.canAttack,
    justPlayed: minion.justPlayed,
    image: definition?.image || CARD_DEFINITIONS[0].image,
  };
}

export default function MultiplayerGameBoard({ gameId, playerId, onLeave }: MultiplayerGameBoardProps) {
  const [selectedHandCard, setSelectedHandCard] = useState<{ id: string; index: number } | null>(null);
  const [selectedMinion, setSelectedMinion] = useState<string | null>(null);
  const [combatLog, setCombatLog] = useState<string[]>([]);

  const { data: game, isLoading, refetch } = useQuery<GameState>({
    queryKey: ['/api/games', gameId, playerId],
    queryFn: () => getGame(gameId, playerId),
    refetchInterval: 2000,
  });

  const playCardMutation = useMutation({
    mutationFn: ({ cardId, handIndex }: { cardId: string; handIndex: number }) =>
      apiPlayCard(gameId, playerId, cardId, handIndex),
    onSuccess: (data) => {
      queryClient.setQueryData(['/api/games', gameId, playerId], data);
      setSelectedHandCard(null);
      addLog('Card played!');
    },
    onError: (error: any) => {
      addLog(`Error: ${error.message}`);
    },
  });

  const attackMutation = useMutation({
    mutationFn: ({ attackerInstanceId, targetInstanceId, targetHero }: { 
      attackerInstanceId: string; 
      targetInstanceId?: string; 
      targetHero?: boolean 
    }) => apiAttack(gameId, playerId, attackerInstanceId, targetInstanceId, targetHero),
    onSuccess: (data) => {
      queryClient.setQueryData(['/api/games', gameId, playerId], data);
      setSelectedMinion(null);
      addLog('Attack executed!');
    },
    onError: (error: any) => {
      addLog(`Error: ${error.message}`);
    },
  });

  const endTurnMutation = useMutation({
    mutationFn: () => apiEndTurn(gameId, playerId),
    onSuccess: (data) => {
      queryClient.setQueryData(['/api/games', gameId, playerId], data);
      setSelectedMinion(null);
      setSelectedHandCard(null);
      addLog('Turn ended');
    },
    onError: (error: any) => {
      addLog(`Error: ${error.message}`);
    },
  });

  const addLog = (message: string) => {
    setCombatLog(prev => [...prev.slice(-4), message]);
  };

  if (isLoading || !game) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 text-amber-500 animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading game...</p>
        </div>
      </div>
    );
  }

  if (game.status === 'waiting') {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6">
        <div className="text-center mb-8">
          <h2 className="font-display text-3xl text-amber-400 mb-4">Waiting for Opponent</h2>
          <p className="text-slate-400 mb-2">Share this game code with a friend:</p>
          <div className="bg-slate-800 px-6 py-3 rounded-lg border border-slate-600">
            <span className="font-mono text-xl text-white">{gameId}</span>
          </div>
        </div>
        <RefreshCw className="w-8 h-8 text-amber-500 animate-spin mb-4" />
        <p className="text-slate-500 text-sm mb-8">Checking for players...</p>
        <Button variant="outline" onClick={onLeave} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Leave Game
        </Button>
      </div>
    );
  }

  const myPlayer = game.player1?.id === playerId ? game.player1 : game.player2;
  const opponentPlayer = game.player1?.id === playerId ? game.player2 : game.player1;

  if (!myPlayer || !opponentPlayer) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <p className="text-red-400">Error: Could not find player data</p>
      </div>
    );
  }

  const isMyTurn = game.currentPlayerNumber === myPlayer.playerNumber;

  const handleCardClick = (cardId: string, index: number) => {
    if (!isMyTurn) return;
    
    if (selectedHandCard?.id === cardId && selectedHandCard?.index === index) {
      const card = myPlayer.hand[index];
      if (card && card.cost <= myPlayer.gold && myPlayer.battlefield.length < 7) {
        playCardMutation.mutate({ cardId, handIndex: index });
      }
    } else {
      setSelectedHandCard({ id: cardId, index });
      setSelectedMinion(null);
    }
  };

  const handleMinionClick = (instanceId: string, isOpponent: boolean) => {
    if (!isMyTurn) return;

    if (!isOpponent) {
      const minion = myPlayer.battlefield.find(m => m.instanceId === instanceId);
      if (minion?.canAttack && !minion.justPlayed) {
        setSelectedMinion(selectedMinion === instanceId ? null : instanceId);
        setSelectedHandCard(null);
      }
    } else if (selectedMinion) {
      attackMutation.mutate({ 
        attackerInstanceId: selectedMinion, 
        targetInstanceId: instanceId 
      });
    }
  };

  const handleHeroClick = (isOpponent: boolean) => {
    if (!isMyTurn || !isOpponent || !selectedMinion) return;
    attackMutation.mutate({ 
      attackerInstanceId: selectedMinion, 
      targetHero: true 
    });
  };

  const getAttackTargets = (): string[] => {
    if (!selectedMinion) return [];
    return opponentPlayer.battlefield.map(m => m.instanceId);
  };

  const myHandCards = myPlayer.hand.map(convertToLocalCard);
  const myBattlefield = myPlayer.battlefield.map(convertToLocalMinion);
  const opponentBattlefield = opponentPlayer.battlefield.map(convertToLocalMinion);

  return (
    <div 
      data-testid="multiplayer-game-board"
      className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex flex-col"
    >
      <div className="flex items-center justify-between px-6 py-3 bg-slate-900/50 border-b border-slate-800">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onLeave} data-testid="button-leave">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <Swords className="w-6 h-6 text-amber-500" />
          <span className="font-display text-xl text-amber-400">Tribal Clash</span>
          <span className="text-slate-500 text-sm">You are Player {myPlayer.playerNumber}</span>
        </div>
        <TurnIndicator isYourTurn={isMyTurn} turnNumber={game.turnNumber} />
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => refetch()}
          data-testid="button-refresh"
        >
          <RefreshCw className="w-5 h-5" />
        </Button>
      </div>

      <div className="flex-1 flex flex-col">
        <div className="flex items-center justify-between px-6 py-2">
          <HeroPortrait
            playerNumber={opponentPlayer.playerNumber}
            health={opponentPlayer.health}
            maxHealth={opponentPlayer.maxHealth}
            isCurrentPlayer={!isMyTurn}
            isTargetable={isMyTurn && selectedMinion !== null}
            onClick={() => handleHeroClick(true)}
          />
          <GoldDisplay
            current={opponentPlayer.gold}
            max={opponentPlayer.maxGold}
            isCurrentPlayer={!isMyTurn}
          />
          <PlayerHand
            cards={opponentPlayer.hand.map(convertToLocalCard)}
            currentGold={opponentPlayer.gold}
            isCurrentPlayer={false}
            selectedCard={null}
            onCardClick={() => {}}
            hidden
          />
        </div>

        <Battlefield
          minions={opponentBattlefield}
          isCurrentPlayer={false}
          selectedMinion={null}
          attackTargets={getAttackTargets()}
          onMinionClick={(id) => handleMinionClick(id, true)}
        />

        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col gap-2 px-4 py-2 bg-slate-800/50 rounded-lg max-w-md">
            {combatLog.length === 0 ? (
              <p className="text-slate-500 text-sm italic">Combat log will appear here...</p>
            ) : (
              combatLog.map((log, i) => (
                <p key={i} className="text-slate-300 text-sm">{log}</p>
              ))
            )}
          </div>
        </div>

        <Battlefield
          minions={myBattlefield}
          isCurrentPlayer={isMyTurn}
          selectedMinion={selectedMinion}
          attackTargets={[]}
          onMinionClick={(id) => handleMinionClick(id, false)}
          onEmptySlotClick={() => {
            if (selectedHandCard) {
              const card = myPlayer.hand[selectedHandCard.index];
              if (card && card.cost <= myPlayer.gold) {
                playCardMutation.mutate({ 
                  cardId: selectedHandCard.id, 
                  handIndex: selectedHandCard.index 
                });
              }
            }
          }}
        />

        <div className="flex items-center justify-between px-6 py-2">
          <HeroPortrait
            playerNumber={myPlayer.playerNumber}
            health={myPlayer.health}
            maxHealth={myPlayer.maxHealth}
            isCurrentPlayer={isMyTurn}
          />
          <GoldDisplay
            current={myPlayer.gold}
            max={myPlayer.maxGold}
            isCurrentPlayer={isMyTurn}
          />
          <div className="flex items-center gap-4">
            <PlayerHand
              cards={myHandCards}
              currentGold={myPlayer.gold}
              isCurrentPlayer={isMyTurn}
              selectedCard={selectedHandCard?.id || null}
              onCardClick={(cardId) => {
                const index = myPlayer.hand.findIndex(c => c.id === cardId);
                if (index !== -1) {
                  handleCardClick(cardId, index);
                }
              }}
            />
            {isMyTurn && (
              <Button 
                onClick={() => endTurnMutation.mutate()}
                disabled={endTurnMutation.isPending}
                data-testid="button-end-turn"
                size="lg"
                className="gap-2 bg-amber-600 hover:bg-amber-700"
              >
                <SkipForward className="w-5 h-5" />
                End Turn
              </Button>
            )}
          </div>
        </div>
      </div>

      {game.gameOver && game.winner && (
        <GameOverModal
          winner={game.winner}
          currentPlayer={myPlayer.playerNumber}
          onPlayAgain={onLeave}
          onMainMenu={onLeave}
        />
      )}
    </div>
  );
}

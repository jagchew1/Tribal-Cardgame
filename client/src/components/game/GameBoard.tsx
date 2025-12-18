import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { CARD_DEFINITIONS, CardData, MinionInstance, Player, Tribe } from './gameData';
import HeroPortrait from './HeroPortrait';
import GoldDisplay from './GoldDisplay';
import Battlefield from './Battlefield';
import PlayerHand from './PlayerHand';
import TurnIndicator from './TurnIndicator';
import GameOverModal from './GameOverModal';
import { Swords, SkipForward } from 'lucide-react';

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function createStartingHand(): CardData[] {
  const shuffled = shuffleArray(CARD_DEFINITIONS);
  return shuffled.slice(0, 4);
}

function createInitialPlayer(id: number): Player {
  return {
    id,
    health: 30,
    maxHealth: 30,
    gold: 1,
    maxGold: 1,
    hand: createStartingHand(),
    battlefield: [],
  };
}

let instanceCounter = 0;

export default function GameBoard() {
  const [players, setPlayers] = useState<[Player, Player]>([
    createInitialPlayer(1),
    createInitialPlayer(2),
  ]);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [turnNumber, setTurnNumber] = useState(1);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<1 | 2 | null>(null);
  const [selectedHandCard, setSelectedHandCard] = useState<string | null>(null);
  const [selectedMinion, setSelectedMinion] = useState<string | null>(null);
  const [combatLog, setCombatLog] = useState<string[]>([]);

  const currentPlayer = players[currentPlayerIndex];
  const opponentPlayer = players[1 - currentPlayerIndex];
  const viewingPlayer = 1;
  const isMyTurn = currentPlayer.id === viewingPlayer;

  const addLog = (message: string) => {
    setCombatLog(prev => [...prev.slice(-4), message]);
  };

  const checkGameOver = useCallback((updatedPlayers: [Player, Player]) => {
    if (updatedPlayers[0].health <= 0) {
      setGameOver(true);
      setWinner(2);
      addLog('Player 2 wins!');
    } else if (updatedPlayers[1].health <= 0) {
      setGameOver(true);
      setWinner(1);
      addLog('Player 1 wins!');
    }
  }, []);

  const playCard = (cardId: string) => {
    if (!isMyTurn) return;
    
    const card = currentPlayer.hand.find(c => c.id === cardId);
    if (!card || card.cost > currentPlayer.gold) return;
    if (currentPlayer.battlefield.length >= 7) {
      addLog('Battlefield is full!');
      return;
    }

    const newMinion: MinionInstance = {
      ...card,
      instanceId: `minion-${++instanceCounter}`,
      currentDefense: card.defense,
      canAttack: false,
      justPlayed: true,
    };

    const updatedPlayers: [Player, Player] = [...players] as [Player, Player];
    const playerIdx = currentPlayerIndex;
    
    updatedPlayers[playerIdx] = {
      ...updatedPlayers[playerIdx],
      hand: updatedPlayers[playerIdx].hand.filter((_, i) => 
        updatedPlayers[playerIdx].hand.indexOf(card) !== i || 
        updatedPlayers[playerIdx].hand.slice(0, i).filter(c => c.id === card.id).length > 0
      ).filter(c => c !== card || updatedPlayers[playerIdx].hand.indexOf(c) !== updatedPlayers[playerIdx].hand.findIndex(x => x.id === cardId)),
      gold: updatedPlayers[playerIdx].gold - card.cost,
      battlefield: [...updatedPlayers[playerIdx].battlefield, newMinion],
    };
    
    const handIndex = currentPlayer.hand.findIndex(c => c.id === cardId);
    updatedPlayers[playerIdx].hand = currentPlayer.hand.filter((_, i) => i !== handIndex);

    setPlayers(updatedPlayers);
    setSelectedHandCard(null);
    addLog(`Played ${card.name}`);
  };

  const handleMinionClick = (instanceId: string, isOpponent: boolean) => {
    if (!isMyTurn) return;

    if (!isOpponent) {
      const minion = currentPlayer.battlefield.find(m => m.instanceId === instanceId);
      if (minion?.canAttack && !minion.justPlayed) {
        setSelectedMinion(selectedMinion === instanceId ? null : instanceId);
      }
    } else if (selectedMinion) {
      executeAttack(selectedMinion, instanceId, false);
    }
  };

  const handleHeroClick = (isOpponent: boolean) => {
    if (!isMyTurn || !isOpponent || !selectedMinion) return;
    executeAttack(selectedMinion, 'hero', true);
  };

  const executeAttack = (attackerInstanceId: string, targetId: string, targetIsHero: boolean) => {
    const attacker = currentPlayer.battlefield.find(m => m.instanceId === attackerInstanceId);
    if (!attacker) return;

    const updatedPlayers: [Player, Player] = [...players] as [Player, Player];
    const opponentIdx = 1 - currentPlayerIndex;
    const currentIdx = currentPlayerIndex;

    if (targetIsHero) {
      updatedPlayers[opponentIdx] = {
        ...updatedPlayers[opponentIdx],
        health: updatedPlayers[opponentIdx].health - attacker.attack,
      };
      addLog(`${attacker.name} attacks hero for ${attacker.attack} damage!`);
    } else {
      const target = opponentPlayer.battlefield.find(m => m.instanceId === targetId);
      if (!target) return;

      const newTargetDefense = target.currentDefense - attacker.attack;
      const newAttackerDefense = attacker.currentDefense - target.attack;

      if (newTargetDefense <= 0) {
        updatedPlayers[opponentIdx] = {
          ...updatedPlayers[opponentIdx],
          battlefield: updatedPlayers[opponentIdx].battlefield.filter(m => m.instanceId !== targetId),
        };
        addLog(`${attacker.name} destroys ${target.name}!`);
      } else {
        updatedPlayers[opponentIdx] = {
          ...updatedPlayers[opponentIdx],
          battlefield: updatedPlayers[opponentIdx].battlefield.map(m =>
            m.instanceId === targetId ? { ...m, currentDefense: newTargetDefense } : m
          ),
        };
      }

      if (newAttackerDefense <= 0) {
        updatedPlayers[currentIdx] = {
          ...updatedPlayers[currentIdx],
          battlefield: updatedPlayers[currentIdx].battlefield.filter(m => m.instanceId !== attackerInstanceId),
        };
        addLog(`${attacker.name} is destroyed!`);
      } else {
        updatedPlayers[currentIdx] = {
          ...updatedPlayers[currentIdx],
          battlefield: updatedPlayers[currentIdx].battlefield.map(m =>
            m.instanceId === attackerInstanceId ? { ...m, currentDefense: newAttackerDefense } : m
          ),
        };
      }
    }

    updatedPlayers[currentIdx] = {
      ...updatedPlayers[currentIdx],
      battlefield: updatedPlayers[currentIdx].battlefield.map(m =>
        m.instanceId === attackerInstanceId ? { ...m, canAttack: false } : m
      ),
    };

    setPlayers(updatedPlayers);
    setSelectedMinion(null);
    checkGameOver(updatedPlayers);
  };

  const endTurn = () => {
    if (!isMyTurn) return;

    const nextPlayerIdx = 1 - currentPlayerIndex;
    const newTurnNumber = nextPlayerIdx === 0 ? turnNumber + 1 : turnNumber;
    const newMaxGold = Math.min(10, players[nextPlayerIdx].maxGold + 1);

    const newCard = shuffleArray(CARD_DEFINITIONS)[0];

    const updatedPlayers: [Player, Player] = [...players] as [Player, Player];
    
    updatedPlayers[currentPlayerIndex] = {
      ...updatedPlayers[currentPlayerIndex],
      battlefield: updatedPlayers[currentPlayerIndex].battlefield.map(m => ({
        ...m,
        justPlayed: false,
      })),
    };

    updatedPlayers[nextPlayerIdx] = {
      ...updatedPlayers[nextPlayerIdx],
      gold: newMaxGold,
      maxGold: newMaxGold,
      hand: [...updatedPlayers[nextPlayerIdx].hand, newCard].slice(0, 10),
      battlefield: updatedPlayers[nextPlayerIdx].battlefield.map(m => ({
        ...m,
        canAttack: true,
        justPlayed: false,
      })),
    };

    setPlayers(updatedPlayers);
    setCurrentPlayerIndex(nextPlayerIdx);
    setTurnNumber(newTurnNumber);
    setSelectedMinion(null);
    setSelectedHandCard(null);
    addLog(`Player ${currentPlayer.id} ends turn`);
  };

  const resetGame = () => {
    setPlayers([createInitialPlayer(1), createInitialPlayer(2)]);
    setCurrentPlayerIndex(0);
    setTurnNumber(1);
    setGameOver(false);
    setWinner(null);
    setSelectedHandCard(null);
    setSelectedMinion(null);
    setCombatLog([]);
    instanceCounter = 0;
  };

  const getAttackTargets = (): string[] => {
    if (!selectedMinion) return [];
    return opponentPlayer.battlefield.map(m => m.instanceId);
  };

  return (
    <div 
      data-testid="game-board"
      className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex flex-col"
    >
      <div className="flex items-center justify-between px-6 py-3 bg-slate-900/50 border-b border-slate-800">
        <div className="flex items-center gap-4">
          <Swords className="w-6 h-6 text-amber-500" />
          <span className="font-display text-xl text-amber-400">Tribal Clash</span>
        </div>
        <TurnIndicator isYourTurn={isMyTurn} turnNumber={turnNumber} />
        <div className="w-40" />
      </div>

      <div className="flex-1 flex flex-col">
        <div className="flex items-center justify-between px-6 py-2">
          <HeroPortrait
            playerNumber={opponentPlayer.id as 1 | 2}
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
            cards={opponentPlayer.hand}
            currentGold={opponentPlayer.gold}
            isCurrentPlayer={false}
            selectedCard={null}
            onCardClick={() => {}}
            hidden
          />
        </div>

        <Battlefield
          minions={opponentPlayer.battlefield}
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
          minions={currentPlayer.battlefield}
          isCurrentPlayer={isMyTurn}
          selectedMinion={selectedMinion}
          attackTargets={[]}
          onMinionClick={(id) => handleMinionClick(id, false)}
          onEmptySlotClick={() => {
            if (selectedHandCard) {
              playCard(selectedHandCard);
            }
          }}
        />

        <div className="flex items-center justify-between px-6 py-2">
          <HeroPortrait
            playerNumber={currentPlayer.id as 1 | 2}
            health={currentPlayer.health}
            maxHealth={currentPlayer.maxHealth}
            isCurrentPlayer={isMyTurn}
          />
          <GoldDisplay
            current={currentPlayer.gold}
            max={currentPlayer.maxGold}
            isCurrentPlayer={isMyTurn}
          />
          <div className="flex items-center gap-4">
            <PlayerHand
              cards={currentPlayer.hand}
              currentGold={currentPlayer.gold}
              isCurrentPlayer={isMyTurn}
              selectedCard={selectedHandCard}
              onCardClick={(cardId) => {
                if (isMyTurn) {
                  if (selectedHandCard === cardId) {
                    playCard(cardId);
                  } else {
                    setSelectedHandCard(cardId);
                    setSelectedMinion(null);
                  }
                }
              }}
            />
            {isMyTurn && (
              <Button 
                onClick={endTurn}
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

      {gameOver && winner && (
        <GameOverModal
          winner={winner}
          currentPlayer={viewingPlayer as 1 | 2}
          onPlayAgain={resetGame}
          onMainMenu={resetGame}
        />
      )}
    </div>
  );
}

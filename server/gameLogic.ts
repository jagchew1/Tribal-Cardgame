import { CardDefinition, GameState, MinionInstance, PlayerState, Tribe } from "@shared/schema";
import { randomUUID } from "crypto";

export const CARD_DEFINITIONS: CardDefinition[] = [
  { id: 'void-scout', name: 'Void Scout', tribe: 'alien', attack: 1, defense: 2, cost: 1 },
  { id: 'plasma-drone', name: 'Plasma Drone', tribe: 'alien', attack: 2, defense: 2, cost: 2 },
  { id: 'nebula-stalker', name: 'Nebula Stalker', tribe: 'alien', attack: 3, defense: 3, cost: 3 },
  { id: 'cosmic-horror', name: 'Cosmic Horror', tribe: 'alien', attack: 5, defense: 4, cost: 5 },
  { id: 'star-devourer', name: 'Star Devourer', tribe: 'alien', attack: 7, defense: 6, cost: 7 },
  { id: 'woodland-sprite', name: 'Woodland Sprite', tribe: 'forest', attack: 1, defense: 1, cost: 1 },
  { id: 'mossy-treant', name: 'Mossy Treant', tribe: 'forest', attack: 1, defense: 3, cost: 2 },
  { id: 'wild-boar', name: 'Wild Boar', tribe: 'forest', attack: 4, defense: 2, cost: 3 },
  { id: 'ancient-owl', name: 'Ancient Owl', tribe: 'forest', attack: 3, defense: 5, cost: 4 },
  { id: 'forest-guardian', name: 'Forest Guardian', tribe: 'forest', attack: 5, defense: 7, cost: 6 },
  { id: 'repair-bot', name: 'Repair Bot', tribe: 'robot', attack: 0, defense: 3, cost: 1 },
  { id: 'combat-drone', name: 'Combat Drone', tribe: 'robot', attack: 2, defense: 2, cost: 2 },
  { id: 'shredder-unit', name: 'Shredder Unit', tribe: 'robot', attack: 4, defense: 1, cost: 3 },
  { id: 'tank-mech', name: 'Tank Mech', tribe: 'robot', attack: 3, defense: 4, cost: 4 },
  { id: 'omega-destroyer', name: 'Omega Destroyer', tribe: 'robot', attack: 8, defense: 5, cost: 7 },
];

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function drawCards(count: number): CardDefinition[] {
  const shuffled = shuffleArray(CARD_DEFINITIONS);
  return shuffled.slice(0, count);
}

export function createPlayerState(playerId: string, playerNumber: 1 | 2): PlayerState {
  return {
    id: playerId,
    playerNumber,
    health: 30,
    maxHealth: 30,
    gold: playerNumber === 1 ? 1 : 1,
    maxGold: 1,
    hand: drawCards(4),
    battlefield: [],
    connected: true,
  };
}

export function createNewGame(playerId: string): GameState {
  return {
    id: randomUUID(),
    player1: createPlayerState(playerId, 1),
    player2: null,
    currentPlayerNumber: 1,
    turnNumber: 1,
    gameOver: false,
    winner: null,
    status: 'waiting',
  };
}

export function joinGame(game: GameState, playerId: string): GameState {
  if (game.player2 !== null) {
    throw new Error('Game is already full');
  }
  
  return {
    ...game,
    player2: createPlayerState(playerId, 2),
    status: 'playing',
  };
}

let instanceCounter = 0;

export function playCard(
  game: GameState, 
  playerId: string, 
  cardId: string, 
  handIndex: number
): GameState {
  const player = game.player1?.id === playerId ? game.player1 : game.player2;
  if (!player) throw new Error('Player not found');
  if (player.playerNumber !== game.currentPlayerNumber) throw new Error('Not your turn');
  
  const card = player.hand[handIndex];
  if (!card || card.id !== cardId) throw new Error('Card not found in hand');
  if (card.cost > player.gold) throw new Error('Not enough gold');
  if (player.battlefield.length >= 7) throw new Error('Battlefield is full');

  const newMinion: MinionInstance = {
    instanceId: `minion-${++instanceCounter}`,
    cardId: card.id,
    name: card.name,
    tribe: card.tribe,
    attack: card.attack,
    defense: card.defense,
    cost: card.cost,
    currentDefense: card.defense,
    canAttack: false,
    justPlayed: true,
  };

  const updatedPlayer: PlayerState = {
    ...player,
    hand: player.hand.filter((_, i) => i !== handIndex),
    gold: player.gold - card.cost,
    battlefield: [...player.battlefield, newMinion],
  };

  if (player.playerNumber === 1) {
    return { ...game, player1: updatedPlayer };
  } else {
    return { ...game, player2: updatedPlayer };
  }
}

export function attack(
  game: GameState,
  playerId: string,
  attackerInstanceId: string,
  targetInstanceId?: string,
  targetHero?: boolean
): GameState {
  const currentPlayer = game.player1?.id === playerId ? game.player1 : game.player2;
  const opponent = game.player1?.id === playerId ? game.player2 : game.player1;
  
  if (!currentPlayer || !opponent) throw new Error('Players not found');
  if (currentPlayer.playerNumber !== game.currentPlayerNumber) throw new Error('Not your turn');

  const attacker = currentPlayer.battlefield.find(m => m.instanceId === attackerInstanceId);
  if (!attacker) throw new Error('Attacker not found');
  if (!attacker.canAttack || attacker.justPlayed) throw new Error('Minion cannot attack');

  let updatedCurrentPlayer = { ...currentPlayer };
  let updatedOpponent = { ...opponent };

  if (targetHero) {
    updatedOpponent = {
      ...updatedOpponent,
      health: updatedOpponent.health - attacker.attack,
    };
  } else if (targetInstanceId) {
    const target = opponent.battlefield.find(m => m.instanceId === targetInstanceId);
    if (!target) throw new Error('Target not found');

    const newTargetDefense = target.currentDefense - attacker.attack;
    const newAttackerDefense = attacker.currentDefense - target.attack;

    if (newTargetDefense <= 0) {
      updatedOpponent = {
        ...updatedOpponent,
        battlefield: updatedOpponent.battlefield.filter(m => m.instanceId !== targetInstanceId),
      };
    } else {
      updatedOpponent = {
        ...updatedOpponent,
        battlefield: updatedOpponent.battlefield.map(m =>
          m.instanceId === targetInstanceId ? { ...m, currentDefense: newTargetDefense } : m
        ),
      };
    }

    if (newAttackerDefense <= 0) {
      updatedCurrentPlayer = {
        ...updatedCurrentPlayer,
        battlefield: updatedCurrentPlayer.battlefield.filter(m => m.instanceId !== attackerInstanceId),
      };
    } else {
      updatedCurrentPlayer = {
        ...updatedCurrentPlayer,
        battlefield: updatedCurrentPlayer.battlefield.map(m =>
          m.instanceId === attackerInstanceId ? { ...m, currentDefense: newAttackerDefense } : m
        ),
      };
    }
  }

  updatedCurrentPlayer = {
    ...updatedCurrentPlayer,
    battlefield: updatedCurrentPlayer.battlefield.map(m =>
      m.instanceId === attackerInstanceId ? { ...m, canAttack: false } : m
    ),
  };

  let updatedGame: GameState;
  if (currentPlayer.playerNumber === 1) {
    updatedGame = { ...game, player1: updatedCurrentPlayer, player2: updatedOpponent };
  } else {
    updatedGame = { ...game, player1: updatedOpponent, player2: updatedCurrentPlayer };
  }

  if (updatedOpponent.health <= 0) {
    updatedGame = {
      ...updatedGame,
      gameOver: true,
      winner: currentPlayer.playerNumber,
      status: 'finished',
    };
  }

  return updatedGame;
}

export function endTurn(game: GameState, playerId: string): GameState {
  const currentPlayer = game.player1?.id === playerId ? game.player1 : game.player2;
  if (!currentPlayer) throw new Error('Player not found');
  if (currentPlayer.playerNumber !== game.currentPlayerNumber) throw new Error('Not your turn');

  const nextPlayerNumber: 1 | 2 = game.currentPlayerNumber === 1 ? 2 : 1;
  const nextPlayer = nextPlayerNumber === 1 ? game.player1 : game.player2;
  if (!nextPlayer) throw new Error('Next player not found');

  const newTurnNumber = nextPlayerNumber === 1 ? game.turnNumber + 1 : game.turnNumber;
  const newMaxGold = Math.min(10, nextPlayer.maxGold + 1);
  const newCard = drawCards(1)[0];

  const updatedCurrentPlayer: PlayerState = {
    ...currentPlayer,
    battlefield: currentPlayer.battlefield.map(m => ({
      ...m,
      justPlayed: false,
    })),
  };

  const updatedNextPlayer: PlayerState = {
    ...nextPlayer,
    gold: newMaxGold,
    maxGold: newMaxGold,
    hand: [...nextPlayer.hand, newCard].slice(0, 10),
    battlefield: nextPlayer.battlefield.map(m => ({
      ...m,
      canAttack: true,
      justPlayed: false,
    })),
  };

  if (currentPlayer.playerNumber === 1) {
    return {
      ...game,
      player1: updatedCurrentPlayer,
      player2: updatedNextPlayer,
      currentPlayerNumber: 2,
      turnNumber: newTurnNumber,
    };
  } else {
    return {
      ...game,
      player1: updatedNextPlayer,
      player2: updatedCurrentPlayer,
      currentPlayerNumber: 1,
      turnNumber: newTurnNumber,
    };
  }
}

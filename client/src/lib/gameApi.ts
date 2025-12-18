import { apiRequest } from './queryClient';

export interface CardDefinition {
  id: string;
  name: string;
  tribe: 'alien' | 'forest' | 'robot';
  attack: number;
  defense: number;
  cost: number;
}

export interface MinionInstance {
  instanceId: string;
  cardId: string;
  name: string;
  tribe: 'alien' | 'forest' | 'robot';
  attack: number;
  defense: number;
  cost: number;
  currentDefense: number;
  canAttack: boolean;
  justPlayed: boolean;
}

export interface PlayerState {
  id: string;
  playerNumber: 1 | 2;
  health: number;
  maxHealth: number;
  gold: number;
  maxGold: number;
  hand: CardDefinition[];
  battlefield: MinionInstance[];
  connected: boolean;
}

export interface GameState {
  id: string;
  player1: PlayerState | null;
  player2: PlayerState | null;
  currentPlayerNumber: 1 | 2;
  turnNumber: number;
  gameOver: boolean;
  winner: 1 | 2 | null;
  status: 'waiting' | 'playing' | 'finished';
}

export interface GameListItem {
  id: string;
  status: 'waiting' | 'playing' | 'finished';
  player1Connected: boolean;
  player2Connected: boolean;
}

export async function createGame(playerId: string): Promise<GameState> {
  const response = await apiRequest('POST', '/api/games', { playerId });
  return response.json();
}

export async function joinGame(gameId: string, playerId: string): Promise<GameState> {
  const response = await apiRequest('POST', `/api/games/${gameId}/join`, { playerId });
  return response.json();
}

export async function getGame(gameId: string, playerId: string): Promise<GameState> {
  const response = await fetch(`/api/games/${gameId}?playerId=${encodeURIComponent(playerId)}`);
  if (!response.ok) throw new Error('Failed to fetch game');
  return response.json();
}

export async function getWaitingGames(): Promise<GameListItem[]> {
  const response = await fetch('/api/games/waiting');
  if (!response.ok) throw new Error('Failed to fetch waiting games');
  return response.json();
}

export async function playCard(
  gameId: string, 
  playerId: string, 
  cardId: string, 
  handIndex: number
): Promise<GameState> {
  const response = await apiRequest('POST', `/api/games/${gameId}/play-card`, {
    playerId,
    cardId,
    handIndex,
  });
  return response.json();
}

export async function attackTarget(
  gameId: string,
  playerId: string,
  attackerInstanceId: string,
  targetInstanceId?: string,
  targetHero?: boolean
): Promise<GameState> {
  const response = await apiRequest('POST', `/api/games/${gameId}/attack`, {
    playerId,
    attackerInstanceId,
    targetInstanceId,
    targetHero,
  });
  return response.json();
}

export async function endTurn(gameId: string, playerId: string): Promise<GameState> {
  const response = await apiRequest('POST', `/api/games/${gameId}/end-turn`, { playerId });
  return response.json();
}

import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type Tribe = 'alien' | 'forest' | 'robot';

export interface CardDefinition {
  id: string;
  name: string;
  tribe: Tribe;
  attack: number;
  defense: number;
  cost: number;
}

export interface MinionInstance {
  instanceId: string;
  cardId: string;
  name: string;
  tribe: Tribe;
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

export const insertGameSchema = z.object({
  playerId: z.string(),
});

export const joinGameSchema = z.object({
  gameId: z.string(),
  playerId: z.string(),
});

export const playCardSchema = z.object({
  gameId: z.string(),
  playerId: z.string(),
  cardId: z.string(),
  handIndex: z.number(),
});

export const attackSchema = z.object({
  gameId: z.string(),
  playerId: z.string(),
  attackerInstanceId: z.string(),
  targetInstanceId: z.string().optional(),
  targetHero: z.boolean().optional(),
});

export const endTurnSchema = z.object({
  gameId: z.string(),
  playerId: z.string(),
});

export type InsertGame = z.infer<typeof insertGameSchema>;
export type JoinGame = z.infer<typeof joinGameSchema>;
export type PlayCard = z.infer<typeof playCardSchema>;
export type Attack = z.infer<typeof attackSchema>;
export type EndTurn = z.infer<typeof endTurnSchema>;

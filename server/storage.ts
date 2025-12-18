import { type User, type InsertUser, type GameState } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createGame(game: GameState): Promise<GameState>;
  getGame(id: string): Promise<GameState | undefined>;
  updateGame(id: string, game: GameState): Promise<GameState>;
  deleteGame(id: string): Promise<void>;
  getWaitingGames(): Promise<GameState[]>;
  getAllGames(): Promise<GameState[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private games: Map<string, GameState>;

  constructor() {
    this.users = new Map();
    this.games = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createGame(game: GameState): Promise<GameState> {
    this.games.set(game.id, game);
    return game;
  }

  async getGame(id: string): Promise<GameState | undefined> {
    return this.games.get(id);
  }

  async updateGame(id: string, game: GameState): Promise<GameState> {
    this.games.set(id, game);
    return game;
  }

  async deleteGame(id: string): Promise<void> {
    this.games.delete(id);
  }

  async getWaitingGames(): Promise<GameState[]> {
    return Array.from(this.games.values()).filter(g => g.status === 'waiting');
  }

  async getAllGames(): Promise<GameState[]> {
    return Array.from(this.games.values());
  }
}

export const storage = new MemStorage();

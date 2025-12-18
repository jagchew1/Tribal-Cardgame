import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertGameSchema, 
  joinGameSchema, 
  playCardSchema, 
  attackSchema, 
  endTurnSchema,
  GameState,
  PlayerState,
  CardDefinition
} from "@shared/schema";
import { 
  createNewGame, 
  joinGame, 
  playCard, 
  attack, 
  endTurn 
} from "./gameLogic";

function redactOpponentHand(game: GameState, playerId: string): GameState {
  const redactedCard: CardDefinition = {
    id: 'hidden',
    name: 'Hidden',
    tribe: 'alien',
    attack: 0,
    defense: 0,
    cost: 0,
  };

  const isPlayer1 = game.player1?.id === playerId;
  
  if (isPlayer1 && game.player2) {
    return {
      ...game,
      player2: {
        ...game.player2,
        hand: game.player2.hand.map(() => redactedCard),
      },
    };
  } else if (!isPlayer1 && game.player1) {
    return {
      ...game,
      player1: {
        ...game.player1,
        hand: game.player1.hand.map(() => redactedCard),
      },
    };
  }
  
  return game;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get("/api/games", async (req, res) => {
    try {
      const games = await storage.getAllGames();
      const safeGames = games.map(g => ({
        id: g.id,
        status: g.status,
        player1Connected: !!g.player1,
        player2Connected: !!g.player2,
      }));
      res.json(safeGames);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch games" });
    }
  });

  app.get("/api/games/waiting", async (req, res) => {
    try {
      const games = await storage.getWaitingGames();
      const safeGames = games.map(g => ({
        id: g.id,
        status: g.status,
        player1Connected: !!g.player1,
        player2Connected: !!g.player2,
      }));
      res.json(safeGames);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch waiting games" });
    }
  });

  app.get("/api/games/:id", async (req, res) => {
    try {
      const game = await storage.getGame(req.params.id);
      if (!game) {
        return res.status(404).json({ error: "Game not found" });
      }
      
      const playerId = req.query.playerId as string;
      if (playerId) {
        const redactedGame = redactOpponentHand(game, playerId);
        return res.json(redactedGame);
      }
      
      res.json(game);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch game" });
    }
  });

  app.post("/api/games", async (req, res) => {
    try {
      const parsed = insertGameSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }
      
      const newGame = createNewGame(parsed.data.playerId);
      const savedGame = await storage.createGame(newGame);
      res.status(201).json(savedGame);
    } catch (error) {
      res.status(500).json({ error: "Failed to create game" });
    }
  });

  app.post("/api/games/:id/join", async (req, res) => {
    try {
      const parsed = joinGameSchema.safeParse({ ...req.body, gameId: req.params.id });
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const game = await storage.getGame(parsed.data.gameId);
      if (!game) {
        return res.status(404).json({ error: "Game not found" });
      }

      const updatedGame = joinGame(game, parsed.data.playerId);
      const savedGame = await storage.updateGame(game.id, updatedGame);
      
      const redactedGame = redactOpponentHand(savedGame, parsed.data.playerId);
      res.json(redactedGame);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to join game" });
    }
  });

  app.post("/api/games/:id/play-card", async (req, res) => {
    try {
      const parsed = playCardSchema.safeParse({ ...req.body, gameId: req.params.id });
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const game = await storage.getGame(parsed.data.gameId);
      if (!game) {
        return res.status(404).json({ error: "Game not found" });
      }

      const updatedGame = playCard(
        game, 
        parsed.data.playerId, 
        parsed.data.cardId, 
        parsed.data.handIndex
      );
      const savedGame = await storage.updateGame(game.id, updatedGame);
      
      const redactedGame = redactOpponentHand(savedGame, parsed.data.playerId);
      res.json(redactedGame);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to play card" });
    }
  });

  app.post("/api/games/:id/attack", async (req, res) => {
    try {
      const parsed = attackSchema.safeParse({ ...req.body, gameId: req.params.id });
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const game = await storage.getGame(parsed.data.gameId);
      if (!game) {
        return res.status(404).json({ error: "Game not found" });
      }

      const updatedGame = attack(
        game,
        parsed.data.playerId,
        parsed.data.attackerInstanceId,
        parsed.data.targetInstanceId,
        parsed.data.targetHero
      );
      const savedGame = await storage.updateGame(game.id, updatedGame);
      
      const redactedGame = redactOpponentHand(savedGame, parsed.data.playerId);
      res.json(redactedGame);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to attack" });
    }
  });

  app.post("/api/games/:id/end-turn", async (req, res) => {
    try {
      const parsed = endTurnSchema.safeParse({ ...req.body, gameId: req.params.id });
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const game = await storage.getGame(parsed.data.gameId);
      if (!game) {
        return res.status(404).json({ error: "Game not found" });
      }

      const updatedGame = endTurn(game, parsed.data.playerId);
      const savedGame = await storage.updateGame(game.id, updatedGame);
      
      const redactedGame = redactOpponentHand(savedGame, parsed.data.playerId);
      res.json(redactedGame);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to end turn" });
    }
  });

  app.delete("/api/games/:id", async (req, res) => {
    try {
      await storage.deleteGame(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete game" });
    }
  });

  return httpServer;
}

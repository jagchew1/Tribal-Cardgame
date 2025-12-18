import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { queryClient } from '@/lib/queryClient';
import { createGame, joinGame, getWaitingGames, GameState, GameListItem } from '@/lib/gameApi';
import { Swords, Plus, Users, RefreshCw, Play, ArrowLeft } from 'lucide-react';

interface GameLobbyProps {
  playerId: string;
  onGameStart: (gameId: string) => void;
  onBack: () => void;
}

export default function GameLobby({ playerId, onGameStart, onBack }: GameLobbyProps) {
  const [joinCode, setJoinCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const { data: waitingGames, isLoading, refetch } = useQuery<GameListItem[]>({
    queryKey: ['/api/games/waiting'],
    queryFn: getWaitingGames,
    refetchInterval: 5000,
  });

  const createGameMutation = useMutation({
    mutationFn: () => createGame(playerId),
    onSuccess: (game) => {
      queryClient.invalidateQueries({ queryKey: ['/api/games/waiting'] });
      onGameStart(game.id);
    },
    onError: (error: any) => {
      setError(error.message || 'Failed to create game');
    },
  });

  const joinGameMutation = useMutation({
    mutationFn: (gameId: string) => joinGame(gameId, playerId),
    onSuccess: (game) => {
      queryClient.invalidateQueries({ queryKey: ['/api/games/waiting'] });
      onGameStart(game.id);
    },
    onError: (error: any) => {
      setError(error.message || 'Failed to join game');
    },
  });

  const handleJoinByCode = () => {
    if (!joinCode.trim()) {
      setError('Please enter a game code');
      return;
    }
    setError(null);
    joinGameMutation.mutate(joinCode.trim());
  };

  const otherWaitingGames = waitingGames?.filter(g => g.player1Connected) || [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-back">
            <ArrowLeft className="w-6 h-6" />
          </Button>
          <Swords className="w-8 h-8 text-amber-500" />
          <h1 className="font-display text-3xl text-amber-400">Game Lobby</h1>
        </div>

        {error && (
          <div className="bg-red-900/50 border border-red-500 text-red-200 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <div className="grid gap-6">
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-400">
                <Plus className="w-5 h-5" />
                Create New Game
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-400 mb-4">
                Start a new game and invite a friend to join using the game code.
              </p>
              <Button 
                onClick={() => createGameMutation.mutate()}
                disabled={createGameMutation.isPending}
                data-testid="button-create-game"
                className="gap-2 bg-amber-600 hover:bg-amber-700"
              >
                {createGameMutation.isPending ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
                Create Game
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-400">
                <Users className="w-5 h-5" />
                Join by Code
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-400 mb-4">
                Enter a game code to join a friend's game.
              </p>
              <div className="flex gap-2">
                <Input
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  placeholder="Enter game code..."
                  className="font-mono"
                  data-testid="input-game-code"
                />
                <Button 
                  onClick={handleJoinByCode}
                  disabled={joinGameMutation.isPending}
                  data-testid="button-join-code"
                >
                  {joinGameMutation.isPending ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    'Join'
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-amber-400">
                  <Users className="w-5 h-5" />
                  Available Games
                </CardTitle>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => refetch()}
                  data-testid="button-refresh-games"
                >
                  <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <RefreshCw className="w-6 h-6 text-amber-500 animate-spin" />
                </div>
              ) : otherWaitingGames.length === 0 ? (
                <p className="text-slate-500 text-center py-8">
                  No games waiting for players. Create one!
                </p>
              ) : (
                <div className="space-y-2">
                  {otherWaitingGames.map((game) => (
                    <div 
                      key={game.id}
                      className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg"
                    >
                      <div>
                        <span className="font-mono text-sm text-slate-300">{game.id.slice(0, 8)}...</span>
                        <span className="text-slate-500 text-sm ml-2">Waiting for player</span>
                      </div>
                      <Button 
                        size="sm"
                        onClick={() => joinGameMutation.mutate(game.id)}
                        disabled={joinGameMutation.isPending}
                        data-testid={`button-join-${game.id}`}
                      >
                        Join
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

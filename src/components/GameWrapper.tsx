import { useEffect, useRef } from 'react';
import { createPhaserGame } from '../game/PhaserGame';
import PlayerData from '../game/managers/PlayerData';
import { useAuth } from './AuthProvider';
import { LogOut } from 'lucide-react';

export function GameWrapper() {
  const gameRef = useRef<Phaser.Game | null>(null);
  const { user, signOut } = useAuth();

  useEffect(() => {
    if (user) {
      PlayerData.initialize(user.id).then(() => {
        if (!gameRef.current) {
          gameRef.current = createPhaserGame('game-container');
        }
      });
    }

    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, [user]);

  const handleSignOut = async () => {
    if (gameRef.current) {
      gameRef.current.destroy(true);
      gameRef.current = null;
    }
    await signOut();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex flex-col items-center justify-center p-4">
      <div className="mb-4 flex justify-between items-center w-full max-w-4xl">
        <div className="text-white">
          <p className="text-sm text-gray-400">Logged in as</p>
          <p className="font-semibold">{user?.email}</p>
        </div>
        <button
          onClick={handleSignOut}
          className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition flex items-center space-x-2"
        >
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </div>

      <div
        id="game-container"
        className="rounded-2xl overflow-hidden shadow-2xl border-4 border-teal-500"
      />

      <div className="mt-6 text-center text-gray-300 max-w-2xl">
        <p className="text-sm">
          Use SPACE to cast your line when the fish is near. You have 3 attempts and 15 seconds per Hard Zone entry.
        </p>
      </div>
    </div>
  );
}

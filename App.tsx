import React, { useState, useEffect, useRef } from 'react';
import { useGameLogic } from './hooks/useGameLogic';
import { Board } from './components/Board';
import { Controller } from './components/Controller';
import { GameStatus } from './types';
import { Trophy, Layers, Zap, Play, RotateCcw } from 'lucide-react';

const App: React.FC = () => {
  const {
    stage,
    gameStatus,
    score,
    level,
    rows,
    startGame,
    setGameStatus,
    movePlayer,
    dropPlayer,
    playerRotate,
    setDropTime,
    calcDropTime
  } = useGameLogic();

  const [selectedLevel, setSelectedLevel] = useState(1);
  const appRef = useRef<HTMLDivElement>(null);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = ({ keyCode }: KeyboardEvent) => {
      if (gameStatus !== GameStatus.PLAYING) return;

      if (keyCode === 37) { // Left
        movePlayer(-1);
      } else if (keyCode === 39) { // Right
        movePlayer(1);
      } else if (keyCode === 40) { // Down
        dropPlayer();
      } else if (keyCode === 38) { // Up
        playerRotate(stage, 1);
      }
    };

    const handleKeyUp = ({ keyCode }: KeyboardEvent) => {
      if (gameStatus !== GameStatus.PLAYING) return;
      if (keyCode === 40) {
        setDropTime(calcDropTime(level));
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameStatus, movePlayer, dropPlayer, playerRotate, setDropTime, calcDropTime, level, stage]);

  // Focus handling
  useEffect(() => {
    if(appRef.current) {
        appRef.current.focus();
    }
  }, []);

  return (
    <div 
        ref={appRef}
        className="min-h-screen h-dvh w-full bg-slate-950 flex flex-col items-center overflow-hidden relative touch-none outline-none"
        tabIndex={0}
    >
      {/* Header / Scoreboard */}
      <header className="w-full max-w-md px-4 py-2 flex justify-between items-center bg-slate-900/50 backdrop-blur-md border-b border-slate-800 z-10">
        <div className="flex flex-col">
            <h1 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 italic tracking-tighter">NEON TETRIS</h1>
            <div className="flex items-center gap-1 text-xs text-slate-400">
                <Layers size={10} /> <span>Level {level}</span>
            </div>
        </div>
        
        <div className="flex gap-4">
            <div className="flex flex-col items-end">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Score</span>
                <div className="font-mono text-xl text-cyan-400 leading-none">{score}</div>
            </div>
            <div className="flex flex-col items-end">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Lines</span>
                <div className="font-mono text-xl text-purple-400 leading-none">{rows}</div>
            </div>
        </div>
      </header>

      {/* Main Game Area */}
      <main className="flex-1 w-full max-w-md flex flex-col p-4 justify-start relative">
        <div className="flex-1 w-full relative flex justify-center items-center mb-2">
             <Board stage={stage} />
             
             {/* Overlays */}
             {gameStatus === GameStatus.MENU && (
                <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm z-20 flex flex-col items-center justify-center rounded-lg border border-slate-800 p-6">
                    <Trophy size={48} className="text-yellow-500 mb-4" />
                    <h2 className="text-2xl font-bold text-white mb-6">Ready to Play?</h2>
                    
                    <div className="w-full mb-8">
                        <div className="flex justify-between mb-2 text-sm font-medium text-slate-300">
                            <span>Difficulty Level</span>
                            <span className="text-cyan-400 font-mono">{selectedLevel}</span>
                        </div>
                        <input 
                            type="range" 
                            min="1" 
                            max="10" 
                            value={selectedLevel} 
                            onChange={(e) => setSelectedLevel(Number(e.target.value))}
                            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                        />
                        <div className="flex justify-between mt-1 text-[10px] text-slate-500 font-mono">
                            <span>EASY</span>
                            <span>INSANE</span>
                        </div>
                    </div>

                    <button 
                        onClick={() => startGame(selectedLevel)}
                        className="w-full py-4 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-xl font-bold text-white text-lg shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                    >
                        <Play size={20} fill="currentColor" /> START GAME
                    </button>
                </div>
             )}

             {gameStatus === GameStatus.GAMEOVER && (
                <div className="absolute inset-0 bg-red-950/90 backdrop-blur-sm z-20 flex flex-col items-center justify-center rounded-lg border border-red-800 p-6 animate-in fade-in zoom-in duration-300">
                    <h2 className="text-4xl font-black text-red-500 mb-2 italic">GAME OVER</h2>
                    <p className="text-slate-300 mb-8">Score: <span className="text-white font-mono text-xl">{score}</span></p>
                    
                    <button 
                        onClick={() => setGameStatus(GameStatus.MENU)}
                        className="w-full py-3 bg-slate-800 border border-slate-700 rounded-xl font-bold text-white shadow-lg hover:bg-slate-700 transition-all flex items-center justify-center gap-2"
                    >
                        <RotateCcw size={18} /> TRY AGAIN
                    </button>
                </div>
             )}
        </div>

        {/* Controls */}
        <div className="mt-auto">
            <Controller 
                onMoveLeft={() => movePlayer(-1)}
                onMoveRight={() => movePlayer(1)}
                onRotate={() => playerRotate(stage, 1)}
                onDrop={() => dropPlayer()}
                onFastDropStart={() => setDropTime(50)}
                onFastDropEnd={() => setDropTime(calcDropTime(level))}
            />
        </div>
      </main>

      {/* Background Ambient Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1/2 bg-cyan-500/10 blur-[100px] -z-10 rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-1/3 bg-purple-500/10 blur-[80px] -z-10 rounded-full pointer-events-none" />
    </div>
  );
};

export default App;

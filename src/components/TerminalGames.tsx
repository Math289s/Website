'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';

/* =========================================================================
   1. RETRO TERMINAL SNAKE GAME
   ========================================================================= */

interface Point {
  x: number;
  y: number;
}

const GRID_W = 18;
const GRID_H = 12;

export function TerminalSnake({ onExit }: { onExit: () => void }) {
  const [snake, setSnake] = useState<Point[]>([
    { x: 8, y: 6 },
    { x: 7, y: 6 },
    { x: 6, y: 6 },
  ]);
  const [, setDirection] = useState<'UP' | 'DOWN' | 'LEFT' | 'RIGHT'>('RIGHT');
  const [food, setFood] = useState<Point>({ x: 13, y: 6 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('snake_highscore');
      return saved ? parseInt(saved, 10) || 0 : 0;
    }
    return 0;
  });
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const dirRef = useRef<'UP' | 'DOWN' | 'LEFT' | 'RIGHT'>('RIGHT');

  // Spawn food safely
  const spawnFood = useCallback((currentSnake: Point[]): Point => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_W),
        y: Math.floor(Math.random() * GRID_H),
      };
      const collision = currentSnake.some((p) => p.x === newFood.x && p.y === newFood.y);
      if (!collision) break;
    }
    return newFood;
  }, []);

  // Reset game
  const resetGame = () => {
    const initialSnake: Point[] = [
      { x: 8, y: 6 },
      { x: 7, y: 6 },
      { x: 6, y: 6 },
    ];
    setSnake(initialSnake);
    setDirection('RIGHT');
    dirRef.current = 'RIGHT';
    setFood(spawnFood(initialSnake));
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    setHasStarted(false);
  };

  // Change direction with safety check (cannot reverse into itself)
  const changeDirection = useCallback((newDir: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => {
    setHasStarted(true);
    const current = dirRef.current;
    if (newDir === 'UP' && current !== 'DOWN') {
      dirRef.current = 'UP';
      setDirection('UP');
    }
    if (newDir === 'DOWN' && current !== 'UP') {
      dirRef.current = 'DOWN';
      setDirection('DOWN');
    }
    if (newDir === 'LEFT' && current !== 'RIGHT') {
      dirRef.current = 'LEFT';
      setDirection('LEFT');
    }
    if (newDir === 'RIGHT' && current !== 'LEFT') {
      dirRef.current = 'RIGHT';
      setDirection('RIGHT');
    }
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') changeDirection('UP');
      if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') changeDirection('DOWN');
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') changeDirection('LEFT');
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') changeDirection('RIGHT');
      if (e.key === ' ' && !gameOver) {
        if (!hasStarted) {
          setHasStarted(true);
        } else {
          setIsPaused((p) => !p);
        }
      }
      if (e.key.toLowerCase() === 'q') onExit();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [changeDirection, gameOver, hasStarted, onExit]);

  // Main game loop - relaxed 185ms speed
  useEffect(() => {
    if (!hasStarted || gameOver || isPaused) return;

    const interval = setInterval(() => {
      setSnake((prevSnake) => {
        const head = { ...prevSnake[0] };
        const currentDir = dirRef.current;

        if (currentDir === 'UP') head.y -= 1;
        if (currentDir === 'DOWN') head.y += 1;
        if (currentDir === 'LEFT') head.x -= 1;
        if (currentDir === 'RIGHT') head.x += 1;

        // Wall collision
        if (head.x < 0 || head.x >= GRID_W || head.y < 0 || head.y >= GRID_H) {
          setGameOver(true);
          return prevSnake;
        }

        // Self collision
        if (prevSnake.some((segment) => segment.x === head.x && segment.y === head.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [head, ...prevSnake];

        // Eating food
        if (head.x === food.x && head.y === food.y) {
          setScore((s) => {
            const nextScore = s + 10;
            if (nextScore > highScore) {
              setHighScore(nextScore);
              localStorage.setItem('snake_highscore', nextScore.toString());
            }
            return nextScore;
          });
          setFood(spawnFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    }, 185);

    return () => clearInterval(interval);
  }, [hasStarted, food, gameOver, isPaused, highScore, spawnFood]);

  return (
    <div className="flex flex-col items-center justify-center p-2 text-slate-300 font-mono select-none">
      {/* Game Header Bar */}
      <div className="w-full max-w-sm flex items-center justify-between text-xs mb-2 px-1">
        <div className="flex items-center gap-3">
          <span className="text-emerald-400 font-bold">SCORE: {score}</span>
          <span className="text-slate-500">HI: {highScore}</span>
        </div>
        <div className="flex items-center gap-2">
          {!hasStarted ? (
            <button
              onClick={() => setHasStarted(true)}
              className="px-2.5 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-[10px] text-white font-bold cursor-pointer transition-colors"
            >
              Start
            </button>
          ) : (
            <button
              onClick={() => setIsPaused((p) => !p)}
              className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-400 hover:text-white cursor-pointer"
            >
              {isPaused ? 'Resume' : 'Pause'}
            </button>
          )}
          <button
            onClick={onExit}
            className="px-2 py-0.5 rounded bg-rose-950/40 border border-rose-900/60 text-[10px] text-rose-300 hover:text-rose-200 cursor-pointer"
          >
            Exit (Q)
          </button>
        </div>
      </div>

      {/* Snake Grid Matrix */}
      <div 
        className="relative bg-slate-950 border border-slate-800 rounded-lg p-1.5 shadow-inner shadow-black"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${GRID_W}, minmax(0, 1fr))`,
          gap: '2px',
          width: '100%',
          maxWidth: '340px',
        }}
      >
        {Array.from({ length: GRID_H }).map((_, y) =>
          Array.from({ length: GRID_W }).map((__, x) => {
            const isHead = snake[0].x === x && snake[0].y === y;
            const isBody = snake.slice(1).some((s) => s.x === x && s.y === y);
            const isFood = food.x === x && food.y === y;

            let cellClass = 'bg-slate-900/40';
            if (isHead) cellClass = 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]';
            else if (isBody) cellClass = 'bg-emerald-600/80';
            else if (isFood) cellClass = 'bg-cyan-400 animate-pulse shadow-[0_0_8px_rgba(34,211,238,0.9)]';

            return (
              <div
                key={`${x}-${y}`}
                className={`aspect-square rounded-[2px] transition-colors duration-75 ${cellClass}`}
              />
            );
          })
        )}

        {/* Ready to Start Overlay */}
        {!hasStarted && !gameOver && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs flex flex-col items-center justify-center p-4 rounded-lg z-10 animate-fadeIn">
            <span className="text-emerald-400 font-bold text-sm tracking-wider mb-1">[READY TO PLAY]</span>
            <p className="text-[11px] text-slate-400 text-center mb-3">
              Press any Arrow Key, WASD, or Start to begin
            </p>
            <button
              onClick={() => setHasStarted(true)}
              className="px-4 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer"
            >
              Start Game (Space)
            </button>
          </div>
        )}

        {/* Game Over Banner */}
        {gameOver && (
          <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-4 rounded-lg z-10">
            <span className="text-rose-400 font-bold text-base mb-1">[GAME OVER]</span>
            <p className="text-xs text-slate-400 mb-3">Final Score: {score}</p>
            <button
              onClick={resetGame}
              className="px-4 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors shadow-lg cursor-pointer"
            >
              Play Again (Space)
            </button>
          </div>
        )}
      </div>

      {/* Mobile-Friendly Touch D-Pad */}
      <div className="mt-3 flex flex-col items-center gap-1.5 sm:hidden">
        <button
          onClick={() => changeDirection('UP')}
          className="w-12 h-9 rounded-lg bg-slate-900 border border-slate-700 active:bg-slate-700 text-slate-200 text-base font-bold flex items-center justify-center"
          aria-label="Up"
        >
          ▲
        </button>
        <div className="flex gap-2">
          <button
            onClick={() => changeDirection('LEFT')}
            className="w-12 h-9 rounded-lg bg-slate-900 border border-slate-700 active:bg-slate-700 text-slate-200 text-base font-bold flex items-center justify-center"
            aria-label="Left"
          >
            ◀
          </button>
          <button
            onClick={() => changeDirection('DOWN')}
            className="w-12 h-9 rounded-lg bg-slate-900 border border-slate-700 active:bg-slate-700 text-slate-200 text-base font-bold flex items-center justify-center"
            aria-label="Down"
          >
            ▼
          </button>
          <button
            onClick={() => changeDirection('RIGHT')}
            className="w-12 h-9 rounded-lg bg-slate-900 border border-slate-700 active:bg-slate-700 text-slate-200 text-base font-bold flex items-center justify-center"
            aria-label="Right"
          >
            ▶
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   2. RETRO CYBER HACK MEMORY DECRYPTOR
   ========================================================================= */

const WORD_POOL = [
  'DOCKER', 'ZIMAOS', 'SERVER', 'TUNNEL', 'DIRECT',
  'PACKET', 'CIPHER', 'PYTHON', 'SECURE', 'UPTIME',
];

function generateGameState() {
  const shuffled = [...WORD_POOL].sort(() => 0.5 - Math.random());
  const selected = shuffled.slice(0, 5);
  const chosen = selected[Math.floor(Math.random() * selected.length)];
  return { candidates: selected, secretWord: chosen };
}

export function CyberHack({ onExit }: { onExit: () => void }) {
  const [{ candidates, secretWord }, setGameSetup] = useState(generateGameState);
  const [attemptsLeft, setAttemptsLeft] = useState(4);
  const [history, setHistory] = useState<Array<{ word: string; likeness: number }>>([]);
  const [gameState, setGameState] = useState<'PLAYING' | 'WON' | 'LOST'>('PLAYING');

  const initGame = () => {
    setGameSetup(generateGameState());
    setAttemptsLeft(4);
    setHistory([]);
    setGameState('PLAYING');
  };

  const calculateLikeness = (word: string, target: string): number => {
    let count = 0;
    for (let i = 0; i < word.length; i++) {
      if (word[i] === target[i]) count++;
    }
    return count;
  };

  const handleGuess = (word: string) => {
    if (gameState !== 'PLAYING') return;

    const likeness = calculateLikeness(word, secretWord);
    const newHistory = [...history, { word, likeness }];
    setHistory(newHistory);

    if (word === secretWord) {
      setGameState('WON');
    } else {
      const remaining = attemptsLeft - 1;
      setAttemptsLeft(remaining);
      if (remaining <= 0) {
        setGameState('LOST');
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-2 text-slate-300 font-mono text-xs select-none">
      <div className="w-full max-w-sm flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
        <span className="text-cyan-400 font-bold">{'// CYBER_DECRYPT_V1.0'}</span>
        <div className="flex items-center gap-2">
          <span className="text-amber-400">ATTEMPTS: {attemptsLeft}/4</span>
          <button
            onClick={onExit}
            className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-400 hover:text-white cursor-pointer"
          >
            Exit (Q)
          </button>
        </div>
      </div>

      <p className="text-slate-400 text-center mb-3">
        Determine the encryption password from the memory buffer.
      </p>

      {/* Memory Dump Words */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-sm mb-4">
        {candidates.map((word, idx) => {
          const hexAddress = `0x${(0xf400 + idx * 0x18).toString(16).toUpperCase()}`;
          const isGuessed = history.some((h) => h.word === word);

          return (
            <button
              key={word}
              disabled={isGuessed || gameState !== 'PLAYING'}
              onClick={() => handleGuess(word)}
              className={`p-2 rounded-lg border text-left flex items-center justify-between font-mono text-xs transition-all ${
                isGuessed
                  ? 'bg-slate-950/40 border-slate-900 text-slate-600 line-through'
                  : 'bg-slate-900/90 border-slate-800 hover:border-cyan-500/60 hover:bg-slate-800 text-white cursor-pointer active:scale-95'
              }`}
            >
              <span className="text-slate-500">{hexAddress}</span>
              <span className="font-bold text-cyan-300 tracking-wider">[{word}]</span>
            </button>
          );
        })}
      </div>

      {/* Likeness Log */}
      <div className="w-full max-w-sm min-h-[70px] p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 mb-3 space-y-1">
        <p className="text-[10px] text-slate-500 uppercase tracking-wide">Analysis Log:</p>
        {history.length === 0 ? (
          <p className="text-slate-600 italic">Select a word from the memory address table...</p>
        ) : (
          history.map((h, i) => (
            <div key={i} className="flex justify-between text-xs">
              <span className="text-slate-300">{h.word}</span>
              <span className="text-amber-400">Likeness={h.likeness}/6</span>
            </div>
          ))
        )}
      </div>

      {/* Game State Banner */}
      {gameState === 'WON' && (
        <div className="w-full max-w-sm p-3 rounded-lg bg-emerald-950/60 border border-emerald-800/80 text-center animate-fadeIn">
          <p className="text-emerald-400 font-bold">[ACCESS GRANTED: ROOT ACCESS UNLOCKED]</p>
          <p className="text-xs text-slate-300 mt-1">Homelab memory decrypted successfully.</p>
          <div className="mt-2 flex justify-center gap-2">
            <button
              onClick={initGame}
              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-xs cursor-pointer"
            >
              Play Again
            </button>
            <button
              onClick={onExit}
              className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded text-xs border border-slate-700 cursor-pointer"
            >
              Back to CLI
            </button>
          </div>
        </div>
      )}

      {gameState === 'LOST' && (
        <div className="w-full max-w-sm p-3 rounded-lg bg-rose-950/60 border border-rose-800/80 text-center animate-fadeIn">
          <p className="text-rose-400 font-bold">[TERMINAL LOCKED - ACCESS DENIED]</p>
          <p className="text-xs text-slate-300 mt-1">Target key was: {secretWord}</p>
          <button
            onClick={initGame}
            className="mt-2 px-3 py-1 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded text-xs cursor-pointer"
          >
            Retry Decryption
          </button>
        </div>
      )}
    </div>
  );
}

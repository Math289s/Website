'use client';

import React, { useState, useEffect, useReducer, useCallback } from 'react';

/* =========================================================================
   1. RETRO TERMINAL SNAKE GAME
   ========================================================================= */

interface Point {
  x: number;
  y: number;
}

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

const GRID_W = 18;
const GRID_H = 12;

const INITIAL_SNAKE: Point[] = [
  { x: 8, y: 6 },
  { x: 7, y: 6 },
  { x: 6, y: 6 },
];

const INITIAL_FOOD: Point = { x: 13, y: 6 };

function isOpposite(a: Direction, b: Direction): boolean {
  return (
    (a === 'UP' && b === 'DOWN') ||
    (a === 'DOWN' && b === 'UP') ||
    (a === 'LEFT' && b === 'RIGHT') ||
    (a === 'RIGHT' && b === 'LEFT')
  );
}

function pickFreeCell(occupied: Point[]): Point | null {
  const free: Point[] = [];
  for (let y = 0; y < GRID_H; y++) {
    for (let x = 0; x < GRID_W; x++) {
      if (!occupied.some((p) => p.x === x && p.y === y)) {
        free.push({ x, y });
      }
    }
  }
  if (free.length === 0) return null;
  return free[Math.floor(Math.random() * free.length)];
}

interface SnakeState {
  snake: Point[];
  food: Point;
  lastMovedDir: Direction;
  queuedDir: Direction;
  score: number;
  status: 'READY' | 'PLAYING' | 'PAUSED' | 'GAME_OVER' | 'WON';
}

type SnakeAction =
  | { type: 'START' }
  | { type: 'TOGGLE_PAUSE' }
  | { type: 'RESET' }
  | { type: 'CHANGE_DIR'; dir: Direction }
  | { type: 'TICK' };

function createInitialSnakeState(): SnakeState {
  return {
    snake: INITIAL_SNAKE,
    food: INITIAL_FOOD,
    lastMovedDir: 'RIGHT',
    queuedDir: 'RIGHT',
    score: 0,
    status: 'READY',
  };
}

function snakeReducer(state: SnakeState, action: SnakeAction): SnakeState {
  switch (action.type) {
    case 'START':
      if (state.status !== 'READY') return state;
      return { ...state, status: 'PLAYING' };

    case 'TOGGLE_PAUSE':
      if (state.status === 'PLAYING') return { ...state, status: 'PAUSED' };
      if (state.status === 'PAUSED') return { ...state, status: 'PLAYING' };
      return state;

    case 'RESET':
      return {
        ...createInitialSnakeState(),
        food: pickFreeCell(INITIAL_SNAKE) ?? INITIAL_FOOD,
      };

    case 'CHANGE_DIR': {
      if (state.status === 'GAME_OVER' || state.status === 'WON') return state;
      if (isOpposite(action.dir, state.lastMovedDir)) return state;
      return {
        ...state,
        queuedDir: action.dir,
        status: state.status === 'READY' ? 'PLAYING' : state.status,
      };
    }

    case 'TICK': {
      if (state.status !== 'PLAYING') return state;

      const dir = state.queuedDir;
      const head = { ...state.snake[0] };
      if (dir === 'UP') head.y -= 1;
      if (dir === 'DOWN') head.y += 1;
      if (dir === 'LEFT') head.x -= 1;
      if (dir === 'RIGHT') head.x += 1;

      if (head.x < 0 || head.x >= GRID_W || head.y < 0 || head.y >= GRID_H) {
        return { ...state, lastMovedDir: dir, status: 'GAME_OVER' };
      }

      const willEat = head.x === state.food.x && head.y === state.food.y;
      const bodyToCheck = willEat ? state.snake : state.snake.slice(0, -1);
      if (bodyToCheck.some((segment) => segment.x === head.x && segment.y === head.y)) {
        return { ...state, lastMovedDir: dir, status: 'GAME_OVER' };
      }

      const nextSnake = willEat
        ? [head, ...state.snake]
        : [head, ...state.snake.slice(0, -1)];

      if (!willEat) {
        return {
          ...state,
          snake: nextSnake,
          lastMovedDir: dir,
        };
      }

      const nextFood = pickFreeCell(nextSnake);
      if (!nextFood) {
        return {
          ...state,
          snake: nextSnake,
          lastMovedDir: dir,
          score: state.score + 10,
          status: 'WON',
        };
      }

      return {
        ...state,
        snake: nextSnake,
        food: nextFood,
        lastMovedDir: dir,
        score: state.score + 10,
      };
    }
  }
}

export function TerminalSnake({ onExit }: { onExit: () => void }) {
  const [state, dispatch] = useReducer(snakeReducer, undefined, createInitialSnakeState);
  const [savedHighScore, setSavedHighScore] = useState<number>(() => {
    if (typeof window === 'undefined') return 0;
    try {
      const saved = window.localStorage.getItem('snake_highscore');
      const parsed = saved ? parseInt(saved, 10) : 0;
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    } catch {
      return 0;
    }
  });

  const displayHighScore = Math.max(savedHighScore, state.score);

  useEffect(() => {
    if (state.score > savedHighScore) {
      try {
        window.localStorage.setItem('snake_highscore', String(state.score));
      } catch {
        // Ignore storage errors
      }
    }
  }, [state.score, savedHighScore]);

  const handleExit = useCallback(() => {
    if (state.score > savedHighScore) {
      setSavedHighScore(state.score);
    }
    onExit();
  }, [onExit, savedHighScore, state.score]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key;
      const lower = key.toLowerCase();

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(key)) {
        e.preventDefault();
      }

      if (key === 'ArrowUp' || lower === 'w') dispatch({ type: 'CHANGE_DIR', dir: 'UP' });
      else if (key === 'ArrowDown' || lower === 's') dispatch({ type: 'CHANGE_DIR', dir: 'DOWN' });
      else if (key === 'ArrowLeft' || lower === 'a') dispatch({ type: 'CHANGE_DIR', dir: 'LEFT' });
      else if (key === 'ArrowRight' || lower === 'd') dispatch({ type: 'CHANGE_DIR', dir: 'RIGHT' });
      else if (key === ' ') {
        if (state.status === 'READY') dispatch({ type: 'START' });
        else if (state.status === 'GAME_OVER' || state.status === 'WON') dispatch({ type: 'RESET' });
        else dispatch({ type: 'TOGGLE_PAUSE' });
      } else if (lower === 'q') {
        handleExit();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleExit, state.status]);

  useEffect(() => {
    if (state.status !== 'PLAYING') return;
    const interval = setInterval(() => {
      dispatch({ type: 'TICK' });
    }, 175);
    return () => clearInterval(interval);
  }, [state.status]);

  const isFinished = state.status === 'GAME_OVER' || state.status === 'WON';

  return (
    <div className="flex flex-col items-center justify-center p-2 text-[#181c24] dark:text-slate-300 font-mono select-none">
      <div className="w-full max-w-sm flex items-center justify-between text-xs mb-2 px-1">
        <div className="flex items-center gap-3 tabular-nums">
          <span className="text-emerald-800 dark:text-emerald-400 font-semibold">SCORE: {state.score}</span>
          <span className="text-[#3b414c] dark:text-slate-400">HI: {displayHighScore}</span>
        </div>
        <div className="flex items-center gap-2">
          {state.status === 'READY' ? (
            <button
              type="button"
              onClick={() => dispatch({ type: 'START' })}
              className="px-2.5 py-0.5 rounded bg-emerald-700 hover:bg-emerald-600 text-[11px] text-white font-semibold cursor-pointer transition-colors"
            >
              Start
            </button>
          ) : !isFinished ? (
            <button
              type="button"
              onClick={() => dispatch({ type: 'TOGGLE_PAUSE' })}
              className="px-2 py-0.5 rounded bg-[#c1baa9] dark:bg-slate-900 border border-[#a69e8e] dark:border-slate-700 text-[11px] text-[#181c24] dark:text-slate-300 cursor-pointer"
            >
              {state.status === 'PAUSED' ? 'Resume' : 'Pause'}
            </button>
          ) : null}
          <button
            type="button"
            onClick={handleExit}
            className="px-2 py-0.5 rounded bg-rose-200/70 dark:bg-rose-950/50 border border-rose-400/60 dark:border-rose-800/70 text-[11px] text-rose-900 dark:text-rose-300 cursor-pointer"
          >
            Exit (Q)
          </button>
        </div>
      </div>

      <div
        role="grid"
        aria-label="Snake game board"
        className="relative bg-[#cbc5b8] dark:bg-[#0b0f19] border border-[#a69e8e] dark:border-slate-800 rounded-lg p-1.5 shadow-inner"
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
            const isHead = state.snake[0].x === x && state.snake[0].y === y;
            const isBody = state.snake.slice(1).some((s) => s.x === x && s.y === y);
            const isFood = state.food.x === x && state.food.y === y;

            let cellClass = 'bg-[#c1baa9]/70 dark:bg-slate-900/50';
            if (isHead) cellClass = 'bg-emerald-700 dark:bg-emerald-400';
            else if (isBody) cellClass = 'bg-emerald-600/80 dark:bg-emerald-600/80';
            else if (isFood) cellClass = 'bg-[#0b4c75] dark:bg-sky-400';

            return (
              <div
                key={`${x}-${y}`}
                className={`aspect-square rounded-[2px] transition-colors duration-75 ${cellClass}`}
              />
            );
          })
        )}

        {state.status === 'READY' && (
          <div className="absolute inset-0 bg-[#d8d3c7]/92 dark:bg-[#0b0f19]/88 backdrop-blur-xs flex flex-col items-center justify-center p-4 rounded-lg z-10 animate-fadeIn">
            <span className="text-emerald-800 dark:text-emerald-400 font-semibold text-sm tracking-wider mb-1">
              [READY TO PLAY]
            </span>
            <p className="text-[11px] text-[#3b414c] dark:text-slate-400 text-center mb-3">
              Use Arrow keys, WASD, or D-pad to steer
            </p>
            <button
              type="button"
              onClick={() => dispatch({ type: 'START' })}
              className="px-4 py-1.5 rounded-md bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Start Game (Space)
            </button>
          </div>
        )}

        {state.status === 'PAUSED' && (
          <div className="absolute inset-0 bg-[#d8d3c7]/90 dark:bg-[#0b0f19]/85 backdrop-blur-xs flex flex-col items-center justify-center p-4 rounded-lg z-10">
            <span className="text-amber-800 dark:text-amber-300 font-semibold text-sm mb-2">[PAUSED]</span>
            <button
              type="button"
              onClick={() => dispatch({ type: 'TOGGLE_PAUSE' })}
              className="px-4 py-1.5 rounded-md bg-[#181c24] dark:bg-slate-800 text-[#d8d3c7] dark:text-white text-xs font-semibold cursor-pointer"
            >
              Resume (Space)
            </button>
          </div>
        )}

        {isFinished && (
          <div className="absolute inset-0 bg-[#d8d3c7]/92 dark:bg-[#0b0f19]/88 backdrop-blur-sm flex flex-col items-center justify-center p-4 rounded-lg z-10">
            <span
              className={`font-semibold text-base mb-1 ${
                state.status === 'WON'
                  ? 'text-emerald-800 dark:text-emerald-400'
                  : 'text-rose-700 dark:text-rose-400'
              }`}
            >
              {state.status === 'WON' ? '[GRID CLEARED]' : '[GAME OVER]'}
            </span>
            <p className="text-xs text-[#3b414c] dark:text-slate-400 mb-3 tabular-nums">
              Final Score: {state.score}
            </p>
            <button
              type="button"
              onClick={() => dispatch({ type: 'RESET' })}
              className="px-4 py-1.5 rounded-md bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Play Again (Space)
            </button>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-col items-center gap-1.5 sm:hidden">
        <button
          type="button"
          onClick={() => dispatch({ type: 'CHANGE_DIR', dir: 'UP' })}
          className="w-12 h-9 rounded-lg bg-[#c1baa9] dark:bg-slate-900 border border-[#a69e8e] dark:border-slate-700 text-[#181c24] dark:text-slate-200 text-base font-bold flex items-center justify-center"
          aria-label="Move up"
        >
          ▲
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => dispatch({ type: 'CHANGE_DIR', dir: 'LEFT' })}
            className="w-12 h-9 rounded-lg bg-[#c1baa9] dark:bg-slate-900 border border-[#a69e8e] dark:border-slate-700 text-[#181c24] dark:text-slate-200 text-base font-bold flex items-center justify-center"
            aria-label="Move left"
          >
            ◀
          </button>
          <button
            type="button"
            onClick={() => dispatch({ type: 'CHANGE_DIR', dir: 'DOWN' })}
            className="w-12 h-9 rounded-lg bg-[#c1baa9] dark:bg-slate-900 border border-[#a69e8e] dark:border-slate-700 text-[#181c24] dark:text-slate-200 text-base font-bold flex items-center justify-center"
            aria-label="Move down"
          >
            ▼
          </button>
          <button
            type="button"
            onClick={() => dispatch({ type: 'CHANGE_DIR', dir: 'RIGHT' })}
            className="w-12 h-9 rounded-lg bg-[#c1baa9] dark:bg-slate-900 border border-[#a69e8e] dark:border-slate-700 text-[#181c24] dark:text-slate-200 text-base font-bold flex items-center justify-center"
            aria-label="Move right"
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
  'DOCKER',
  'ZIMAOS',
  'SERVER',
  'TUNNEL',
  'DIRECT',
  'PACKET',
  'CIPHER',
  'PYTHON',
  'SECURE',
  'UPTIME',
];

function shuffleWords(words: string[]): string[] {
  const arr = [...words];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function generateGameState() {
  const selected = shuffleWords(WORD_POOL).slice(0, 5);
  const chosen = selected[Math.floor(Math.random() * selected.length)];
  return { candidates: selected, secretWord: chosen };
}

export function CyberHack({ onExit }: { onExit: () => void }) {
  const [{ candidates, secretWord }, setGameSetup] = useState(generateGameState);
  const [attemptsLeft, setAttemptsLeft] = useState(4);
  const [history, setHistory] = useState<Array<{ word: string; likeness: number }>>([]);
  const [gameState, setGameState] = useState<'PLAYING' | 'WON' | 'LOST'>('PLAYING');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'q') {
        onExit();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onExit]);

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
    setHistory((prev) => [...prev, { word, likeness }]);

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
    <div className="flex flex-col items-center justify-center p-2 text-[#181c24] dark:text-slate-300 font-mono text-xs select-none">
      <div className="w-full max-w-sm flex items-center justify-between mb-3 border-b border-[#a69e8e] dark:border-slate-800 pb-2">
        <span className="text-[#0b4c75] dark:text-sky-400 font-semibold">{'// CYBER_DECRYPT_V1.0'}</span>
        <div className="flex items-center gap-2 tabular-nums">
          <span className="text-amber-800 dark:text-amber-300">ATTEMPTS: {attemptsLeft}/4</span>
          <button
            type="button"
            onClick={onExit}
            className="px-2 py-0.5 rounded bg-[#c1baa9] dark:bg-slate-900 border border-[#a69e8e] dark:border-slate-700 text-[11px] text-[#181c24] dark:text-slate-300 cursor-pointer"
          >
            Exit (Q)
          </button>
        </div>
      </div>

      <p className="text-[#3b414c] dark:text-slate-400 text-center mb-3">
        Match the 6-character password from the memory buffer using position likeness.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-sm mb-4">
        {candidates.map((word, idx) => {
          const hexAddress = `0x${(0xf400 + idx * 0x18).toString(16).toUpperCase()}`;
          const isGuessed = history.some((h) => h.word === word);

          return (
            <button
              type="button"
              key={word}
              disabled={isGuessed || gameState !== 'PLAYING'}
              onClick={() => handleGuess(word)}
              className={`p-2 rounded-lg border text-left flex items-center justify-between font-mono text-xs transition-colors ${
                isGuessed
                  ? 'bg-[#c1baa9]/50 dark:bg-slate-950/40 border-[#a69e8e]/60 dark:border-slate-900 text-[#707580] dark:text-slate-500 line-through cursor-not-allowed'
                  : 'bg-[#cbc5b8] dark:bg-slate-900 border-[#a69e8e] dark:border-slate-800 hover:border-[#0b4c75] dark:hover:border-sky-500/60 hover:bg-[#c1baa9] dark:hover:bg-slate-800 text-[#181c24] dark:text-white cursor-pointer'
              }`}
            >
              <span className="text-[#3b414c] dark:text-slate-400">{hexAddress}</span>
              <span className="font-semibold text-[#0b4c75] dark:text-sky-300 tracking-wider">
                [{word}]
              </span>
            </button>
          );
        })}
      </div>

      <div className="w-full max-w-sm min-h-[70px] p-2.5 rounded-lg bg-[#cbc5b8] dark:bg-[#0b0f19] border border-[#a69e8e] dark:border-slate-800 mb-3 space-y-1">
        <p className="text-[10px] text-[#3b414c] dark:text-slate-400 uppercase tracking-wide">
          Analysis Log:
        </p>
        {history.length === 0 ? (
          <p className="text-[#636873] dark:text-slate-500 italic">Select a candidate from the memory table...</p>
        ) : (
          history.map((h) => (
            <div key={h.word} className="flex justify-between text-xs tabular-nums">
              <span className="text-[#181c24] dark:text-slate-300">{h.word}</span>
              <span className="text-amber-800 dark:text-amber-300">Likeness={h.likeness}/6</span>
            </div>
          ))
        )}
      </div>

      {gameState === 'WON' && (
        <div className="w-full max-w-sm p-3 rounded-lg bg-emerald-200/60 dark:bg-emerald-950/60 border border-emerald-500/40 dark:border-emerald-800/80 text-center animate-fadeIn">
          <p className="text-emerald-900 dark:text-emerald-400 font-semibold">
            [ACCESS GRANTED: KEY MATCHED]
          </p>
          <p className="text-xs text-[#181c24] dark:text-slate-300 mt-1">
            Memory buffer decrypted successfully.
          </p>
          <div className="mt-2 flex justify-center gap-2">
            <button
              type="button"
              onClick={initGame}
              className="px-3 py-1 bg-emerald-700 hover:bg-emerald-600 text-white font-semibold rounded text-xs cursor-pointer"
            >
              Play Again
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-3 py-1 bg-[#cbc5b8] dark:bg-slate-900 text-[#181c24] dark:text-slate-300 rounded text-xs border border-[#a69e8e] dark:border-slate-700 cursor-pointer"
            >
              Back to CLI
            </button>
          </div>
        </div>
      )}

      {gameState === 'LOST' && (
        <div className="w-full max-w-sm p-3 rounded-lg bg-rose-200/70 dark:bg-rose-950/60 border border-rose-400/60 dark:border-rose-800/80 text-center animate-fadeIn">
          <p className="text-rose-900 dark:text-rose-400 font-semibold">
            [TERMINAL LOCKED - ACCESS DENIED]
          </p>
          <p className="text-xs text-[#181c24] dark:text-slate-300 mt-1">
            Target key was: {secretWord}
          </p>
          <button
            type="button"
            onClick={initGame}
            className="mt-2 px-3 py-1 bg-rose-700 hover:bg-rose-600 text-white font-semibold rounded text-xs cursor-pointer"
          >
            Retry Decryption
          </button>
        </div>
      )}
    </div>
  );
}

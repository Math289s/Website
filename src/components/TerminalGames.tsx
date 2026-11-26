'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

/* =========================================================================
   1. RETRO TERMINAL SNAKE GAME
   ========================================================================= */

interface Point {
  x: number;
  y: number;
}

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type GameStatus = 'READY' | 'PLAYING' | 'PAUSED' | 'GAME_OVER' | 'WON';

const GRID_W = 18;
const GRID_H = 12;
const BASE_STEP_MS = 115;
const MIN_STEP_MS = 78;
const MAX_DIR_QUEUE = 3;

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

function getStepDurationMs(score: number): number {
  return Math.max(MIN_STEP_MS, BASE_STEP_MS - Math.floor(score / 30) * 2);
}

function enqueueDirection(
  activeDir: Direction,
  dirQueue: Direction[],
  nextDir: Direction
): Direction[] {
  const referenceDir = dirQueue.length > 0 ? dirQueue[dirQueue.length - 1] : activeDir;
  if (nextDir === referenceDir || isOpposite(nextDir, referenceDir)) {
    return dirQueue;
  }
  if (dirQueue.length >= MAX_DIR_QUEUE) {
    return dirQueue;
  }
  return [...dirQueue, nextDir];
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

interface SnakeSimState {
  prevSnake: Point[];
  currSnake: Point[];
  food: Point;
  ateThisStep: boolean;
  activeDir: Direction;
  dirQueue: Direction[];
  score: number;
  status: GameStatus;
  stepProgress: number;
  lastFrameTime: number | null;
}

function createInitialSimState(food: Point = INITIAL_FOOD): SnakeSimState {
  return {
    prevSnake: INITIAL_SNAKE,
    currSnake: INITIAL_SNAKE,
    food,
    ateThisStep: false,
    activeDir: 'RIGHT',
    dirQueue: [],
    score: 0,
    status: 'READY',
    stepProgress: 1,
    lastFrameTime: null,
  };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawSnakeCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  sim: SnakeSimState,
  now: number,
  reducedMotion: boolean
) {
  const isDark = document.documentElement.classList.contains('dark');
  const pad = 6;
  const gap = 2;
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;
  const cellW = (innerW - gap * (GRID_W - 1)) / GRID_W;
  const cellH = (innerH - gap * (GRID_H - 1)) / GRID_H;
  const cellSize = Math.min(cellW, cellH);

  const cellCenter = (p: Point): Point => ({
    x: pad + p.x * (cellW + gap) + cellW / 2,
    y: pad + p.y * (cellH + gap) + cellH / 2,
  });

  // Board background
  ctx.fillStyle = isDark ? '#0b0f19' : '#cbc5b8';
  ctx.fillRect(0, 0, width, height);

  // Subtle grid tiles
  ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.6)' : 'rgba(193, 186, 169, 0.72)';
  for (let y = 0; y < GRID_H; y++) {
    for (let x = 0; x < GRID_W; x++) {
      const cx = pad + x * (cellW + gap);
      const cy = pad + y * (cellH + gap);
      drawRoundedRect(ctx, cx, cy, cellW, cellH, 2.5);
      ctx.fill();
    }
  }

  // Visual progress (snap immediately to target cell when reduced-motion is preferred)
  const isInterpolating = sim.prevSnake !== sim.currSnake;
  const p = isInterpolating
    ? reducedMotion
      ? 1
      : Math.min(1, Math.max(0, sim.stepProgress))
    : 1;

  // Draw food (shrinks smoothly as the snake swallows it)
  let foodScale = reducedMotion ? 1 : 1 + 0.07 * Math.sin(now * 0.006);
  if (sim.ateThisStep) {
    const swallow = Math.max(0, (p - 0.25) / 0.75);
    foodScale *= Math.max(0, 1 - swallow);
  }
  if (foodScale > 0.02) {
    const fc = cellCenter(sim.food);
    const radius = cellSize * 0.34 * foodScale;

    ctx.save();
    if (!reducedMotion) {
      ctx.shadowColor = isDark ? 'rgba(56, 189, 248, 0.55)' : 'rgba(11, 76, 117, 0.35)';
      ctx.shadowBlur = 8;
    }
    ctx.fillStyle = isDark ? '#38bdf8' : '#0b4c75';
    ctx.beginPath();
    ctx.arc(fc.x, fc.y, radius, 0, Math.PI * 2);
    ctx.fill();

    // Inner specular highlight
    ctx.shadowBlur = 0;
    ctx.fillStyle = isDark ? 'rgba(224, 242, 254, 0.65)' : 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.arc(fc.x - radius * 0.28, fc.y - radius * 0.28, radius * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Build interpolated centerline polyline from head to tail
  const prev = sim.prevSnake;
  const curr = sim.currSnake;
  const rawPoints: Point[] = [];

  if (!isInterpolating) {
    for (let i = 0; i < curr.length; i++) {
      rawPoints.push(cellCenter(curr[i]));
    }
  } else {
    const prevHead = cellCenter(prev[0]);
    const currHead = cellCenter(curr[0]);
    rawPoints.push({
      x: prevHead.x + (currHead.x - prevHead.x) * p,
      y: prevHead.y + (currHead.y - prevHead.y) * p,
    });

    if (sim.ateThisStep) {
      for (let i = 0; i < prev.length; i++) {
        rawPoints.push(cellCenter(prev[i]));
      }
    } else {
      for (let i = 0; i < prev.length - 1; i++) {
        rawPoints.push(cellCenter(prev[i]));
      }
      if (prev.length >= 2) {
        const prevTail = cellCenter(prev[prev.length - 1]);
        const nextTail = cellCenter(prev[prev.length - 2]);
        rawPoints.push({
          x: prevTail.x + (nextTail.x - prevTail.x) * p,
          y: prevTail.y + (nextTail.y - prevTail.y) * p,
        });
      }
    }
  }

  // Deduplicate consecutive near-identical points to avoid zero-length Canvas joins
  const points: Point[] = [];
  for (const pt of rawPoints) {
    const last = points[points.length - 1];
    if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) > 0.05) {
      points.push(pt);
    }
  }

  // Draw continuous smooth body
  if (points.length >= 2) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.lineWidth = cellSize * 0.78;
    ctx.strokeStyle = isDark ? '#059669' : '#059669';
    ctx.stroke();

    // Subtle inner spine highlight for depth
    ctx.lineWidth = cellSize * 0.28;
    ctx.strokeStyle = isDark ? 'rgba(52, 211, 153, 0.28)' : 'rgba(167, 243, 208, 0.28)';
    ctx.stroke();
    ctx.restore();
  }

  // Draw head capsule + directional eyes
  const headCenter = points[0] ?? cellCenter(curr[0]);
  const headRadius = cellSize * 0.44;
  ctx.save();
  ctx.fillStyle =
    sim.status === 'GAME_OVER'
      ? isDark
        ? '#fb7185'
        : '#be123c'
      : isDark
      ? '#34d399'
      : '#047857';
  ctx.beginPath();
  ctx.arc(headCenter.x, headCenter.y, headRadius, 0, Math.PI * 2);
  ctx.fill();

  const dirVec: Point =
    sim.activeDir === 'UP'
      ? { x: 0, y: -1 }
      : sim.activeDir === 'DOWN'
      ? { x: 0, y: 1 }
      : sim.activeDir === 'LEFT'
      ? { x: -1, y: 0 }
      : { x: 1, y: 0 };
  const perpVec: Point = { x: -dirVec.y, y: dirVec.x };

  const eyeForward = headRadius * 0.34;
  const eyeSpread = headRadius * 0.42;
  const eyeRadius = Math.max(1.5, cellSize * 0.11);

  ctx.fillStyle = isDark ? '#064e3b' : '#ecfdf5';
  for (const side of [-1, 1]) {
    const ex = headCenter.x + dirVec.x * eyeForward + perpVec.x * eyeSpread * side;
    const ey = headCenter.y + dirVec.y * eyeForward + perpVec.y * eyeSpread * side;
    ctx.beginPath();
    ctx.arc(ex, ey, eyeRadius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function TerminalSnake({ onExit }: { onExit: () => void }) {
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<GameStatus>('READY');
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

  const simRef = useRef<SnakeSimState>(createInitialSimState());
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const boardContainerRef = useRef<HTMLDivElement | null>(null);
  const touchStartRef = useRef<Point | null>(null);
  const reducedMotionRef = useRef(false);

  const displayHighScore = Math.max(savedHighScore, score);

  useEffect(() => {
    if (score > savedHighScore) {
      try {
        window.localStorage.setItem('snake_highscore', String(score));
      } catch {
        // Ignore storage errors
      }
    }
  }, [score, savedHighScore]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const renderCanvasFrame = useCallback((now: number = performance.now()) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;
    if (width <= 0 || height <= 0) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    drawSnakeCanvas(ctx, width, height, simRef.current, now, reducedMotionRef.current);
    ctx.restore();
  }, []);

  const handleExit = useCallback(() => {
    const currentScore = simRef.current.score;
    if (currentScore > savedHighScore) {
      setSavedHighScore(currentScore);
    }
    onExit();
  }, [onExit, savedHighScore]);

  const startGame = useCallback(() => {
    const sim = simRef.current;
    if (sim.status !== 'READY') return;
    sim.status = 'PLAYING';
    sim.stepProgress = 1;
    sim.lastFrameTime = null;
    setStatus('PLAYING');
  }, []);

  const togglePause = useCallback(() => {
    const sim = simRef.current;
    if (sim.status === 'PLAYING') {
      sim.status = 'PAUSED';
      sim.lastFrameTime = null;
      setStatus('PAUSED');
      renderCanvasFrame();
    } else if (sim.status === 'PAUSED') {
      sim.status = 'PLAYING';
      sim.lastFrameTime = null;
      setStatus('PLAYING');
    }
  }, [renderCanvasFrame]);

  const resetGame = useCallback(() => {
    const nextFood = pickFreeCell(INITIAL_SNAKE) ?? INITIAL_FOOD;
    simRef.current = createInitialSimState(nextFood);
    setScore(0);
    setStatus('READY');
    renderCanvasFrame();
  }, [renderCanvasFrame]);

  const queueDirection = useCallback((dir: Direction) => {
    const sim = simRef.current;
    if (sim.status === 'GAME_OVER' || sim.status === 'WON' || sim.status === 'PAUSED') {
      return;
    }

    const nextQueue = enqueueDirection(sim.activeDir, sim.dirQueue, dir);

    if (sim.status === 'READY') {
      // Prevent starting by reversing directly into your own body
      if (nextQueue === sim.dirQueue && dir !== sim.activeDir) {
        return;
      }
      sim.dirQueue = nextQueue;
      sim.status = 'PLAYING';
      sim.stepProgress = 1;
      sim.lastFrameTime = null;
      setStatus('PLAYING');
      return;
    }

    sim.dirQueue = nextQueue;
  }, []);

  // Size canvas sharply to container + redraw on theme class toggles
  useEffect(() => {
    const container = boardContainerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const syncCanvasSize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      renderCanvasFrame();
    };

    syncCanvasSize();

    const resizeObserver = new ResizeObserver(syncCanvasSize);
    resizeObserver.observe(container);

    const themeObserver = new MutationObserver(() => {
      renderCanvasFrame();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => {
      resizeObserver.disconnect();
      themeObserver.disconnect();
    };
  }, [renderCanvasFrame]);

  // Keyboard controls (attached once without churning on every score/tick)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable
      ) {
        return;
      }

      const key = e.key;
      const lower = key.toLowerCase();

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(key)) {
        e.preventDefault();
      }

      if (key === 'ArrowUp' || lower === 'w') {
        queueDirection('UP');
      } else if (key === 'ArrowDown' || lower === 's') {
        queueDirection('DOWN');
      } else if (key === 'ArrowLeft' || lower === 'a') {
        queueDirection('LEFT');
      } else if (key === 'ArrowRight' || lower === 'd') {
        queueDirection('RIGHT');
      } else if (key === ' ' && !e.repeat) {
        const currentStatus = simRef.current.status;
        if (currentStatus === 'READY') startGame();
        else if (currentStatus === 'GAME_OVER' || currentStatus === 'WON') resetGame();
        else togglePause();
      } else if (lower === 'q' && !e.repeat) {
        handleExit();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleExit, queueDirection, resetGame, startGame, togglePause]);

  // Smooth 60/120fps requestAnimationFrame simulation + interpolation loop
  useEffect(() => {
    if (status !== 'PLAYING') {
      renderCanvasFrame();
      return;
    }

    let rafId = 0;

    const advanceStep = (sim: SnakeSimState) => {
      if (sim.ateThisStep) {
        sim.score += 10;
        setScore(sim.score);
        sim.ateThisStep = false;

        const nextFood = pickFreeCell(sim.currSnake);
        if (!nextFood) {
          sim.prevSnake = sim.currSnake;
          sim.stepProgress = 1;
          sim.status = 'WON';
          setStatus('WON');
          return;
        }
        sim.food = nextFood;
      }

      const nextDir = sim.dirQueue.shift() ?? sim.activeDir;
      const currentHead = sim.currSnake[0];
      const nextHead: Point = {
        x: currentHead.x + (nextDir === 'RIGHT' ? 1 : nextDir === 'LEFT' ? -1 : 0),
        y: currentHead.y + (nextDir === 'DOWN' ? 1 : nextDir === 'UP' ? -1 : 0),
      };

      if (nextHead.x < 0 || nextHead.x >= GRID_W || nextHead.y < 0 || nextHead.y >= GRID_H) {
        sim.activeDir = nextDir;
        sim.prevSnake = sim.currSnake;
        sim.stepProgress = 1;
        sim.status = 'GAME_OVER';
        setStatus('GAME_OVER');
        return;
      }

      const willEat = nextHead.x === sim.food.x && nextHead.y === sim.food.y;
      const bodyToCheck = willEat ? sim.currSnake : sim.currSnake.slice(0, -1);
      if (bodyToCheck.some((segment) => segment.x === nextHead.x && segment.y === nextHead.y)) {
        sim.activeDir = nextDir;
        sim.prevSnake = sim.currSnake;
        sim.stepProgress = 1;
        sim.status = 'GAME_OVER';
        setStatus('GAME_OVER');
        return;
      }

      sim.prevSnake = sim.currSnake;
      sim.currSnake = willEat
        ? [nextHead, ...sim.currSnake]
        : [nextHead, ...sim.currSnake.slice(0, -1)];
      sim.ateThisStep = willEat;
      sim.activeDir = nextDir;
    };

    const tickFrame = (now: number) => {
      const sim = simRef.current;
      if (sim.status !== 'PLAYING') return;

      const stepMs = getStepDurationMs(sim.score);
      const rawDt = sim.lastFrameTime === null ? 0 : now - sim.lastFrameTime;
      sim.lastFrameTime = now;

      // Clamp dt so tab switches or frame hitches never teleport the snake
      const dt = Math.min(Math.max(rawDt, 0), 64);
      sim.stepProgress += dt / stepMs;

      while (sim.stepProgress >= 1 && sim.status === 'PLAYING') {
        sim.stepProgress -= 1;
        advanceStep(sim);
      }

      renderCanvasFrame(now);

      if (sim.status === 'PLAYING') {
        rafId = window.requestAnimationFrame(tickFrame);
      }
    };

    rafId = window.requestAnimationFrame(tickFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [renderCanvasFrame, status]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    const touch = e.touches[0];
    if (!start || !touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const threshold = 18;
    if (Math.hypot(dx, dy) < threshold) return;

    if (Math.abs(dx) > Math.abs(dy)) {
      queueDirection(dx > 0 ? 'RIGHT' : 'LEFT');
    } else {
      queueDirection(dy > 0 ? 'DOWN' : 'UP');
    }
    // Reset anchor so continuous multi-turn swipes register without lifting finger
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = () => {
    touchStartRef.current = null;
  };

  const isFinished = status === 'GAME_OVER' || status === 'WON';

  const renderDpadButton = (dir: Direction, label: string, symbol: string) => (
    <button
      type="button"
      onPointerDown={(e) => {
        e.preventDefault();
        queueDirection(dir);
      }}
      onClick={() => queueDirection(dir)}
      className="w-12 h-9 rounded-lg bg-[#c1baa9] dark:bg-slate-900 border border-[#a69e8e] dark:border-slate-700 text-[#181c24] dark:text-slate-200 text-base font-bold flex items-center justify-center active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
      aria-label={label}
    >
      {symbol}
    </button>
  );

  return (
    <div className="flex flex-col items-center justify-center p-2 text-[#181c24] dark:text-slate-300 font-mono select-none">
      <div className="w-full max-w-[360px] flex items-center justify-between text-xs mb-2 px-1">
        <div className="flex items-center gap-3 tabular-nums" aria-live="polite">
          <span className="text-emerald-800 dark:text-emerald-400 font-semibold">SCORE: {score}</span>
          <span className="text-[#3b414c] dark:text-slate-400">HI: {displayHighScore}</span>
        </div>
        <div className="flex items-center gap-2">
          {status === 'READY' ? (
            <button
              type="button"
              onClick={startGame}
              className="px-2.5 py-0.5 rounded bg-emerald-700 hover:bg-emerald-600 text-[11px] text-white font-semibold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              Start
            </button>
          ) : !isFinished ? (
            <button
              type="button"
              onClick={togglePause}
              className="px-2 py-0.5 rounded bg-[#c1baa9] dark:bg-slate-900 border border-[#a69e8e] dark:border-slate-700 text-[11px] text-[#181c24] dark:text-slate-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              {status === 'PAUSED' ? 'Resume' : 'Pause'}
            </button>
          ) : null}
          <button
            type="button"
            onClick={handleExit}
            className="px-2 py-0.5 rounded bg-rose-200/70 dark:bg-rose-950/50 border border-rose-400/60 dark:border-rose-800/70 text-[11px] text-rose-900 dark:text-rose-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            Exit (Q)
          </button>
        </div>
      </div>

      <div
        ref={boardContainerRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="relative w-full max-w-[360px] aspect-[3/2] bg-[#cbc5b8] dark:bg-[#0b0f19] border border-[#a69e8e] dark:border-slate-800 rounded-lg overflow-hidden shadow-inner touch-none"
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Snake game board, score ${score}, status ${status.toLowerCase()}`}
          className="block w-full h-full"
        />

        {status === 'READY' && (
          <div className="absolute inset-0 bg-[#d8d3c7]/92 dark:bg-[#0b0f19]/88 backdrop-blur-xs flex flex-col items-center justify-center p-4 rounded-lg z-10 animate-fadeIn">
            <span className="text-emerald-800 dark:text-emerald-400 font-semibold text-sm tracking-wider mb-1">
              [READY TO PLAY]
            </span>
            <p className="text-[11px] text-[#3b414c] dark:text-slate-400 text-center mb-3">
              Use Arrow keys, WASD, swipe, or D-pad to steer
            </p>
            <button
              type="button"
              onClick={startGame}
              className="px-4 py-1.5 rounded-md bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              Start Game (Space)
            </button>
          </div>
        )}

        {status === 'PAUSED' && (
          <div className="absolute inset-0 bg-[#d8d3c7]/90 dark:bg-[#0b0f19]/85 backdrop-blur-xs flex flex-col items-center justify-center p-4 rounded-lg z-10">
            <span className="text-amber-800 dark:text-amber-300 font-semibold text-sm mb-2">[PAUSED]</span>
            <button
              type="button"
              onClick={togglePause}
              className="px-4 py-1.5 rounded-md bg-[#181c24] dark:bg-slate-800 text-[#d8d3c7] dark:text-white text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              Resume (Space)
            </button>
          </div>
        )}

        {isFinished && (
          <div className="absolute inset-0 bg-[#d8d3c7]/92 dark:bg-[#0b0f19]/88 backdrop-blur-sm flex flex-col items-center justify-center p-4 rounded-lg z-10">
            <span
              className={`font-semibold text-base mb-1 ${
                status === 'WON'
                  ? 'text-emerald-800 dark:text-emerald-400'
                  : 'text-rose-700 dark:text-rose-400'
              }`}
            >
              {status === 'WON' ? '[GRID CLEARED]' : '[GAME OVER]'}
            </span>
            <p className="text-xs text-[#3b414c] dark:text-slate-400 mb-3 tabular-nums">
              Final Score: {score}
            </p>
            <button
              type="button"
              onClick={resetGame}
              className="px-4 py-1.5 rounded-md bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              Play Again (Space)
            </button>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-col items-center gap-1.5 sm:hidden">
        {renderDpadButton('UP', 'Move up', '▲')}
        <div className="flex gap-2">
          {renderDpadButton('LEFT', 'Move left', '◀')}
          {renderDpadButton('DOWN', 'Move down', '▼')}
          {renderDpadButton('RIGHT', 'Move right', '▶')}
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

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
type GameMode = 'classic' | 'wrap' | 'maze' | 'blitz';

interface ModeConfig {
  id: GameMode;
  label: string;
  baseStepMs: number;
  minStepMs: number;
  pointsPerApple: number;
  wrapWalls: boolean;
  obstacles: Point[];
}

const GRID_W = 18;
const GRID_H = 12;
const MAX_DIR_QUEUE = 3;
const MIN_APPLES = 1;
const MAX_APPLES = 10;

const MAZE_OBSTACLES: Point[] = [
  { x: 4, y: 3 },
  { x: 4, y: 4 },
  { x: 13, y: 3 },
  { x: 13, y: 4 },
  { x: 4, y: 7 },
  { x: 4, y: 8 },
  { x: 13, y: 7 },
  { x: 13, y: 8 },
];

const GAME_MODES: Record<GameMode, ModeConfig> = {
  classic: {
    id: 'classic',
    label: 'Classic',
    baseStepMs: 142,
    minStepMs: 92,
    pointsPerApple: 10,
    wrapWalls: false,
    obstacles: [],
  },
  wrap: {
    id: 'wrap',
    label: 'Wrap',
    baseStepMs: 142,
    minStepMs: 92,
    pointsPerApple: 10,
    wrapWalls: true,
    obstacles: [],
  },
  maze: {
    id: 'maze',
    label: 'Maze',
    baseStepMs: 148,
    minStepMs: 96,
    pointsPerApple: 15,
    wrapWalls: false,
    obstacles: MAZE_OBSTACLES,
  },
  blitz: {
    id: 'blitz',
    label: 'Blitz',
    baseStepMs: 108,
    minStepMs: 72,
    pointsPerApple: 20,
    wrapWalls: false,
    obstacles: [],
  },
};

const MODE_ORDER: GameMode[] = ['classic', 'wrap', 'maze', 'blitz'];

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

function getStepDurationMs(score: number, mode: GameMode): number {
  const cfg = GAME_MODES[mode];
  return Math.max(cfg.minStepMs, cfg.baseStepMs - Math.floor(score / 40) * 2);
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

function createInitialApples(mode: GameMode, count: number): Point[] {
  const obstacles = GAME_MODES[mode].obstacles;
  const apples: Point[] = [];
  const isOccupied = (pt: Point) =>
    INITIAL_SNAKE.some((s) => s.x === pt.x && s.y === pt.y) ||
    obstacles.some((o) => o.x === pt.x && o.y === pt.y) ||
    apples.some((a) => a.x === pt.x && a.y === pt.y);

  if (!isOccupied(INITIAL_FOOD)) {
    apples.push(INITIAL_FOOD);
  }

  while (apples.length < count) {
    const next = pickFreeCell([...INITIAL_SNAKE, ...obstacles, ...apples]);
    if (!next) break;
    apples.push(next);
  }
  return apples;
}

interface SnakeSimState {
  mode: GameMode;
  targetAppleCount: number;
  prevSnake: Point[];
  currSnake: Point[];
  apples: Point[];
  eatingApple: Point | null;
  activeDir: Direction;
  dirQueue: Direction[];
  score: number;
  status: GameStatus;
  stepProgress: number;
  lastFrameTime: number | null;
}

function createInitialSimState(mode: GameMode = 'classic', appleCount = 1): SnakeSimState {
  return {
    mode,
    targetAppleCount: appleCount,
    prevSnake: INITIAL_SNAKE,
    currSnake: INITIAL_SNAKE,
    apples: createInitialApples(mode, appleCount),
    eatingApple: null,
    activeDir: 'RIGHT',
    dirQueue: [],
    score: 0,
    status: 'READY',
    stepProgress: 1,
    lastFrameTime: null,
  };
}

function getHighScoreStorageKey(mode: GameMode): string {
  return mode === 'classic' ? 'snake_highscore' : `snake_highscore_${mode}`;
}

function readHighScore(mode: GameMode): number {
  if (typeof window === 'undefined') return 0;
  try {
    const saved = window.localStorage.getItem(getHighScoreStorageKey(mode));
    const parsed = saved ? parseInt(saved, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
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

function isWrappedStep(a: Point, b: Point): boolean {
  return Math.abs(b.x - a.x) > 1 || Math.abs(b.y - a.y) > 1;
}

function getStepDelta(a: Point, b: Point): Point {
  if (!isWrappedStep(a, b)) {
    return { x: b.x - a.x, y: b.y - a.y };
  }
  if (Math.abs(b.x - a.x) > 1) {
    return { x: b.x - a.x > 1 ? -1 : 1, y: 0 };
  }
  return { x: 0, y: b.y - a.y > 1 ? -1 : 1 };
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
  const modeCfg = GAME_MODES[sim.mode];
  const pad = 6;
  const gap = 2;
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;
  const cellW = (innerW - gap * (GRID_W - 1)) / GRID_W;
  const cellH = (innerH - gap * (GRID_H - 1)) / GRID_H;
  const cellSize = Math.min(cellW, cellH);

  const toPixel = (gx: number, gy: number): Point => ({
    x: pad + gx * (cellW + gap) + cellW / 2,
    y: pad + gy * (cellH + gap) + cellH / 2,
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

  // Draw obstacles for Maze mode
  if (modeCfg.obstacles.length > 0) {
    for (const obs of modeCfg.obstacles) {
      const ox = pad + obs.x * (cellW + gap);
      const oy = pad + obs.y * (cellH + gap);
      ctx.fillStyle = isDark ? '#334155' : '#646b77';
      drawRoundedRect(ctx, ox + 0.5, oy + 0.5, cellW - 1, cellH - 1, 3);
      ctx.fill();

      ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.35)' : 'rgba(24, 28, 36, 0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // Visual progress (snap immediately to target cell when reduced-motion is preferred)
  const isInterpolating = sim.prevSnake !== sim.currSnake;
  const p = isInterpolating
    ? reducedMotion
      ? 1
      : Math.min(1, Math.max(0, sim.stepProgress))
    : 1;

  // Draw apples (each pulses gently; the apple being eaten shrinks as the head reaches it)
  for (const apple of sim.apples) {
    let foodScale = reducedMotion ? 1 : 1 + 0.07 * Math.sin(now * 0.006 + apple.x + apple.y);
    const isBeingEaten =
      sim.eatingApple !== null &&
      sim.eatingApple.x === apple.x &&
      sim.eatingApple.y === apple.y;

    if (isBeingEaten) {
      const swallow = Math.max(0, (p - 0.25) / 0.75);
      foodScale *= Math.max(0, 1 - swallow);
    }

    if (foodScale <= 0.02) continue;

    const fc = toPixel(apple.x, apple.y);
    const radius = cellSize * 0.34 * foodScale;

    ctx.save();
    if (!reducedMotion) {
      ctx.shadowColor =
        sim.mode === 'blitz'
          ? isDark
            ? 'rgba(251, 191, 36, 0.5)'
            : 'rgba(180, 83, 9, 0.35)'
          : isDark
          ? 'rgba(56, 189, 248, 0.55)'
          : 'rgba(11, 76, 117, 0.35)';
      ctx.shadowBlur = 8;
    }
    ctx.fillStyle =
      sim.mode === 'blitz'
        ? isDark
          ? '#fbbf24'
          : '#b45309'
        : isDark
        ? '#38bdf8'
        : '#0b4c75';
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

  // Build continuous polyline segments in grid space (splitting cleanly across portal wraps)
  const gridPaths: Point[][] = [];
  let currentPath: Point[] = [];
  const pushSegment = (a: Point, b: Point) => {
    if (isWrappedStep(a, b)) {
      const d = getStepDelta(a, b);
      currentPath.push({ x: a.x + d.x * 0.55, y: a.y + d.y * 0.55 });
      gridPaths.push(currentPath);
      currentPath = [{ x: b.x - d.x * 0.55, y: b.y - d.y * 0.55 }, b];
    } else {
      currentPath.push(b);
    }
  };

  const prev = sim.prevSnake;
  const curr = sim.currSnake;
  let headGridPt: Point = curr[0];

  if (!isInterpolating) {
    currentPath = [curr[0]];
    for (let i = 1; i < curr.length; i++) {
      pushSegment(curr[i - 1], curr[i]);
    }
    gridPaths.push(currentPath);
  } else {
    const pHead = prev[0];
    const cHead = curr[0];
    const headWrapped = isWrappedStep(pHead, cHead);
    const headDelta = getStepDelta(pHead, cHead);

    if (!headWrapped) {
      headGridPt = {
        x: pHead.x + headDelta.x * p,
        y: pHead.y + headDelta.y * p,
      };
      currentPath = [headGridPt, pHead];
    } else if (p < 0.5) {
      headGridPt = {
        x: pHead.x + headDelta.x * p,
        y: pHead.y + headDelta.y * p,
      };
      currentPath = [headGridPt, pHead];
    } else {
      headGridPt = {
        x: cHead.x - headDelta.x * (1 - p),
        y: cHead.y - headDelta.y * (1 - p),
      };
      gridPaths.push([headGridPt, { x: cHead.x - headDelta.x * 0.55, y: cHead.y - headDelta.y * 0.55 }]);
      currentPath = [{ x: pHead.x + headDelta.x * 0.55, y: pHead.y + headDelta.y * 0.55 }, pHead];
    }

    const bodyEnd = sim.eatingApple ? prev.length : prev.length - 1;
    for (let i = 1; i < bodyEnd; i++) {
      pushSegment(prev[i - 1], prev[i]);
    }

    if (!sim.eatingApple && prev.length >= 2) {
      const pTail = prev[prev.length - 1];
      const nTail = prev[prev.length - 2];
      const tailWrapped = isWrappedStep(pTail, nTail);
      const tailDelta = getStepDelta(pTail, nTail);

      if (!tailWrapped) {
        currentPath.push({
          x: pTail.x + tailDelta.x * p,
          y: pTail.y + tailDelta.y * p,
        });
      } else if (p < 0.5) {
        pushSegment(nTail, pTail);
        // Replace final pTail with interpolated exiting tail
        currentPath[currentPath.length - 1] = {
          x: pTail.x + tailDelta.x * p,
          y: pTail.y + tailDelta.y * p,
        };
      } else {
        currentPath.push({
          x: nTail.x - tailDelta.x * (1 - p),
          y: nTail.y - tailDelta.y * (1 - p),
        });
      }
    }

    gridPaths.push(currentPath);
  }

  // Clip snake drawing to inner board bounds so wrapped edges exit/enter cleanly
  ctx.save();
  ctx.beginPath();
  ctx.rect(pad, pad, innerW, innerH);
  ctx.clip();

  // Draw continuous smooth body across all non-wrapped subpaths
  for (const path of gridPaths) {
    const pixelPts: Point[] = [];
    for (const gp of path) {
      const px = toPixel(gp.x, gp.y);
      const last = pixelPts[pixelPts.length - 1];
      if (!last || Math.hypot(px.x - last.x, px.y - last.y) > 0.05) {
        pixelPts.push(px);
      }
    }
    if (pixelPts.length < 2) continue;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(pixelPts[0].x, pixelPts[0].y);
    for (let i = 1; i < pixelPts.length; i++) {
      ctx.lineTo(pixelPts[i].x, pixelPts[i].y);
    }
    ctx.lineWidth = cellSize * 0.78;
    ctx.strokeStyle = '#059669';
    ctx.stroke();

    // Subtle inner spine highlight for depth
    ctx.lineWidth = cellSize * 0.28;
    ctx.strokeStyle = isDark ? 'rgba(52, 211, 153, 0.28)' : 'rgba(167, 243, 208, 0.28)';
    ctx.stroke();
    ctx.restore();
  }

  // Draw head capsule + directional eyes
  const headCenter = toPixel(headGridPt.x, headGridPt.y);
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
  ctx.restore();
}

export function TerminalSnake({ onExit }: { onExit: () => void }) {
  const [mode, setMode] = useState<GameMode>('classic');
  const [appleCount, setAppleCount] = useState(1);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<GameStatus>('READY');
  const [savedHighScore, setSavedHighScore] = useState<number>(() => readHighScore('classic'));

  const simRef = useRef<SnakeSimState>(createInitialSimState('classic', 1));
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const boardContainerRef = useRef<HTMLDivElement | null>(null);
  const touchStartRef = useRef<Point | null>(null);
  const reducedMotionRef = useRef(false);

  const displayHighScore = Math.max(savedHighScore, score);

  useEffect(() => {
    if (score > savedHighScore) {
      try {
        window.localStorage.setItem(getHighScoreStorageKey(mode), String(score));
      } catch {
        // Ignore storage errors
      }
    }
  }, [score, savedHighScore, mode]);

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

  const resetGame = useCallback(
    (nextMode: GameMode = simRef.current.mode, nextAppleCount: number = simRef.current.targetAppleCount) => {
      simRef.current = createInitialSimState(nextMode, nextAppleCount);
      setScore(0);
      setStatus('READY');
      renderCanvasFrame();
    },
    [renderCanvasFrame]
  );

  const handleModeChange = useCallback(
    (nextMode: GameMode) => {
      if (nextMode === simRef.current.mode && simRef.current.status === 'READY') return;
      if (simRef.current.score > savedHighScore) {
        try {
          window.localStorage.setItem(getHighScoreStorageKey(simRef.current.mode), String(simRef.current.score));
        } catch {
          // Ignore storage errors
        }
      }
      setMode(nextMode);
      setSavedHighScore(readHighScore(nextMode));
      resetGame(nextMode, simRef.current.targetAppleCount);
    },
    [resetGame, savedHighScore]
  );

  const handleAppleCountChange = useCallback(
    (delta: number) => {
      const sim = simRef.current;
      const nextCount = Math.min(MAX_APPLES, Math.max(MIN_APPLES, sim.targetAppleCount + delta));
      if (nextCount === sim.targetAppleCount) return;

      sim.targetAppleCount = nextCount;
      setAppleCount(nextCount);

      if (sim.status === 'GAME_OVER' || sim.status === 'WON') {
        return;
      }

      const obstacles = GAME_MODES[sim.mode].obstacles;
      if (nextCount > sim.apples.length) {
        while (sim.apples.length < nextCount) {
          const next = pickFreeCell([...sim.currSnake, ...obstacles, ...sim.apples]);
          if (!next) break;
          sim.apples.push(next);
        }
      } else if (nextCount < sim.apples.length) {
        for (let i = sim.apples.length - 1; i >= 0 && sim.apples.length > nextCount; i--) {
          const candidate = sim.apples[i];
          if (
            sim.eatingApple &&
            candidate.x === sim.eatingApple.x &&
            candidate.y === sim.eatingApple.y
          ) {
            continue;
          }
          sim.apples.splice(i, 1);
        }
      }

      renderCanvasFrame();
    },
    [renderCanvasFrame]
  );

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
      const cfg = GAME_MODES[sim.mode];

      if (sim.eatingApple) {
        const eaten = sim.eatingApple;
        sim.eatingApple = null;
        sim.apples = sim.apples.filter((a) => a.x !== eaten.x || a.y !== eaten.y);
        sim.score += cfg.pointsPerApple;
        setScore(sim.score);

        while (sim.apples.length < sim.targetAppleCount) {
          const nextFood = pickFreeCell([...sim.currSnake, ...cfg.obstacles, ...sim.apples]);
          if (!nextFood) break;
          sim.apples.push(nextFood);
        }

        if (sim.apples.length === 0) {
          sim.prevSnake = sim.currSnake;
          sim.stepProgress = 1;
          sim.status = 'WON';
          setStatus('WON');
          return;
        }
      }

      const nextDir = sim.dirQueue.shift() ?? sim.activeDir;
      const currentHead = sim.currSnake[0];
      let nextX = currentHead.x + (nextDir === 'RIGHT' ? 1 : nextDir === 'LEFT' ? -1 : 0);
      let nextY = currentHead.y + (nextDir === 'DOWN' ? 1 : nextDir === 'UP' ? -1 : 0);

      if (cfg.wrapWalls) {
        nextX = (nextX + GRID_W) % GRID_W;
        nextY = (nextY + GRID_H) % GRID_H;
      } else if (nextX < 0 || nextX >= GRID_W || nextY < 0 || nextY >= GRID_H) {
        sim.activeDir = nextDir;
        sim.prevSnake = sim.currSnake;
        sim.stepProgress = 1;
        sim.status = 'GAME_OVER';
        setStatus('GAME_OVER');
        return;
      }

      const nextHead: Point = { x: nextX, y: nextY };

      if (cfg.obstacles.some((o) => o.x === nextHead.x && o.y === nextHead.y)) {
        sim.activeDir = nextDir;
        sim.prevSnake = sim.currSnake;
        sim.stepProgress = 1;
        sim.status = 'GAME_OVER';
        setStatus('GAME_OVER');
        return;
      }

      const matchedApple = sim.apples.find((a) => a.x === nextHead.x && a.y === nextHead.y) ?? null;
      const bodyToCheck = matchedApple ? sim.currSnake : sim.currSnake.slice(0, -1);
      if (bodyToCheck.some((segment) => segment.x === nextHead.x && segment.y === nextHead.y)) {
        sim.activeDir = nextDir;
        sim.prevSnake = sim.currSnake;
        sim.stepProgress = 1;
        sim.status = 'GAME_OVER';
        setStatus('GAME_OVER');
        return;
      }

      sim.prevSnake = sim.currSnake;
      sim.currSnake = matchedApple
        ? [nextHead, ...sim.currSnake]
        : [nextHead, ...sim.currSnake.slice(0, -1)];
      sim.eatingApple = matchedApple;
      sim.activeDir = nextDir;
    };

    const tickFrame = (now: number) => {
      const sim = simRef.current;
      if (sim.status !== 'PLAYING') return;

      const stepMs = getStepDurationMs(sim.score, sim.mode);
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
  const modeInfo = GAME_MODES[mode];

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
      <div className="w-full max-w-[360px] flex items-center justify-between text-xs mb-1.5 px-1">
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

      <div className="w-full max-w-[360px] flex items-center justify-between gap-2 mb-2 px-1">
        <div className="flex items-center gap-1" role="group" aria-label="Snake game mode">
          {MODE_ORDER.map((m) => {
            const active = mode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => handleModeChange(m)}
                aria-pressed={active}
                className={`px-2 py-0.5 rounded text-[10px] font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  active
                    ? 'bg-emerald-700 text-white border-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/50'
                    : 'bg-[#c1baa9]/70 dark:bg-slate-900 border-[#a69e8e] dark:border-slate-800 text-[#3b414c] dark:text-slate-400 hover:text-[#181c24] dark:hover:text-slate-200'
                }`}
              >
                {GAME_MODES[m].label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 text-[10px]" role="group" aria-label="Apple count">
          <span className="text-[#3b414c] dark:text-slate-400 mr-0.5">Apples</span>
          <button
            type="button"
            onClick={() => handleAppleCountChange(-1)}
            disabled={appleCount <= MIN_APPLES}
            aria-label="Decrease apple count"
            className="w-5 h-5 rounded bg-[#c1baa9] dark:bg-slate-900 border border-[#a69e8e] dark:border-slate-700 text-[#181c24] dark:text-slate-200 font-bold flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            -
          </button>
          <span className="w-4 text-center tabular-nums font-semibold text-[#0b4c75] dark:text-sky-400">
            {appleCount}
          </span>
          <button
            type="button"
            onClick={() => handleAppleCountChange(1)}
            disabled={appleCount >= MAX_APPLES}
            aria-label="Increase apple count"
            className="w-5 h-5 rounded bg-[#c1baa9] dark:bg-slate-900 border border-[#a69e8e] dark:border-slate-700 text-[#181c24] dark:text-slate-200 font-bold flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            +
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
          aria-label={`Snake game board, mode ${modeInfo.label}, ${appleCount} apples, score ${score}, status ${status.toLowerCase()}`}
          className="block w-full h-full"
        />

        {status === 'READY' && (
          <div className="absolute inset-0 bg-[#d8d3c7]/92 dark:bg-[#0b0f19]/88 backdrop-blur-xs flex flex-col items-center justify-center p-4 rounded-lg z-10 animate-fadeIn">
            <span className="text-emerald-800 dark:text-emerald-400 font-semibold text-sm tracking-wider mb-1">
              [{modeInfo.label.toUpperCase()} MODE]
            </span>
            <p className="text-[11px] text-[#3b414c] dark:text-slate-400 text-center mb-3">
              {mode === 'wrap'
                ? 'Walls wrap around · Arrow keys, WASD, or swipe'
                : mode === 'maze'
                ? 'Avoid obstacles · +15 pts per apple'
                : mode === 'blitz'
                ? 'High speed arcade · +20 pts per apple'
                : 'Use Arrow keys, WASD, swipe, or D-pad to steer'}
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
              Final Score: {score} ({modeInfo.label})
            </p>
            <button
              type="button"
              onClick={() => resetGame()}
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

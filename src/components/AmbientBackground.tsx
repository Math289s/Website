'use client';

import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  highlight: boolean;
}

interface PulseWave {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

interface ThemePalette {
  dot: string;
  highlightDot: string;
  halo: string;
  lineRGB: string;
  pointerRGB: string;
  auraInner: string;
  auraMid: string;
}

function getThemePalette(isDark: boolean): ThemePalette {
  if (isDark) {
    return {
      dot: 'rgba(56, 189, 248, 0.84)',
      highlightDot: 'rgba(129, 140, 248, 0.92)',
      halo: 'rgba(56, 189, 248, 0.22)',
      lineRGB: '56, 189, 248',
      pointerRGB: '129, 140, 248',
      auraInner: 'rgba(56, 189, 248, 0.05)',
      auraMid: 'rgba(99, 102, 241, 0.015)',
    };
  }
  return {
    dot: 'rgba(11, 76, 117, 0.88)',
    highlightDot: 'rgba(49, 46, 129, 0.92)',
    halo: 'rgba(11, 76, 117, 0.24)',
    lineRGB: '11, 76, 117',
    pointerRGB: '49, 46, 129',
    auraInner: 'rgba(11, 76, 117, 0.06)',
    auraMid: 'rgba(49, 46, 129, 0.015)',
  };
}

/**
 * Balanced constellation mesh: calm free-drifting dots with stratified seeding
 * (even viewport coverage), richer light/dark colors, higher node count, exact
 * canvas-local pointer tethers, and batched 2D draw calls for 60-120fps speed.
 */
export default function AmbientBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isDark = document.documentElement.classList.contains('dark');
    let palette = getThemePalette(isDark);

    const glowSize = 180;
    const glowHalf = glowSize / 2;
    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = glowSize;
    glowCanvas.height = glowSize;
    const glowCtx = glowCanvas.getContext('2d');

    const rebuildGlowSprite = () => {
      if (!glowCtx) return;
      glowCtx.clearRect(0, 0, glowSize, glowSize);
      const grad = glowCtx.createRadialGradient(glowHalf, glowHalf, 0, glowHalf, glowHalf, glowHalf);
      grad.addColorStop(0, palette.auraInner);
      grad.addColorStop(0.5, palette.auraMid);
      grad.addColorStop(1, 'transparent');
      glowCtx.fillStyle = grad;
      glowCtx.fillRect(0, 0, glowSize, glowSize);
    };
    rebuildGlowSprite();

    let width = document.documentElement.clientWidth || window.innerWidth;
    let height = document.documentElement.clientHeight || window.innerHeight;
    let rectLeft = 0;
    let rectTop = 0;

    let particles: Particle[] = [];
    const pulses: PulseWave[] = [];

    const pointer = {
      targetX: width * 0.5,
      targetY: height * 0.4,
      x: width * 0.5,
      y: height * 0.4,
      active: false,
    };

    const seedParticles = (prevW: number, prevH: number) => {
      const targetCount = width < 640 ? 32 : 64;
      if (particles.length > 0 && prevW > 0 && prevH > 0) {
        const sx = width / prevW;
        const sy = height / prevH;
        for (const p of particles) {
          p.x *= sx;
          p.y *= sy;
        }
        return;
      }

      const aspect = Math.max(width, 1) / Math.max(height, 1);
      const cols = Math.max(4, Math.round(Math.sqrt(targetCount * aspect)));
      const rows = Math.max(4, Math.ceil(targetCount / cols));
      const cellW = width / cols;
      const cellH = height / rows;

      const list: Particle[] = [];
      let idx = 0;
      for (let r = 0; r < rows && list.length < targetCount; r++) {
        for (let c = 0; c < cols && list.length < targetCount; c++) {
          const jx = ((idx * 0.6180339887) % 1) * 0.72 + 0.14;
          const jy = (((idx + 7) * 0.3819660113) % 1) * 0.72 + 0.14;
          list.push({
            x: (c + jx) * cellW,
            y: (r + jy) * cellH,
            vx: (((idx % 5) - 2) || 1) * 0.15,
            vy: ((((idx + 2) % 5) - 2) || -1) * 0.12,
            radius: 2.1 + (idx % 3) * 0.65,
            highlight: idx % 5 === 0,
          });
          idx++;
        }
      }
      particles = list;
    };

    const resize = () => {
      const prevW = width;
      const prevH = height;
      const rect = canvas.getBoundingClientRect();
      rectLeft = rect.left;
      rectTop = rect.top;
      width = Math.max(1, rect.width || document.documentElement.clientWidth || window.innerWidth);
      height = Math.max(1, rect.height || document.documentElement.clientHeight || window.innerHeight);

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      seedParticles(prevW, prevH);
    };

    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const mo = new MutationObserver(() => {
      const nextDark = document.documentElement.classList.contains('dark');
      if (nextDark !== isDark) {
        isDark = nextDark;
        palette = getThemePalette(isDark);
        rebuildGlowSprite();
      }
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    const onPointerMove = (e: PointerEvent) => {
      const lx = e.clientX - rectLeft;
      const ly = e.clientY - rectTop;
      pointer.targetX = lx;
      pointer.targetY = ly;
      if (!pointer.active) {
        pointer.x = lx;
        pointer.y = ly;
      }
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onAmbientBurst = () => {
      if (reducedMotion) return;
      pulses.push({ x: width * 0.5, y: height * 0.35, radius: 18, alpha: 0.8 });
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave, { passive: true });
    window.addEventListener('ambient-burst', onAmbientBurst);

    const edgeBuckets: [number[], number[], number[], number[]] = [[], [], [], []];
    const ptrBuckets: [number[], number[], number[]] = [[], [], []];

    const drawFrame = (dt: number) => {
      ctx.clearRect(0, 0, width, height);

      if (pointer.active && !reducedMotion) {
        const lerp = 1 - Math.pow(0.45, dt);
        pointer.x += (pointer.targetX - pointer.x) * lerp;
        pointer.y += (pointer.targetY - pointer.y) * lerp;
        ctx.drawImage(glowCanvas, pointer.x - glowHalf, pointer.y - glowHalf);
      }

      const n = particles.length;
      const maxDist = width < 640 ? 150 : 185;
      const maxDistSq = maxDist * maxDist;
      const ptrMaxDist = 235;
      const ptrMaxDistSq = ptrMaxDist * ptrMaxDist;

      edgeBuckets[0].length = 0;
      edgeBuckets[1].length = 0;
      edgeBuckets[2].length = 0;
      edgeBuckets[3].length = 0;
      ptrBuckets[0].length = 0;
      ptrBuckets[1].length = 0;
      ptrBuckets[2].length = 0;

      if (!reducedMotion) {
        for (let i = 0; i < n; i++) {
          const p = particles[i];

          // Gentle subtle drift toward cursor when nearby without snapping or clustering
          let moveX = p.vx;
          let moveY = p.vy;
          if (pointer.active) {
            const dx = pointer.x - p.x;
            const dy = pointer.y - p.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 2500 && distSq < ptrMaxDistSq) {
              const dist = Math.sqrt(distSq);
              const pull = (1 - dist / ptrMaxDist) * 0.08;
              moveX += (dx / dist) * pull;
              moveY += (dy / dist) * pull;
            }
          }

          p.x += moveX * dt;
          p.y += moveY * dt;
          if (p.x < 0) p.x = width;
          else if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          else if (p.y > height) p.y = 0;
        }
      }

      for (let i = 0; i < n; i++) {
        const p = particles[i];
        for (let j = i + 1; j < n; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < maxDistSq) {
            const ratio = distSq / maxDistSq;
            const bucketIdx = ratio < 0.25 ? 3 : ratio < 0.5 ? 2 : ratio < 0.75 ? 1 : 0;
            edgeBuckets[bucketIdx].push(p.x, p.y, q.x, q.y);
          }
        }

        if (pointer.active && !reducedMotion) {
          const pdx = p.x - pointer.x;
          const pdy = p.y - pointer.y;
          const pDistSq = pdx * pdx + pdy * pdy;
          if (pDistSq < ptrMaxDistSq) {
            const ratio = pDistSq / ptrMaxDistSq;
            const bucketIdx = ratio < 0.33 ? 2 : ratio < 0.66 ? 1 : 0;
            ptrBuckets[bucketIdx].push(p.x, p.y);
          }
        }
      }

      const edgeAlphas = isDark ? [0.14, 0.26, 0.38, 0.50] : [0.18, 0.32, 0.46, 0.60];
      ctx.lineWidth = isDark ? 1.3 : 1.5;
      for (let b = 0; b < 4; b++) {
        const arr = edgeBuckets[b];
        if (arr.length === 0) continue;
        ctx.beginPath();
        for (let k = 0; k < arr.length; k += 4) {
          ctx.moveTo(arr[k], arr[k + 1]);
          ctx.lineTo(arr[k + 2], arr[k + 3]);
        }
        ctx.strokeStyle = `rgba(${palette.lineRGB}, ${edgeAlphas[b]})`;
        ctx.stroke();
      }

      if (pointer.active && !reducedMotion) {
        const ptrAlphas = [0.24, 0.48, 0.74];
        ctx.lineWidth = isDark ? 1.5 : 1.7;
        for (let b = 0; b < 3; b++) {
          const arr = ptrBuckets[b];
          if (arr.length === 0) continue;
          ctx.beginPath();
          for (let k = 0; k < arr.length; k += 2) {
            ctx.moveTo(arr[k], arr[k + 1]);
            ctx.lineTo(pointer.x, pointer.y);
          }
          ctx.strokeStyle = `rgba(${palette.pointerRGB}, ${ptrAlphas[b]})`;
          ctx.stroke();
        }
      }

      // Halos on highlighted dots
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const p = particles[i];
        if (!p.highlight) continue;
        ctx.moveTo(p.x + p.radius * 2.8, p.y);
        ctx.arc(p.x, p.y, p.radius * 2.8, 0, Math.PI * 2);
      }
      ctx.fillStyle = palette.halo;
      ctx.fill();

      // Standard dots
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const p = particles[i];
        if (p.highlight) continue;
        ctx.moveTo(p.x + p.radius, p.y);
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      }
      ctx.fillStyle = palette.dot;
      ctx.fill();

      // Highlighted dots
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const p = particles[i];
        if (!p.highlight) continue;
        ctx.moveTo(p.x + p.radius, p.y);
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      }
      ctx.fillStyle = palette.highlightDot;
      ctx.fill();

      // Event pulse rings (e.g. Konami unlock)
      for (let i = pulses.length - 1; i >= 0; i--) {
        const wave = pulses[i];
        wave.radius += 6 * dt;
        wave.alpha -= 0.025 * dt;
        if (wave.alpha <= 0) {
          pulses.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${palette.pointerRGB}, ${wave.alpha.toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    };

    if (reducedMotion) {
      drawFrame(0);
      return () => {
        ro.disconnect();
        mo.disconnect();
        window.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('mouseleave', onPointerLeave);
        window.removeEventListener('ambient-burst', onAmbientBurst);
      };
    }

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      const dt = Math.min((now - lastTime) / 16.667, 2.5);
      lastTime = now;
      drawFrame(dt);
      rafId = requestAnimationFrame(loop);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    if (!document.hidden) {
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('ambient-burst', onAmbientBurst);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
    />
  );
}

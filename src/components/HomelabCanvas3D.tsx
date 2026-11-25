'use client';

import React, { useEffect, useRef, useState } from 'react';

export type CanvasMode = 'traffic' | 'burst' | 'attack' | 'deploy' | 'entropy';

interface Node3D {
  id: string;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
  accent: 'sky' | 'indigo' | 'emerald' | 'amber';
  detail: string;
  metrics: string;
}

const SCENE_NODES: Node3D[] = [
  {
    id: 'client',
    label: 'Visitor / Agent',
    sublabel: 'HTTPS + llms.txt',
    x: -185,
    y: 20,
    z: 10,
    w: 44,
    d: 44,
    h: 36,
    accent: 'sky',
    detail: 'Browser or AI crawler requesting hessellund.dk over TLS 1.3.',
    metrics: 'TLS 1.3 · HTTP/3',
  },
  {
    id: 'edge',
    label: 'Cloudflare Shield',
    sublabel: 'Zero Trust Tunnel',
    x: -68,
    y: -15,
    z: 22,
    w: 50,
    d: 50,
    h: 48,
    accent: 'indigo',
    detail: 'Terminates edge TLS, hides residential IP, and drops unsolicited WAN probes (0 open ports).',
    metrics: '0 Inbound Ports',
  },
  {
    id: 'optiplex',
    label: 'OptiPlex 7020',
    sublabel: 'ZimaOS · i5-14500T',
    x: 48,
    y: 5,
    z: 0,
    w: 66,
    d: 56,
    h: 32,
    accent: 'emerald',
    detail: '1.2L bare-metal host running Docker Compose stacks at ~12W continuous idle draw.',
    metrics: '14C/20T · ~12W',
  },
  {
    id: 'nextjs',
    label: 'Next.js 16 Pod',
    sublabel: 'Standalone SSR',
    x: 48,
    y: -55,
    z: 68,
    w: 46,
    d: 46,
    h: 38,
    accent: 'sky',
    detail: 'Non-root Node 20 container (uid 1001) serving RSC pages with 60s ISR and strict CSP.',
    metrics: 'uid 1001 · 60s ISR',
  },
  {
    id: 'directus',
    label: 'Directus CMS',
    sublabel: 'Private LAN :8055',
    x: 170,
    y: 35,
    z: 14,
    w: 46,
    d: 46,
    h: 42,
    accent: 'emerald',
    detail: 'Headless CMS isolated on the internal LAN; never exposed to the public internet.',
    metrics: 'LAN Only · 1.5s Guard',
  },
  {
    id: 'portainer',
    label: 'Portainer CI/CD',
    sublabel: 'Git Webhook',
    x: 155,
    y: -65,
    z: 16,
    w: 42,
    d: 42,
    h: 34,
    accent: 'amber',
    detail: 'Receives Git push webhooks to rebuild and hot-swap Docker stacks automatically.',
    metrics: 'Auto Stack Swap',
  },
];

const EDGES: Array<[string, string]> = [
  ['client', 'edge'],
  ['edge', 'optiplex'],
  ['optiplex', 'nextjs'],
  ['optiplex', 'directus'],
  ['portainer', 'optiplex'],
  ['portainer', 'nextjs'],
];

interface Packet {
  from: string;
  to: string;
  t: number;
  speed: number;
  color: string;
}

interface ProbeBolt {
  sx: number;
  sy: number;
  sz: number;
  t: number;
  speed: number;
}

interface Spark {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  color: string;
}

interface ProjectedPoint {
  sx: number;
  sy: number;
  depth: number;
}

function project3D(
  x: number,
  y: number,
  z: number,
  yaw: number,
  pitch: number,
  cx: number,
  cy: number,
  scale: number
): ProjectedPoint {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const rx = x * cosY - y * sinY;
  const ry = x * sinY + y * cosY;

  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  const py = ry * cosP - z * sinP;
  const pz = ry * sinP + z * cosP;

  const camDist = 680;
  const persp = camDist / (camDist + py);
  return {
    sx: cx + rx * persp * scale,
    sy: cy - pz * persp * scale,
    depth: py,
  };
}

const DARK_COLORS = buildColors(true);
const LIGHT_COLORS = buildColors(false);

const ENTROPY_EASTER_EGGS: Record<string, { label: string; tint: string }> = {
  pikachu: { label: 'POKÉDEX #025 · PIKA-ENTROPY', tint: '#facc15' },
  gengar: { label: 'POKÉDEX #094 · SHADOW BALL', tint: '#a855f7' },
  mudkip: { label: 'POKÉDEX #258 · MUDKIP APPROVES', tint: '#38bdf8' },
  mewtwo: { label: 'POKÉDEX #150 · PSYWAVE FIELD', tint: '#c084fc' },
  minecraft: { label: 'CRAFTY MC · 20.0 TPS', tint: '#34d399' },
  creeper: { label: 'TSSSSS... BLAST PROTECTION IV', tint: '#22c55e' },
  diamond: { label: 'Y=-59 · +3 DIAMONDS MINED', tint: '#22d3ee' },
  civ: { label: 'ONE MORE TURN · +42 SCIENCE', tint: '#fbbf24' },
  gandhi: { label: 'CIV ALERT · MANHATTAN PROJECT', tint: '#f87171' },
  stellaris: { label: 'ODENSE TECHNOCRACY · CITADEL', tint: '#818cf8' },
};

function buildColors(isDark: boolean) {
  if (isDark) {
    return {
      bg: '#0b0f19',
      grid: 'rgba(148, 163, 184, 0.08)',
      shadow: 'rgba(2, 6, 23, 0.45)',
      edgeLine: 'rgba(56, 189, 248, 0.24)',
      pillBg: 'rgba(13, 19, 32, 0.88)',
      pillBorder: 'rgba(148, 163, 184, 0.25)',
      labelText: '#f1f5f9',
      shieldRing: 'rgba(129, 140, 248, 0.5)',
      box: {
        sky: ['#38bdf8', '#0284c7', '#0369a1'],
        indigo: ['#818cf8', '#4f46e5', '#3730a3'],
        emerald: ['#34d399', '#059669', '#047857'],
        amber: ['#fbbf24', '#d97706', '#b45309'],
      },
      stroke: 'rgba(255, 255, 255, 0.16)',
    };
  }
  return {
    bg: '#c1baa9',
    grid: 'rgba(24, 28, 36, 0.10)',
    shadow: 'rgba(24, 28, 36, 0.16)',
    edgeLine: 'rgba(11, 76, 117, 0.30)',
    pillBg: 'rgba(216, 211, 199, 0.92)',
    pillBorder: 'rgba(24, 28, 36, 0.22)',
    labelText: '#181c24',
    shieldRing: 'rgba(55, 48, 163, 0.45)',
    box: {
      sky: ['#38bdf8', '#0e7490', '#0b4c75'],
      indigo: ['#818cf8', '#4338ca', '#312e81'],
      emerald: ['#34d399', '#047857', '#065f46'],
      amber: ['#f59e0b', '#b45309', '#92400e'],
    },
    stroke: 'rgba(24, 28, 36, 0.22)',
  };
}

function drawRoundedPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export default function HomelabCanvas3D({
  externalMode,
}: {
  externalMode?: { mode: CanvasMode; seq: number } | null;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [mode, setMode] = useState<CanvasMode>('traffic');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('optiplex');
  const [entropyText, setEntropyText] = useState('hessellund.dk');
  const [entropyBytes, setEntropyBytes] = useState<number[]>(() =>
    Array.from({ length: 32 }, (_, i) => (i * 37 + 91) % 256)
  );
  const [isDragging, setIsDragging] = useState(false);

  const modeRef = useRef<CanvasMode>('traffic');
  const selectedIdRef = useRef<string>('optiplex');
  const hoveredIdRef = useRef<string | null>(null);
  const entropyBytesRef = useRef<number[]>(entropyBytes);
  const isVisibleRef = useRef(true);
  const isDarkRef = useRef(true);

  const cameraRef = useRef({
    yaw: -0.52,
    pitch: 0.56,
    velYaw: 0,
    velPitch: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    dragDist: 0,
  });

  const screenNodesRef = useRef<Array<{ id: string; sx: number; sy: number }>>([]);
  const packetsRef = useRef<Packet[]>([]);
  const probesRef = useRef<ProbeBolt[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const deployProgressRef = useRef(0);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    selectedIdRef.current = selectedNodeId;
  }, [selectedNodeId]);

  useEffect(() => {
    entropyBytesRef.current = entropyBytes;
  }, [entropyBytes]);

  const lastSeqRef = useRef(-1);
  useEffect(() => {
    if (externalMode && externalMode.seq !== lastSeqRef.current) {
      lastSeqRef.current = externalMode.seq;
      const t = setTimeout(() => {
        setMode(externalMode.mode);
      }, 0);
      return () => clearTimeout(t);
    }
  }, [externalMode]);

  useEffect(() => {
    if (mode !== 'entropy') return;
    let cancelled = false;
    async function hashSeed() {
      if (typeof window === 'undefined' || !window.crypto?.subtle) return;
      try {
        const buf = await window.crypto.subtle.digest(
          'SHA-256',
          new TextEncoder().encode(entropyText || '0')
        );
        if (!cancelled) {
          setEntropyBytes(Array.from(new Uint8Array(buf)));
        }
      } catch {
        // Fallback bytes already set
      }
    }
    hashSeed();
    return () => {
      cancelled = true;
    };
  }, [entropyText, mode]);

  useEffect(() => {
    if (mode === 'burst') {
      const palette = ['#38bdf8', '#818cf8', '#34d399', '#fbbf24'];
      for (let i = 0; i < 24; i++) {
        const edge = EDGES[i % EDGES.length];
        packetsRef.current.push({
          from: edge[0],
          to: edge[1],
          t: -(i * 0.08),
          speed: 0.02 + Math.random() * 0.01,
          color: palette[i % palette.length],
        });
      }
    } else if (mode === 'deploy') {
      deployProgressRef.current = 0;
      packetsRef.current.push(
        { from: 'portainer', to: 'optiplex', t: 0, speed: 0.016, color: '#fbbf24' },
        { from: 'portainer', to: 'nextjs', t: -0.15, speed: 0.016, color: '#38bdf8' }
      );
    } else if (mode === 'attack') {
      for (let i = 0; i < 6; i++) {
        probesRef.current.push({
          sx: -260 - Math.random() * 80,
          sy: (Math.random() - 0.5) * 160,
          sz: 20 + Math.random() * 80,
          t: -(i * 0.14),
          speed: 0.025 + Math.random() * 0.008,
        });
      }
    }
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    isDarkRef.current = document.documentElement.classList.contains('dark');
    const mo = new MutationObserver(() => {
      isDarkRef.current = document.documentElement.classList.contains('dark');
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = container.clientWidth;
    let height = container.clientHeight;

    const resize = () => {
      if (!container || !canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = container.clientWidth;
      height = container.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    let tick = 0;

    const scheduleFrame = () => {
      if (!rafId && isVisibleRef.current && !document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(render);
      }
    };

    const stopFrame = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          scheduleFrame();
        } else {
          stopFrame();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopFrame();
      } else {
        scheduleFrame();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Seed calm initial traffic
    const initColors = ['#38bdf8', '#818cf8', '#34d399', '#fbbf24'];
    for (let i = 0; i < 6; i++) {
      const edge = EDGES[i % EDGES.length];
      packetsRef.current.push({
        from: edge[0],
        to: edge[1],
        t: i * 0.15,
        speed: 0.01,
        color: initColors[i % initColors.length],
      });
    }

    const nodeMap = new Map(SCENE_NODES.map((n) => [n.id, n]));

    const evalBezier = (
      aNode: Node3D,
      bNode: Node3D,
      liftB: number,
      t: number
    ) => {
      const az = aNode.z + (aNode.id === 'nextjs' ? liftB : 0) + aNode.h / 2;
      const bz = bNode.z + (bNode.id === 'nextjs' ? liftB : 0) + bNode.h / 2;
      const midZ = Math.max(az, bz) + 38;
      const u = 1 - t;
      return {
        x: u * u * aNode.x + 2 * u * t * ((aNode.x + bNode.x) / 2) + t * t * bNode.x,
        y: u * u * aNode.y + 2 * u * t * ((aNode.y + bNode.y) / 2) + t * t * bNode.y,
        z: u * u * az + 2 * u * t * midZ + t * t * bz,
      };
    };

    const drawIsoBox = (
      x: number,
      y: number,
      z: number,
      w: number,
      d: number,
      h: number,
      shades: string[],
      strokeColor: string,
      shadowColor: string,
      yaw: number,
      pitch: number,
      cx: number,
      cy: number,
      scale: number,
      highlighted: boolean
    ) => {
      const hw = w / 2;
      const hd = d / 2;

      // Ground shadow projected at floor z = -16
      const s0 = project3D(x - hw, y - hd, -16, yaw, pitch, cx, cy, scale);
      const s1 = project3D(x + hw, y - hd, -16, yaw, pitch, cx, cy, scale);
      const s2 = project3D(x + hw, y + hd, -16, yaw, pitch, cx, cy, scale);
      const s3 = project3D(x - hw, y + hd, -16, yaw, pitch, cx, cy, scale);
      ctx.beginPath();
      ctx.moveTo(s0.sx, s0.sy);
      ctx.lineTo(s1.sx, s1.sy);
      ctx.lineTo(s2.sx, s2.sy);
      ctx.lineTo(s3.sx, s3.sy);
      ctx.closePath();
      ctx.fillStyle = shadowColor;
      ctx.fill();

      const corners = [
        project3D(x - hw, y - hd, z, yaw, pitch, cx, cy, scale),
        project3D(x + hw, y - hd, z, yaw, pitch, cx, cy, scale),
        project3D(x + hw, y + hd, z, yaw, pitch, cx, cy, scale),
        project3D(x - hw, y + hd, z, yaw, pitch, cx, cy, scale),
        project3D(x - hw, y - hd, z + h, yaw, pitch, cx, cy, scale),
        project3D(x + hw, y - hd, z + h, yaw, pitch, cx, cy, scale),
        project3D(x + hw, y + hd, z + h, yaw, pitch, cx, cy, scale),
        project3D(x - hw, y + hd, z + h, yaw, pitch, cx, cy, scale),
      ];

      const faces = [
        { idx: [4, 5, 6, 7], color: shades[0] },
        { idx: [0, 1, 5, 4], color: shades[1] },
        { idx: [1, 2, 6, 5], color: shades[2] },
        { idx: [2, 3, 7, 6], color: shades[1] },
        { idx: [3, 0, 4, 7], color: shades[2] },
      ].map((f) => ({
        ...f,
        avgDepth: (corners[f.idx[0]].depth + corners[f.idx[1]].depth + corners[f.idx[2]].depth + corners[f.idx[3]].depth) / 4,
      }));

      faces.sort((a, b) => b.avgDepth - a.avgDepth);

      for (const face of faces) {
        ctx.beginPath();
        ctx.moveTo(corners[face.idx[0]].sx, corners[face.idx[0]].sy);
        ctx.lineTo(corners[face.idx[1]].sx, corners[face.idx[1]].sy);
        ctx.lineTo(corners[face.idx[2]].sx, corners[face.idx[2]].sy);
        ctx.lineTo(corners[face.idx[3]].sx, corners[face.idx[3]].sy);
        ctx.closePath();
        ctx.fillStyle = face.color;
        ctx.fill();
        ctx.strokeStyle = highlighted ? '#ffffff' : strokeColor;
        ctx.lineWidth = highlighted ? 1.5 : 0.9;
        ctx.stroke();
      }
    };

    const render = (now: number) => {
      if (!isVisibleRef.current || document.hidden) {
        rafId = 0;
        return;
      }

      const dt = reducedMotion ? 0 : Math.min((now - lastTime) / 16.667, 2.5);
      lastTime = now;
      tick += dt;

      const cam = cameraRef.current;

      if (!cam.dragging) {
        cam.yaw += cam.velYaw * dt;
        cam.pitch += cam.velPitch * dt;
        cam.velYaw *= Math.pow(0.92, dt);
        cam.velPitch *= Math.pow(0.92, dt);
        // Very slow, calm cinematic drift
        if (!reducedMotion && Math.abs(cam.velYaw) < 0.0004) {
          cam.yaw += 0.00034 * dt;
        }
      }
      cam.pitch = Math.max(0.24, Math.min(1.06, cam.pitch));

      const isDark = isDarkRef.current;
      const palette = isDark ? DARK_COLORS : LIGHT_COLORS;
      const scale = Math.min(width / 540, height / 350, 1.32);
      const cx = width / 2;
      const cy = height / 2 + 16;

      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, width, height);

      // 3D Floor Grid (single batched stroke call)
      ctx.strokeStyle = palette.grid;
      ctx.lineWidth = 1;
      const gridRange = 220;
      const gridStep = 44;
      ctx.beginPath();
      for (let g = -gridRange; g <= gridRange; g += gridStep) {
        const a = project3D(g, -gridRange, -16, cam.yaw, cam.pitch, cx, cy, scale);
        const b = project3D(g, gridRange, -16, cam.yaw, cam.pitch, cx, cy, scale);
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);

        const c = project3D(-gridRange, g, -16, cam.yaw, cam.pitch, cx, cy, scale);
        const d = project3D(gridRange, g, -16, cam.yaw, cam.pitch, cx, cy, scale);
        ctx.moveTo(c.sx, c.sy);
        ctx.lineTo(d.sx, d.sy);
      }
      ctx.stroke();

      const currentMode = modeRef.current;

      if (currentMode === 'entropy') {
        const bytes = entropyBytesRef.current;
        const centerProj = project3D(0, 0, 28, cam.yaw, cam.pitch, cx, cy, scale);

        for (let r = 1; r <= 3; r++) {
          const rad = r * 58;
          ctx.beginPath();
          for (let a = 0; a <= 48; a++) {
            const ang = (a / 48) * Math.PI * 2;
            const p = project3D(
              Math.cos(ang) * rad,
              Math.sin(ang) * rad,
              28 + Math.sin(ang * 2 + tick * 0.015) * 9,
              cam.yaw,
              cam.pitch,
              cx,
              cy,
              scale
            );
            if (a === 0) ctx.moveTo(p.sx, p.sy);
            else ctx.lineTo(p.sx, p.sy);
          }
          ctx.strokeStyle = palette.edgeLine;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        const orbPoints: Array<{ sx: number; sy: number; depth: number; color: string; size: number }> = [];
        for (let i = 0; i < bytes.length; i++) {
          const b = bytes[i];
          const ring = (i % 3) + 1;
          const radius = ring * 58 + ((b % 17) - 8);
          const speed = (0.005 + (b % 7) * 0.0014) * (ring % 2 === 0 ? -1 : 1);
          const angle = (i / bytes.length) * Math.PI * 2 + tick * speed;
          const z = 28 + Math.sin(angle * 2 + b * 0.1) * 34;
          const p = project3D(
            Math.cos(angle) * radius,
            Math.sin(angle) * radius,
            z,
            cam.yaw,
            cam.pitch,
            cx,
            cy,
            scale
          );
          const hue = Math.round((b / 255) * 200 + 180) % 360;
          orbPoints.push({
            ...p,
            color: `hsl(${hue}, 78%, ${isDark ? 64 : 42}%)`,
            size: 3.4 + (b % 5),
          });
        }

        ctx.beginPath();
        for (let i = 0; i < orbPoints.length; i++) {
          const a = orbPoints[i];
          const b = orbPoints[(i + 1) % orbPoints.length];
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
        }
        ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.16)' : 'rgba(11, 76, 117, 0.18)';
        ctx.lineWidth = 1;
        ctx.stroke();

        orbPoints.sort((a, b) => b.depth - a.depth);
        for (const pt of orbPoints) {
          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, pt.size * scale, 0, Math.PI * 2);
          ctx.fillStyle = pt.color;
          ctx.fill();
        }

        drawIsoBox(
          0,
          0,
          12,
          36,
          36,
          36,
          palette.box.indigo,
          palette.stroke,
          palette.shadow,
          cam.yaw + tick * 0.006,
          cam.pitch,
          cx,
          cy,
          scale,
          true
        );

        ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
        const label = 'SHA-256 ENTROPY FIELD';
        const tw = ctx.measureText(label).width + 16;
        const lx = centerProj.sx - tw / 2;
        const ly = centerProj.sy + 44 * scale;
        drawRoundedPill(ctx, lx, ly, tw, 20, 6);
        ctx.fillStyle = palette.pillBg;
        ctx.fill();
        ctx.strokeStyle = palette.pillBorder;
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = palette.labelText;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, centerProj.sx, ly + 10);
        ctx.textBaseline = 'alphabetic';
        screenNodesRef.current = [];
        rafId = requestAnimationFrame(render);
        return;
      }

      if (currentMode === 'deploy' && !reducedMotion) {
        deployProgressRef.current = Math.min(1, deployProgressRef.current + 0.006 * dt);
      } else {
        deployProgressRef.current = Math.max(0, deployProgressRef.current - 0.025 * dt);
      }
      const deployLift = Math.sin(deployProgressRef.current * Math.PI) * 28;

      // Draw 3D connections (single batched stroke call)
      ctx.beginPath();
      for (const [fromId, toId] of EDGES) {
        const aNode = nodeMap.get(fromId);
        const bNode = nodeMap.get(toId);
        if (!aNode || !bNode) continue;
        const pStart = evalBezier(aNode, bNode, deployLift, 0);
        const pMid = evalBezier(aNode, bNode, deployLift, 0.5);
        const pEnd = evalBezier(aNode, bNode, deployLift, 1);

        const s1 = project3D(pStart.x, pStart.y, pStart.z, cam.yaw, cam.pitch, cx, cy, scale);
        const sm = project3D(pMid.x, pMid.y, pMid.z + 18, cam.yaw, cam.pitch, cx, cy, scale);
        const s2 = project3D(pEnd.x, pEnd.y, pEnd.z, cam.yaw, cam.pitch, cx, cy, scale);

        ctx.moveTo(s1.sx, s1.sy);
        ctx.quadraticCurveTo(sm.sx, sm.sy, s2.sx, s2.sy);
      }
      ctx.strokeStyle = palette.edgeLine;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Draw Cloudflare Zero Trust energy shield ring
      const edgeNode = nodeMap.get('edge');
      if (edgeNode) {
        ctx.beginPath();
        for (let i = 0; i <= 36; i++) {
          const ang = (i / 36) * Math.PI * 2;
          const sp = project3D(
            edgeNode.x + Math.cos(ang) * 40,
            edgeNode.y + Math.sin(ang) * 40,
            edgeNode.z + 24 + Math.sin(ang * 3 + tick * 0.04) * 3.5,
            cam.yaw,
            cam.pitch,
            cx,
            cy,
            scale
          );
          if (i === 0) ctx.moveTo(sp.sx, sp.sy);
          else ctx.lineTo(sp.sx, sp.sy);
        }
        ctx.strokeStyle =
          currentMode === 'attack'
            ? isDark
              ? 'rgba(244, 63, 94, 0.75)'
              : 'rgba(190, 18, 60, 0.75)'
            : palette.shieldRing;
        ctx.lineWidth = currentMode === 'attack' ? 2 : 1.2;
        ctx.stroke();
      }

      // Depth-sort nodes back-to-front
      const sortedNodes = [...SCENE_NODES]
        .map((n) => {
          const z = n.id === 'nextjs' ? n.z + deployLift : n.z;
          const centerProj = project3D(
            n.x,
            n.y,
            z + n.h / 2,
            cam.yaw,
            cam.pitch,
            cx,
            cy,
            scale
          );
          return { node: n, z, centerProj };
        })
        .sort((a, b) => b.centerProj.depth - a.centerProj.depth);

      screenNodesRef.current = sortedNodes.map((item) => ({
        id: item.node.id,
        sx: item.centerProj.sx,
        sy: item.centerProj.sy,
      }));

      for (const { node, z, centerProj } of sortedNodes) {
        const isSelected = selectedIdRef.current === node.id;
        const isHovered = hoveredIdRef.current === node.id;
        const bob =
          !reducedMotion && node.id === 'nextjs'
            ? Math.sin(tick * 0.035) * 2.5
            : 0;

        drawIsoBox(
          node.x,
          node.y,
          z + bob,
          node.w,
          node.d,
          node.h,
          palette.box[node.accent],
          palette.stroke,
          palette.shadow,
          cam.yaw,
          cam.pitch,
          cx,
          cy,
          scale,
          isSelected || isHovered
        );

        // Pulsing power LED on OptiPlex
        if (node.id === 'optiplex') {
          const ledPos = project3D(
            node.x - node.w * 0.34,
            node.y + node.d * 0.51,
            z + node.h * 0.65,
            cam.yaw,
            cam.pitch,
            cx,
            cy,
            scale
          );
          ctx.beginPath();
          ctx.arc(ledPos.sx, ledPos.sy, 2.5 * scale, 0, Math.PI * 2);
          ctx.fillStyle = isDark ? '#34d399' : '#059669';
          ctx.fill();
        }

        if (isSelected || isHovered) {
          ctx.beginPath();
          ctx.arc(centerProj.sx, centerProj.sy, 32 * scale, 0, Math.PI * 2);
          ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.65)' : 'rgba(11, 76, 117, 0.75)';
          ctx.lineWidth = 1.4;
          ctx.setLineDash([4, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      // Maintain steady traffic packets with glowing 3-point comet tails
      if (!reducedMotion) {
        const targetCount = currentMode === 'burst' ? 20 : 6;
        if (packetsRef.current.length < targetCount && Math.random() < 0.12 * dt) {
          const edge = EDGES[Math.floor(Math.random() * EDGES.length)];
          const colors = ['#38bdf8', '#818cf8', '#34d399', '#fbbf24'];
          packetsRef.current.push({
            from: edge[0],
            to: edge[1],
            t: 0,
            speed: currentMode === 'burst' ? 0.02 : 0.0095,
            color: colors[Math.floor(Math.random() * colors.length)],
          });
        }

        const nextPackets: Packet[] = [];
        for (const pkt of packetsRef.current) {
          pkt.t += pkt.speed * dt;
          if (pkt.t > 1) continue;
          nextPackets.push(pkt);
          if (pkt.t < 0) continue;

          const aNode = nodeMap.get(pkt.from);
          const bNode = nodeMap.get(pkt.to);
          if (!aNode || !bNode) continue;

          // Draw 3-segment fading comet trail
          for (let step = 2; step >= 0; step--) {
            const tt = Math.max(0, pkt.t - step * 0.035);
            const pos = evalBezier(aNode, bNode, deployLift, tt);
            const sp = project3D(pos.x, pos.y, pos.z, cam.yaw, cam.pitch, cx, cy, scale);
            ctx.globalAlpha = step === 0 ? 1 : step === 1 ? 0.55 : 0.25;
            ctx.beginPath();
            ctx.arc(sp.sx, sp.sy, (4 - step * 0.9) * scale, 0, Math.PI * 2);
            ctx.fillStyle = pkt.color;
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
        packetsRef.current = nextPackets;

        // WAN Attack Probe Bolts
        if (currentMode === 'attack' && probesRef.current.length < 5 && Math.random() < 0.08 * dt) {
          probesRef.current.push({
            sx: -270 - Math.random() * 60,
            sy: (Math.random() - 0.5) * 180,
            sz: 15 + Math.random() * 90,
            t: 0,
            speed: 0.028,
          });
        }

        const nextProbes: ProbeBolt[] = [];
        for (const probe of probesRef.current) {
          probe.t += probe.speed * dt;
          if (probe.t < 0) {
            nextProbes.push(probe);
            continue;
          }
          if (probe.t >= 1) {
            for (let s = 0; s < 7; s++) {
              sparksRef.current.push({
                x: -102,
                y: -15 + (Math.random() - 0.5) * 20,
                z: 46 + (Math.random() - 0.5) * 20,
                vx: -2.2 - Math.random() * 2.5,
                vy: (Math.random() - 0.5) * 4,
                vz: (Math.random() - 0.5) * 3.5,
                life: 1,
                color: isDark ? '#fb7185' : '#be123c',
              });
            }
            continue;
          }
          nextProbes.push(probe);
          const tx = -102;
          const ty = -15;
          const tz = 46;
          const px = probe.sx + (tx - probe.sx) * probe.t;
          const py = probe.sy + (ty - probe.sy) * probe.t;
          const pz = probe.sz + (tz - probe.sz) * probe.t;
          const pHead = project3D(px, py, pz, cam.yaw, cam.pitch, cx, cy, scale);
          const pTail = project3D(
            px - (tx - probe.sx) * 0.08,
            py - (ty - probe.sy) * 0.08,
            pz - (tz - probe.sz) * 0.08,
            cam.yaw,
            cam.pitch,
            cx,
            cy,
            scale
          );
          ctx.beginPath();
          ctx.moveTo(pTail.sx, pTail.sy);
          ctx.lineTo(pHead.sx, pHead.sy);
          ctx.strokeStyle = isDark ? '#f43f5e' : '#be123c';
          ctx.lineWidth = 2.4;
          ctx.stroke();
        }
        probesRef.current = nextProbes;

        const nextSparks: Spark[] = [];
        for (const spk of sparksRef.current) {
          spk.x += spk.vx * dt;
          spk.y += spk.vy * dt;
          spk.z += spk.vz * dt;
          spk.vz -= 0.14 * dt;
          spk.life -= 0.045 * dt;
          if (spk.life <= 0) continue;
          nextSparks.push(spk);
          const proj = project3D(spk.x, spk.y, spk.z, cam.yaw, cam.pitch, cx, cy, scale);
          ctx.globalAlpha = Math.max(0, spk.life);
          ctx.beginPath();
          ctx.arc(proj.sx, proj.sy, 2.2 * scale, 0, Math.PI * 2);
          ctx.fillStyle = spk.color;
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        sparksRef.current = nextSparks;
      }

      // Draw crisp label pills after geometry so text never gets occluded
      ctx.font = '600 10.5px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const { node, centerProj } of sortedNodes) {
        const isSelected = selectedIdRef.current === node.id;
        const tw = ctx.measureText(node.label).width + 14;
        const lx = centerProj.sx - tw / 2;
        const ly = centerProj.sy + 26 * scale;
        drawRoundedPill(ctx, lx, ly, tw, 18, 5);
        ctx.fillStyle = palette.pillBg;
        ctx.fill();
        ctx.strokeStyle = isSelected
          ? isDark
            ? 'rgba(56, 189, 248, 0.75)'
            : 'rgba(11, 76, 117, 0.8)'
          : palette.pillBorder;
        ctx.lineWidth = isSelected ? 1.2 : 0.8;
        ctx.stroke();

        ctx.fillStyle = palette.labelText;
        ctx.fillText(node.label, centerProj.sx, ly + 9.5);
      }
      ctx.textBaseline = 'alphabetic';
      rafId = requestAnimationFrame(render);
    };

    scheduleFrame();
    return () => {
      stopFrame();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      mo.disconnect();
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cam = cameraRef.current;
    cam.dragging = true;
    cam.lastX = e.clientX;
    cam.lastY = e.clientY;
    cam.dragDist = 0;
    e.currentTarget.style.cursor = '';
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cam = cameraRef.current;
    if (cam.dragging) {
      const dx = e.clientX - cam.lastX;
      const dy = e.clientY - cam.lastY;
      cam.lastX = e.clientX;
      cam.lastY = e.clientY;
      cam.dragDist += Math.abs(dx) + Math.abs(dy);
      cam.velYaw = -dx * 0.0065;
      cam.velPitch = dy * 0.005;
      cam.yaw += cam.velYaw;
      cam.pitch = Math.max(0.24, Math.min(1.06, cam.pitch + cam.velPitch));
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    let closest: string | null = null;
    let bestDist = 36;
    for (const pt of screenNodesRef.current) {
      const dist = Math.hypot(pt.sx - mx, pt.sy - my);
      if (dist < bestDist) {
        bestDist = dist;
        closest = pt.id;
      }
    }
    hoveredIdRef.current = closest;
    e.currentTarget.style.cursor = closest ? 'pointer' : 'grab';
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cam = cameraRef.current;
    cam.dragging = false;
    setIsDragging(false);

    if (cam.dragDist < 6) {
      const rect = e.currentTarget.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      let closest: string | null = null;
      let bestDist = 38;
      for (const pt of screenNodesRef.current) {
        const dist = Math.hypot(pt.sx - mx, pt.sy - my);
        if (dist < bestDist) {
          bestDist = dist;
          closest = pt.id;
        }
      }
      if (closest) {
        setSelectedNodeId(closest);
      }
    }
  };

  const handleCanvasKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    const cam = cameraRef.current;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      cam.velYaw = -0.025;
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      cam.velYaw = 0.025;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      cam.velPitch = 0.02;
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      cam.velPitch = -0.02;
    } else if (e.key.toLowerCase() === 'r') {
      cam.yaw = -0.52;
      cam.pitch = 0.56;
      cam.velYaw = 0;
      cam.velPitch = 0;
    }
  };

  const selectedNode =
    SCENE_NODES.find((n) => n.id === selectedNodeId) ?? SCENE_NODES[2];

  const secretEntropy = ENTROPY_EASTER_EGGS[entropyText.trim().toLowerCase()];

  const modeSummary: Record<CanvasMode, { status: string; watts: string }> = {
    traffic: { status: 'STEADY TUNNEL FLOW', watts: '~12.0 W' },
    burst: { status: 'HIGH-THROUGHPUT SURGE', watts: '15.4 W' },
    attack: { status: 'WAN PROBES DEFLECTED', watts: '12.1 W' },
    deploy: { status: 'PORTAINER STACK REBUILD', watts: '24.6 W' },
    entropy: {
      status: secretEntropy ? secretEntropy.label : 'SHA-256 PARTICLE ORBIT',
      watts: 'CLIENT GPU',
    },
  };

  return (
    <div className="rounded-2xl border border-[#a69e8e] dark:border-slate-800 bg-[#d8d3c7] dark:bg-[#111827]/95 overflow-hidden shadow-sm dark:shadow-2xl dark:shadow-black/35">
      {/* Control Header */}
      <div className="px-4 sm:px-5 py-3 border-b border-[#a69e8e] dark:border-slate-800 bg-[#c1baa9] dark:bg-[#0d1320] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-[#181c24] text-[#d8d3c7] dark:bg-sky-500/20 dark:text-sky-300">
            3D INTERACTIVE CANVAS
          </span>
          <span className="font-mono text-xs text-[#3b414c] dark:text-slate-400">
            Drag or use Arrow keys to orbit · Click any 3D node
          </span>
        </div>

        <div aria-live="polite" className="flex items-center gap-3 font-mono text-xs tabular-nums">
          <span className="text-[#0b4c75] dark:text-sky-400 font-semibold">
            {modeSummary[mode].status}
          </span>
          <span className="text-[#3b414c] dark:text-slate-400">
            {modeSummary[mode].watts}
          </span>
        </div>
      </div>

      {/* Action Toolbar */}
      <div className="px-4 sm:px-5 py-2.5 border-b border-[#a69e8e] dark:border-slate-800 bg-[#cbc5b8]/70 dark:bg-[#0b0f19]/60 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="3D simulation mode">
          {(
            [
              { id: 'traffic', label: 'Steady Flow' },
              { id: 'burst', label: 'Traffic Surge' },
              { id: 'attack', label: 'Deflect WAN Probe' },
              { id: 'deploy', label: 'CI/CD Rebuild' },
              { id: 'entropy', label: 'SHA-256 3D Field' },
            ] as const
          ).map((btn) => {
            const active = mode === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                aria-pressed={active}
                onClick={() => setMode(btn.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-mono border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  active
                    ? btn.id === 'attack'
                      ? 'bg-rose-800 text-rose-50 border-rose-800 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-400/50'
                      : 'bg-[#181c24] text-[#d8d3c7] border-[#181c24] dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-400/50'
                    : 'bg-[#d8d3c7] dark:bg-slate-900 border-[#a69e8e] dark:border-slate-800 text-[#181c24] dark:text-slate-300 hover:bg-[#c1baa9] dark:hover:bg-slate-800'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            cameraRef.current.yaw = -0.52;
            cameraRef.current.pitch = 0.56;
            cameraRef.current.velYaw = 0;
            cameraRef.current.velPitch = 0;
          }}
          className="px-2.5 py-1 rounded text-[11px] font-mono text-[#3b414c] dark:text-slate-400 hover:text-[#181c24] dark:hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
        >
          Reset Camera
        </button>
      </div>

      {/* Entropy Input Strip */}
      {mode === 'entropy' && (
        <div className="px-4 sm:px-5 py-2.5 border-b border-[#a69e8e] dark:border-slate-800 bg-[#c1baa9]/70 dark:bg-[#0d1320]/80 flex flex-wrap items-center gap-3">
          <label htmlFor="entropy-seed" className="font-mono text-[11px] uppercase text-[#3b414c] dark:text-slate-400">
            Hash Seed:
          </label>
          <input
            id="entropy-seed"
            type="text"
            value={entropyText}
            onChange={(e) => setEntropyText(e.target.value)}
            placeholder="Type to morph 3D SHA-256 field..."
            className="flex-1 min-w-[180px] px-3 py-1 rounded bg-[#d8d3c7] dark:bg-[#0b0f19] border border-[#a69e8e] dark:border-slate-700 text-xs font-mono text-[#181c24] dark:text-white focus:outline-none focus:border-[#0b4c75] dark:focus:border-sky-400"
          />
          <span className="font-mono text-[11px] text-[#0b4c75] dark:text-sky-400 truncate max-w-[220px]">
            {entropyBytes.slice(0, 6).map((b) => b.toString(16).padStart(2, '0')).join('')}...
          </span>
        </div>
      )}

      {/* 3D Canvas Viewport */}
      <div ref={containerRef} className="relative w-full h-[340px] sm:h-[400px] touch-none">
        <canvas
          ref={canvasRef}
          tabIndex={0}
          role="img"
          aria-roledescription="interactive 3D network diagram"
          aria-label="Interactive 3D isometric homelab network and cryptographic mesh. Use arrow keys to orbit or R to reset camera."
          onKeyDown={handleCanvasKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`w-full h-full block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500 ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        />

        {/* Quick Accessible Node Bar */}
        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="flex flex-wrap gap-1 pointer-events-auto" role="group" aria-label="Select 3D node">
            {SCENE_NODES.map((n) => (
              <button
                key={n.id}
                type="button"
                aria-pressed={selectedNodeId === n.id}
                onClick={() => setSelectedNodeId(n.id)}
                className={`px-2 py-0.5 rounded font-mono text-[10px] border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  selectedNodeId === n.id
                    ? 'bg-[#181c24] text-[#d8d3c7] border-[#181c24] dark:bg-sky-500/25 dark:text-sky-200 dark:border-sky-400/60'
                    : 'bg-[#d8d3c7]/90 dark:bg-slate-900/85 border-[#a69e8e] dark:border-slate-700 text-[#181c24] dark:text-slate-300'
                }`}
              >
                {n.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Selected 3D Node Inspector Strip */}
      <div
        aria-live="polite"
        className="px-4 sm:px-5 py-3.5 border-t border-[#a69e8e] dark:border-slate-800 bg-[#c1baa9] dark:bg-[#0d1320] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div>
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="font-semibold text-[#181c24] dark:text-white">{selectedNode.label}</span>
            <span className="text-[#3b414c] dark:text-slate-500">·</span>
            <span className="text-[#0b4c75] dark:text-sky-400">{selectedNode.sublabel}</span>
          </div>
          <p className="text-xs text-[#3b414c] dark:text-slate-400 mt-0.5">{selectedNode.detail}</p>
        </div>

        <span className="shrink-0 font-mono text-xs px-2.5 py-1 rounded bg-[#d8d3c7] dark:bg-slate-900 border border-[#a69e8e] dark:border-slate-800 text-[#181c24] dark:text-slate-200">
          {selectedNode.metrics}
        </span>
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect, useRef, ReactNode } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import type { Project } from '@/lib/projects';
import type { SimScenario } from './HomelabSimulator';
import type { CanvasMode } from './HomelabCanvas3D';
import type { CommandItem } from './CommandPalette';
import ThemeToggle from './ThemeToggle';

const AmbientBackground = dynamic(() => import('./AmbientBackground'), { ssr: false });
const HomelabCanvas3D = dynamic(() => import('./HomelabCanvas3D'), {
  ssr: false,
  loading: () => (
    <div className="rounded-2xl border border-[#a69e8e] dark:border-slate-800 bg-[#d8d3c7] dark:bg-[#111827]/95 h-[498px] sm:h-[558px] animate-pulse" />
  ),
});
const HomelabSimulator = dynamic(() => import('./HomelabSimulator'), {
  ssr: false,
  loading: () => (
    <div className="rounded-2xl border border-[#a69e8e] dark:border-slate-800 bg-[#d8d3c7] dark:bg-[#111827]/95 h-[460px]" />
  ),
});
const ArchitectureExplorer = dynamic(
  () => import('./InteractiveWorkbench').then((m) => m.ArchitectureExplorer),
  { ssr: false }
);
const CryptoHashLab = dynamic(
  () => import('./InteractiveWorkbench').then((m) => m.CryptoHashLab),
  { ssr: false }
);
const InteractiveTerminal = dynamic(() => import('./InteractiveTerminal'), { ssr: false });
const CommandPalette = dynamic(() => import('./CommandPalette'), { ssr: false });

interface PortfolioProps {
  projectsData: Project[];
  isLiveDirectus?: boolean;
  currentYear: number;
}

function isSafeHttpUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const revealCallbacks = new WeakMap<Element, () => void>();
let sharedRevealObserver: IntersectionObserver | null = null;

function getSharedRevealObserver(): IntersectionObserver {
  if (!sharedRevealObserver) {
    sharedRevealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const cb = revealCallbacks.get(entry.target);
            if (cb) {
              cb();
              revealCallbacks.delete(entry.target);
            }
            sharedRevealObserver?.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.05, rootMargin: '80px' }
    );
  }
  return sharedRevealObserver;
}

function RevealOnScroll({
  children,
  delay = 0,
}: {
  children: ReactNode;
  delay?: number;
}) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = getSharedRevealObserver();
    revealCallbacks.set(el, () => setIsVisible(true));
    observer.observe(el);
    return () => {
      revealCallbacks.delete(el);
      observer.unobserve(el);
    };
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}
    >
      {children}
    </div>
  );
}

const skillsData = [
  {
    index: '01',
    accent: 'text-[#0b4c75] dark:text-sky-400',
    category: 'Backend & Search Systems',
    description:
      'C# microservices, full-text indexing with Elasticsearch & Kibana, and TypeScript/Next.js APIs.',
    skills: ['C# / .NET', 'Elasticsearch', 'Kibana', 'TypeScript', 'Next.js 16', 'Python'],
  },
  {
    index: '02',
    accent: 'text-indigo-800 dark:text-indigo-400',
    category: 'Containers & Homelab',
    description:
      'Kubernetes cluster workloads, Docker Compose stacks, and bare-metal ZimaOS deployments.',
    skills: ['Kubernetes', 'Docker & Compose', 'ZimaOS / Linux', 'Portainer CI/CD', 'Cloudflare Zero Trust', 'Directus CMS'],
  },
  {
    index: '03',
    accent: 'text-amber-800 dark:text-amber-400',
    category: 'Systems & Security',
    description:
      'Cryptographic hashing, network isolation, reverse proxies, and low-wattage hardware tuning.',
    skills: ['Cryptography', 'Hashing Algorithms', 'Reverse Proxies', 'Power Tuning (~12W)', 'DNS Security', 'React 19'],
  },
];

const engineeringPrinciples = [
  {
    index: '01',
    title: 'SDU Software Engineering · 3rd Sem',
    body: 'Living and studying in Odense while building distributed C# microservices (Elasticsearch, Kibana, Kubernetes) alongside full-stack TypeScript web apps.',
  },
  {
    index: '02',
    title: 'Security by Boundary',
    body: 'Keep internal services off the public internet. Directus stays on the private LAN, containers run non-root, and ingress goes strictly through Cloudflare Zero Trust.',
  },
  {
    index: '03',
    title: 'Efficiency Over Over-Provisioning',
    body: 'A single 14-core i5-14500T micro node idling at ~12W runs this portfolio, CMS, analytics, and media services without cloud lock-in or noisy fans.',
  },
];

const telemetryRows = [
  { label: 'Host', value: 'Dell OptiPlex 7020 Micro' },
  { label: 'Processor', value: 'Intel Core i5-14500T (14C / 20T)' },
  { label: 'Operating System', value: 'ZimaOS · Linux x86_64' },
  { label: 'Idle Draw', value: '~12W continuous' },
  { label: 'Ingress', value: 'Cloudflare Zero Trust Tunnel' },
  { label: 'Deploy Flow', value: 'Git Push -> Portainer Webhook' },
];

function getProjectNotes(project: Project): string[] {
  if (project.highlights && project.highlights.length > 0) {
    return project.highlights;
  }
  const slug = (project.slug || '').toLowerCase();
  const title = project.title.toLowerCase();
  if (slug.includes('dell') || title.includes('homelab')) {
    return [
      'Hardware: 1.2L OptiPlex Micro tuned for quiet 24/7 operation with ~12W idle draw.',
      'Services: Isolated Docker stacks managed via ZimaOS & Portainer (Jellyfin, Crafty, Directus, Umami).',
      'Access: Internal LAN and authenticated Cloudflare Zero Trust routes—zero port forwarding.',
    ];
  }
  if (slug.includes('website') || title.includes('website')) {
    return [
      'Runtime: Next.js 16 App Router in standalone Docker mode running as non-root user.',
      'Content: Server-side Directus fetch with 1.5s AbortController guard and 60s ISR caching.',
      'Security: Strict CSP, HSTS, X-Frame-Options DENY, and URL protocol sanitization on external links.',
    ];
  }
  return [
    'Built with an emphasis on type safety, clean boundaries, and low operational overhead.',
    'Containerized for reproducible local and production deployments.',
  ];
}

const KONAMI_SEQUENCE = [
  'arrowup',
  'arrowup',
  'arrowdown',
  'arrowdown',
  'arrowleft',
  'arrowright',
  'arrowleft',
  'arrowright',
  'b',
  'a',
];

const STATUS_BAR_QUIPS = [
  '0 errors',
  '20.0 TPS · Crafty',
  'Just one more turn...',
  'Citadel Zero Trust: 100%',
  'No MissingNo. detected',
];

export default function Workspace({
  projectsData,
  isLiveDirectus = true,
  currentYear,
}: PortfolioProps) {
  const [showSpecsModal, setShowSpecsModal] = useState(false);
  const [showPalette, setShowPalette] = useState(false);
  const [hasOpenedPalette, setHasOpenedPalette] = useState(false);
  const [showTerminal, setShowTerminal] = useState(false);
  const [hasOpenedTerminal, setHasOpenedTerminal] = useState(false);
  const [terminalMode, setTerminalMode] = useState<'cli' | 'snake' | 'hack'>('cli');
  const [queuedTerminalCmd, setQueuedTerminalCmd] = useState<{ cmd: string; seq: number } | null>(null);
  const [workbenchTab, setWorkbenchTab] = useState<'canvas' | 'simulator' | 'architecture' | 'crypto'>('canvas');
  const [workbenchMounted, setWorkbenchMounted] = useState(false);
  const [ambientMounted, setAmbientMounted] = useState(false);
  const [canvasTrigger, setCanvasTrigger] = useState<{ mode: CanvasMode; seq: number } | null>(null);
  const [simTrigger, setSimTrigger] = useState<{ id: SimScenario; seq: number } | null>(null);
  const [expandedProjectIds, setExpandedProjectIds] = useState<Array<string | number>>([]);
  const [activeFilter, setActiveFilter] = useState<'All' | 'Backend' | 'Web' | 'Homelab' | 'Security'>('All');
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const [konamiUnlocked, setKonamiUnlocked] = useState(false);
  const [showAchievementToast, setShowAchievementToast] = useState(false);
  const [statusQuipIdx, setStatusQuipIdx] = useState(0);

  const modalCloseBtnRef = useRef<HTMLButtonElement>(null);
  const modalFooterBtnRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const workbenchRef = useRef<HTMLElement>(null);
  const konamiPosRef = useRef(0);

  useEffect(() => {
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setAmbientMounted(true), { timeout: 600 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = setTimeout(() => setAmbientMounted(true), 150);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const el = workbenchRef.current;
    if (!el || workbenchMounted) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setWorkbenchMounted(true);
          io.disconnect();
        }
      },
      { rootMargin: '120px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [workbenchMounted]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (showSpecsModal) {
      lastTriggerRef.current = document.activeElement as HTMLElement | null;
      modalCloseBtnRef.current?.focus();
    } else if (lastTriggerRef.current) {
      lastTriggerRef.current.focus();
      lastTriggerRef.current = null;
    }
  }, [showSpecsModal]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        setHasOpenedPalette(true);
        setShowPalette((prev) => !prev);
      }
      if (e.key === '`' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        setHasOpenedTerminal(true);
        setShowTerminal((prev) => {
          const next = !prev;
          if (next) setTerminalMode('cli');
          return next;
        });
      }
      if (e.key === 'Escape') {
        setShowPalette(false);
        setShowSpecsModal(false);
        setShowTerminal(false);
        setShowAchievementToast(false);
      }

      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;
      if (!isTyping) {
        const lowerKey = e.key.toLowerCase();
        if (lowerKey === KONAMI_SEQUENCE[konamiPosRef.current]) {
          konamiPosRef.current += 1;
          if (konamiPosRef.current === KONAMI_SEQUENCE.length) {
            konamiPosRef.current = 0;
            setKonamiUnlocked(true);
            setShowAchievementToast(true);
            window.dispatchEvent(new CustomEvent('ambient-burst'));
          }
        } else {
          konamiPosRef.current = lowerKey === KONAMI_SEQUENCE[0] ? 1 : 0;
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleCopyEmail = async () => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard API unavailable');
      }
      await navigator.clipboard.writeText('hello@hessellund.dk');
      setCopyStatus('copied');
    } catch {
      setCopyStatus('error');
    }
    copyTimerRef.current = setTimeout(() => setCopyStatus('idle'), 3000);
  };

  const openTerminalInMode = (mode: 'cli' | 'snake' | 'hack') => {
    setHasOpenedTerminal(true);
    setTerminalMode(mode);
    setShowTerminal(true);
  };

  const runTerminalEasterEgg = (cmd: string) => {
    setHasOpenedTerminal(true);
    setTerminalMode('cli');
    setShowTerminal(true);
    setQueuedTerminalCmd((prev) => ({ cmd, seq: (prev?.seq ?? 0) + 1 }));
  };

  const triggerCanvasMode = (mode: CanvasMode) => {
    setWorkbenchMounted(true);
    setWorkbenchTab('canvas');
    setCanvasTrigger((prev) => ({ mode, seq: (prev?.seq ?? 0) + 1 }));
    document.getElementById('workbench')?.scrollIntoView({ behavior: 'smooth' });
  };

  const triggerSimulatorScenario = (id: SimScenario) => {
    setWorkbenchMounted(true);
    setWorkbenchTab('simulator');
    setSimTrigger((prev) => ({ id, seq: (prev?.seq ?? 0) + 1 }));
    document.getElementById('workbench')?.scrollIntoView({ behavior: 'smooth' });
  };

  const toggleProjectNotes = (id: string | number) => {
    setExpandedProjectIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const paletteCommands: CommandItem[] = [
    {
      id: 'canvas-burst',
      category: '3D Canvas',
      label: '3D View: Trigger Traffic Surge',
      action: () => triggerCanvasMode('burst'),
    },
    {
      id: 'canvas-attack',
      category: '3D Canvas',
      label: '3D View: Deflect WAN Port Probes',
      action: () => triggerCanvasMode('attack'),
    },
    {
      id: 'canvas-deploy',
      category: '3D Canvas',
      label: '3D View: Animate CI/CD Container Rebuild',
      action: () => triggerCanvasMode('deploy'),
    },
    {
      id: 'canvas-entropy',
      category: '3D Canvas',
      label: '3D View: Open SHA-256 Particle Entropy Field',
      action: () => triggerCanvasMode('entropy'),
    },
    {
      id: 'sim-http',
      category: 'Simulator',
      label: 'Packet Trace: HTTPS Request through Cloudflare Tunnel',
      action: () => triggerSimulatorScenario('http'),
    },
    {
      id: 'sim-deploy',
      category: 'Simulator',
      label: 'Trigger Git Push -> Portainer CI/CD Build',
      action: () => triggerSimulatorScenario('deploy'),
    },
    {
      id: 'sim-probe',
      category: 'Simulator',
      label: 'Run WAN Port Probe (0 Open Ports Test)',
      action: () => triggerSimulatorScenario('probe'),
    },
    {
      id: 'crypto-lab',
      category: 'Workbench',
      label: 'Open Web Crypto Hash Lab (SHA-256 / 384 / 512)',
      action: () => {
        setWorkbenchMounted(true);
        setWorkbenchTab('crypto');
        document.getElementById('workbench')?.scrollIntoView({ behavior: 'smooth' });
      },
    },
    {
      id: 'open-cli',
      category: 'Terminal',
      label: 'Toggle Interactive Developer CLI',
      shortcut: 'Ctrl+`',
      action: () => openTerminalInMode('cli'),
    },
    {
      id: 'play-snake',
      category: 'Game',
      label: 'Play Retro Terminal Snake',
      action: () => openTerminalInMode('snake'),
    },
    {
      id: 'play-hack',
      category: 'Game',
      label: 'Play Cyber Memory Decryptor',
      action: () => openTerminalInMode('hack'),
    },
    {
      id: 'specs',
      category: 'Homelab',
      label: 'Inspect Dell OptiPlex 7020 ZimaOS Specs',
      action: () => setShowSpecsModal(true),
    },
    {
      id: 'toggle-theme',
      category: 'Theme',
      label: 'Toggle Light / Dark Appearance',
      action: () => {
        const nextDark = !document.documentElement.classList.contains('dark');
        document.documentElement.classList.toggle('dark', nextDark);
        try {
          window.localStorage.setItem('theme', nextDark ? 'dark' : 'light');
        } catch {
          // ignore
        }
        window.dispatchEvent(new Event('theme-change'));
      },
    },
    {
      id: 'nav-projects',
      category: 'Navigate',
      label: 'Jump to Featured Projects',
      action: () => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' }),
    },
    {
      id: 'copy-email',
      category: 'Contact',
      label: 'Copy hello@hessellund.dk',
      action: () => void handleCopyEmail(),
    },
    {
      id: 'egg-pokemon',
      category: 'Easter Egg',
      label: 'Pokemon: Trigger Wild Terminal Encounter (pokedex)',
      hidden: !konamiUnlocked,
      action: () => runTerminalEasterEgg('wild'),
    },
    {
      id: 'egg-minecraft',
      category: 'Easter Egg',
      label: 'Minecraft: Inspect Crafty Chunk & Creeper Defense',
      hidden: !konamiUnlocked,
      action: () => runTerminalEasterEgg('creeper'),
    },
    {
      id: 'egg-civ',
      category: 'Easter Egg',
      label: 'Civilization: Check Turn 420 & Gandhi Diplomacy',
      hidden: !konamiUnlocked,
      action: () => runTerminalEasterEgg('gandhi'),
    },
    {
      id: 'egg-stellaris',
      category: 'Easter Egg',
      label: 'Stellaris: Odense Technocracy Star Empire Status',
      hidden: !konamiUnlocked,
      action: () => runTerminalEasterEgg('stellaris'),
    },
  ];

  const filteredProjects = projectsData.filter((project) => {
    if (activeFilter === 'All') return true;
    const category = (project.category || '').toLowerCase();
    const stackStr = project.tech_stack.join(' ').toLowerCase();
    if (activeFilter === 'Backend') {
      return category === 'backend' || stackStr.includes('c#') || stackStr.includes('elastic') || stackStr.includes('kubernetes');
    }
    if (activeFilter === 'Homelab') {
      return category === 'homelab' || stackStr.includes('zima') || stackStr.includes('docker') || stackStr.includes('server');
    }
    if (activeFilter === 'Web') {
      return category === 'web' || stackStr.includes('next') || stackStr.includes('react') || stackStr.includes('cms');
    }
    if (activeFilter === 'Security') {
      return category === 'security' || stackStr.includes('crypto') || stackStr.includes('csp') || stackStr.includes('zero trust') || stackStr.includes('security');
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#cbc5b8] dark:bg-[#0b0f19] surface-atmosphere text-[#181c24] dark:text-slate-200 font-sans selection:bg-sky-500/25 pb-14 relative overflow-x-hidden">
      {ambientMounted && <AmbientBackground />}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#d8d3c7] dark:focus:bg-slate-900 focus:text-[#181c24] dark:focus:text-white focus:border focus:border-sky-600 focus:text-sm focus:font-medium"
      >
        Skip to content
      </a>

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#a69e8e] dark:border-slate-800/80 bg-[#cbc5b8]/88 dark:bg-[#0b0f19]/84 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-semibold tracking-tight text-[#181c24] dark:text-white hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-md px-1"
          >
            <span className="font-mono text-[#0b4c75] dark:text-sky-400">~/</span>
            <span>hessellund.dk</span>
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-6 text-sm text-[#3b414c] dark:text-slate-400">
            <a href="#about" className="hover:text-[#181c24] dark:hover:text-white transition-colors">About</a>
            <a href="#workbench" className="hover:text-[#181c24] dark:hover:text-white transition-colors">Simulator</a>
            <a href="#skills" className="hover:text-[#181c24] dark:hover:text-white transition-colors">Focus</a>
            <a href="#projects" className="hover:text-[#181c24] dark:hover:text-white transition-colors">Projects</a>
            <Link href="/contact" className="hover:text-[#181c24] dark:hover:text-white transition-colors">Contact</Link>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setHasOpenedPalette(true);
                setShowPalette(true);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#a69e8e] dark:border-slate-700/80 hover:border-[#0b4c75] dark:hover:border-sky-400/60 bg-[#d8d3c7] dark:bg-slate-900/90 text-xs font-mono text-[#181c24] dark:text-slate-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              title="Open Command Palette (Ctrl+K)"
            >
              <span className="text-[#0b4c75] dark:text-sky-400">⌘K</span>
              <span className="hidden lg:inline text-[#3b414c] dark:text-slate-400">Commands</span>
            </button>

            <ThemeToggle />

            <button
              type="button"
              onClick={() => {
                setHasOpenedTerminal(true);
                setShowTerminal((prev) => {
                  const next = !prev;
                  if (next) setTerminalMode('cli');
                  return next;
                });
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#a69e8e] dark:border-slate-700/80 hover:border-[#0b4c75] dark:hover:border-sky-400/60 bg-[#d8d3c7] dark:bg-slate-900/90 text-xs font-mono text-[#181c24] dark:text-slate-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              title="Toggle interactive terminal (Ctrl+`)"
              aria-expanded={showTerminal}
            >
              <span className="text-[#0b4c75] dark:text-sky-400">&gt;_</span>
              <span>CLI</span>
            </button>

            <button
              type="button"
              onClick={() => setShowSpecsModal(true)}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#a69e8e] dark:border-slate-700/80 bg-[#d8d3c7] dark:bg-slate-900/90 hover:border-[#0b4c75] dark:hover:border-sky-400/60 text-xs font-mono text-[#181c24] dark:text-slate-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              title="Inspect Dell OptiPlex ZimaOS Homelab"
            >
              <span>ZimaOS</span>
              <span className="text-[#3b414c] dark:text-slate-400 tabular-nums">~12W</span>
            </button>
          </div>
        </div>

        {/* Mobile Quick Nav */}
        <nav
          aria-label="Mobile section links"
          className="md:hidden border-t border-[#a69e8e]/70 dark:border-slate-800/70 px-4 py-2 flex items-center gap-5 overflow-x-auto text-xs font-medium text-[#3b414c] dark:text-slate-400"
        >
          <a href="#about" className="hover:text-[#181c24] dark:hover:text-white shrink-0">About</a>
          <a href="#workbench" className="hover:text-[#181c24] dark:hover:text-white shrink-0">Simulator</a>
          <a href="#skills" className="hover:text-[#181c24] dark:hover:text-white shrink-0">Focus</a>
          <a href="#projects" className="hover:text-[#181c24] dark:hover:text-white shrink-0">Projects</a>
          <Link href="/contact" className="hover:text-[#181c24] dark:hover:text-white shrink-0">Contact</Link>
        </nav>
      </header>

      <main id="main-content" className="relative z-10">
        {/* HERO SECTION */}
        <section
          id="about"
          className="relative border-b border-[#a69e8e] dark:border-slate-800/80"
        >
          <div className="absolute inset-0 hero-dot-matrix opacity-35 pointer-events-none" aria-hidden="true" />
          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-16 sm:pt-20 sm:pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#0b4c75] dark:text-sky-400 mb-4">
                  <span>Mathias Hessellund</span>
                  <span className="text-[#707580] dark:text-slate-600">·</span>
                  <span className="text-indigo-800 dark:text-indigo-400">SDU 3rd Sem · Odense</span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-semibold text-[#181c24] dark:text-white tracking-tight leading-[1.1] mb-6">
                  Software engineering student building{' '}
                  <span className="text-[#0b4c75] dark:text-sky-400">backend services</span> &amp;{' '}
                  <span className="text-indigo-800 dark:text-indigo-300">self-hosted</span> systems.
                </h1>

                <p className="text-base sm:text-lg text-[#3d434e] dark:text-slate-300 leading-relaxed max-w-2xl mb-7">
                  I&apos;m a 3rd-semester Software Engineering student living and studying in Odense
                  (SDU), building projects ranging from a C# Search Microservice on Kubernetes with
                  Elasticsearch &amp; Kibana to TypeScript/Next.js web apps and a bare-metal ~12W
                  ZimaOS homelab. Open to student developer roles (studiejob).
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="#workbench"
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#181c24] hover:bg-[#2c3340] text-[#d8d3c7] dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                  >
                    Explore 3D Homelab
                  </a>

                  <a
                    href="#projects"
                    className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#d8d3c7] dark:bg-slate-900/90 hover:bg-[#c1baa9] dark:hover:bg-slate-800 border border-[#a69e8e] dark:border-slate-700/80 text-sm font-medium text-[#181c24] dark:text-slate-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                  >
                    View Projects
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      setHasOpenedPalette(true);
                      setShowPalette(true);
                    }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#d8d3c7]/75 dark:bg-slate-900/50 hover:bg-[#c1baa9] dark:hover:bg-slate-900 border border-[#a69e8e] dark:border-slate-800 text-sm font-medium text-[#181c24] dark:text-slate-300 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                  >
                    <span className="font-mono text-[#0b4c75] dark:text-sky-400">⌘K</span>
                    <span>Command Palette</span>
                  </button>
                </div>
              </div>

              {/* Host Telemetry Workbench Panel */}
              <aside
                aria-label="Homelab host summary"
                className="lg:col-span-5 rounded-xl border border-[#a69e8e] dark:border-slate-800 bg-[#d8d3c7]/80 dark:bg-[#111827]/78 overflow-hidden shadow-sm dark:shadow-lg dark:shadow-black/25"
              >
                <div className="h-0.5 bg-gradient-to-r from-[#0b4c75] via-indigo-700 to-[#0b4c75] dark:from-sky-500 dark:via-indigo-500 dark:to-sky-400" aria-hidden="true" />
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#a69e8e] dark:border-slate-800 bg-[#c1baa9] dark:bg-[#0d1320]">
                  <span className="font-mono text-xs text-[#181c24] dark:text-slate-200">
                    <span className="text-[#0b4c75] dark:text-sky-400">node://</span>dell-optiplex-7020
                  </span>
                  <span className="font-mono text-[11px] text-[#3b414c] dark:text-slate-400 tabular-nums">
                    24/7 · ~12W
                  </span>
                </div>

                <dl className="divide-y divide-[#a69e8e]/70 dark:divide-slate-800/80 text-xs font-mono">
                  {telemetryRows.map((row) => (
                    <div key={row.label} className="px-4 py-2.5 flex items-center justify-between gap-4">
                      <dt className="text-[#3b414c] dark:text-slate-400">{row.label}</dt>
                      <dd className="text-right tabular-nums text-[#181c24] dark:text-slate-100">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="px-4 py-3 border-t border-[#a69e8e] dark:border-slate-800 bg-[#c1baa9] dark:bg-[#0d1320] flex items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-[#3b414c] dark:text-slate-400">Interactive:</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowSpecsModal(true)}
                      className="px-2.5 py-1 rounded bg-[#d8d3c7] dark:bg-slate-900 hover:bg-[#cbc5b8] dark:hover:bg-slate-800 border border-[#a69e8e] dark:border-slate-700 text-[#181c24] dark:text-slate-200 transition-colors cursor-pointer"
                    >
                      specs
                    </button>
                    <button
                      type="button"
                      onClick={() => openTerminalInMode('snake')}
                      className="px-2.5 py-1 rounded bg-[#d8d3c7] dark:bg-slate-900 hover:bg-[#cbc5b8] dark:hover:bg-slate-800 border border-[#a69e8e] dark:border-slate-700 text-[#181c24] dark:text-slate-200 transition-colors cursor-pointer"
                    >
                      snake
                    </button>
                    <button
                      type="button"
                      onClick={() => openTerminalInMode('hack')}
                      className="px-2.5 py-1 rounded bg-[#d8d3c7] dark:bg-slate-900 hover:bg-[#cbc5b8] dark:hover:bg-slate-800 border border-[#a69e8e] dark:border-slate-700 text-[#0b4c75] dark:text-sky-300 transition-colors cursor-pointer"
                    >
                      decryptor
                    </button>
                  </div>
                </div>
              </aside>
            </div>

            {/* Engineering Story & Principles Strip */}
            <div className="mt-12 pt-10 border-t border-[#a69e8e] dark:border-slate-800/80 grid grid-cols-1 md:grid-cols-3 gap-6">
              {engineeringPrinciples.map((item) => (
                <div key={item.index} className="space-y-2">
                  <div className="flex items-center gap-2 font-mono text-xs text-[#3b414c] dark:text-slate-400">
                    <span className="text-[#0b4c75] dark:text-sky-400">{item.index}</span>
                    <span>/</span>
                    <h2 className="font-sans text-sm font-semibold text-[#181c24] dark:text-white">
                      {item.title}
                    </h2>
                  </div>
                  <p className="text-sm text-[#3b414c] dark:text-slate-400 leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SIGNATURE INTERACTIVE WORKBENCH SECTION */}
        <section
          ref={workbenchRef}
          id="workbench"
          className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20 border-b border-[#a69e8e] dark:border-slate-800/80"
        >
          <RevealOnScroll>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-indigo-800 dark:text-indigo-400 mb-2">
                  Signature Playground
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold text-[#181c24] dark:text-white tracking-tight">
                  Live Homelab &amp; Cryptography Workbench
                </h2>
                <p className="text-sm text-[#3b414c] dark:text-slate-400 mt-1.5">
                  Trace packets through my ZimaOS server, trigger a CI/CD rebuild, probe WAN ports, or test Web Crypto digests.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Workbench mode"
                className="inline-flex flex-wrap gap-1 p-1 rounded-lg bg-[#d8d3c7] dark:bg-[#111827] border border-[#a69e8e] dark:border-slate-800 self-start sm:self-auto text-xs font-medium"
              >
                {(
                  [
                    { id: 'canvas', label: '3D Interactive' },
                    { id: 'simulator', label: 'Packet Trace' },
                    { id: 'architecture', label: 'Layer Explorer' },
                    { id: 'crypto', label: 'Crypto Hash Lab' },
                  ] as const
                ).map((tab, idx, arr) => {
                  const selected = workbenchTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      id={`wb-tab-${tab.id}`}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls="workbench-tabpanel"
                      tabIndex={selected ? 0 : -1}
                      onClick={() => setWorkbenchTab(tab.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowRight') {
                          e.preventDefault();
                          const next = arr[(idx + 1) % arr.length];
                          setWorkbenchTab(next.id);
                          document.getElementById(`wb-tab-${next.id}`)?.focus();
                        } else if (e.key === 'ArrowLeft') {
                          e.preventDefault();
                          const prev = arr[(idx - 1 + arr.length) % arr.length];
                          setWorkbenchTab(prev.id);
                          document.getElementById(`wb-tab-${prev.id}`)?.focus();
                        }
                      }}
                      className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                        selected
                          ? 'bg-[#181c24] text-[#d8d3c7] dark:bg-sky-500/20 dark:text-sky-300 border border-[#181c24] dark:border-sky-400/40'
                          : 'text-[#3b414c] dark:text-slate-400 hover:text-[#181c24] dark:hover:text-white border border-transparent'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {!workbenchMounted ? (
              <div className="rounded-2xl border border-[#a69e8e] dark:border-slate-800 bg-[#d8d3c7]/80 dark:bg-[#111827]/78 h-[498px] sm:h-[558px] flex flex-col items-center justify-center gap-3 p-6 text-center">
                <p className="font-mono text-xs text-[#0b4c75] dark:text-sky-400">
                  Interactive 3D Workbench ready
                </p>
                <button
                  type="button"
                  onClick={() => setWorkbenchMounted(true)}
                  className="px-4 py-2 rounded-lg bg-[#181c24] text-[#d8d3c7] dark:bg-sky-500 dark:text-slate-950 text-xs font-semibold cursor-pointer"
                >
                  Load Workbench Now
                </button>
              </div>
            ) : (
              <div
                id="workbench-tabpanel"
                role="tabpanel"
                aria-labelledby={`wb-tab-${workbenchTab}`}
              >
                {workbenchTab === 'canvas' && (
                  <HomelabCanvas3D externalMode={canvasTrigger} />
                )}
                {workbenchTab === 'simulator' && (
                  <HomelabSimulator externalScenario={simTrigger} />
                )}
                {workbenchTab === 'architecture' && <ArchitectureExplorer />}
                {workbenchTab === 'crypto' && <CryptoHashLab />}
              </div>
            )}
          </RevealOnScroll>
        </section>

        {/* TECHNICAL FOCUS SECTION */}
        <section
          id="skills"
          className="section-defer max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20 border-b border-[#a69e8e] dark:border-slate-800/80"
        >
          <RevealOnScroll>
            <div className="mb-10">
              <p className="font-mono text-xs uppercase tracking-widest text-[#0b4c75] dark:text-sky-400 mb-2">
                Capabilities
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#181c24] dark:text-white tracking-tight">
                Technical Focus
              </h2>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {skillsData.map((item, idx) => (
              <RevealOnScroll key={item.category} delay={idx * 40}>
                <div className="h-full rounded-xl border border-[#a69e8e] dark:border-slate-800 bg-[#d8d3c7]/80 dark:bg-[#111827]/78 hover:border-[#0b4c75]/60 dark:hover:border-sky-400/40 p-6 transition-colors flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-base font-semibold text-[#181c24] dark:text-white">
                        {item.category}
                      </h3>
                      <span className={`font-mono text-xs font-semibold ${item.accent}`}>
                        {item.index}
                      </span>
                    </div>
                    <p className="text-sm text-[#3b414c] dark:text-slate-400 leading-relaxed mb-6">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-4 border-t border-[#a69e8e]/80 dark:border-slate-800">
                    {item.skills.map((skill) => (
                      <span
                        key={skill}
                        className="text-xs font-mono px-2.5 py-1 rounded-md bg-[#cbc5b8] dark:bg-[#0d1320] border border-[#a69e8e] dark:border-slate-800 text-[#181c24] dark:text-slate-300"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </section>

        {/* FEATURED PROJECTS SECTION */}
        <section
          id="projects"
          className="section-defer max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20 border-b border-[#a69e8e] dark:border-slate-800/80"
        >
          <RevealOnScroll>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-indigo-800 dark:text-indigo-400 mb-2">
                  Selected Work
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold text-[#181c24] dark:text-white tracking-tight">
                  Featured Projects
                </h2>
                <div className="flex flex-wrap items-center gap-3 mt-2">
                  <p className="text-sm text-[#3b414c] dark:text-slate-400">
                    Systems, web applications, and self-hosted infrastructure synced with Directus CMS.
                  </p>
                  <span className="text-[11px] font-mono text-[#3b414c] dark:text-slate-400 bg-[#d8d3c7] dark:bg-[#111827] border border-[#a69e8e] dark:border-slate-800 px-2 py-0.5 rounded">
                    {isLiveDirectus ? 'source: directus-cms' : 'source: local-snapshot'}
                  </span>
                </div>
              </div>

              <div
                role="group"
                aria-label="Filter projects by category"
                className="inline-flex flex-wrap gap-1 p-1 rounded-lg bg-[#d8d3c7] dark:bg-[#111827] border border-[#a69e8e] dark:border-slate-800 self-start sm:self-auto text-xs font-medium"
              >
                {(['All', 'Backend', 'Web', 'Homelab', 'Security'] as const).map((filter) => {
                  const active = activeFilter === filter;
                  return (
                    <button
                      type="button"
                      key={filter}
                      aria-pressed={active}
                      onClick={() => setActiveFilter(filter)}
                      className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                        active
                          ? 'bg-[#181c24] text-[#d8d3c7] dark:bg-sky-500/20 dark:text-sky-300 border border-[#181c24] dark:border-sky-400/40'
                          : 'text-[#3b414c] dark:text-slate-400 hover:text-[#181c24] dark:hover:text-white border border-transparent'
                      }`}
                    >
                      {filter}
                    </button>
                  );
                })}
              </div>
            </div>
          </RevealOnScroll>

          {filteredProjects.length === 0 ? (
            <div className="rounded-xl border border-[#a69e8e] dark:border-slate-800 bg-[#d8d3c7] dark:bg-[#111827] p-8 text-center">
              <p className="text-sm text-[#3b414c] dark:text-slate-400 mb-3">
                No projects match the &ldquo;{activeFilter}&rdquo; filter.
              </p>
              <button
                type="button"
                onClick={() => setActiveFilter('All')}
                className="px-4 py-1.5 rounded-lg bg-[#181c24] dark:bg-sky-500 text-xs font-medium text-[#d8d3c7] dark:text-slate-950 cursor-pointer"
              >
                Reset filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredProjects.map((project, idx) => {
                const safeGithubUrl = isSafeHttpUrl(project.github_url) ? project.github_url : null;
                const isExpanded = expandedProjectIds.includes(project.id);
                const notes = getProjectNotes(project);

                return (
                  <RevealOnScroll key={project.id} delay={idx * 35}>
                    <article className="h-full rounded-xl border border-[#a69e8e] dark:border-slate-800 bg-[#d8d3c7]/80 dark:bg-[#111827]/78 hover:border-[#0b4c75]/60 dark:hover:border-sky-400/40 p-6 sm:p-7 transition-colors flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div>
                            {project.category && (
                              <span className="font-mono text-[11px] uppercase tracking-wider text-[#0b4c75] dark:text-sky-400 block mb-1">
                                {project.category}
                              </span>
                            )}
                            <h3 className="text-lg sm:text-xl font-semibold text-[#181c24] dark:text-white">
                              {project.title}
                            </h3>
                          </div>
                          {project.slug && (
                            <span className="shrink-0 text-xs font-mono text-[#3b414c] dark:text-slate-400 bg-[#cbc5b8] dark:bg-[#0d1320] border border-[#a69e8e] dark:border-slate-800 px-2 py-0.5 rounded">
                              #{project.slug}
                            </span>
                          )}
                        </div>

                        <p className="text-sm sm:text-base text-[#3d434e] dark:text-slate-300 leading-relaxed mb-5">
                          {project.description}
                        </p>

                        {isExpanded && (
                          <div className="mb-5 p-3.5 rounded-lg bg-[#cbc5b8] dark:bg-[#0d1320] border border-[#a69e8e] dark:border-slate-800 space-y-1.5 animate-fadeIn">
                            <p className="font-mono text-[11px] uppercase text-[#0b4c75] dark:text-sky-400">
                              Architecture Notes
                            </p>
                            <ul className="space-y-1 text-xs text-[#181c24] dark:text-slate-300 leading-relaxed list-disc list-inside">
                              {notes.map((line) => (
                                <li key={line}>{line}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="flex flex-wrap gap-1.5 mb-6">
                          {project.tech_stack.map((tech) => (
                            <span
                              key={tech}
                              className="bg-[#cbc5b8] dark:bg-[#0d1320] border border-[#a69e8e] dark:border-slate-800 text-[#181c24] dark:text-slate-300 text-xs px-2.5 py-1 rounded-md font-mono"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="pt-4 border-t border-[#a69e8e]/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-4">
                            {project.slug && (
                              <Link
                                href={`/projects/${project.slug}`}
                                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0b4c75] dark:text-sky-400 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded"
                              >
                                <span>Case Study</span>
                                <span aria-hidden="true">-&gt;</span>
                              </Link>
                            )}

                            {safeGithubUrl ? (
                              <a
                                href={safeGithubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-mono text-[#3b414c] dark:text-slate-300 hover:text-[#181c24] dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded"
                              >
                                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                                  <path
                                    fillRule="evenodd"
                                    clipRule="evenodd"
                                    d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                                  />
                                </svg>
                                <span>Source ↗</span>
                              </a>
                            ) : !project.slug ? (
                              <button
                                type="button"
                                onClick={() => setShowSpecsModal(true)}
                                className="inline-flex items-center gap-1.5 text-xs font-mono text-[#0b4c75] dark:text-sky-400 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded"
                              >
                                <span>Inspect Host</span>
                                <span aria-hidden="true">-&gt;</span>
                              </button>
                            ) : null}
                          </div>

                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            onClick={() => toggleProjectNotes(project.id)}
                            className="text-xs font-mono text-[#3b414c] dark:text-slate-400 hover:text-[#181c24] dark:hover:text-white transition-colors cursor-pointer"
                          >
                            {isExpanded ? 'Hide notes' : 'Technical notes +'}
                          </button>
                        </div>
                      </div>
                    </article>
                  </RevealOnScroll>
                );
              })}
            </div>
          )}
        </section>

        {/* BOTTOM CONTACT SECTION */}
        <section id="contact" className="section-defer max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <RevealOnScroll>
            <div className="rounded-2xl border border-[#a69e8e] dark:border-slate-800 bg-[#d8d3c7]/80 dark:bg-[#111827]/78 p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-xl">
                <p className="font-mono text-xs uppercase tracking-widest text-[#0b4c75] dark:text-sky-400 mb-2">
                  Contact
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold text-[#181c24] dark:text-white tracking-tight mb-3">
                  Get in touch
                </h2>
                <p className="text-sm sm:text-base text-[#3b414c] dark:text-slate-400 leading-relaxed">
                  Open to student software roles, engineering collaborations, and infrastructure
                  discussions. Use the contact form or reach out directly below.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#181c24] hover:bg-[#2c3340] text-[#d8d3c7] dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  Open Contact Form -&gt;
                </Link>

                <a
                  href="mailto:hello@hessellund.dk"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#cbc5b8] dark:bg-[#0d1320] hover:bg-[#c1baa9] dark:hover:bg-slate-800 border border-[#a69e8e] dark:border-slate-800 text-sm font-medium text-[#181c24] dark:text-slate-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  hello@hessellund.dk
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-live="polite"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#cbc5b8] dark:bg-[#0d1320] hover:bg-[#c1baa9] dark:hover:bg-slate-800 border border-[#a69e8e] dark:border-slate-800 text-sm font-medium text-[#181c24] dark:text-slate-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  {copyStatus === 'copied' ? (
                    <span className="text-emerald-800 dark:text-emerald-400">Copied</span>
                  ) : copyStatus === 'error' ? (
                    <span className="text-amber-800 dark:text-amber-300">Use mailto link</span>
                  ) : (
                    <span>Copy Email</span>
                  )}
                </button>

                <a
                  href="https://github.com/Math289s"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#cbc5b8] dark:bg-[#0d1320] hover:bg-[#c1baa9] dark:hover:bg-slate-800 border border-[#a69e8e] dark:border-slate-800 text-sm font-medium text-[#181c24] dark:text-slate-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  GitHub
                </a>

                <a
                  href="https://www.linkedin.com/in/mathias-hessellund-bb464a189/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#cbc5b8] dark:bg-[#0d1320] hover:bg-[#c1baa9] dark:hover:bg-slate-800 border border-[#a69e8e] dark:border-slate-800 text-sm font-medium text-[#181c24] dark:text-slate-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  LinkedIn
                </a>
              </div>
            </div>
          </RevealOnScroll>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="relative z-10 border-t border-[#a69e8e] dark:border-slate-800/80 py-8 px-4 sm:px-6 text-xs text-[#3b414c] dark:text-slate-400">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© {currentYear} Mathias Hessellund. Built with Next.js 16, Tailwind CSS &amp; Directus.</p>
          <div className="flex items-center gap-4 font-mono">
            <span>Dell OptiPlex Micro · ZimaOS</span>
            <Link href="/llms.txt" className="text-[#0b4c75] dark:text-sky-400 hover:underline">
              llms.txt
            </Link>
          </div>
        </div>
      </footer>

      {/* VS CODE BOTTOM STATUS BAR */}
      <aside
        aria-label="Editor status bar"
        className="fixed bottom-0 left-0 right-0 h-7 bg-[#c1baa9] dark:bg-[#0d1320] border-t border-[#a69e8e] dark:border-slate-800 px-3 flex items-center justify-between text-[11px] font-mono text-[#3b414c] dark:text-slate-400 z-30 select-none"
      >
        <div className="flex items-center gap-3 sm:gap-4 overflow-hidden">
          <div className="flex items-center gap-1.5 text-[#181c24] dark:text-slate-200 shrink-0">
            <svg className="w-3.5 h-3.5 text-[#0b4c75] dark:text-sky-400" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M11.75 2.5a.75.75 0 100 1.5.75.75 0 000-1.5zm-2.25.75a2.25 2.25 0 113 2.122V6A2.5 2.5 0 0110 8.5H6a1 1 0 00-1 1v1.378a2.251 2.251 0 11-1.5 0V9.5A2.5 2.5 0 016 7h4a1 1 0 001-1v-.628A2.25 2.25 0 019.5 3.25zM4.25 12a.75.75 0 100 1.5.75.75 0 000-1.5zM3.5 3.25a.75.75 0 111.5 0 .75.75 0 01-1.5 0z" />
            </svg>
            <span>main</span>
          </div>

          <button
            type="button"
            onClick={() => setStatusQuipIdx((prev) => (prev + 1) % STATUS_BAR_QUIPS.length)}
            className="hidden sm:flex items-center gap-1.5 shrink-0 hover:text-[#181c24] dark:hover:text-white transition-colors cursor-pointer"
            title="Click for telemetry status"
          >
            <span className="text-[#181c24] dark:text-slate-300">✓</span>
            <span>{STATUS_BAR_QUIPS[statusQuipIdx]}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSpecsModal(true)}
            className="hover:text-[#181c24] dark:hover:text-white transition-colors flex items-center gap-1.5 truncate cursor-pointer"
          >
            <span className="truncate">host: zimaos</span>
          </button>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <button
            type="button"
            onClick={() => {
              setHasOpenedPalette(true);
              setShowPalette(true);
            }}
            className="hidden md:inline hover:text-[#181c24] dark:hover:text-white cursor-pointer"
          >
            ⌘K Palette
          </button>
          <span className="hidden sm:inline text-[#0b4c75] dark:text-sky-400">TypeScript</span>
          <button
            type="button"
            onClick={() => {
              setHasOpenedTerminal(true);
              setShowTerminal((prev) => {
                const next = !prev;
                if (next) setTerminalMode('cli');
                return next;
              });
            }}
            className="flex items-center gap-1 text-[#0b4c75] dark:text-sky-400 hover:underline font-semibold cursor-pointer"
            aria-expanded={showTerminal}
          >
            <span>CLI</span>
            <span className="text-[#3b414c] dark:text-slate-400">({showTerminal ? '▼' : '▲'})</span>
          </button>
        </div>
      </aside>

      {/* KONAMI / NERD ACHIEVEMENT TOAST */}
      {showAchievementToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-10 right-4 z-40 max-w-sm rounded-xl border border-amber-600/60 dark:border-amber-400/50 bg-[#d8d3c7]/95 dark:bg-[#111827]/95 p-3.5 shadow-xl font-mono text-xs animate-slideUp"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-amber-800 dark:text-amber-300 font-semibold">
                Achievement Get! How Did We Get Here?
              </p>
              <p className="text-[#3b414c] dark:text-slate-300 mt-1">
                Unlocked Pokédex, Minecraft, Civ &amp; Stellaris commands in ⌘K &amp; CLI.
              </p>
              <button
                type="button"
                onClick={() => {
                  setShowAchievementToast(false);
                  runTerminalEasterEgg('wild');
                }}
                className="mt-2 px-2.5 py-1 rounded bg-[#181c24] text-[#d8d3c7] dark:bg-sky-500 dark:text-slate-950 font-semibold cursor-pointer"
              >
                Open CLI Encounter -&gt;
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowAchievementToast(false)}
              aria-label="Dismiss achievement notification"
              className="text-[#3b414c] dark:text-slate-400 hover:text-[#181c24] dark:hover:text-white cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* COMMAND PALETTE (lazy-mounted on first use) */}
      {hasOpenedPalette && (
        <CommandPalette
          isOpen={showPalette}
          onClose={() => setShowPalette(false)}
          commands={paletteCommands}
        />
      )}

      {/* HOMELAB SPECS MODAL */}
      {showSpecsModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="specs-modal-title"
          onKeyDown={(e) => {
            if (e.key === 'Tab') {
              if (e.shiftKey && document.activeElement === modalCloseBtnRef.current) {
                e.preventDefault();
                modalFooterBtnRef.current?.focus();
              } else if (!e.shiftKey && document.activeElement === modalFooterBtnRef.current) {
                e.preventDefault();
                modalCloseBtnRef.current?.focus();
              }
            }
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowSpecsModal(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/50 dark:bg-black/75 backdrop-blur-sm animate-fadeIn"
        >
          <div className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-[#d8d3c7] dark:bg-[#111827] border border-[#a69e8e] dark:border-slate-700 rounded-2xl p-5 sm:p-8 shadow-2xl text-[#181c24] dark:text-slate-200">
            <button
              ref={modalCloseBtnRef}
              type="button"
              onClick={() => setShowSpecsModal(false)}
              aria-label="Close infrastructure modal"
              className="absolute top-4 right-4 sm:top-6 sm:right-6 text-[#3b414c] dark:text-slate-400 hover:text-[#181c24] dark:hover:text-white text-base font-semibold w-8 h-8 rounded-lg bg-[#cbc5b8] dark:bg-slate-800 border border-[#a69e8e] dark:border-slate-700 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              ✕
            </button>

            <div className="flex items-center gap-2.5 mb-4 pr-10">
              <span className="font-mono text-xs text-[#0b4c75] dark:text-sky-400">NODE //</span>
              <h3 id="specs-modal-title" className="text-lg sm:text-xl font-semibold text-[#181c24] dark:text-white tracking-tight">
                ZimaOS Homelab Infrastructure
              </h3>
            </div>

            <p className="text-[#3b414c] dark:text-slate-400 text-sm mb-6 leading-relaxed">
              Served directly from bare-metal hardware in Denmark with containerized services and
              zero exposed inbound ports.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              <div className="p-4 rounded-xl bg-[#cbc5b8] dark:bg-[#0d1320] border border-[#a69e8e] dark:border-slate-800">
                <span className="text-xs text-[#3b414c] dark:text-slate-400 font-mono uppercase block mb-1">Hardware</span>
                <p className="font-semibold text-[#181c24] dark:text-white">Dell OptiPlex 7020 Micro</p>
                <p className="text-xs text-[#3b414c] dark:text-slate-400 mt-1">Ultra-small 1.2L chassis</p>
              </div>

              <div className="p-4 rounded-xl bg-[#cbc5b8] dark:bg-[#0d1320] border border-[#a69e8e] dark:border-slate-800">
                <span className="text-xs text-[#3b414c] dark:text-slate-400 font-mono uppercase block mb-1">Processor</span>
                <p className="font-semibold text-[#181c24] dark:text-white">Intel Core i5-14500T</p>
                <p className="text-xs text-[#3b414c] dark:text-slate-400 mt-1">14 Cores (6P + 8E), 20 Threads, 35W TDP</p>
              </div>

              <div className="p-4 rounded-xl bg-[#cbc5b8] dark:bg-[#0d1320] border border-[#a69e8e] dark:border-slate-800">
                <span className="text-xs text-[#3b414c] dark:text-slate-400 font-mono uppercase block mb-1">Power Draw</span>
                <p className="font-semibold text-[#181c24] dark:text-white">~12W Average Idle</p>
                <p className="text-xs text-[#3b414c] dark:text-slate-400 mt-1">C-states tuned for 24/7 operation</p>
              </div>

              <div className="p-4 rounded-xl bg-[#cbc5b8] dark:bg-[#0d1320] border border-[#a69e8e] dark:border-slate-800">
                <span className="text-xs text-[#3b414c] dark:text-slate-400 font-mono uppercase block mb-1">Operating System</span>
                <p className="font-semibold text-[#181c24] dark:text-white">ZimaOS (Linux)</p>
                <p className="text-xs text-[#3b414c] dark:text-slate-400 mt-1">Native Docker engine &amp; storage pool</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#cbc5b8] dark:bg-[#0d1320] border border-[#a69e8e] dark:border-slate-800 mb-6">
              <span className="text-xs text-[#3b414c] dark:text-slate-400 font-mono uppercase block mb-2">
                Deployment Pipeline
              </span>
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#0b4c75] dark:text-sky-300">
                <span className="px-2.5 py-1 rounded bg-[#d8d3c7] dark:bg-slate-900 border border-[#a69e8e] dark:border-slate-700">Git Push</span>
                <span aria-hidden="true">-&gt;</span>
                <span className="px-2.5 py-1 rounded bg-[#d8d3c7] dark:bg-slate-900 border border-[#a69e8e] dark:border-slate-700">Webhook</span>
                <span aria-hidden="true">-&gt;</span>
                <span className="px-2.5 py-1 rounded bg-[#d8d3c7] dark:bg-slate-900 border border-[#a69e8e] dark:border-slate-700">Portainer Stack</span>
                <span aria-hidden="true">-&gt;</span>
                <span className="px-2.5 py-1 rounded bg-[#d8d3c7] dark:bg-slate-900 border border-[#a69e8e] dark:border-slate-700">Cloudflare Zero Trust</span>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                ref={modalFooterBtnRef}
                type="button"
                onClick={() => setShowSpecsModal(false)}
                className="w-full sm:w-auto px-5 py-2 bg-[#181c24] hover:bg-[#2c3340] text-[#d8d3c7] dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 font-semibold rounded-lg text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* INTERACTIVE CLI TERMINAL DRAWER (lazy-mounted on first use) */}
      {hasOpenedTerminal && (
        <InteractiveTerminal
          isOpen={showTerminal}
          mode={terminalMode}
          onModeChange={setTerminalMode}
          onClose={() => setShowTerminal(false)}
          projectsData={projectsData}
          onTriggerCanvas={triggerCanvasMode}
          onOpenSpecs={() => setShowSpecsModal(true)}
          queuedCommand={queuedTerminalCmd}
        />
      )}
    </div>
  );
}

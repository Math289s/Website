'use client';

import React, { useState, useEffect, useRef, ReactNode } from 'react';
import Link from 'next/link';
import type { Project } from '@/lib/projects';
import { TerminalSnake, CyberHack } from './TerminalGames';
import { ArchitectureExplorer, CryptoHashLab } from './InteractiveWorkbench';
import HomelabSimulator, { type SimScenario } from './HomelabSimulator';
import CommandPalette, { type CommandItem } from './CommandPalette';
import ThemeToggle from './ThemeToggle';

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

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.08 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      }`}
    >
      {children}
    </div>
  );
}

const skillsData = [
  {
    index: '01',
    accent: 'text-[#0e5a8a] dark:text-sky-400',
    category: 'Full-Stack Engineering',
    description:
      'Type-safe web applications, clean component systems, and predictable API boundaries.',
    skills: ['TypeScript', 'Next.js 16', 'React 19', 'C# / .NET', 'Python', 'Tailwind CSS v4'],
  },
  {
    index: '02',
    accent: 'text-indigo-800 dark:text-indigo-400',
    category: 'Infrastructure & Homelab',
    description:
      'Bare-metal Linux virtualization, containerized services, and automated webhook deployments.',
    skills: ['Docker & Compose', 'ZimaOS / Linux', 'Portainer CI/CD', 'Cloudflare Zero Trust', 'Directus CMS', 'Jellyfin'],
  },
  {
    index: '03',
    accent: 'text-amber-800 dark:text-amber-400',
    category: 'Systems & Security',
    description:
      'Cryptographic hashing, network isolation, reverse proxies, and low-wattage hardware tuning.',
    skills: ['Cryptography', 'Hashing Algorithms', 'Reverse Proxies', 'Power Tuning (~12W)', 'DNS Security', 'Webhooks'],
  },
];

const engineeringPrinciples = [
  {
    index: '01',
    title: 'Own the Stack End-to-End',
    body: 'Studying software engineering at SDU while running bare-metal services at home teaches what happens beneath frameworks—from DNS and TLS to Linux C-states.',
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

interface HistoryEntry {
  id: number;
  command: string;
  output: ReactNode;
}

export default function Workspace({
  projectsData,
  isLiveDirectus = true,
  currentYear,
}: PortfolioProps) {
  const [showSpecsModal, setShowSpecsModal] = useState(false);
  const [showPalette, setShowPalette] = useState(false);
  const [showTerminal, setShowTerminal] = useState(false);
  const [terminalMode, setTerminalMode] = useState<'cli' | 'snake' | 'hack'>('cli');
  const [workbenchTab, setWorkbenchTab] = useState<'simulator' | 'architecture' | 'crypto'>('simulator');
  const [simTrigger, setSimTrigger] = useState<{ id: SimScenario; seq: number } | null>(null);
  const [expandedProjectIds, setExpandedProjectIds] = useState<Array<string | number>>([]);
  const [activeFilter, setActiveFilter] = useState<'All' | 'Homelab' | 'Web' | 'Security'>('All');
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  const [terminalInput, setTerminalInput] = useState('');
  const nextHistoryId = useRef(2);
  const [terminalHistory, setTerminalHistory] = useState<HistoryEntry[]>([
    {
      id: 1,
      command: 'welcome',
      output: (
        <div className="text-[#4b515c] dark:text-slate-400 space-y-1">
          <p className="text-[#0e5a8a] dark:text-sky-400 font-medium">
            Interactive shell ready — Mathias Hessellund&apos;s workbench.
          </p>
          <p>
            Run <span className="text-[#1f242d] dark:text-slate-200 font-mono">help</span> for commands,{' '}
            <span className="text-emerald-800 dark:text-emerald-400 font-mono">snake</span>, or{' '}
            <span className="text-[#0e5a8a] dark:text-sky-300 font-mono">hack</span> to launch a mini-game.
          </p>
        </div>
      ),
    },
  ]);

  const terminalEndRef = useRef<HTMLDivElement>(null);
  const terminalInputRef = useRef<HTMLInputElement>(null);
  const modalCloseBtnRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (showTerminal && terminalMode === 'cli') {
      terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      terminalInputRef.current?.focus();
    }
  }, [terminalHistory, showTerminal, terminalMode]);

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
        setShowPalette((prev) => !prev);
      }
      if (e.key === '`' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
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
    setTerminalMode(mode);
    setShowTerminal(true);
  };

  const triggerSimulatorScenario = (id: SimScenario) => {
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
      id: 'sim-http',
      category: 'Simulator',
      label: 'Simulate HTTPS Request through Cloudflare Tunnel',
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
  ];

  const executeCommand = (cmdStr: string) => {
    const trimmed = cmdStr.trim();
    if (!trimmed) return;

    const cmd = trimmed.toLowerCase();
    let response: ReactNode = null;

    switch (cmd) {
      case 'snake':
        setTerminalMode('snake');
        setTerminalInput('');
        return;

      case 'hack':
        setTerminalMode('hack');
        setTerminalInput('');
        return;

      case 'help':
        response = (
          <div className="space-y-1 text-[#1f242d] dark:text-slate-300 font-mono text-xs">
            <p className="text-[#0e5a8a] dark:text-sky-400 font-semibold mb-1">{'// Available Commands'}</p>
            <p><span className="text-emerald-800 dark:text-emerald-400 w-24 inline-block">snake</span> Play terminal Snake</p>
            <p><span className="text-emerald-800 dark:text-emerald-400 w-24 inline-block">hack</span> Play cyber memory decryptor</p>
            <p><span className="text-[#0e5a8a] dark:text-sky-300 w-24 inline-block">neofetch</span> System hardware &amp; OS summary</p>
            <p><span className="text-[#0e5a8a] dark:text-sky-300 w-24 inline-block">homelab</span> ZimaOS homelab architecture</p>
            <p><span className="text-[#0e5a8a] dark:text-sky-300 w-24 inline-block">projects</span> List featured projects</p>
            <p><span className="text-[#0e5a8a] dark:text-sky-300 w-24 inline-block">skills</span> Core technical stack</p>
            <p><span className="text-[#0e5a8a] dark:text-sky-300 w-24 inline-block">about</span> Background &amp; SDU studies</p>
            <p><span className="text-[#0e5a8a] dark:text-sky-300 w-24 inline-block">contact</span> Email &amp; social links</p>
            <p><span className="text-[#4b515c] dark:text-slate-400 w-24 inline-block">clear</span> Clear terminal history</p>
          </div>
        );
        break;

      case 'neofetch':
        response = (
          <div className="font-mono text-xs text-[#1f242d] dark:text-slate-300 grid grid-cols-1 md:grid-cols-2 gap-4 border border-[#b8b1a3] dark:border-slate-800 rounded-lg p-3 sm:p-4 bg-[#d8d3c8] dark:bg-[#0d1320]">
            <pre className="text-[#0e5a8a] dark:text-sky-400 select-none hidden md:block">
{`   _____ _             ____   _____ 
  |__  /(_)_ __ ___   / __ \\ / ____|
    / / | | '_ \` _ \\ | |  | | (___  
   / /_ | | | | | | || |  | |\\___ \\ 
  /____||_|_| |_| |_| \\____/ |_____/ `}
            </pre>
            <div className="space-y-1 tabular-nums">
              <p>
                <span className="text-[#0e5a8a] dark:text-sky-400 font-semibold">mathias</span>@
                <span className="text-[#1f242d] dark:text-slate-200 font-semibold">dell-optiplex-7020</span>
              </p>
              <p className="text-[#707580] dark:text-slate-600">--------------------------</p>
              <p><span className="text-[#4b515c] dark:text-slate-400">OS:</span> ZimaOS (Linux x86_64)</p>
              <p><span className="text-[#4b515c] dark:text-slate-400">Host:</span> Dell OptiPlex 7020 Micro</p>
              <p><span className="text-[#4b515c] dark:text-slate-400">CPU:</span> Intel Core i5-14500T (14C / 20T)</p>
              <p><span className="text-[#4b515c] dark:text-slate-400">Idle Power:</span> ~12W</p>
              <p><span className="text-[#4b515c] dark:text-slate-400">Stack:</span> Next.js, Directus, Umami, Crafty</p>
              <p><span className="text-[#4b515c] dark:text-slate-400">Ingress:</span> Cloudflare Zero Trust</p>
            </div>
          </div>
        );
        break;

      case 'homelab':
        response = (
          <div className="space-y-2 text-[#1f242d] dark:text-slate-300 text-xs">
            <p className="text-[#0e5a8a] dark:text-sky-400 font-semibold font-mono">[host: dell-optiplex-7020-micro]</p>
            <p className="text-[#4b515c] dark:text-slate-400">Bare-metal containerized services running on ZimaOS at ~12W idle.</p>
            <ul className="list-disc list-inside space-y-1 font-mono">
              <li><strong className="text-[#1f242d] dark:text-white">CI/CD:</strong> Git push -&gt; webhook -&gt; Portainer stack rebuild.</li>
              <li><strong className="text-[#1f242d] dark:text-white">Ingress:</strong> Cloudflare Zero Trust tunnel (zero open external ports).</li>
              <li><strong className="text-[#1f242d] dark:text-white">CMS:</strong> Headless Directus API synced with Next.js.</li>
            </ul>
          </div>
        );
        break;

      case 'projects':
        response = (
          <div className="space-y-2 text-[#1f242d] dark:text-slate-300 text-xs">
            <p className="text-[#0e5a8a] dark:text-sky-400 font-semibold font-mono">Featured Projects:</p>
            {projectsData.map((p) => (
              <div key={p.id} className="border-l-2 border-[#0e5a8a] dark:border-sky-500/70 pl-3">
                <p className="text-[#1f242d] dark:text-white font-medium">{p.title}</p>
                <p className="text-[#4b515c] dark:text-slate-400">{p.description}</p>
              </div>
            ))}
          </div>
        );
        break;

      case 'skills':
        response = (
          <div className="space-y-1 text-[#1f242d] dark:text-slate-300 font-mono text-xs">
            <p className="text-[#0e5a8a] dark:text-sky-400 font-semibold mb-1">{'// Core Technical Stack'}</p>
            <p><span className="text-[#4b515c] dark:text-slate-400">Languages:</span> TypeScript, JavaScript, C#, Python, SQL, Bash</p>
            <p><span className="text-[#4b515c] dark:text-slate-400">Frameworks:</span> Next.js 16, React 19, Tailwind CSS v4, Node.js</p>
            <p><span className="text-[#4b515c] dark:text-slate-400">Infrastructure:</span> Docker, Portainer, ZimaOS, Linux, Cloudflare</p>
            <p><span className="text-[#4b515c] dark:text-slate-400">Systems:</span> Cryptography, Hashing, Low-Power Hardware Tuning</p>
          </div>
        );
        break;

      case 'about':
        response = (
          <div className="text-[#1f242d] dark:text-slate-300 leading-relaxed text-xs sm:text-sm space-y-1">
            <p>
              Mathias Hessellund — Software Engineering student in Denmark (University of Southern Denmark / SDU).
            </p>
            <p className="text-[#4b515c] dark:text-slate-400">
              Focused on full-stack TypeScript/Next.js systems, backend engineering, cryptography, and low-power self-hosted infrastructure.
            </p>
          </div>
        );
        break;

      case 'contact':
        response = (
          <div className="space-y-1 text-[#1f242d] dark:text-slate-300 font-mono text-xs">
            <p className="text-[#0e5a8a] dark:text-sky-400 font-semibold mb-1">{'// Contact'}</p>
            <p>
              Email:{' '}
              <a href="mailto:hello@hessellund.dk" className="text-[#0e5a8a] dark:text-sky-400 underline">
                hello@hessellund.dk
              </a>
            </p>
            <p>
              GitHub:{' '}
              <a
                href="https://github.com/Math289s"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0e5a8a] dark:text-sky-400 underline"
              >
                github.com/Math289s
              </a>
            </p>
            <p>
              LinkedIn:{' '}
              <a
                href="https://www.linkedin.com/in/mathias-hessellund-bb464a189/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0e5a8a] dark:text-sky-400 underline"
              >
                linkedin.com/in/mathias-hessellund
              </a>
            </p>
          </div>
        );
        break;

      case 'clear':
        setTerminalHistory([]);
        setTerminalInput('');
        return;

      default:
        response = (
          <p className="text-rose-800 dark:text-rose-400 text-xs">
            Command not recognized: &quot;{trimmed}&quot;.{' '}
            <button
              type="button"
              onClick={() => executeCommand('help')}
              className="text-amber-800 dark:text-amber-300 underline font-mono cursor-pointer"
            >
              Run help
            </button>{' '}
            for available options.
          </p>
        );
    }

    const id = nextHistoryId.current++;
    setTerminalHistory((prev) => [...prev, { id, command: trimmed, output: response }]);
    setTerminalInput('');
  };

  const filteredProjects = projectsData.filter((project) => {
    if (activeFilter === 'All') return true;
    const category = (project.category || '').toLowerCase();
    const stackStr = project.tech_stack.join(' ').toLowerCase();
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
    <div className="min-h-screen bg-[#d8d3c8] dark:bg-[#0b0f19] surface-atmosphere text-[#1f242d] dark:text-slate-200 font-sans selection:bg-sky-500/25 pb-14 relative overflow-x-hidden">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#e3dfd5] dark:focus:bg-slate-900 focus:text-[#1f242d] dark:focus:text-white focus:border focus:border-sky-600 focus:text-sm focus:font-medium"
      >
        Skip to content
      </a>

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#b8b1a3] dark:border-slate-800/80 bg-[#d8d3c8]/90 dark:bg-[#0b0f19]/85 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-semibold tracking-tight text-[#1f242d] dark:text-white hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-md px-1"
          >
            <span className="font-mono text-[#0e5a8a] dark:text-sky-400">~/</span>
            <span>hessellund.dk</span>
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-6 text-sm text-[#4b515c] dark:text-slate-400">
            <a href="#about" className="hover:text-[#1f242d] dark:hover:text-white transition-colors">About</a>
            <a href="#workbench" className="hover:text-[#1f242d] dark:hover:text-white transition-colors">Simulator</a>
            <a href="#skills" className="hover:text-[#1f242d] dark:hover:text-white transition-colors">Focus</a>
            <a href="#projects" className="hover:text-[#1f242d] dark:hover:text-white transition-colors">Projects</a>
            <Link href="/contact" className="hover:text-[#1f242d] dark:hover:text-white transition-colors">Contact</Link>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPalette(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#b8b1a3] dark:border-slate-700/80 hover:border-[#0e5a8a] dark:hover:border-sky-400/60 bg-[#e3dfd5] dark:bg-slate-900/90 text-xs font-mono text-[#1f242d] dark:text-slate-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              title="Open Command Palette (Ctrl+K)"
            >
              <span className="text-[#0e5a8a] dark:text-sky-400">⌘K</span>
              <span className="hidden lg:inline text-[#4b515c] dark:text-slate-400">Commands</span>
            </button>

            <ThemeToggle />

            <button
              type="button"
              onClick={() => {
                setShowTerminal((prev) => {
                  const next = !prev;
                  if (next) setTerminalMode('cli');
                  return next;
                });
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#b8b1a3] dark:border-slate-700/80 hover:border-[#0e5a8a] dark:hover:border-sky-400/60 bg-[#e3dfd5] dark:bg-slate-900/90 text-xs font-mono text-[#1f242d] dark:text-slate-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              title="Toggle interactive terminal (Ctrl+`)"
              aria-expanded={showTerminal}
            >
              <span className="text-[#0e5a8a] dark:text-sky-400">&gt;_</span>
              <span>CLI</span>
            </button>

            <button
              type="button"
              onClick={() => setShowSpecsModal(true)}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#b8b1a3] dark:border-slate-700/80 bg-[#e3dfd5] dark:bg-slate-900/90 hover:border-[#0e5a8a] dark:hover:border-sky-400/60 text-xs font-mono text-[#1f242d] dark:text-slate-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              title="Inspect Dell OptiPlex ZimaOS Homelab"
            >
              <span>ZimaOS</span>
              <span className="text-[#4b515c] dark:text-slate-400 tabular-nums">~12W</span>
            </button>
          </div>
        </div>

        {/* Mobile Quick Nav */}
        <nav
          aria-label="Mobile section links"
          className="md:hidden border-t border-[#b8b1a3]/70 dark:border-slate-800/70 px-4 py-2 flex items-center gap-5 overflow-x-auto text-xs font-medium text-[#4b515c] dark:text-slate-400"
        >
          <a href="#about" className="hover:text-[#1f242d] dark:hover:text-white shrink-0">About</a>
          <a href="#workbench" className="hover:text-[#1f242d] dark:hover:text-white shrink-0">Simulator</a>
          <a href="#skills" className="hover:text-[#1f242d] dark:hover:text-white shrink-0">Focus</a>
          <a href="#projects" className="hover:text-[#1f242d] dark:hover:text-white shrink-0">Projects</a>
          <Link href="/contact" className="hover:text-[#1f242d] dark:hover:text-white shrink-0">Contact</Link>
        </nav>
      </header>

      <main id="main-content">
        {/* HERO SECTION */}
        <section
          id="about"
          className="relative border-b border-[#b8b1a3] dark:border-slate-800/80"
        >
          <div className="absolute inset-0 hero-dot-matrix opacity-75 pointer-events-none" aria-hidden="true" />
          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-16 sm:pt-20 sm:pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#0e5a8a] dark:text-sky-400 mb-4">
                  <span>Mathias Hessellund</span>
                  <span className="text-[#707580] dark:text-slate-600">·</span>
                  <span className="text-indigo-800 dark:text-indigo-400">SDU Student · Denmark</span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-semibold text-[#1f242d] dark:text-white tracking-tight leading-[1.1] mb-6">
                  Software engineering student building{' '}
                  <span className="text-[#0e5a8a] dark:text-sky-400">web systems</span> &amp;{' '}
                  <span className="text-indigo-800 dark:text-indigo-300">self-hosted</span> infrastructure.
                </h1>

                <p className="text-base sm:text-lg text-[#3d434e] dark:text-slate-300 leading-relaxed max-w-2xl mb-7">
                  I&apos;m currently studying Software Engineering at the University of Southern
                  Denmark (SDU) and building full-stack projects across TypeScript, Next.js, C#,
                  and Python. Outside coursework, I run my own bare-metal Docker homelab on
                  ZimaOS—combining security boundaries, cryptography, and ~12W hardware tuning.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="#workbench"
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#1f242d] hover:bg-[#2c3340] text-[#e3dfd5] dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                  >
                    Launch Packet Simulator
                  </a>

                  <a
                    href="#projects"
                    className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#e3dfd5] dark:bg-slate-900/90 hover:bg-[#cfc9bc] dark:hover:bg-slate-800 border border-[#b8b1a3] dark:border-slate-700/80 text-sm font-medium text-[#1f242d] dark:text-slate-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                  >
                    View Projects
                  </a>

                  <button
                    type="button"
                    onClick={() => setShowPalette(true)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#e3dfd5]/75 dark:bg-slate-900/50 hover:bg-[#cfc9bc] dark:hover:bg-slate-900 border border-[#b8b1a3] dark:border-slate-800 text-sm font-medium text-[#1f242d] dark:text-slate-300 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                  >
                    <span className="font-mono text-[#0e5a8a] dark:text-sky-400">⌘K</span>
                    <span>Command Palette</span>
                  </button>
                </div>
              </div>

              {/* Host Telemetry Workbench Panel */}
              <aside
                aria-label="Homelab host summary"
                className="lg:col-span-5 rounded-xl border border-[#b8b1a3] dark:border-slate-800 bg-[#e3dfd5] dark:bg-[#111827]/95 overflow-hidden shadow-sm dark:shadow-lg dark:shadow-black/25"
              >
                <div className="h-0.5 bg-gradient-to-r from-[#0e5a8a] via-indigo-700 to-[#0e5a8a] dark:from-sky-500 dark:via-indigo-500 dark:to-sky-400" aria-hidden="true" />
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#b8b1a3] dark:border-slate-800 bg-[#cfc9bc] dark:bg-[#0d1320]">
                  <span className="font-mono text-xs text-[#1f242d] dark:text-slate-200">
                    <span className="text-[#0e5a8a] dark:text-sky-400">node://</span>dell-optiplex-7020
                  </span>
                  <span className="font-mono text-[11px] text-[#4b515c] dark:text-slate-400 tabular-nums">
                    24/7 · ~12W
                  </span>
                </div>

                <dl className="divide-y divide-[#b8b1a3]/70 dark:divide-slate-800/80 text-xs font-mono">
                  {telemetryRows.map((row) => (
                    <div key={row.label} className="px-4 py-2.5 flex items-center justify-between gap-4">
                      <dt className="text-[#4b515c] dark:text-slate-400">{row.label}</dt>
                      <dd className="text-right tabular-nums text-[#1f242d] dark:text-slate-100">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="px-4 py-3 border-t border-[#b8b1a3] dark:border-slate-800 bg-[#cfc9bc] dark:bg-[#0d1320] flex items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-[#4b515c] dark:text-slate-400">Interactive:</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowSpecsModal(true)}
                      className="px-2.5 py-1 rounded bg-[#e3dfd5] dark:bg-slate-900 hover:bg-[#d8d3c8] dark:hover:bg-slate-800 border border-[#b8b1a3] dark:border-slate-700 text-[#1f242d] dark:text-slate-200 transition-colors cursor-pointer"
                    >
                      specs
                    </button>
                    <button
                      type="button"
                      onClick={() => openTerminalInMode('snake')}
                      className="px-2.5 py-1 rounded bg-[#e3dfd5] dark:bg-slate-900 hover:bg-[#d8d3c8] dark:hover:bg-slate-800 border border-[#b8b1a3] dark:border-slate-700 text-[#1f242d] dark:text-slate-200 transition-colors cursor-pointer"
                    >
                      snake
                    </button>
                    <button
                      type="button"
                      onClick={() => openTerminalInMode('hack')}
                      className="px-2.5 py-1 rounded bg-[#e3dfd5] dark:bg-slate-900 hover:bg-[#d8d3c8] dark:hover:bg-slate-800 border border-[#b8b1a3] dark:border-slate-700 text-[#0e5a8a] dark:text-sky-300 transition-colors cursor-pointer"
                    >
                      decryptor
                    </button>
                  </div>
                </div>
              </aside>
            </div>

            {/* Engineering Story & Principles Strip */}
            <div className="mt-12 pt-10 border-t border-[#b8b1a3] dark:border-slate-800/80 grid grid-cols-1 md:grid-cols-3 gap-6">
              {engineeringPrinciples.map((item) => (
                <div key={item.index} className="space-y-2">
                  <div className="flex items-center gap-2 font-mono text-xs text-[#4b515c] dark:text-slate-400">
                    <span className="text-[#0e5a8a] dark:text-sky-400">{item.index}</span>
                    <span>/</span>
                    <h2 className="font-sans text-sm font-semibold text-[#1f242d] dark:text-white">
                      {item.title}
                    </h2>
                  </div>
                  <p className="text-sm text-[#4b515c] dark:text-slate-400 leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SIGNATURE INTERACTIVE WORKBENCH SECTION */}
        <section
          id="workbench"
          className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20 border-b border-[#b8b1a3] dark:border-slate-800/80"
        >
          <RevealOnScroll>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-indigo-800 dark:text-indigo-400 mb-2">
                  Signature Playground
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold text-[#1f242d] dark:text-white tracking-tight">
                  Live Homelab &amp; Cryptography Workbench
                </h2>
                <p className="text-sm text-[#4b515c] dark:text-slate-400 mt-1.5">
                  Trace packets through my ZimaOS server, trigger a CI/CD rebuild, probe WAN ports, or test Web Crypto digests.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Workbench mode"
                className="inline-flex flex-wrap gap-1 p-1 rounded-lg bg-[#e3dfd5] dark:bg-[#111827] border border-[#b8b1a3] dark:border-slate-800 self-start sm:self-auto text-xs font-medium"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={workbenchTab === 'simulator'}
                  onClick={() => setWorkbenchTab('simulator')}
                  className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                    workbenchTab === 'simulator'
                      ? 'bg-[#1f242d] text-[#e3dfd5] dark:bg-sky-500/20 dark:text-sky-300 border border-[#1f242d] dark:border-sky-400/40'
                      : 'text-[#4b515c] dark:text-slate-400 hover:text-[#1f242d] dark:hover:text-white border border-transparent'
                  }`}
                >
                  Packet Simulator
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={workbenchTab === 'architecture'}
                  onClick={() => setWorkbenchTab('architecture')}
                  className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                    workbenchTab === 'architecture'
                      ? 'bg-[#1f242d] text-[#e3dfd5] dark:bg-sky-500/20 dark:text-sky-300 border border-[#1f242d] dark:border-sky-400/40'
                      : 'text-[#4b515c] dark:text-slate-400 hover:text-[#1f242d] dark:hover:text-white border border-transparent'
                  }`}
                >
                  Layer Explorer
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={workbenchTab === 'crypto'}
                  onClick={() => setWorkbenchTab('crypto')}
                  className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                    workbenchTab === 'crypto'
                      ? 'bg-[#1f242d] text-[#e3dfd5] dark:bg-sky-500/20 dark:text-sky-300 border border-[#1f242d] dark:border-sky-400/40'
                      : 'text-[#4b515c] dark:text-slate-400 hover:text-[#1f242d] dark:hover:text-white border border-transparent'
                  }`}
                >
                  Crypto Hash Lab
                </button>
              </div>
            </div>

            {workbenchTab === 'simulator' && (
              <HomelabSimulator externalScenario={simTrigger} />
            )}
            {workbenchTab === 'architecture' && <ArchitectureExplorer />}
            {workbenchTab === 'crypto' && <CryptoHashLab />}
          </RevealOnScroll>
        </section>

        {/* TECHNICAL FOCUS SECTION */}
        <section
          id="skills"
          className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20 border-b border-[#b8b1a3] dark:border-slate-800/80"
        >
          <RevealOnScroll>
            <div className="mb-10">
              <p className="font-mono text-xs uppercase tracking-widest text-[#0e5a8a] dark:text-sky-400 mb-2">
                Capabilities
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#1f242d] dark:text-white tracking-tight">
                Technical Focus
              </h2>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {skillsData.map((item, idx) => (
              <RevealOnScroll key={item.category} delay={idx * 80}>
                <div className="h-full rounded-xl border border-[#b8b1a3] dark:border-slate-800 bg-[#e3dfd5] dark:bg-[#111827]/90 hover:border-[#0e5a8a]/60 dark:hover:border-sky-400/40 p-6 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-base font-semibold text-[#1f242d] dark:text-white">
                        {item.category}
                      </h3>
                      <span className={`font-mono text-xs font-semibold ${item.accent}`}>
                        {item.index}
                      </span>
                    </div>
                    <p className="text-sm text-[#4b515c] dark:text-slate-400 leading-relaxed mb-6">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-4 border-t border-[#b8b1a3]/80 dark:border-slate-800">
                    {item.skills.map((skill) => (
                      <span
                        key={skill}
                        className="text-xs font-mono px-2.5 py-1 rounded-md bg-[#d8d3c8] dark:bg-[#0d1320] border border-[#b8b1a3] dark:border-slate-800 text-[#1f242d] dark:text-slate-300"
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
          className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20 border-b border-[#b8b1a3] dark:border-slate-800/80"
        >
          <RevealOnScroll>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-indigo-800 dark:text-indigo-400 mb-2">
                  Selected Work
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold text-[#1f242d] dark:text-white tracking-tight">
                  Featured Projects
                </h2>
                <div className="flex flex-wrap items-center gap-3 mt-2">
                  <p className="text-sm text-[#4b515c] dark:text-slate-400">
                    Systems, web applications, and self-hosted infrastructure synced with Directus CMS.
                  </p>
                  <span className="text-[11px] font-mono text-[#4b515c] dark:text-slate-400 bg-[#e3dfd5] dark:bg-[#111827] border border-[#b8b1a3] dark:border-slate-800 px-2 py-0.5 rounded">
                    {isLiveDirectus ? 'source: directus-cms' : 'source: local-snapshot'}
                  </span>
                </div>
              </div>

              <div
                role="group"
                aria-label="Filter projects by category"
                className="inline-flex gap-1 p-1 rounded-lg bg-[#e3dfd5] dark:bg-[#111827] border border-[#b8b1a3] dark:border-slate-800 self-start sm:self-auto text-xs font-medium"
              >
                {(['All', 'Homelab', 'Web', 'Security'] as const).map((filter) => {
                  const active = activeFilter === filter;
                  return (
                    <button
                      type="button"
                      key={filter}
                      aria-pressed={active}
                      onClick={() => setActiveFilter(filter)}
                      className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                        active
                          ? 'bg-[#1f242d] text-[#e3dfd5] dark:bg-sky-500/20 dark:text-sky-300 border border-[#1f242d] dark:border-sky-400/40'
                          : 'text-[#4b515c] dark:text-slate-400 hover:text-[#1f242d] dark:hover:text-white border border-transparent'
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
            <div className="rounded-xl border border-[#b8b1a3] dark:border-slate-800 bg-[#e3dfd5] dark:bg-[#111827] p-8 text-center">
              <p className="text-sm text-[#4b515c] dark:text-slate-400 mb-3">
                No projects match the &ldquo;{activeFilter}&rdquo; filter.
              </p>
              <button
                type="button"
                onClick={() => setActiveFilter('All')}
                className="px-4 py-1.5 rounded-lg bg-[#1f242d] dark:bg-sky-500 text-xs font-medium text-[#e3dfd5] dark:text-slate-950 cursor-pointer"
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
                  <RevealOnScroll key={project.id} delay={idx * 60}>
                    <article className="h-full rounded-xl border border-[#b8b1a3] dark:border-slate-800 bg-[#e3dfd5] dark:bg-[#111827]/90 hover:border-[#0e5a8a]/60 dark:hover:border-sky-400/40 p-6 sm:p-7 transition-all flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div>
                            {project.category && (
                              <span className="font-mono text-[11px] uppercase tracking-wider text-[#0e5a8a] dark:text-sky-400 block mb-1">
                                {project.category}
                              </span>
                            )}
                            <h3 className="text-lg sm:text-xl font-semibold text-[#1f242d] dark:text-white">
                              {project.title}
                            </h3>
                          </div>
                          {project.slug && (
                            <span className="shrink-0 text-xs font-mono text-[#4b515c] dark:text-slate-400 bg-[#d8d3c8] dark:bg-[#0d1320] border border-[#b8b1a3] dark:border-slate-800 px-2 py-0.5 rounded">
                              #{project.slug}
                            </span>
                          )}
                        </div>

                        <p className="text-sm sm:text-base text-[#3d434e] dark:text-slate-300 leading-relaxed mb-5">
                          {project.description}
                        </p>

                        {isExpanded && (
                          <div className="mb-5 p-3.5 rounded-lg bg-[#d8d3c8] dark:bg-[#0d1320] border border-[#b8b1a3] dark:border-slate-800 space-y-1.5 animate-fadeIn">
                            <p className="font-mono text-[11px] uppercase text-[#0e5a8a] dark:text-sky-400">
                              Architecture Notes
                            </p>
                            <ul className="space-y-1 text-xs text-[#1f242d] dark:text-slate-300 leading-relaxed list-disc list-inside">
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
                              className="bg-[#d8d3c8] dark:bg-[#0d1320] border border-[#b8b1a3] dark:border-slate-800 text-[#1f242d] dark:text-slate-300 text-xs px-2.5 py-1 rounded-md font-mono"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="pt-4 border-t border-[#b8b1a3]/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                          {safeGithubUrl ? (
                            <a
                              href={safeGithubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 text-sm font-medium text-[#0e5a8a] dark:text-sky-400 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded"
                            >
                              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                                <path
                                  fillRule="evenodd"
                                  clipRule="evenodd"
                                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                                />
                              </svg>
                              <span>View Source</span>
                              <span aria-hidden="true">↗</span>
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setShowSpecsModal(true)}
                              className="inline-flex items-center gap-1.5 text-xs font-mono text-[#0e5a8a] dark:text-sky-400 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded"
                            >
                              <span>Inspect Host Architecture</span>
                              <span aria-hidden="true">-&gt;</span>
                            </button>
                          )}

                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            onClick={() => toggleProjectNotes(project.id)}
                            className="text-xs font-mono text-[#4b515c] dark:text-slate-400 hover:text-[#1f242d] dark:hover:text-white transition-colors cursor-pointer"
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
        <section id="contact" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <RevealOnScroll>
            <div className="rounded-2xl border border-[#b8b1a3] dark:border-slate-800 bg-[#e3dfd5] dark:bg-[#111827]/90 p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-xl">
                <p className="font-mono text-xs uppercase tracking-widest text-[#0e5a8a] dark:text-sky-400 mb-2">
                  Contact
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold text-[#1f242d] dark:text-white tracking-tight mb-3">
                  Get in touch
                </h2>
                <p className="text-sm sm:text-base text-[#4b515c] dark:text-slate-400 leading-relaxed">
                  Open to student software roles, engineering collaborations, and infrastructure
                  discussions. Use the contact form or reach out directly below.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#1f242d] hover:bg-[#2c3340] text-[#e3dfd5] dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  Open Contact Form -&gt;
                </Link>

                <a
                  href="mailto:hello@hessellund.dk"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#d8d3c8] dark:bg-[#0d1320] hover:bg-[#cfc9bc] dark:hover:bg-slate-800 border border-[#b8b1a3] dark:border-slate-800 text-sm font-medium text-[#1f242d] dark:text-slate-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  hello@hessellund.dk
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-live="polite"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#d8d3c8] dark:bg-[#0d1320] hover:bg-[#cfc9bc] dark:hover:bg-slate-800 border border-[#b8b1a3] dark:border-slate-800 text-sm font-medium text-[#1f242d] dark:text-slate-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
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
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#d8d3c8] dark:bg-[#0d1320] hover:bg-[#cfc9bc] dark:hover:bg-slate-800 border border-[#b8b1a3] dark:border-slate-800 text-sm font-medium text-[#1f242d] dark:text-slate-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  GitHub
                </a>

                <a
                  href="https://www.linkedin.com/in/mathias-hessellund-bb464a189/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#d8d3c8] dark:bg-[#0d1320] hover:bg-[#cfc9bc] dark:hover:bg-slate-800 border border-[#b8b1a3] dark:border-slate-800 text-sm font-medium text-[#1f242d] dark:text-slate-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  LinkedIn
                </a>
              </div>
            </div>
          </RevealOnScroll>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-[#b8b1a3] dark:border-slate-800/80 py-8 px-4 sm:px-6 text-xs text-[#4b515c] dark:text-slate-400">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© {currentYear} Mathias Hessellund. Built with Next.js 16, Tailwind CSS &amp; Directus.</p>
          <div className="flex items-center gap-4 font-mono">
            <span>Dell OptiPlex Micro · ZimaOS</span>
            <Link href="/llms.txt" className="text-[#0e5a8a] dark:text-sky-400 hover:underline">
              llms.txt
            </Link>
          </div>
        </div>
      </footer>

      {/* VS CODE BOTTOM STATUS BAR */}
      <aside
        aria-label="Editor status bar"
        className="fixed bottom-0 left-0 right-0 h-7 bg-[#cfc9bc] dark:bg-[#0d1320] border-t border-[#b8b1a3] dark:border-slate-800 px-3 flex items-center justify-between text-[11px] font-mono text-[#4b515c] dark:text-slate-400 z-30 select-none"
      >
        <div className="flex items-center gap-3 sm:gap-4 overflow-hidden">
          <div className="flex items-center gap-1.5 text-[#1f242d] dark:text-slate-200 shrink-0">
            <svg className="w-3.5 h-3.5 text-[#0e5a8a] dark:text-sky-400" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M11.75 2.5a.75.75 0 100 1.5.75.75 0 000-1.5zm-2.25.75a2.25 2.25 0 113 2.122V6A2.5 2.5 0 0110 8.5H6a1 1 0 00-1 1v1.378a2.251 2.251 0 11-1.5 0V9.5A2.5 2.5 0 016 7h4a1 1 0 001-1v-.628A2.25 2.25 0 019.5 3.25zM4.25 12a.75.75 0 100 1.5.75.75 0 000-1.5zM3.5 3.25a.75.75 0 111.5 0 .75.75 0 01-1.5 0z" />
            </svg>
            <span>main</span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 shrink-0">
            <span className="text-[#1f242d] dark:text-slate-300">✓</span>
            <span>0 errors</span>
          </div>

          <button
            type="button"
            onClick={() => setShowSpecsModal(true)}
            className="hover:text-[#1f242d] dark:hover:text-white transition-colors flex items-center gap-1.5 truncate cursor-pointer"
          >
            <span className="truncate">host: zimaos</span>
          </button>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <button
            type="button"
            onClick={() => setShowPalette(true)}
            className="hidden md:inline hover:text-[#1f242d] dark:hover:text-white cursor-pointer"
          >
            ⌘K Palette
          </button>
          <span className="hidden sm:inline text-[#0e5a8a] dark:text-sky-400">TypeScript</span>
          <button
            type="button"
            onClick={() => {
              setShowTerminal((prev) => {
                const next = !prev;
                if (next) setTerminalMode('cli');
                return next;
              });
            }}
            className="flex items-center gap-1 text-[#0e5a8a] dark:text-sky-400 hover:underline font-semibold cursor-pointer"
            aria-expanded={showTerminal}
          >
            <span>CLI</span>
            <span className="text-[#4b515c] dark:text-slate-400">({showTerminal ? '▼' : '▲'})</span>
          </button>
        </div>
      </aside>

      {/* COMMAND PALETTE */}
      <CommandPalette
        isOpen={showPalette}
        onClose={() => setShowPalette(false)}
        commands={paletteCommands}
      />

      {/* HOMELAB SPECS MODAL */}
      {showSpecsModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="specs-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowSpecsModal(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/50 dark:bg-black/75 backdrop-blur-sm animate-fadeIn"
        >
          <div className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-[#e3dfd5] dark:bg-[#111827] border border-[#b8b1a3] dark:border-slate-700 rounded-2xl p-5 sm:p-8 shadow-2xl text-[#1f242d] dark:text-slate-200">
            <button
              ref={modalCloseBtnRef}
              type="button"
              onClick={() => setShowSpecsModal(false)}
              aria-label="Close infrastructure modal"
              className="absolute top-4 right-4 sm:top-6 sm:right-6 text-[#4b515c] dark:text-slate-400 hover:text-[#1f242d] dark:hover:text-white text-base font-semibold w-8 h-8 rounded-lg bg-[#d8d3c8] dark:bg-slate-800 border border-[#b8b1a3] dark:border-slate-700 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              ✕
            </button>

            <div className="flex items-center gap-2.5 mb-4 pr-10">
              <span className="font-mono text-xs text-[#0e5a8a] dark:text-sky-400">NODE //</span>
              <h3 id="specs-modal-title" className="text-lg sm:text-xl font-semibold text-[#1f242d] dark:text-white tracking-tight">
                ZimaOS Homelab Infrastructure
              </h3>
            </div>

            <p className="text-[#4b515c] dark:text-slate-400 text-sm mb-6 leading-relaxed">
              Served directly from bare-metal hardware in Denmark with containerized services and
              zero exposed inbound ports.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              <div className="p-4 rounded-xl bg-[#d8d3c8] dark:bg-[#0d1320] border border-[#b8b1a3] dark:border-slate-800">
                <span className="text-xs text-[#4b515c] dark:text-slate-400 font-mono uppercase block mb-1">Hardware</span>
                <p className="font-semibold text-[#1f242d] dark:text-white">Dell OptiPlex 7020 Micro</p>
                <p className="text-xs text-[#4b515c] dark:text-slate-400 mt-1">Ultra-small 1.2L chassis</p>
              </div>

              <div className="p-4 rounded-xl bg-[#d8d3c8] dark:bg-[#0d1320] border border-[#b8b1a3] dark:border-slate-800">
                <span className="text-xs text-[#4b515c] dark:text-slate-400 font-mono uppercase block mb-1">Processor</span>
                <p className="font-semibold text-[#1f242d] dark:text-white">Intel Core i5-14500T</p>
                <p className="text-xs text-[#4b515c] dark:text-slate-400 mt-1">14 Cores (6P + 8E), 20 Threads, 35W TDP</p>
              </div>

              <div className="p-4 rounded-xl bg-[#d8d3c8] dark:bg-[#0d1320] border border-[#b8b1a3] dark:border-slate-800">
                <span className="text-xs text-[#4b515c] dark:text-slate-400 font-mono uppercase block mb-1">Power Draw</span>
                <p className="font-semibold text-[#1f242d] dark:text-white">~12W Average Idle</p>
                <p className="text-xs text-[#4b515c] dark:text-slate-400 mt-1">C-states tuned for 24/7 operation</p>
              </div>

              <div className="p-4 rounded-xl bg-[#d8d3c8] dark:bg-[#0d1320] border border-[#b8b1a3] dark:border-slate-800">
                <span className="text-xs text-[#4b515c] dark:text-slate-400 font-mono uppercase block mb-1">Operating System</span>
                <p className="font-semibold text-[#1f242d] dark:text-white">ZimaOS (Linux)</p>
                <p className="text-xs text-[#4b515c] dark:text-slate-400 mt-1">Native Docker engine &amp; storage pool</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#d8d3c8] dark:bg-[#0d1320] border border-[#b8b1a3] dark:border-slate-800 mb-6">
              <span className="text-xs text-[#4b515c] dark:text-slate-400 font-mono uppercase block mb-2">
                Deployment Pipeline
              </span>
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#0e5a8a] dark:text-sky-300">
                <span className="px-2.5 py-1 rounded bg-[#e3dfd5] dark:bg-slate-900 border border-[#b8b1a3] dark:border-slate-700">Git Push</span>
                <span aria-hidden="true">-&gt;</span>
                <span className="px-2.5 py-1 rounded bg-[#e3dfd5] dark:bg-slate-900 border border-[#b8b1a3] dark:border-slate-700">Webhook</span>
                <span aria-hidden="true">-&gt;</span>
                <span className="px-2.5 py-1 rounded bg-[#e3dfd5] dark:bg-slate-900 border border-[#b8b1a3] dark:border-slate-700">Portainer Stack</span>
                <span aria-hidden="true">-&gt;</span>
                <span className="px-2.5 py-1 rounded bg-[#e3dfd5] dark:bg-slate-900 border border-[#b8b1a3] dark:border-slate-700">Cloudflare Zero Trust</span>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowSpecsModal(false)}
                className="w-full sm:w-auto px-5 py-2 bg-[#1f242d] hover:bg-[#2c3340] text-[#e3dfd5] dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 font-semibold rounded-lg text-sm transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* INTERACTIVE CLI TERMINAL DRAWER */}
      {showTerminal && (
        <div
          role="region"
          aria-label="Interactive developer terminal"
          className="fixed bottom-7 left-0 right-0 z-40 bg-[#e3dfd5]/96 dark:bg-[#0d1320]/95 border-t border-[#b8b1a3] dark:border-slate-800 backdrop-blur-xl shadow-2xl animate-slideUp"
        >
          <div className="max-w-6xl mx-auto p-3 sm:p-4 flex flex-col h-[70vh] sm:h-96">
            <div className="flex items-center justify-between pb-2.5 border-b border-[#b8b1a3] dark:border-slate-800 mb-2.5 text-xs font-mono gap-2">
              <div className="flex items-center gap-2 shrink-0">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 inline-block" aria-hidden="true" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 inline-block" aria-hidden="true" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block" aria-hidden="true" />
                <span className="ml-1.5 text-[#4b515c] dark:text-slate-400 hidden sm:inline">
                  {terminalMode === 'snake'
                    ? 'game: retro-snake'
                    : terminalMode === 'hack'
                    ? 'game: cyber-decryptor'
                    : 'mathias@zimaos:~'}
                </span>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto">
                {terminalMode !== 'cli' ? (
                  <button
                    type="button"
                    onClick={() => setTerminalMode('cli')}
                    className="px-2.5 py-1 rounded bg-[#d8d3c8] dark:bg-slate-800 hover:bg-[#cfc9bc] dark:hover:bg-slate-700 border border-[#b8b1a3] dark:border-slate-700 text-[11px] text-[#1f242d] dark:text-white font-semibold cursor-pointer transition-colors"
                  >
                    &lt;- Back to CLI
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setTerminalMode('snake')}
                      className="px-2 py-0.5 rounded bg-emerald-200/60 dark:bg-emerald-950/70 border border-emerald-500/40 dark:border-emerald-500/30 text-[11px] text-emerald-900 dark:text-emerald-300 font-semibold cursor-pointer transition-colors"
                    >
                      snake
                    </button>
                    <button
                      type="button"
                      onClick={() => setTerminalMode('hack')}
                      className="px-2 py-0.5 rounded bg-sky-200/60 dark:bg-sky-950/70 border border-sky-600/30 dark:border-sky-500/30 text-[11px] text-[#0e5a8a] dark:text-sky-300 font-semibold cursor-pointer transition-colors"
                    >
                      hack
                    </button>
                    <div className="hidden md:flex items-center gap-1.5">
                      {['neofetch', 'homelab', 'skills', 'clear'].map((c) => (
                        <button
                          type="button"
                          key={c}
                          onClick={() => executeCommand(c)}
                          className="px-2 py-0.5 rounded bg-[#d8d3c8] dark:bg-slate-900 border border-[#b8b1a3] dark:border-slate-800 hover:border-[#0e5a8a] dark:hover:border-sky-500/40 text-[11px] text-[#1f242d] dark:text-slate-300 transition-colors cursor-pointer"
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowTerminal(false)}
                aria-label="Close terminal"
                className="text-[#4b515c] dark:text-slate-400 hover:text-[#1f242d] dark:hover:text-white text-sm px-2 py-0.5 rounded hover:bg-[#cfc9bc] dark:hover:bg-slate-800 cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            {terminalMode === 'snake' && (
              <div className="flex-1 overflow-y-auto">
                <TerminalSnake onExit={() => setTerminalMode('cli')} />
              </div>
            )}

            {terminalMode === 'hack' && (
              <div className="flex-1 overflow-y-auto">
                <CyberHack onExit={() => setTerminalMode('cli')} />
              </div>
            )}

            {terminalMode === 'cli' && (
              <>
                <div className="flex-1 overflow-y-auto font-mono text-xs md:text-sm space-y-3 pr-2 scrollbar-thin">
                  {terminalHistory.map((item) => (
                    <div key={item.id} className="space-y-1">
                      <div className="flex items-center gap-2 text-[#4b515c] dark:text-slate-400">
                        <span className="text-emerald-800 dark:text-emerald-400">mathias@zimaos:~$</span>
                        <span className="text-[#1f242d] dark:text-white font-semibold">{item.command}</span>
                      </div>
                      <div className="pl-4">{item.output}</div>
                    </div>
                  ))}
                  <div ref={terminalEndRef} />
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    executeCommand(terminalInput);
                  }}
                  className="pt-2.5 border-t border-[#b8b1a3] dark:border-slate-800 flex items-center gap-2 font-mono text-xs md:text-sm"
                >
                  <label htmlFor="cli-input" className="sr-only">
                    Terminal command input
                  </label>
                  <span className="text-emerald-800 dark:text-emerald-400 select-none" aria-hidden="true">
                    mathias@zimaos:~$
                  </span>
                  <input
                    id="cli-input"
                    ref={terminalInputRef}
                    type="text"
                    value={terminalInput}
                    onChange={(e) => setTerminalInput(e.target.value)}
                    placeholder="try: help, neofetch, homelab, snake, hack..."
                    className="flex-1 bg-transparent border-none outline-none text-[#1f242d] dark:text-white text-base sm:text-sm placeholder-[#636873] dark:placeholder-slate-500"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1 rounded bg-[#1f242d] hover:bg-[#2c3340] text-[#e3dfd5] dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 text-xs font-semibold cursor-pointer"
                  >
                    Run
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

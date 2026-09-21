'use client';

import React, { useState, useEffect, useRef, ReactNode } from 'react';
import type { Project } from '@/app/page';
import { TerminalSnake, CyberHack } from './TerminalGames';

interface PortfolioProps {
  projectsData: Project[];
  isLiveDirectus?: boolean;
}

// Reveal animation on scroll
function RevealOnScroll({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-1000 ease-out transform ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
      }`}
    >
      {children}
    </div>
  );
}

const phrases = [
  'scale and perform.',
  'run on ZimaOS.',
  'are built with Next.js.',
  'live in Docker containers.',
];

const skillsData = [
  {
    category: 'Full-Stack Development',
    index: '// 01',
    description: 'Type-safe web applications, scalable backend services, and clean component architectures.',
    skills: ['TypeScript', 'Next.js 16', 'React 19', 'C# / .NET', 'Python', 'Tailwind CSS v4'],
  },
  {
    category: 'Infrastructure & Homelab',
    index: '// 02',
    description: 'Self-hosted bare-metal environments, containerized microservices, and automated deployment pipelines.',
    skills: ['Docker & Compose', 'ZimaOS / Linux', 'Portainer CI/CD', 'Cloudflare Zero Trust', 'Directus CMS', 'Jellyfin'],
  },
  {
    category: 'Systems & Security',
    index: '// 03',
    description: 'Cryptographic hashing, reverse proxies, network boundary isolation, and low-power hardware tuning.',
    skills: ['Cryptography', 'Hashing Algorithms', 'Reverse Proxies', 'Power Optimization (~12W)', 'Secure DNS', 'Webhooks'],
  },
];

export default function Workspace({ projectsData, isLiveDirectus = true }: PortfolioProps) {
  // Typewriter effect state
  const [text, setText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [loopNum, setLoopNum] = useState(0);

  // Interactive features state
  const [showSpecsModal, setShowSpecsModal] = useState(false);
  const [showTerminal, setShowTerminal] = useState(false);
  const [terminalMode, setTerminalMode] = useState<'cli' | 'snake' | 'hack'>('cli');
  const [activeFilter, setActiveFilter] = useState('All');
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Terminal state
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalHistory, setTerminalHistory] = useState<Array<{ command: string; output: ReactNode }>>([
    {
      command: 'welcome',
      output: (
        <div className="text-slate-400 space-y-1">
          <p className="text-cyan-400 font-semibold">Welcome to Mathias Hessellund&apos;s interactive CLI.</p>
          <p>Type <span className="text-amber-300 font-mono">help</span>, <span className="text-emerald-400 font-mono">snake</span> to play retro Snake, or click the quick pills above.</p>
        </div>
      ),
    },
  ]);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (showTerminal && terminalMode === 'cli') {
      terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [terminalHistory, showTerminal, terminalMode]);

  // Keyboard shortcut Ctrl+` or Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '`' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        setShowTerminal((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setShowSpecsModal(false);
        setShowTerminal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Typewriter effect loop
  useEffect(() => {
    const i = loopNum % phrases.length;
    const fullText = phrases[i];
    const typingSpeed = isDeleting ? 35 : 85;

    const handleTyping = () => {
      setText(
        isDeleting
          ? fullText.substring(0, text.length - 1)
          : fullText.substring(0, text.length + 1)
      );

      if (!isDeleting && text === fullText) {
        setTimeout(() => setIsDeleting(true), 2200);
      } else if (isDeleting && text === '') {
        setIsDeleting(false);
        setLoopNum(loopNum + 1);
      }
    };

    const timer = setTimeout(handleTyping, typingSpeed);
    return () => clearTimeout(timer);
  }, [text, isDeleting, loopNum]);

  // Copy email handler
  const handleCopyEmail = () => {
    navigator.clipboard.writeText('hello@hessellund.dk');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 3000);
  };

  // Terminal command executor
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
          <div className="space-y-1 text-slate-300 font-mono text-xs">
            <p className="text-cyan-400 font-semibold mb-1">{'// Available CLI Commands'}</p>
            <p><span className="text-emerald-400 w-24 inline-block font-mono">snake</span> - Play retro terminal Snake mini-game</p>
            <p><span className="text-emerald-400 w-24 inline-block font-mono">hack</span> - Play cyber memory decryptor game</p>
            <p><span className="text-emerald-400 w-24 inline-block font-mono">neofetch</span> - View system hardware &amp; architecture</p>
            <p><span className="text-emerald-400 w-24 inline-block font-mono">homelab</span> - Detailed ZimaOS homelab telemetry</p>
            <p><span className="text-emerald-400 w-24 inline-block font-mono">projects</span> - List current projects</p>
            <p><span className="text-emerald-400 w-24 inline-block font-mono">skills</span> - Overview of core technical skills</p>
            <p><span className="text-emerald-400 w-24 inline-block font-mono">about</span> - Background &amp; education</p>
            <p><span className="text-emerald-400 w-24 inline-block font-mono">contact</span> - Email and social profiles</p>
            <p><span className="text-emerald-400 w-24 inline-block font-mono">clear</span> - Clear terminal screen</p>
          </div>
        );
        break;

      case 'neofetch':
        response = (
          <div className="font-mono text-xs md:text-sm text-slate-300 grid grid-cols-1 md:grid-cols-2 gap-4 py-2 border border-slate-800 rounded-lg p-3 sm:p-4 bg-slate-950/80">
            <pre className="text-blue-400 select-none hidden md:block">
{`   _____ _             ____   _____ 
  |__  /(_)_ __ ___   / __ \\ / ____|
    / / | | '_ \` _ \\ | |  | | (___  
   / /_ | | | | | | || |  | |\\___ \\ 
  /____||_|_| |_| |_| \\____/ |_____/ `}
            </pre>
            <div className="space-y-1">
              <p><span className="text-blue-400 font-bold">mathias</span>@<span className="text-emerald-400 font-bold">dell-optiplex-7020</span></p>
              <p className="text-slate-600">--------------------------</p>
              <p><span className="text-cyan-400 font-semibold">OS:</span> ZimaOS (Linux x86_64)</p>
              <p><span className="text-cyan-400 font-semibold">Host:</span> Dell OptiPlex 7020 Micro</p>
              <p><span className="text-cyan-400 font-semibold">CPU:</span> Intel Core i5-14500T (14C / 20T)</p>
              <p><span className="text-cyan-400 font-semibold">Idle Power:</span> ~12 Watts (High Efficiency)</p>
              <p><span className="text-cyan-400 font-semibold">Uptime:</span> 99.98% [online]</p>
              <p><span className="text-cyan-400 font-semibold">Containers:</span> Next.js, Directus, Umami, Crafty</p>
              <p><span className="text-cyan-400 font-semibold">Tunnel:</span> Cloudflare Zero Trust (Encrypted)</p>
            </div>
          </div>
        );
        break;

      case 'homelab':
        response = (
          <div className="space-y-2 text-slate-300">
            <p className="text-emerald-400 font-semibold font-mono">[host: dell-optiplex-7020-micro]</p>
            <p className="text-slate-400">Bare-metal microservices running natively on ZimaOS at ~12W idle.</p>
            <ul className="list-disc list-inside space-y-1 text-xs text-slate-300 font-mono">
              <li><strong className="text-white">CI/CD:</strong> Git push ➔ webhook ➔ Portainer automated stack rebuild.</li>
              <li><strong className="text-white">Ingress:</strong> Cloudflare Zero Trust tunnel (zero open external ports).</li>
              <li><strong className="text-white">CMS:</strong> Directus API delivering headless content into Next.js.</li>
            </ul>
          </div>
        );
        break;

      case 'projects':
        response = (
          <div className="space-y-2 text-slate-300">
            <p className="text-cyan-400 font-semibold font-mono">Featured Projects:</p>
            {projectsData.map((p) => (
              <div key={p.id} className="border-l-2 border-blue-500 pl-3">
                <p className="text-white font-medium">{p.title}</p>
                <p className="text-slate-400 text-xs">{p.description}</p>
              </div>
            ))}
          </div>
        );
        break;

      case 'skills':
        response = (
          <div className="space-y-1 text-slate-300 font-mono text-xs">
            <p className="text-cyan-400 font-semibold mb-1">{'// Core Technical Stack'}</p>
            <p><span className="text-blue-400">Languages:</span> TypeScript, JavaScript, C#, Python, SQL, Bash</p>
            <p><span className="text-blue-400">Frameworks:</span> Next.js 16, React 19, Tailwind CSS v4, Node.js</p>
            <p><span className="text-blue-400">Infrastructure:</span> Docker, Portainer, ZimaOS, Linux, Cloudflare</p>
            <p><span className="text-blue-400">Systems:</span> Cryptography, Hashing, Low-Power Hardware Optimization</p>
          </div>
        );
        break;

      case 'about':
        response = (
          <div className="text-slate-300 leading-relaxed text-sm">
            <p>I am Mathias Hessellund, a Software Engineer based in Denmark (University of Southern Denmark / SDU).</p>
            <p>I design full-stack web applications and manage self-hosted homelab infrastructure tailored for security, low power draw, and high uptime.</p>
          </div>
        );
        break;

      case 'contact':
        response = (
          <div className="space-y-1 text-slate-300 font-mono text-xs">
            <p className="text-cyan-400 font-semibold mb-1">{'// Contact Details'}</p>
            <p>Email: <a href="mailto:hello@hessellund.dk" className="text-blue-400 underline">hello@hessellund.dk</a></p>
            <p>GitHub: <a href="https://github.com/Math289s" target="_blank" rel="noreferrer" className="text-blue-400 underline">github.com/Math289s</a></p>
            <p>LinkedIn: <a href="https://www.linkedin.com/in/mathias-hessellund-bb464a189/" target="_blank" rel="noreferrer" className="text-blue-400 underline">linkedin.com/in/mathias-hessellund</a></p>
          </div>
        );
        break;

      case 'clear':
        setTerminalHistory([]);
        setTerminalInput('');
        return;

      default:
        response = (
          <p className="text-rose-400">
            Command not recognized: &quot;{trimmed}&quot;. Type <span className="text-amber-300 underline font-mono cursor-pointer" onClick={() => executeCommand('help')}>help</span> for available options.
          </p>
        );
    }

    setTerminalHistory((prev) => [...prev, { command: trimmed, output: response }]);
    setTerminalInput('');
  };

  // Filter projects
  const filteredProjects = projectsData.filter((project) => {
    if (activeFilter === 'All') return true;
    const stackStr = Array.isArray(project.tech_stack)
      ? project.tech_stack.join(' ')
      : project.tech_stack || '';
    if (activeFilter === 'Homelab') {
      return stackStr.toLowerCase().includes('zima') || stackStr.toLowerCase().includes('docker') || stackStr.toLowerCase().includes('server');
    }
    if (activeFilter === 'Web') {
      return stackStr.toLowerCase().includes('next') || stackStr.toLowerCase().includes('react') || stackStr.toLowerCase().includes('cms');
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-950 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(30,58,138,0.35),rgba(255,255,255,0))] text-slate-300 font-sans selection:bg-blue-500/30 pb-16 relative overflow-x-hidden">
      
      {/* Background Matrix/Grid Overlay */}
      <div 
        className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b12_1px,transparent_1px),linear-gradient(to_bottom,#1e293b12_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none -z-10"
        aria-hidden="true"
      />

      {/* NAVIGATION BAR - MOBILE FRIENDLY SINGLE ROW */}
      <nav className="sticky top-0 z-40 border-b border-white/5 bg-slate-950/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex justify-between items-center gap-2">
          <a href="#about" className="flex items-center gap-2 group">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 group-hover:scale-125 transition-transform"></span>
            <span className="text-white font-bold text-lg sm:text-xl tracking-tight">
              Hessellund<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">.dev</span>
            </span>
          </a>
          
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="hidden md:flex space-x-6 text-sm font-medium mr-2">
              <a href="#about" className="hover:text-blue-400 transition-colors">About</a>
              <a href="#skills" className="hover:text-blue-400 transition-colors">Skills</a>
              <a href="#projects" className="hover:text-blue-400 transition-colors">Projects</a>
              <a href="#contact" className="hover:text-blue-400 transition-colors">Contact</a>
            </div>

            {/* Terminal Toggle Button */}
            <button
              onClick={() => {
                setShowTerminal((prev) => !prev);
                if (!showTerminal) setTerminalMode('cli');
              }}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-800 hover:border-slate-700 bg-slate-900/80 text-xs font-mono text-slate-300 transition-colors"
              title="Toggle interactive terminal (Ctrl+`)"
            >
              <span className="text-cyan-400">$_</span>
              <span className="hidden xs:inline">CLI</span>
            </button>
            
            {/* Live Server Status Badge - Clickable to Open Specs */}
            <button
              onClick={() => setShowSpecsModal(true)}
              className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 bg-emerald-950/40 hover:bg-emerald-900/40 border border-emerald-900/60 rounded-full transition-all cursor-pointer group"
              title="Click to view Dell OptiPlex ZimaOS Homelab specs"
            >
              <span className="relative flex h-2 w-2 sm:h-2.5 sm:w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 sm:h-2.5 sm:w-2.5 bg-emerald-500"></span>
              </span>
              <span className="text-xs text-emerald-400 font-mono tracking-wide group-hover:text-emerald-300">
                ZimaOS: Online
              </span>
              <span className="text-[10px] text-emerald-500/70 font-mono hidden sm:inline">~12W</span>
            </button>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <header id="about" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-28 md:py-36 relative">
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-blue-600/15 rounded-full blur-[140px] -z-10 pointer-events-none"></div>
        <div className="absolute top-1/3 right-1/4 -translate-y-1/2 w-80 h-80 bg-cyan-600/10 rounded-full blur-[120px] -z-10 pointer-events-none"></div>
        
        {/* Status Pill */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-blue-500/20 bg-blue-500/5 text-blue-400 text-xs font-medium mb-6 sm:mb-8 backdrop-blur-sm">
          <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
          <span>Software Engineer &amp; Homelab Architect</span>
          <span className="text-slate-600">•</span>
          <span className="text-slate-400">Denmark</span>
        </div>

        <h1 className="text-3xl sm:text-5xl md:text-7xl font-extrabold text-white tracking-tight mb-6 leading-[1.15]">
          <span className="block text-white">Building systems that</span>
          <span className="block min-h-[1.25em] text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-emerald-400">
            {text || '\u00A0'}
            <span className="animate-pulse text-blue-400 font-light ml-0.5 select-none">|</span>
          </span>
        </h1>
        
        <p className="text-base sm:text-lg md:text-xl text-slate-400 max-w-2xl leading-relaxed mb-8 sm:mb-10">
          I am a Software Engineer focused on full-stack development, self-hosted architectures, and cloud infrastructure. If it involves code, containers, or clean UI, I&apos;m building it.
        </p>
        
        <div className="flex flex-wrap gap-3 sm:gap-4 items-center">
          <a
            href="#projects"
            className="w-full sm:w-auto text-center bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 px-8 rounded-full transition-all shadow-lg shadow-blue-900/50 hover:shadow-blue-900/80 hover:-translate-y-0.5"
          >
            View My Work
          </a>

          <button
            onClick={() => setShowSpecsModal(true)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-slate-900/80 hover:bg-slate-800 text-slate-200 font-medium py-3 px-6 rounded-full transition-all border border-slate-700/80 hover:border-slate-500 hover:-translate-y-0.5 cursor-pointer"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            Homelab Telemetry
          </button>

          <button
            onClick={() => {
              setShowTerminal(true);
              setTerminalMode('snake');
            }}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-slate-900/80 hover:bg-slate-800 text-emerald-300 font-mono text-sm py-3 px-6 rounded-full transition-all border border-slate-700/80 hover:border-emerald-500/60 hover:-translate-y-0.5 cursor-pointer"
          >
            <span className="text-emerald-400">▶</span>
            <span>Play Snake</span>
          </button>

          <button
            onClick={() => {
              setShowTerminal(true);
              setTerminalMode('cli');
            }}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-slate-900/80 hover:bg-slate-800 text-slate-300 font-mono text-sm py-3 px-6 rounded-full transition-all border border-slate-700/80 hover:border-cyan-500/60 hover:-translate-y-0.5 cursor-pointer"
          >
            <span className="text-cyan-400">$_</span>
            <span>Terminal CLI</span>
          </button>
        </div>

        {/* Homelab Live Highlight Strip */}
        <div className="mt-12 sm:mt-16 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 p-4 sm:p-5 rounded-2xl bg-slate-900/40 border border-slate-800/80 backdrop-blur-md">
          <div>
            <span className="text-xs text-slate-500 font-mono uppercase block mb-1">Server Host</span>
            <span className="text-sm font-semibold text-white">Dell OptiPlex 7020</span>
          </div>
          <div>
            <span className="text-xs text-slate-500 font-mono uppercase block mb-1">Processor</span>
            <span className="text-sm font-semibold text-white">Intel i5-14500T</span>
          </div>
          <div>
            <span className="text-xs text-slate-500 font-mono uppercase block mb-1">Idle Power</span>
            <span className="text-sm font-semibold text-emerald-400">~12W Optimized</span>
          </div>
          <div>
            <span className="text-xs text-slate-500 font-mono uppercase block mb-1">Deploy Pipeline</span>
            <span className="text-sm font-semibold text-cyan-400">Portainer Webhook</span>
          </div>
        </div>
      </header>

      {/* SKILLS SECTION */}
      <section id="skills" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20 relative">
        <RevealOnScroll>
          <div className="flex items-center justify-between mb-10 sm:mb-12 flex-wrap gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight flex items-center gap-3 sm:gap-4">
                <span className="w-8 h-[2px] bg-blue-500 rounded-full"></span>
                Technical Focus
              </h2>
              <p className="text-slate-400 text-sm mt-2">Core technologies, frameworks, and infrastructure architectures.</p>
            </div>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {skillsData.map((item, idx) => (
            <RevealOnScroll key={item.category} delay={idx * 150}>
              <div className="h-full bg-slate-900/40 backdrop-blur-md border border-slate-800/80 hover:border-blue-500/40 rounded-2xl p-6 sm:p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-950/20 flex flex-col justify-between group">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-400 group-hover:text-blue-400 group-hover:border-blue-500/40 transition-colors">
                        {idx === 0 && (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                          </svg>
                        )}
                        {idx === 1 && (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
                          </svg>
                        )}
                        {idx === 2 && (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                          </svg>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-white group-hover:text-blue-400 transition-colors">
                        {item.category}
                      </h3>
                    </div>
                    <span className="text-xs font-mono text-slate-500">{item.index}</span>
                  </div>

                  <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-4 border-t border-slate-800/60">
                  {item.skills.map((skill) => (
                    <span
                      key={skill}
                      className="text-xs font-mono px-2.5 py-1 rounded-md bg-slate-950/80 border border-slate-800 text-slate-400 group-hover:text-slate-200 transition-colors"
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

      {/* PROJECTS SECTION */}
      <main id="projects" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20 relative">
        <RevealOnScroll>
          <div className="flex flex-col sm:flex-row justify-between sm:items-end mb-10 sm:mb-12 gap-6">
            <div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight flex items-center gap-3 sm:gap-4">
                <span className="w-8 h-[2px] bg-blue-500 rounded-full"></span>
                Featured Projects
              </h2>
              <div className="flex items-center gap-2 mt-2">
                <p className="text-slate-400 text-sm">
                  Content managed through headless CMS architecture.
                </p>
                {isLiveDirectus ? (
                  <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-900/60 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    Directus: Live
                  </span>
                ) : (
                  <span className="text-[11px] font-mono text-amber-400 bg-amber-950/40 border border-amber-900/60 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                    Directus: Seed Cache
                  </span>
                )}
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 p-1 rounded-xl bg-slate-900/80 border border-slate-800 self-start sm:self-auto text-xs font-medium">
              {['All', 'Homelab', 'Web'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`px-3.5 sm:px-4 py-1.5 rounded-lg transition-all cursor-pointer ${
                    activeFilter === filter
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
        </RevealOnScroll>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {filteredProjects.map((project, idx) => (
            <RevealOnScroll key={project.id} delay={idx * 150}>
              <div 
                className="h-full bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-3xl p-6 sm:p-8 hover:border-blue-500/50 hover:bg-slate-800/80 transition-all duration-500 flex flex-col group relative overflow-hidden hover:-translate-y-2 hover:shadow-2xl hover:shadow-blue-900/20"
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl sm:text-2xl font-bold text-white group-hover:text-blue-400 transition-colors">
                    {project.title}
                  </h3>
                  {project.slug && (
                    <span className="text-xs font-mono text-slate-500 bg-slate-950/70 border border-slate-800 px-2.5 py-1 rounded-md">
                      #{project.slug}
                    </span>
                  )}
                </div>
                
                <p className="text-slate-400 mb-6 sm:mb-8 leading-relaxed flex-grow text-sm sm:text-base">
                  {project.description}
                </p>
                
                <div className="flex flex-wrap gap-2 mb-6 sm:mb-8">
                  {Array.isArray(project.tech_stack) 
                    ? project.tech_stack.map((tech) => (
                        <span key={tech} className="bg-slate-950 border border-slate-800 text-cyan-400 text-xs px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full font-medium tracking-wide shadow-inner">
                          {tech}
                        </span>
                      ))
                    : project.tech_stack?.split(',').map((tech) => (
                        <span key={tech} className="bg-slate-950 border border-slate-800 text-cyan-400 text-xs px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full font-medium tracking-wide shadow-inner">
                          {tech.trim()}
                        </span>
                      ))
                  }
                </div>

                <div className="flex items-center gap-3 pt-4 border-t border-slate-800/50">
                  {project.github_url ? (
                    <a 
                      href={project.github_url} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-blue-600/20 hover:bg-blue-600 border border-blue-600/50 hover:border-blue-600 px-5 py-2.5 rounded-full transition-all duration-300"
                    >
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                        <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
                      </svg>
                      View Source ↗
                    </a>
                  ) : (
                    <button
                      onClick={() => setShowSpecsModal(true)}
                      className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-400 bg-emerald-950/30 hover:bg-emerald-900/40 border border-emerald-800/40 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full transition-colors cursor-pointer"
                    >
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                      Active on ZimaOS Homelab
                    </button>
                  )}
                </div>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </main>

      {/* DEDICATED CONTACT SECTION */}
      <section id="contact" className="max-w-4xl mx-auto px-4 sm:px-6 py-20 sm:py-32 text-center">
        <RevealOnScroll>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono text-cyan-400 mb-6">
            <span>GET_IN_TOUCH</span>
          </div>
          
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight">
            Let&apos;s build something together.
          </h2>
          <p className="text-slate-400 text-base sm:text-lg mb-8 sm:mb-10 max-w-xl mx-auto leading-relaxed">
            Whether you have a question, a project idea, or just want to connect over homelabs and code, my inbox is always open.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center items-center gap-3 sm:gap-4">
            <a 
              href="mailto:hello@hessellund.dk" 
              className="w-full sm:w-auto bg-white text-slate-950 font-bold py-3.5 sm:py-4 px-8 rounded-full hover:bg-blue-50 transition-all shadow-lg hover:scale-105 transform duration-200 inline-flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M1.5 8.67v8.58a3 3 0 003 3h15a3 3 0 003-3V8.67l-8.928 5.493a3 3 0 01-3.144 0L1.5 8.67z"/>
                <path d="M22.5 6.908V6.75a3 3 0 00-3-3h-15a3 3 0 00-3 3v.158l9.714 5.978a1.5 1.5 0 001.572 0L22.5 6.908z"/>
              </svg>
              Say Hello
            </a>

            <button 
              onClick={handleCopyEmail}
              className="w-full sm:w-auto bg-slate-900 border border-slate-700 hover:border-slate-500 text-white font-medium py-3.5 sm:py-4 px-8 rounded-full transition-all hover:scale-105 transform duration-200 inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {copiedEmail ? (
                <>
                  <span className="text-emerald-400">✓</span>
                  <span className="text-emerald-400">Email Copied!</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                  </svg>
                  <span>Copy Email</span>
                </>
              )}
            </button>
            
            <a 
              href="https://github.com/Math289s" 
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto bg-slate-900/60 border border-slate-800 text-slate-300 font-semibold py-3.5 sm:py-4 px-6 rounded-full hover:bg-slate-800 hover:text-white transition-all hover:scale-105 transform duration-200 inline-flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
              </svg>
              GitHub
            </a>

            <a 
              href="https://www.linkedin.com/in/mathias-hessellund-bb464a189/" 
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto bg-[#0A66C2]/10 border border-[#0A66C2]/40 hover:bg-[#0A66C2] text-white font-bold py-3.5 sm:py-4 px-6 rounded-full transition-all hover:scale-105 transform duration-200 inline-flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
              </svg>
              LinkedIn
            </a>
          </div>
        </RevealOnScroll>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-800/50 mt-10 py-8 text-center text-slate-600 text-sm bg-slate-950 px-4">
        <p>© {new Date().getFullYear()} Mathias Hessellund. Built with Next.js 16, Tailwind CSS, Docker &amp; Directus.</p>
        <p className="text-xs text-slate-700 mt-1">Hosted on Dell OptiPlex Micro • ZimaOS • Cloudflare Zero Trust</p>
      </footer>

      {/* VS CODE BOTTOM STATUS BAR - RESPONSIVE */}
      <aside aria-label="Editor Status" className="fixed bottom-0 left-0 right-0 h-7 bg-slate-900 border-t border-slate-800/90 px-3 flex items-center justify-between text-[11px] font-mono text-slate-400 z-30 select-none">
        <div className="flex items-center gap-3 sm:gap-4 overflow-hidden">
          <div className="flex items-center gap-1.5 text-slate-300 shrink-0">
            <svg className="w-3.5 h-3.5 text-blue-400" viewBox="0 0 16 16" fill="currentColor">
              <path d="M11.75 2.5a.75.75 0 100 1.5.75.75 0 000-1.5zm-2.25.75a2.25 2.25 0 113 2.122V6A2.5 2.5 0 0110 8.5H6a1 1 0 00-1 1v1.378a2.251 2.251 0 11-1.5 0V9.5A2.5 2.5 0 016 7h4a1 1 0 001-1v-.628A2.25 2.25 0 019.5 3.25zM4.25 12a.75.75 0 100 1.5.75.75 0 000-1.5zM3.5 3.25a.75.75 0 111.5 0 .75.75 0 01-1.5 0z" />
            </svg>
            <span>main*</span>
          </div>

          <div className="hidden sm:flex items-center gap-1 shrink-0">
            <span className="text-emerald-400">✓</span>
            <span>0 errors</span>
            <span>0 warnings</span>
          </div>

          <button
            onClick={() => setShowSpecsModal(true)}
            className="hover:text-emerald-400 transition-colors flex items-center gap-1 truncate cursor-pointer"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>
            <span className="truncate">ZimaOS: Connected</span>
          </button>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <span className="hidden md:inline">UTF-8</span>
          <span className="hidden sm:inline text-blue-400">TypeScript</span>
          <span className="hidden lg:inline text-slate-500">Next.js 16 (Turbopack)</span>

          <button
            onClick={() => {
              setShowTerminal((prev) => !prev);
              if (!showTerminal) setTerminalMode('cli');
            }}
            className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300 font-semibold cursor-pointer"
          >
            <span>CLI</span>
            <span className="text-slate-500">({showTerminal ? '▼' : '▲'})</span>
          </button>
        </div>
      </aside>

      {/* HOMELAB SPECS MODAL - MOBILE SCROLLABLE */}
      {showSpecsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-slate-900 border border-slate-700/80 rounded-3xl p-5 sm:p-8 shadow-2xl text-slate-200">
            <button
              onClick={() => setShowSpecsModal(false)}
              className="absolute top-5 right-5 sm:top-6 sm:right-6 text-slate-400 hover:text-white text-xl font-bold w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center cursor-pointer"
            >
              ✕
            </button>

            <div className="flex items-center gap-3 mb-6 pr-8">
              <span className="relative flex h-3 w-3 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                ZimaOS Homelab Infrastructure
              </h3>
            </div>

            <p className="text-slate-400 text-sm mb-6 leading-relaxed">
              This website is hosted directly from my home server in Denmark, running low-power bare metal hardware with containerized microservices.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6">
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <span className="text-xs text-slate-500 font-mono uppercase block mb-1">Hardware</span>
                <p className="font-semibold text-white">Dell OptiPlex 7020 Micro</p>
                <p className="text-xs text-slate-400 mt-1">Form factor: Ultra-small (1.2L chassis)</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <span className="text-xs text-slate-500 font-mono uppercase block mb-1">Processor</span>
                <p className="font-semibold text-white">Intel Core i5-14500T</p>
                <p className="text-xs text-slate-400 mt-1">14 Cores (6P + 8E), 20 Threads, 35W TDP</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <span className="text-xs text-slate-500 font-mono uppercase block mb-1">Power Efficiency</span>
                <p className="font-semibold text-emerald-400">~12W Average Idle</p>
                <p className="text-xs text-slate-400 mt-1">C-States tuned for 24/7 continuous operation</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <span className="text-xs text-slate-500 font-mono uppercase block mb-1">Operating System</span>
                <p className="font-semibold text-white">ZimaOS (Linux based)</p>
                <p className="text-xs text-slate-400 mt-1">Web-based management, native Docker engine</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 mb-6">
              <span className="text-xs text-slate-500 font-mono uppercase block mb-2">Network &amp; Deployment Flow</span>
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-cyan-300">
                <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800">Git Push</span>
                <span>➔</span>
                <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800">GitHub Webhook</span>
                <span>➔</span>
                <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800">Portainer Stack Build</span>
                <span>➔</span>
                <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800">Cloudflare Zero Trust</span>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setShowSpecsModal(false)}
                className="w-full sm:w-auto px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-full text-sm transition-colors cursor-pointer"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}

      {/* INTERACTIVE CLI TERMINAL DRAWER & MINI-GAMES */}
      {showTerminal && (
        <div className="fixed bottom-7 left-0 right-0 z-40 bg-slate-950/95 border-t border-slate-800 backdrop-blur-xl shadow-2xl animate-slideUp">
          <div className="max-w-6xl mx-auto p-3 sm:p-4 flex flex-col h-[75vh] sm:h-96">
            
            {/* Terminal Header */}
            <div className="flex items-center justify-between pb-2.5 sm:pb-3 border-b border-slate-800/80 mb-2 sm:mb-3 text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block"></span>
                <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block"></span>
                <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block"></span>
                <span className="ml-2 text-slate-400 hidden xs:inline">
                  {terminalMode === 'snake' ? 'game: retro-snake' : terminalMode === 'hack' ? 'game: cyber-hack' : 'mathias@zimaos:~ (bash)'}
                </span>
              </div>

              {/* Mode Switcher / Quick Chips */}
              <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto">
                {terminalMode !== 'cli' ? (
                  <button
                    onClick={() => setTerminalMode('cli')}
                    className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-[11px] text-white font-bold cursor-pointer transition-colors"
                  >
                    ← Back to CLI
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => setTerminalMode('snake')}
                      className="px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-800/80 text-[11px] text-emerald-300 hover:bg-emerald-900/80 font-bold cursor-pointer transition-colors"
                    >
                      ▶ snake
                    </button>
                    <button
                      onClick={() => setTerminalMode('hack')}
                      className="px-2 py-0.5 rounded bg-cyan-950/70 border border-cyan-800/80 text-[11px] text-cyan-300 hover:bg-cyan-900/80 font-bold cursor-pointer transition-colors"
                    >
                      ▶ hack
                    </button>
                    <div className="hidden md:flex items-center gap-1.5">
                      {['neofetch', 'homelab', 'skills', 'clear'].map((c) => (
                        <button
                          key={c}
                          onClick={() => executeCommand(c)}
                          className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 hover:border-cyan-500/50 text-[11px] text-slate-300 transition-colors cursor-pointer"
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <button
                onClick={() => setShowTerminal(false)}
                className="text-slate-400 hover:text-white text-sm px-2 py-0.5 rounded hover:bg-slate-900 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Terminal Body */}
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
                  {terminalHistory.map((item, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center gap-2 text-slate-400">
                        <span className="text-emerald-400">mathias@zimaos:~$</span>
                        <span className="text-white font-bold">{item.command}</span>
                      </div>
                      <div className="pl-4">{item.output}</div>
                    </div>
                  ))}
                  <div ref={terminalEndRef} />
                </div>

                {/* Input Line */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    executeCommand(terminalInput);
                  }}
                  className="pt-2.5 sm:pt-3 border-t border-slate-800/80 flex items-center gap-2 font-mono text-xs md:text-sm"
                >
                  <span className="text-emerald-400 select-none">mathias@zimaos:~$</span>
                  <input
                    type="text"
                    value={terminalInput}
                    onChange={(e) => setTerminalInput(e.target.value)}
                    placeholder="try: snake, hack, neofetch, homelab, help..."
                    autoFocus
                    className="flex-1 bg-transparent border-none outline-none text-white text-base sm:text-sm placeholder-slate-600"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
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
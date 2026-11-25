'use client';

import React, { useState, useEffect, useRef, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import type { Project } from '@/lib/projects';
import type { CanvasMode } from './HomelabCanvas3D';
import { TerminalSnake, CyberHack } from './TerminalGames';

interface HistoryEntry {
  id: number;
  command: string;
  output: ReactNode;
}

interface InteractiveTerminalProps {
  isOpen: boolean;
  mode: 'cli' | 'snake' | 'hack';
  onModeChange: (mode: 'cli' | 'snake' | 'hack') => void;
  onClose: () => void;
  projectsData: Project[];
  onTriggerCanvas: (mode: CanvasMode) => void;
  onOpenSpecs: () => void;
  queuedCommand?: { cmd: string; seq: number } | null;
}

const VIRTUAL_FILES: Record<string, string> = {
  'README.md': `# hessellund.dk (vscode-portfolio)
Mathias Hessellund — 3rd semester Software Engineering @ SDU (Odense, DK).
Stack: Next.js 16, React 19, TypeScript, Tailwind CSS v4, Directus CMS, Docker.
Try commands: 'ls', 'tree', 'grep elastic', 'hash sdu', 'b64 hello', 'sim attack', 'coffee'`,

  'about.md': `Name: Mathias Hessellund
Studies: B.Eng./B.Sc. Software Engineering (3rd Semester)
University: University of Southern Denmark (SDU), Odense
Focus: Backend microservices (C#/.NET), Elasticsearch/Kibana, Kubernetes, TypeScript/Next.js, Cryptography, Self-hosted ZimaOS
Status: Open to student developer roles (studiejob) in Odense / hybrid`,

  'homelab.yaml': `host: dell-optiplex-7020-micro
cpu: Intel Core i5-14500T (14C / 20T, 35W TDP)
os: ZimaOS (Linux x86_64)
idle_power: ~12W
ingress:
  provider: cloudflare-zero-trust
  inbound_ports_open: 0
ci_cd:
  trigger: github-push-webhook
  orchestrator: portainer-ce`,

  '.env': `[ACCESS DENIED] Nice try — secrets live in Portainer environment variables, never in git.`,
};

const BASE_COMMANDS = [
  'help',
  'whoami',
  'pwd',
  'uname',
  'date',
  'status',
  'ls',
  'tree',
  'cat',
  'grep',
  'projects',
  'open',
  'hash',
  'b64',
  'sim',
  'ping',
  'curl',
  'top',
  'docker',
  'neofetch',
  'homelab',
  'skills',
  'contact',
  'theme',
  'snake',
  'hack',
  'coffee',
  'cowsay',
  'matrix',
  'pokedex',
  'wild',
  'minecraft',
  'nether',
  'creeper',
  'mine',
  'civ',
  'stellaris',
  'history',
  'clear',
  'exit',
];

interface PokedexEntry {
  id: string;
  name: string;
  type: string;
  hp: number;
  note: string;
}

const POKEDEX_DB: Record<string, PokedexEntry> = {
  pikachu: {
    id: '#025',
    name: 'Pikachu',
    type: 'Electric',
    hp: 92,
    note: 'Runs comfortably on 12W idle power; surges to 35W turbo when deploying Docker stacks.',
  },
  charizard: {
    id: '#006',
    name: 'Charizard',
    type: 'Fire / Flying',
    hp: 96,
    note: 'Thermal throttling avoided thanks to OptiPlex C-state tuning in Odense.',
  },
  gengar: {
    id: '#094',
    name: 'Gengar',
    type: 'Ghost / Poison',
    hp: 95,
    note: 'Hides in private LAN subnets; never responds to unsolicited WAN pings.',
  },
  eevee: {
    id: '#133',
    name: 'Eevee',
    type: 'Normal',
    hp: 88,
    note: 'Multi-paradigm evolution: adapts seamlessly from C# microservices to Next.js 16.',
  },
  mewtwo: {
    id: '#150',
    name: 'Mewtwo',
    type: 'Psychic',
    hp: 106,
    note: 'Computes 256-bit SHA digests instantaneously inside Web Crypto memory buffers.',
  },
  mudkip: {
    id: '#258',
    name: 'Mudkip',
    type: 'Water',
    hp: 90,
    note: 'So I heard you liked efficient Kubernetes cluster pods and calm blue UI accents.',
  },
};

const WILD_POOL = [
  { name: 'Shiny Porygon-Z', type: 'Normal / Binary', level: 42 },
  { name: 'Snorlax (blocking :8055)', type: 'Normal / Firewall', level: 50 },
  { name: 'Wild MissingNo.', type: 'Bird / BufferOverflow', level: 80 },
  { name: 'Gengar', type: 'Ghost / LAN-Only', level: 48 },
];

function WildEncounterCard() {
  const [idx] = useState(() => Math.floor(Math.random() * WILD_POOL.length));
  const [caught, setCaught] = useState<'idle' | 'caught' | 'fled'>('idle');
  const mon = WILD_POOL[idx];

  return (
    <div className="font-mono text-xs p-3 rounded-lg bg-[#cbc5b8] dark:bg-[#0b0f19] border border-[#a69e8e] dark:border-slate-800 space-y-2 max-w-md">
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-[#181c24] dark:text-amber-300">
          ! Wild {mon.name} appeared! (Lv.{mon.level})
        </span>
        <span className="text-[11px] text-[#3b414c] dark:text-slate-400">{mon.type}</span>
      </div>
      {caught === 'idle' ? (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCaught('caught')}
            className="px-2.5 py-1 rounded bg-[#0b4c75] dark:bg-sky-500 text-white dark:text-slate-950 font-semibold cursor-pointer text-[11px]"
          >
            Throw Ultra Ball
          </button>
          <button
            type="button"
            onClick={() => setCaught('fled')}
            className="px-2.5 py-1 rounded bg-[#d8d3c7] dark:bg-slate-800 border border-[#a69e8e] dark:border-slate-700 text-[#181c24] dark:text-slate-200 cursor-pointer text-[11px]"
          >
            Run Away
          </button>
        </div>
      ) : caught === 'caught' ? (
        <p className="text-emerald-800 dark:text-emerald-400">
          Gotcha! {mon.name} was caught and stored in ZimaOS PC Box #1.
        </p>
      ) : (
        <p className="text-[#3b414c] dark:text-slate-400">Got away safely back to the tall grass.</p>
      )}
    </div>
  );
}

async function sha256Hex(text: string): Promise<string> {
  if (typeof window === 'undefined' || !window.crypto?.subtle) {
    return 'Web Crypto API unavailable';
  }
  const buf = await window.crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(text)
  );
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function encodeBase64Utf8(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

async function fetchRoutePreview(path: string) {
  const started = performance.now();
  const res = await fetch(path);
  const elapsed = Math.round(performance.now() - started);
  const ctype = res.headers.get('content-type') || 'unknown';
  const text = await res.text();
  return { status: res.status, elapsed, ctype, text };
}

function getClientRuntimeStats() {
  const isDark = document.documentElement.classList.contains('dark');
  return {
    theme: isDark ? 'dark' : 'light',
    viewport: `${window.innerWidth}x${window.innerHeight}`,
    online: navigator.onLine ? 'online' : 'offline',
    cryptoAvailable: Boolean(window.crypto?.subtle),
    now: new Date().toLocaleString(),
  };
}

export default function InteractiveTerminal({
  isOpen,
  mode,
  onModeChange,
  onClose,
  projectsData,
  onTriggerCanvas,
  onOpenSpecs,
  queuedCommand,
}: InteractiveTerminalProps) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [input, setInput] = useState('');
  const [cmdHistoryList, setCmdHistoryList] = useState<string[]>([]);
  const [historyCursor, setHistoryCursor] = useState<number>(-1);
  const [tabHint, setTabHint] = useState<string>('');
  const nextId = useRef(2);
  const [entries, setEntries] = useState<HistoryEntry[]>([
    {
      id: 1,
      command: 'welcome',
      output: (
        <div className="text-[#3b414c] dark:text-slate-400 space-y-1">
          <p className="text-[#0b4c75] dark:text-sky-400 font-medium">
            Interactive Workbench Shell — supports Tab autocomplete &amp; ↑/↓ history.
          </p>
          <p>
            Try <span className="font-mono text-[#181c24] dark:text-slate-200">help</span>,{' '}
            <span className="font-mono text-[#0b4c75] dark:text-sky-300">tree</span>,{' '}
            <span className="font-mono text-[#0b4c75] dark:text-sky-300">hash sdu</span>,{' '}
            <span className="font-mono text-[#0b4c75] dark:text-sky-300">sim attack</span>, or{' '}
            <span className="font-mono text-emerald-800 dark:text-emerald-400">snake</span>. (psst: try{' '}
            <span className="font-mono text-amber-800 dark:text-amber-300">coffee</span> or{' '}
            <span className="font-mono text-amber-800 dark:text-amber-300">sudo</span>)
          </p>
        </div>
      ),
    },
  ]);

  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && mode === 'cli') {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
      inputRef.current?.focus();
    }
  }, [entries, isOpen, mode]);

  const appendEntry = (command: string, output: ReactNode) => {
    const id = nextId.current++;
    setEntries((prev) => [...prev, { id, command, output }]);
  };

  const applyTheme = (target: 'light' | 'dark' | 'toggle') => {
    const currentlyDark = document.documentElement.classList.contains('dark');
    const nextDark = target === 'toggle' ? !currentlyDark : target === 'dark';
    document.documentElement.classList.toggle('dark', nextDark);
    try {
      window.localStorage.setItem('theme', nextDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event('theme-change'));
    return nextDark ? 'dark' : 'light';
  };

  const runCommand = async (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;

    setCmdHistoryList((prev) => [trimmed, ...prev.slice(0, 49)]);
    setHistoryCursor(-1);
    setTabHint('');
    setInput('');

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const argStr = parts.slice(1).join(' ');
    const argLower = (parts[1] || '').toLowerCase();

    // Easter egg intercepts before switch
    if (trimmed.toLowerCase().startsWith('rm -rf')) {
      appendEntry(
        trimmed,
        <p className="font-mono text-xs text-amber-800 dark:text-amber-300">
          Whoa there! Read-only portfolio filesystem — Dell OptiPlex 7020 spared.
        </p>
      );
      return;
    }

    switch (cmd) {
      case 'clear':
        setEntries([]);
        return;

      case 'exit':
      case 'quit':
        onClose();
        return;

      case 'snake':
        onModeChange('snake');
        return;

      case 'hack':
        onModeChange('hack');
        return;

      case 'pwd':
        appendEntry(trimmed, <p className="font-mono text-xs text-[#181c24] dark:text-slate-300">/home/mathias/hessellund.dk</p>);
        return;

      case 'uname':
        appendEntry(
          trimmed,
          <p className="font-mono text-xs text-[#181c24] dark:text-slate-300">
            Linux dell-optiplex-7020 6.8.0-zimaos #1 SMP x86_64 GNU/Linux
          </p>
        );
        return;

      case 'date': {
        const stats = getClientRuntimeStats();
        appendEntry(trimmed, <p className="font-mono text-xs text-[#181c24] dark:text-slate-300">{stats.now}</p>);
        return;
      }

      case 'status': {
        const stats = getClientRuntimeStats();
        appendEntry(
          trimmed,
          <div className="font-mono text-xs text-[#181c24] dark:text-slate-300 space-y-1">
            <p className="text-[#0b4c75] dark:text-sky-400 font-semibold">{'// Runtime Diagnostics'}</p>
            <p>Theme: {stats.theme} · Viewport: {stats.viewport}</p>
            <p>Network: {stats.online} · Web Crypto: {stats.cryptoAvailable ? 'enabled' : 'unavailable'}</p>
            <p>Projects loaded: {projectsData.length} · Host: ZimaOS (~12W idle)</p>
          </div>
        );
        return;
      }

      case 'help':
        appendEntry(
          trimmed,
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-xs font-mono text-[#181c24] dark:text-slate-300">
            <p className="sm:col-span-2 text-[#0b4c75] dark:text-sky-400 font-semibold mb-1">
              {'// Available Commands (Tab to autocomplete)'}
            </p>
            <p><span className="text-[#0b4c75] dark:text-sky-300 w-28 inline-block">whoami / pwd</span> Identity &amp; path</p>
            <p><span className="text-[#0b4c75] dark:text-sky-300 w-28 inline-block">ls / tree</span> Browse workspace files</p>
            <p><span className="text-[#0b4c75] dark:text-sky-300 w-28 inline-block">cat &lt;file&gt;</span> Read config / docs</p>
            <p><span className="text-[#0b4c75] dark:text-sky-300 w-28 inline-block">grep &lt;term&gt;</span> Search projects &amp; files</p>
            <p><span className="text-[#0b4c75] dark:text-sky-300 w-28 inline-block">projects</span> List all projects</p>
            <p><span className="text-[#0b4c75] dark:text-sky-300 w-28 inline-block">open &lt;slug&gt;</span> Open case study / contact</p>
            <p><span className="text-[#0b4c75] dark:text-sky-300 w-28 inline-block">hash &lt;text&gt;</span> Live SHA-256 digest</p>
            <p><span className="text-[#0b4c75] dark:text-sky-300 w-28 inline-block">b64 &lt;text&gt;</span> Base64 encode string</p>
            <p><span className="text-[#0b4c75] dark:text-sky-300 w-28 inline-block">sim &lt;mode&gt;</span> Drive 3D Canvas</p>
            <p><span className="text-[#0b4c75] dark:text-sky-300 w-28 inline-block">ping &lt;host&gt;</span> Network / tunnel check</p>
            <p><span className="text-[#0b4c75] dark:text-sky-300 w-28 inline-block">curl &lt;path&gt;</span> Fetch live route headers</p>
            <p><span className="text-[#0b4c75] dark:text-sky-300 w-28 inline-block">top / docker</span> Node stats &amp; containers</p>
            <p><span className="text-[#0b4c75] dark:text-sky-300 w-28 inline-block">status / date</span> Browser &amp; time diagnostics</p>
            <p><span className="text-[#0b4c75] dark:text-sky-300 w-28 inline-block">neofetch</span> Hardware &amp; OS summary</p>
            <p><span className="text-[#0b4c75] dark:text-sky-300 w-28 inline-block">theme [l|d]</span> Switch light/dark theme</p>
            <p><span className="text-emerald-800 dark:text-emerald-400 w-28 inline-block">snake / hack</span> Launch mini-games</p>
            <p><span className="text-amber-800 dark:text-amber-300 w-28 inline-block">coffee / cowsay</span> Classic easter eggs</p>
            <p><span className="text-amber-800 dark:text-amber-300 w-28 inline-block">pokedex / wild</span> Pokémon trainer mode</p>
            <p><span className="text-amber-800 dark:text-amber-300 w-28 inline-block">creeper / nether</span> Minecraft Crafty toolkit</p>
            <p><span className="text-amber-800 dark:text-amber-300 w-28 inline-block">civ / stellaris</span> 4X Grand Strategy lore</p>
            <p><span className="text-[#3b414c] dark:text-slate-400 w-28 inline-block">clear / exit</span> Session utilities</p>
          </div>
        );
        return;

      case 'whoami':
        appendEntry(
          trimmed,
          <div className="font-mono text-xs text-[#181c24] dark:text-slate-300 space-y-1">
            <p className="font-semibold">Mathias Hessellund (Odense, Denmark)</p>
            <p className="text-[#3b414c] dark:text-slate-400">
              3rd-semester Software Engineering student @ SDU · Open to student developer roles (studiejob)
            </p>
          </div>
        );
        return;

      case 'ls':
        appendEntry(
          trimmed,
          <div className="font-mono text-xs flex flex-wrap gap-3 text-[#181c24] dark:text-slate-200">
            {Object.keys(VIRTUAL_FILES).map((file) => (
              <button
                key={file}
                type="button"
                onClick={() => void runCommand(`cat ${file}`)}
                className="text-[#0b4c75] dark:text-sky-400 hover:underline cursor-pointer"
              >
                {file}
              </button>
            ))}
            <button
              type="button"
              onClick={() => void runCommand('projects')}
              className="text-indigo-800 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              projects/
            </button>
          </div>
        );
        return;

      case 'tree':
        appendEntry(
          trimmed,
          <pre className="font-mono text-xs text-[#181c24] dark:text-slate-300 leading-relaxed overflow-x-auto">
{`~/hessellund.dk
├── README.md
├── about.md
├── homelab.yaml
├── .env (locked)
├── contact -> /contact
├── llms.txt -> /llms.txt
└── projects/
${projectsData
  .map((p, idx) => `    ${idx === projectsData.length - 1 ? '└──' : '├──'} ${p.slug || p.id}/  (${p.category || 'Project'})`)
  .join('\n')}`}
          </pre>
        );
        return;

      case 'cat': {
        const targetFile = Object.keys(VIRTUAL_FILES).find(
          (k) => k.toLowerCase() === argLower
        );
        if (!argStr) {
          appendEntry(trimmed, <p className="text-amber-800 dark:text-amber-300 text-xs">Usage: cat &lt;filename&gt; (try: cat README.md)</p>);
          return;
        }
        if (!targetFile) {
          appendEntry(trimmed, <p className="text-rose-800 dark:text-rose-400 text-xs">cat: {argStr}: No such file</p>);
          return;
        }
        appendEntry(
          trimmed,
          <pre className="font-mono text-xs text-[#181c24] dark:text-slate-200 bg-[#cbc5b8] dark:bg-[#0b0f19] border border-[#a69e8e] dark:border-slate-800 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap">
            {VIRTUAL_FILES[targetFile]}
          </pre>
        );
        return;
      }

      case 'grep': {
        if (!argStr) {
          appendEntry(trimmed, <p className="text-amber-800 dark:text-amber-300 text-xs">Usage: grep &lt;keyword&gt; (try: grep elastic)</p>);
          return;
        }
        const needle = argStr.toLowerCase();
        const projectMatches = projectsData.filter(
          (p) =>
            p.title.toLowerCase().includes(needle) ||
            p.description.toLowerCase().includes(needle) ||
            p.tech_stack.some((t) => t.toLowerCase().includes(needle))
        );
        const fileMatches = Object.entries(VIRTUAL_FILES)
          .filter(([, content]) => content.toLowerCase().includes(needle))
          .map(([name]) => name);

        appendEntry(
          trimmed,
          <div className="font-mono text-xs space-y-2">
            <p className="text-[#0b4c75] dark:text-sky-400">
              grep &quot;{argStr}&quot;: {projectMatches.length} project(s), {fileMatches.length} file(s)
            </p>
            {projectMatches.map((p) => (
              <div key={p.id} className="pl-3 border-l-2 border-[#0b4c75] dark:border-sky-500/70">
                <span className="font-semibold text-[#181c24] dark:text-white">{p.title}</span>
                {p.slug && (
                  <button
                    type="button"
                    onClick={() => void runCommand(`open ${p.slug}`)}
                    className="ml-2 text-[#0b4c75] dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    open {p.slug} -&gt;
                  </button>
                )}
              </div>
            ))}
            {fileMatches.map((f) => (
              <div key={f} className="pl-3 border-l-2 border-indigo-700 dark:border-indigo-400">
                <button
                  type="button"
                  onClick={() => void runCommand(`cat ${f}`)}
                  className="text-indigo-800 dark:text-indigo-300 hover:underline cursor-pointer"
                >
                  file: {f}
                </button>
              </div>
            ))}
          </div>
        );
        return;
      }

      case 'ping': {
        const host = argStr || 'hessellund.dk';
        const isLan = host.includes('192.168.') || host.includes('directus');
        appendEntry(
          trimmed,
          <div className="font-mono text-xs text-[#181c24] dark:text-slate-300 space-y-0.5">
            <p className="text-[#0b4c75] dark:text-sky-400">PING {host} via Cloudflare Zero Trust:</p>
            {isLan ? (
              <p className="text-amber-800 dark:text-amber-300">
                [isolated] Private LAN target unreachable from public browser; accessed server-side only.
              </p>
            ) : (
              <>
                <p>64 bytes from edge-anycast: icmp_seq=1 ttl=58 time=14.2 ms</p>
                <p>64 bytes from edge-anycast: icmp_seq=2 ttl=58 time=13.8 ms</p>
                <p className="text-emerald-800 dark:text-emerald-400">0% packet loss · 0 inbound router ports exposed</p>
              </>
            )}
          </div>
        );
        return;
      }

      case 'curl': {
        const rawTarget = argStr.trim() || 'llms.txt';
        if (rawTarget.startsWith('//') || /^[a-z]+:/i.test(rawTarget)) {
          appendEntry(trimmed, <p className="font-mono text-xs text-rose-800 dark:text-rose-400">curl: only same-origin relative paths are allowed.</p>);
          return;
        }
        const path = rawTarget.startsWith('/') ? rawTarget : `/${rawTarget}`;
        if (path.startsWith('/api/')) {
          appendEntry(trimmed, <p className="font-mono text-xs text-amber-800 dark:text-amber-300">POST-only route. Use /contact form to test.</p>);
          return;
        }
        try {
          const { status, elapsed, ctype, text } = await fetchRoutePreview(path);
          appendEntry(
            trimmed,
            <div className="font-mono text-xs space-y-2">
              <p className="text-emerald-800 dark:text-emerald-400">
                HTTP {status} · {ctype} · {elapsed} ms
              </p>
              <pre className="bg-[#cbc5b8] dark:bg-[#0b0f19] border border-[#a69e8e] dark:border-slate-800 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap text-[#181c24] dark:text-slate-300 max-h-40 overflow-y-auto">
                {text.slice(0, 500)}{text.length > 500 ? '\n... (truncated)' : ''}
              </pre>
            </div>
          );
        } catch {
          appendEntry(trimmed, <p className="font-mono text-xs text-rose-800 dark:text-rose-400">curl: failed to fetch {path}</p>);
        }
        return;
      }

      case 'top':
        appendEntry(
          trimmed,
          <pre className="font-mono text-xs text-[#181c24] dark:text-slate-300 bg-[#cbc5b8] dark:bg-[#0b0f19] border border-[#a69e8e] dark:border-slate-800 rounded-lg p-3 overflow-x-auto">
{`HOST: dell-optiplex-7020 | CPU: i5-14500T (14C/20T) | IDLE DRAW: ~12W
PID   SERVICE           STATE     BOUNDARY
1001  next-portfolio    running   non-root / Cloudflare Tunnel
1002  directus-cms      running   private-lan :8055
1003  cloudflared       running   outbound-only QUIC
1004  portainer-ce      running   webhook CI/CD
1005  umami-analytics   running   cookieless stats`}
          </pre>
        );
        return;

      case 'hash': {
        const payload = argStr || 'hessellund.dk';
        const hex = await sha256Hex(payload);
        appendEntry(
          trimmed,
          <div className="font-mono text-xs space-y-1">
            <p className="text-[#3b414c] dark:text-slate-400">
              SHA-256(&quot;{payload}&quot;):
            </p>
            <p className="text-[#0b4c75] dark:text-sky-300 break-all select-all">{hex}</p>
          </div>
        );
        return;
      }

      case 'b64': {
        const payload = argStr || 'hessellund.dk';
        const encoded = encodeBase64Utf8(payload);
        appendEntry(
          trimmed,
          <div className="font-mono text-xs space-y-1">
            <p className="text-[#3b414c] dark:text-slate-400">Base64(&quot;{payload}&quot;):</p>
            <p className="text-[#0b4c75] dark:text-sky-300 break-all select-all">{encoded}</p>
          </div>
        );
        return;
      }

      case 'sim': {
        const validModes: CanvasMode[] = ['traffic', 'burst', 'attack', 'deploy', 'entropy'];
        const chosen = validModes.find((m) => m === argLower);
        if (!chosen) {
          appendEntry(
            trimmed,
            <p className="text-amber-800 dark:text-amber-300 text-xs font-mono">
              Usage: sim &lt;traffic | burst | attack | deploy | entropy&gt;
            </p>
          );
          return;
        }
        onTriggerCanvas(chosen);
        appendEntry(
          trimmed,
          <p className="text-xs font-mono text-emerald-800 dark:text-emerald-400">
            3D Canvas switched to mode: {chosen}
          </p>
        );
        return;
      }

      case 'open': {
        if (!argLower) {
          appendEntry(
            trimmed,
            <p className="text-amber-800 dark:text-amber-300 text-xs font-mono">
              Usage: open &lt;contact | {projectsData.map((p) => p.slug).filter(Boolean).join(' | ')}&gt;
            </p>
          );
          return;
        }
        if (argLower === 'contact') {
          router.push('/contact');
          appendEntry(trimmed, <p className="text-xs text-[#0b4c75] dark:text-sky-400">Navigating to /contact...</p>);
          return;
        }
        if (argLower === 'specs') {
          onOpenSpecs();
          appendEntry(trimmed, <p className="text-xs text-[#0b4c75] dark:text-sky-400">Opened ZimaOS Infrastructure modal.</p>);
          return;
        }
        const match = projectsData.find((p) => p.slug?.toLowerCase() === argLower);
        if (match?.slug) {
          router.push(`/projects/${match.slug}`);
          appendEntry(trimmed, <p className="text-xs text-[#0b4c75] dark:text-sky-400">Navigating to /projects/{match.slug}...</p>);
          return;
        }
        appendEntry(trimmed, <p className="text-rose-800 dark:text-rose-400 text-xs">Route not found: &quot;{argStr}&quot;</p>);
        return;
      }

      case 'theme': {
        const nextMode =
          argLower === 'light' || argLower === 'dark' ? argLower : 'toggle';
        const active = applyTheme(nextMode);
        appendEntry(
          trimmed,
          <p className="text-xs font-mono text-[#0b4c75] dark:text-sky-400">
            Theme set to {active}.
          </p>
        );
        return;
      }

      case 'docker':
        appendEntry(
          trimmed,
          <pre className="font-mono text-xs text-[#181c24] dark:text-slate-300 bg-[#cbc5b8] dark:bg-[#0b0f19] border border-[#a69e8e] dark:border-slate-800 rounded-lg p-3 overflow-x-auto">
{`CONTAINER         IMAGE                  NETWORK              EXPOSURE
next-portfolio    vscode-portfolio       cloudflared-tunnel   HTTPS via Edge
directus-cms      directus/directus      internal-lan         LAN :8055 only
cloudflared       cloudflare/cloudflared outbound-quic        0 WAN ports
portainer-ce      portainer/portainer-ce docker-sock          Webhook CI/CD
umami-analytics   umami-software/umami   cloudflared-tunnel   Cookieless stats
jellyfin / crafty media + mc-controller  internal-lan         LAN / Zero Trust`}
          </pre>
        );
        return;

      case 'neofetch':
        appendEntry(
          trimmed,
          <div className="font-mono text-xs text-[#181c24] dark:text-slate-300 grid grid-cols-1 md:grid-cols-2 gap-4 border border-[#a69e8e] dark:border-slate-800 rounded-lg p-3 sm:p-4 bg-[#cbc5b8] dark:bg-[#0b0f19]">
            <pre className="text-[#0b4c75] dark:text-sky-400 select-none hidden md:block">
{`   _____ _             ____   _____ 
  |__  /(_)_ __ ___   / __ \\ / ____|
    / / | | '_ \` _ \\ | |  | | (___  
   / /_ | | | | | | || |  | |\\___ \\ 
  /____||_|_| |_| |_| \\____/ |_____/ `}
            </pre>
            <div className="space-y-1 tabular-nums">
              <p>
                <span className="text-[#0b4c75] dark:text-sky-400 font-semibold">mathias</span>@
                <span className="text-[#181c24] dark:text-slate-200 font-semibold">dell-optiplex-7020</span>
              </p>
              <p className="text-[#707580] dark:text-slate-600">--------------------------</p>
              <p><span className="text-[#3b414c] dark:text-slate-400">Location:</span> Odense, Denmark (SDU 3rd Sem)</p>
              <p><span className="text-[#3b414c] dark:text-slate-400">OS:</span> ZimaOS (Linux x86_64)</p>
              <p><span className="text-[#3b414c] dark:text-slate-400">CPU:</span> Intel Core i5-14500T (14C / 20T)</p>
              <p><span className="text-[#3b414c] dark:text-slate-400">Idle Power:</span> ~12W</p>
              <p><span className="text-[#3b414c] dark:text-slate-400">Stack:</span> C#, Elasticsearch, Kibana, K8s, Next.js</p>
            </div>
          </div>
        );
        return;

      case 'homelab':
        appendEntry(
          trimmed,
          <div className="space-y-2 text-[#181c24] dark:text-slate-300 text-xs">
            <p className="text-[#0b4c75] dark:text-sky-400 font-semibold font-mono">[host: dell-optiplex-7020-micro]</p>
            <p className="text-[#3b414c] dark:text-slate-400">Bare-metal containerized services running on ZimaOS at ~12W idle.</p>
            <ul className="list-disc list-inside space-y-1 font-mono">
              <li><strong>CI/CD:</strong> Git push -&gt; webhook -&gt; Portainer stack rebuild.</li>
              <li><strong>Ingress:</strong> Cloudflare Zero Trust tunnel (zero open external ports).</li>
              <li><strong>CMS:</strong> Headless Directus API synced with Next.js.</li>
            </ul>
          </div>
        );
        return;

      case 'projects':
        appendEntry(
          trimmed,
          <div className="space-y-2 text-[#181c24] dark:text-slate-300 text-xs">
            <p className="text-[#0b4c75] dark:text-sky-400 font-semibold font-mono">
              Featured Projects (click slug or run &quot;open &lt;slug&gt;&quot;):
            </p>
            {projectsData.map((p) => (
              <div key={p.id} className="border-l-2 border-[#0b4c75] dark:border-sky-500/70 pl-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-[#181c24] dark:text-white">{p.title}</span>
                  {p.slug && (
                    <button
                      type="button"
                      onClick={() => void runCommand(`open ${p.slug}`)}
                      className="font-mono text-[11px] text-[#0b4c75] dark:text-sky-400 hover:underline cursor-pointer"
                    >
                      /projects/{p.slug} -&gt;
                    </button>
                  )}
                </div>
                <p className="text-[#3b414c] dark:text-slate-400">{p.description}</p>
              </div>
            ))}
          </div>
        );
        return;

      case 'skills':
        appendEntry(
          trimmed,
          <div className="space-y-1 text-[#181c24] dark:text-slate-300 font-mono text-xs">
            <p className="text-[#0b4c75] dark:text-sky-400 font-semibold mb-1">{'// Core Technical Stack'}</p>
            <p><span className="text-[#3b414c] dark:text-slate-400">Backend &amp; Search:</span> C# / .NET, Elasticsearch, Kibana, Kubernetes, Python</p>
            <p><span className="text-[#3b414c] dark:text-slate-400">Web:</span> TypeScript, Next.js 16, React 19, Tailwind CSS v4</p>
            <p><span className="text-[#3b414c] dark:text-slate-400">Infrastructure:</span> Docker, Portainer, ZimaOS, Linux, Cloudflare</p>
            <p><span className="text-[#3b414c] dark:text-slate-400">Systems:</span> Cryptography, Hashing, Low-Power Hardware Tuning</p>
          </div>
        );
        return;

      case 'about':
        appendEntry(
          trimmed,
          <div className="text-[#181c24] dark:text-slate-300 leading-relaxed text-xs sm:text-sm space-y-1">
            <p>
              Mathias Hessellund — 3rd-semester Software Engineering student living and studying in Odense (SDU).
            </p>
            <p className="text-[#3b414c] dark:text-slate-400">
              Built a C# Search Microservice with Elasticsearch &amp; Kibana on Kubernetes, alongside TypeScript/Next.js web apps and a ~12W ZimaOS homelab.
            </p>
          </div>
        );
        return;

      case 'contact':
        appendEntry(
          trimmed,
          <div className="space-y-1 text-[#181c24] dark:text-slate-300 font-mono text-xs">
            <p className="text-[#0b4c75] dark:text-sky-400 font-semibold mb-1">{'// Contact'}</p>
            <p>
              Form:{' '}
              <button
                type="button"
                onClick={() => router.push('/contact')}
                className="text-[#0b4c75] dark:text-sky-400 underline cursor-pointer"
              >
                /contact (Discord webhook enabled)
              </button>
            </p>
            <p>
              Email:{' '}
              <a href="mailto:hello@hessellund.dk" className="text-[#0b4c75] dark:text-sky-400 underline">
                hello@hessellund.dk
              </a>
            </p>
            <p>
              GitHub:{' '}
              <a
                href="https://github.com/Math289s"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0b4c75] dark:text-sky-400 underline"
              >
                github.com/Math289s
              </a>
            </p>
          </div>
        );
        return;

      /* ---------------- EASTER EGGS ---------------- */
      case 'sudo':
        appendEntry(
          trimmed,
          <p className="font-mono text-xs text-rose-800 dark:text-rose-400">
            [sudo] password for visitor: Nice try. Containers run non-root (uid 1001). Incident reported to ZimaOS 😉
          </p>
        );
        return;

      case 'coffee':
      case 'brew':
        appendEntry(
          trimmed,
          <pre className="font-mono text-xs text-amber-800 dark:text-amber-300 leading-snug">
{`   ( (
    ) )
  ........
  |      |]   Fueling 3rd-semester SDU engineering in Odense.
  \\      /    Human idle power: ~1 espresso/hour.
   \`----'`}
          </pre>
        );
        return;

      case 'cowsay': {
        const msg = (argStr || 'Hello from SDU Odense!').slice(0, 48);
        const bar = '-'.repeat(msg.length + 2);
        appendEntry(
          trimmed,
          <pre className="font-mono text-xs text-[#181c24] dark:text-slate-200 leading-snug">
{` ${bar}
< ${msg} >
 ${bar}
        \\   ^__^
         \\  (oo)\\_______
            (__)\\       )\\/\\
                ||----w |
                ||     ||`}
          </pre>
        );
        return;
      }

      case 'matrix':
        appendEntry(
          trimmed,
          <div className="font-mono text-xs text-emerald-800 dark:text-emerald-400 space-y-1">
            <p>01001000 01000101 01010011 01010011 01000101 01001100 01001100 01010101 01001110 01000100</p>
            <p className="text-[#3b414c] dark:text-slate-400">
              Want the real cipher? Run{' '}
              <button type="button" onClick={() => void runCommand('sim entropy')} className="text-[#0b4c75] dark:text-sky-400 underline cursor-pointer">
                sim entropy
              </button>{' '}
              or{' '}
              <button type="button" onClick={() => onModeChange('hack')} className="text-emerald-800 dark:text-emerald-400 underline cursor-pointer">
                hack
              </button>.
            </p>
          </div>
        );
        return;

      case '42':
        appendEntry(
          trimmed,
          <p className="font-mono text-xs text-indigo-800 dark:text-indigo-300">
            The Answer to the Ultimate Question of Life, the Universe, and Distributed Systems.
          </p>
        );
        return;

      case 'pokedex':
      case 'pokemon':
      case 'pikachu':
      case 'gengar':
      case 'charizard':
      case 'eevee':
      case 'mewtwo':
      case 'mudkip': {
        const key =
          cmd === 'pokedex' || cmd === 'pokemon'
            ? argLower || 'mudkip'
            : cmd;
        const entry =
          POKEDEX_DB[key] ||
          Object.values(POKEDEX_DB).find((e) => e.id.replace('#', '') === key);
        if (!entry) {
          appendEntry(
            trimmed,
            <p className="font-mono text-xs text-amber-800 dark:text-amber-300">
              Available Pokédex records: {Object.keys(POKEDEX_DB).join(', ')}. (Or try &quot;wild&quot;!)
            </p>
          );
          return;
        }
        appendEntry(
          trimmed,
          <div className="font-mono text-xs p-3 rounded-lg bg-[#cbc5b8] dark:bg-[#0b0f19] border border-[#a69e8e] dark:border-slate-800 space-y-1 max-w-lg">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#0b4c75] dark:text-sky-400">
                POKÉDEX {entry.id} · {entry.name.toUpperCase()}
              </span>
              <span className="text-[11px] px-1.5 py-0.5 rounded bg-[#d8d3c7] dark:bg-slate-800 text-[#181c24] dark:text-slate-200">
                {entry.type} · HP {entry.hp}
              </span>
            </div>
            <p className="text-[#181c24] dark:text-slate-300 leading-relaxed">{entry.note}</p>
          </div>
        );
        return;
      }

      case 'wild':
      case 'encounter':
        appendEntry(trimmed, <WildEncounterCard />);
        return;

      case 'minecraft':
      case 'mc':
      case 'crafty':
        appendEntry(
          trimmed,
          <div className="font-mono text-xs p-3 rounded-lg bg-[#cbc5b8] dark:bg-[#0b0f19] border border-emerald-700/40 dark:border-emerald-500/40 space-y-1 max-w-lg">
            <p className="text-emerald-800 dark:text-emerald-400 font-semibold">
              [Crafty Controller · ZimaOS Container]
            </p>
            <p className="text-[#181c24] dark:text-slate-200">
              Biome: Odense SDU Plains · Tickrate: 20.0 TPS · Draw: ~12W
            </p>
            <p className="text-[#3b414c] dark:text-slate-400">
              Try &quot;creeper&quot;, &quot;mine&quot;, or &quot;nether 800 -320&quot; for portal math.
            </p>
          </div>
        );
        return;

      case 'creeper':
        appendEntry(
          trimmed,
          <pre className="font-mono text-xs text-emerald-800 dark:text-emerald-400 leading-tight">
{`  [][][][][][]
  []  [][]  []   Tssssss...
  [][][][][][]   Cloudflare Blast Protection IV active!
  [][]    [][]   Zero WAN ports blown open.
  []  [][]  []`}
          </pre>
        );
        return;

      case 'mine':
      case 'dig':
        appendEntry(
          trimmed,
          <div className="font-mono text-xs text-[#181c24] dark:text-slate-300 space-y-0.5">
            <p className="text-[#3b414c] dark:text-slate-400">Strip mining at Y = -59 with Efficiency V...</p>
            <p>Found: Deepslate Coal x12, Redstone Dust x24, Deepslate Iron x8</p>
            <p className="text-cyan-800 dark:text-cyan-300 font-semibold">
              +3 Diamond Ore discovered! (Avoided lava lake at Y = -54)
            </p>
          </div>
        );
        return;

      case 'nether':
      case 'overworld': {
        const x = Number(parts[1]);
        const z = Number(parts[2]);
        if (!Number.isFinite(x) || !Number.isFinite(z)) {
          appendEntry(
            trimmed,
            <p className="font-mono text-xs text-amber-800 dark:text-amber-300">
              Usage: {cmd} &lt;x&gt; &lt;z&gt; (e.g. &quot;nether 800 -320&quot; -&gt; X: 100, Z: -40)
            </p>
          );
          return;
        }
        const outX = cmd === 'nether' ? Math.floor(x / 8) : x * 8;
        const outZ = cmd === 'nether' ? Math.floor(z / 8) : z * 8;
        const targetDim = cmd === 'nether' ? 'Nether' : 'Overworld';
        appendEntry(
          trimmed,
          <p className="font-mono text-xs text-indigo-800 dark:text-indigo-300">
            Portal Link ({targetDim}): X = {outX}, Z = {outZ}
          </p>
        );
        return;
      }

      case 'civ':
      case 'turn':
      case 'gandhi': {
        const isGandhi = cmd === 'gandhi' || argLower === 'gandhi';
        appendEntry(
          trimmed,
          <div className="font-mono text-xs p-3 rounded-lg bg-[#cbc5b8] dark:bg-[#0b0f19] border border-amber-700/40 dark:border-amber-500/40 space-y-1 max-w-lg">
            <p className="text-amber-800 dark:text-amber-300 font-semibold">
              {isGandhi
                ? 'DIPLOMACY ALERT · GANDHI HAS ENTERED THE ATOMIC ERA'
                : 'TURN 420 · "Just one more turn..." (03:42 AM before SDU lecture)'}
            </p>
            <p className="text-[#181c24] dark:text-slate-200">
              City: Odense · Science +42/turn · Production +18 (i5-14500T Forge) · Maintenance: 12W
            </p>
            {isGandhi && (
              <p className="text-rose-800 dark:text-rose-400">
                Our words are backed with NUCLEAR WEAPONS (and non-root Docker containers).
              </p>
            )}
          </div>
        );
        return;
      }

      case 'stellaris':
      case 'crisis':
        appendEntry(
          trimmed,
          <div className="font-mono text-xs p-3 rounded-lg bg-[#cbc5b8] dark:bg-[#0b0f19] border border-indigo-700/40 dark:border-indigo-400/40 space-y-1 max-w-lg">
            <p className="text-indigo-800 dark:text-indigo-300 font-semibold">
              STAR EMPIRE: ODENSE TECHNOCRACY · YEAR 2404.07
            </p>
            <p className="text-[#181c24] dark:text-slate-200">
              Ethics: Fanatic Materialist · Egalitarian · Civics: Meritocracy / Masterful Crafters
            </p>
            <p className="text-[#3b414c] dark:text-slate-400">
              Alert: Unsolicited WAN Scanners detected at Hyperlane Choke — Citadel Zero Trust holding at 100%.
            </p>
          </div>
        );
        return;

      case 'wololo':
        appendEntry(
          trimmed,
          <p className="font-mono text-xs text-[#0b4c75] dark:text-sky-400">
            [Priest] Wololo! Enemy red packet converted to friendly blue telemetry packet.
          </p>
        );
        return;

      case 'history':
        appendEntry(
          trimmed,
          <div className="font-mono text-xs text-[#3b414c] dark:text-slate-400 space-y-0.5">
            {cmdHistoryList.length === 0 ? (
              <p>No prior commands.</p>
            ) : (
              [...cmdHistoryList].reverse().map((c, idx) => (
                <p key={`${idx}-${c}`}>
                  <span className="text-[#0b4c75] dark:text-sky-400 mr-2">{idx + 1}</span>
                  {c}
                </p>
              ))
            )}
          </div>
        );
        return;

      default:
        appendEntry(
          trimmed,
          <p className="text-rose-800 dark:text-rose-400 text-xs">
            Command not recognized: &quot;{trimmed}&quot;.{' '}
            <button
              type="button"
              onClick={() => void runCommand('help')}
              className="text-amber-800 dark:text-amber-300 underline font-mono cursor-pointer"
            >
              Run help
            </button>{' '}
            for available options.
          </p>
        );
    }
  };

  const runCommandRef = useRef(runCommand);
  const lastQueuedSeqRef = useRef(-1);

  useEffect(() => {
    runCommandRef.current = runCommand;
  });

  useEffect(() => {
    if (queuedCommand && queuedCommand.seq !== lastQueuedSeqRef.current) {
      lastQueuedSeqRef.current = queuedCommand.seq;
      const timer = setTimeout(() => {
        void runCommandRef.current(queuedCommand.cmd);
      }, 20);
      return () => clearTimeout(timer);
    }
  }, [queuedCommand]);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistoryList.length === 0) return;
      const nextIdx = Math.min(historyCursor + 1, cmdHistoryList.length - 1);
      setHistoryCursor(nextIdx);
      setInput(cmdHistoryList[nextIdx]);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyCursor <= 0) {
        setHistoryCursor(-1);
        setInput('');
      } else {
        const nextIdx = historyCursor - 1;
        setHistoryCursor(nextIdx);
        setInput(cmdHistoryList[nextIdx]);
      }
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const raw = input;
      const parts = raw.split(/\s+/);

      if (parts.length <= 1) {
        const prefix = (parts[0] || '').toLowerCase();
        const matches = BASE_COMMANDS.filter((c) => c.startsWith(prefix));
        if (matches.length === 1) {
          setInput(`${matches[0]} `);
          setTabHint('');
        } else if (matches.length > 1) {
          setTabHint(matches.join('  '));
        }
        return;
      }

      const first = parts[0].toLowerCase();
      const argPrefix = (parts[1] || '').toLowerCase();
      let pool: string[] = [];

      if (first === 'cat') pool = Object.keys(VIRTUAL_FILES);
      else if (first === 'open') {
        pool = [
          'contact',
          'specs',
          ...projectsData.map((p) => p.slug).filter((s): s is string => Boolean(s)),
        ];
      } else if (first === 'sim') {
        pool = ['traffic', 'burst', 'attack', 'deploy', 'entropy'];
      } else if (first === 'theme') {
        pool = ['light', 'dark'];
      } else if (first === 'curl') {
        pool = ['/llms.txt', '/sitemap.xml', '/robots.txt', '/contact'];
      } else if (first === 'ping') {
        pool = ['hessellund.dk', 'cloudflare.com', '192.168.0.195'];
      } else if (first === 'pokedex' || first === 'pokemon') {
        pool = Object.keys(POKEDEX_DB);
      }

      const matches = pool.filter((item) => item.toLowerCase().startsWith(argPrefix));
      if (matches.length === 1) {
        setInput(`${first} ${matches[0]}`);
        setTabHint('');
      } else if (matches.length > 1) {
        setTabHint(matches.join('  '));
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="region"
      aria-label="Interactive developer terminal"
      className="fixed bottom-7 left-0 right-0 z-40 bg-[#d8d3c7]/96 dark:bg-[#0d1320]/96 border-t border-[#a69e8e] dark:border-slate-800 backdrop-blur-xl shadow-2xl animate-slideUp"
    >
      <div
        className={`max-w-6xl mx-auto p-3 sm:p-4 flex flex-col transition-all ${
          expanded ? 'h-[82vh]' : 'h-[70vh] sm:h-[26rem]'
        }`}
      >
        <div className="flex items-center justify-between pb-2.5 border-b border-[#a69e8e] dark:border-slate-800 mb-2.5 text-xs font-mono gap-2">
          <div className="flex items-center gap-2 shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 inline-block" aria-hidden="true" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 inline-block" aria-hidden="true" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block" aria-hidden="true" />
            <span className="ml-1.5 text-[#3b414c] dark:text-slate-400 hidden sm:inline">
              {mode === 'snake'
                ? 'game: retro-snake'
                : mode === 'hack'
                ? 'game: cyber-decryptor'
                : 'mathias@zimaos:~/hessellund.dk'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto">
            {mode !== 'cli' ? (
              <button
                type="button"
                onClick={() => onModeChange('cli')}
                className="px-2.5 py-1 rounded bg-[#cbc5b8] dark:bg-slate-800 hover:bg-[#c1baa9] dark:hover:bg-slate-700 border border-[#a69e8e] dark:border-slate-700 text-[11px] text-[#181c24] dark:text-white font-semibold cursor-pointer transition-colors"
              >
                &lt;- Back to CLI
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onModeChange('snake')}
                  className="px-2 py-0.5 rounded bg-emerald-200/60 dark:bg-emerald-950/70 border border-emerald-500/40 dark:border-emerald-500/30 text-[11px] text-emerald-900 dark:text-emerald-300 font-semibold cursor-pointer transition-colors"
                >
                  snake
                </button>
                <button
                  type="button"
                  onClick={() => onModeChange('hack')}
                  className="px-2 py-0.5 rounded bg-sky-200/60 dark:bg-sky-950/70 border border-sky-600/30 dark:border-sky-500/30 text-[11px] text-[#0b4c75] dark:text-sky-300 font-semibold cursor-pointer transition-colors"
                >
                  hack
                </button>
                <div className="hidden md:flex items-center gap-1.5">
                  {['tree', 'top', 'sim attack', 'coffee', 'clear'].map((c) => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => void runCommand(c)}
                      className="px-2 py-0.5 rounded bg-[#cbc5b8] dark:bg-slate-900 border border-[#a69e8e] dark:border-slate-800 hover:border-[#0b4c75] dark:hover:border-sky-500/40 text-[11px] text-[#181c24] dark:text-slate-300 transition-colors cursor-pointer"
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-label={expanded ? 'Restore terminal height' : 'Expand terminal height'}
              title={expanded ? 'Restore height' : 'Expand height'}
              className="text-[#3b414c] dark:text-slate-400 hover:text-[#181c24] dark:hover:text-white text-xs px-2 py-0.5 rounded hover:bg-[#c1baa9] dark:hover:bg-slate-800 cursor-pointer"
            >
              {expanded ? '⤓' : '⤢'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close terminal"
              className="text-[#3b414c] dark:text-slate-400 hover:text-[#181c24] dark:hover:text-white text-sm px-2 py-0.5 rounded hover:bg-[#c1baa9] dark:hover:bg-slate-800 cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {mode === 'snake' && (
          <div className="flex-1 overflow-y-auto">
            <TerminalSnake onExit={() => onModeChange('cli')} />
          </div>
        )}

        {mode === 'hack' && (
          <div className="flex-1 overflow-y-auto">
            <CyberHack onExit={() => onModeChange('cli')} />
          </div>
        )}

        {mode === 'cli' && (
          <>
            <div aria-live="polite" className="flex-1 overflow-y-auto font-mono text-xs md:text-sm space-y-3 pr-2 scrollbar-thin">
              {entries.map((item) => (
                <div key={item.id} className="space-y-1">
                  <div className="flex items-center gap-2 text-[#3b414c] dark:text-slate-400">
                    <span className="text-emerald-800 dark:text-emerald-400">mathias@zimaos:~$</span>
                    <span className="text-[#181c24] dark:text-white font-semibold">{item.command}</span>
                  </div>
                  <div className="pl-4">{item.output}</div>
                </div>
              ))}
              <div ref={endRef} />
            </div>

            {tabHint && (
              <div className="px-2 py-1 text-[11px] font-mono text-[#0b4c75] dark:text-sky-400 border-t border-[#a69e8e]/50 dark:border-slate-800/70 truncate">
                matches: {tabHint}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void runCommand(input);
              }}
              className="pt-2.5 border-t border-[#a69e8e] dark:border-slate-800 flex items-center gap-2 font-mono text-xs md:text-sm"
            >
              <label htmlFor="cli-input" className="sr-only">
                Terminal command input
              </label>
              <span className="text-emerald-800 dark:text-emerald-400 select-none" aria-hidden="true">
                mathias@zimaos:~$
              </span>
              <input
                id="cli-input"
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  setTabHint('');
                }}
                onKeyDown={handleInputKeyDown}
                placeholder="try: help, tree, hash sdu, curl /llms.txt, cowsay hi (Tab / ↑↓)"
                className="flex-1 bg-transparent border-none outline-none text-[#181c24] dark:text-white text-base sm:text-sm placeholder-[#636873] dark:placeholder-slate-500"
              />
              <button
                type="submit"
                className="px-3 py-1 rounded bg-[#181c24] hover:bg-[#2c3340] text-[#d8d3c7] dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 text-xs font-semibold cursor-pointer"
              >
                Run
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

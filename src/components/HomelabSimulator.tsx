'use client';

import React, { useState, useEffect, useRef } from 'react';

export type SimScenario = 'idle' | 'http' | 'deploy' | 'probe';

interface ContainerInfo {
  id: string;
  name: string;
  role: string;
  network: string;
  exposure: string;
  notes: string;
}

const CONTAINERS: ContainerInfo[] = [
  {
    id: 'next',
    name: 'next-portfolio',
    role: 'Next.js 16 Standalone SSR + React 19',
    network: 'bridge -> cloudflared',
    exposure: 'Tunnel only (port 3000 internal)',
    notes: 'Runs as non-root user nextjs (uid 1001) with strict CSP and 60s ISR caching.',
  },
  {
    id: 'directus',
    name: 'directus-cms',
    role: 'Headless CMS & Structured API',
    network: 'internal-lan only',
    exposure: 'Private LAN (:8055), 0 public access',
    notes: 'Queried server-side by Next.js with a 1.5s AbortController guard and static fallback.',
  },
  {
    id: 'cloudflared',
    name: 'cloudflared',
    role: 'Cloudflare Zero Trust Daemon',
    network: 'outbound QUIC/TLS 1.3',
    exposure: '0 inbound router ports open',
    notes: 'Establishes outbound-only encrypted tunnels from the OptiPlex to Cloudflare Edge.',
  },
  {
    id: 'portainer',
    name: 'portainer-ce',
    role: 'Container Orchestration & Webhooks',
    network: 'docker.sock + LAN',
    exposure: 'LAN admin + signed webhook trigger',
    notes: 'Receives Git push webhooks to pull, rebuild, and swap updated compose stacks.',
  },
  {
    id: 'umami',
    name: 'umami-analytics',
    role: 'Cookieless GDPR Web Analytics',
    network: 'bridge -> cloudflared',
    exposure: 'stats.hessellund.dk via tunnel',
    notes: 'Self-hosted privacy-preserving metrics with zero cookies or third-party trackers.',
  },
  {
    id: 'jellyfin',
    name: 'jellyfin + crafty',
    role: 'Media Server & Minecraft Panel',
    network: 'host / LAN bridge',
    exposure: 'Family LAN + Zero Trust ACL',
    notes: 'Hardware-accelerated QuickSync on i5-14500T without sacrificing idle ~12W draw.',
  },
];

interface ScenarioConfig {
  label: string;
  badge: string;
  watts: string;
  latency: string;
  summary: string;
  edgeActive: boolean;
  tunnelActive: boolean;
  tunnelBlocked: boolean;
  hostActive: boolean;
  cmsActive: boolean;
  logs: string[];
}

const SCENARIOS: Record<SimScenario, ScenarioConfig> = {
  idle: {
    label: 'Idle Baseline',
    badge: 'STEADY STATE',
    watts: '11.8 W',
    latency: '—',
    summary: 'C-states active on Intel i5-14500T. All 6 container stacks healthy with zero inbound router ports.',
    edgeActive: false,
    tunnelActive: false,
    tunnelBlocked: false,
    hostActive: true,
    cmsActive: false,
    logs: [
      '[sys] dell-optiplex-7020 cpu=i5-14500T governor=powersave draw=11.8W',
      '[net] cloudflared tunnel=connected rx=0.2KB/s tx=0.3KB/s',
      '[cms] directus-cms status=healthy exposure=lan-only',
    ],
  },
  http: {
    label: 'Simulate HTTPS Request',
    badge: 'TLS 1.3 -> ISR',
    watts: '13.4 W',
    latency: '18 ms',
    summary: 'Visitor hits Cloudflare Edge -> encrypted tunnel -> Next.js 16 container -> Directus LAN sync.',
    edgeActive: true,
    tunnelActive: true,
    tunnelBlocked: false,
    hostActive: true,
    cmsActive: true,
    logs: [
      '[edge] GET https://hessellund.dk/ (TLS 1.3 terminated at Cloudflare)',
      '[tunnel] forwarded over outbound QUIC tunnel -> next-portfolio:3000',
      '[ssr] revalidate cache hit + Directus LAN check (18ms) -> 200 OK',
    ],
  },
  deploy: {
    label: 'Trigger Git Deploy',
    badge: 'CI/CD REBUILD',
    watts: '24.6 W',
    latency: '4.2 s',
    summary: 'Git push triggers Portainer webhook -> standalone Next.js Docker build -> zero-downtime container swap.',
    edgeActive: true,
    tunnelActive: true,
    tunnelBlocked: false,
    hostActive: true,
    cmsActive: false,
    logs: [
      '[git] push main -> POST webhook -> portainer-ce',
      '[build] docker build --target runner (user=nextjs uid=1001) draw=24.6W',
      '[swap] next-portfolio healthy -> traffic routed -> settling to ~12W',
    ],
  },
  probe: {
    label: 'Run WAN Port Probe',
    badge: '0 PORTS OPEN',
    watts: '11.9 W',
    latency: 'DROP',
    summary: 'External scanner probes TCP 22, 80, 443, 8055 against home IP. Router drops every packet silently.',
    edgeActive: false,
    tunnelActive: false,
    tunnelBlocked: true,
    hostActive: true,
    cmsActive: false,
    logs: [
      '[probe] SYN -> home-wan:22,80,443,8055 (unsolicited inbound)',
      '[fw] 0 port-forwarding rules matched -> packets dropped at gateway',
      '[sec] residential IP masked; Directus LAN unreachable externally',
    ],
  },
};

export default function HomelabSimulator({
  externalScenario,
}: {
  externalScenario?: { id: SimScenario; seq: number } | null;
}) {
  const [scenario, setScenario] = useState<SimScenario>('http');
  const [selectedContainerId, setSelectedContainerId] = useState<string>('next');
  const activeScenario = SCENARIOS[scenario];
  const selectedContainer =
    CONTAINERS.find((c) => c.id === selectedContainerId) ?? CONTAINERS[0];

  const lastSeqRef = useRef<number>(-1);
  useEffect(() => {
    if (externalScenario && externalScenario.seq !== lastSeqRef.current) {
      lastSeqRef.current = externalScenario.seq;
      const timer = setTimeout(() => {
        setScenario(externalScenario.id);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [externalScenario]);

  return (
    <div className="rounded-2xl border border-[#b8b1a3] dark:border-slate-800 bg-[#e3dfd5] dark:bg-[#111827]/95 overflow-hidden shadow-sm dark:shadow-xl dark:shadow-black/30">
      {/* Top Bar */}
      <div className="px-5 py-3.5 border-b border-[#b8b1a3] dark:border-slate-800 bg-[#cfc9bc] dark:bg-[#0d1320] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#1f242d] text-[#e3dfd5] dark:bg-sky-500/20 dark:text-sky-300 font-semibold">
            LIVE TOPOLOGY SIMULATOR
          </span>
          <span className="text-xs text-[#4b515c] dark:text-slate-400 hidden sm:inline">
            Interactive model of how my ZimaOS homelab serves hessellund.dk
          </span>
        </div>

        <div className="flex items-center gap-4 font-mono text-xs tabular-nums">
          <span className="text-[#1f242d] dark:text-slate-200">
            DRAW: <strong className="text-[#0e5a8a] dark:text-sky-400">{activeScenario.watts}</strong>
          </span>
          <span className="text-[#1f242d] dark:text-slate-200">
            RESP: <strong className="text-indigo-800 dark:text-indigo-300">{activeScenario.latency}</strong>
          </span>
        </div>
      </div>

      {/* Scenario Controls */}
      <div className="px-5 py-3 border-b border-[#b8b1a3] dark:border-slate-800 flex flex-wrap items-center gap-2 bg-[#d8d3c8]/60 dark:bg-[#0b0f19]/60">
        <span className="font-mono text-[11px] uppercase text-[#4b515c] dark:text-slate-400 mr-1">
          Simulate:
        </span>
        {(['http', 'deploy', 'probe', 'idle'] as const).map((key) => {
          const active = scenario === key;
          const isProbe = key === 'probe';
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() => setScenario(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                active
                  ? isProbe
                    ? 'bg-rose-800 text-rose-50 dark:bg-rose-500/20 dark:text-rose-300 border border-rose-800 dark:border-rose-400/50'
                    : 'bg-[#1f242d] text-[#e3dfd5] dark:bg-sky-500/20 dark:text-sky-300 border border-[#1f242d] dark:border-sky-400/50'
                  : 'bg-[#e3dfd5] dark:bg-slate-900 border border-[#b8b1a3] dark:border-slate-800 text-[#1f242d] dark:text-slate-300 hover:bg-[#cfc9bc] dark:hover:bg-slate-800'
              }`}
            >
              {SCENARIOS[key].label}
            </button>
          );
        })}
      </div>

      {/* Interactive SVG Packet Flow Diagram */}
      <div className="p-5 sm:p-6 space-y-6">
        <div className="rounded-xl border border-[#b8b1a3] dark:border-slate-800 bg-[#d8d3c8] dark:bg-[#0b0f19] p-4 sm:p-6 overflow-x-auto">
          <div className="min-w-[600px] grid grid-cols-11 items-center gap-2 text-center font-mono">
            {/* Node 1: Visitor / Scanner */}
            <div className="col-span-2 p-3 rounded-xl border border-[#b8b1a3] dark:border-slate-700 bg-[#e3dfd5] dark:bg-[#111827]">
              <p className="text-[10px] uppercase text-[#4b515c] dark:text-slate-400">Client</p>
              <p className="text-xs font-semibold text-[#1f242d] dark:text-white mt-0.5">
                {scenario === 'probe' ? 'WAN Scanner' : scenario === 'deploy' ? 'GitHub Push' : 'Browser / Agent'}
              </p>
            </div>

            {/* Link 1 -> 2 */}
            <div className="col-span-1 flex items-center justify-center">
              <svg viewBox="0 0 60 16" className="w-full h-4" aria-hidden="true">
                <line
                  x1="2"
                  y1="8"
                  x2="58"
                  y2="8"
                  stroke="currentColor"
                  strokeWidth="2"
                  className={
                    activeScenario.tunnelBlocked
                      ? 'text-rose-600 dark:text-rose-400 animate-packet'
                      : activeScenario.edgeActive
                      ? 'text-[#0e5a8a] dark:text-sky-400 animate-packet'
                      : 'text-[#9a9385] dark:text-slate-700'
                  }
                />
              </svg>
            </div>

            {/* Node 2: Cloudflare Edge / Gateway */}
            <div
              className={`col-span-2 p-3 rounded-xl border transition-colors ${
                activeScenario.tunnelBlocked
                  ? 'border-rose-600/60 bg-rose-200/40 dark:border-rose-500/50 dark:bg-rose-950/30'
                  : activeScenario.edgeActive
                  ? 'border-[#0e5a8a] dark:border-sky-400/60 bg-[#cfc9bc] dark:bg-sky-950/25'
                  : 'border-[#b8b1a3] dark:border-slate-700 bg-[#e3dfd5] dark:bg-[#111827]'
              }`}
            >
              <p className="text-[10px] uppercase text-[#4b515c] dark:text-slate-400">
                {activeScenario.tunnelBlocked ? 'Home Gateway' : 'Edge Tunnel'}
              </p>
              <p className="text-xs font-semibold text-[#1f242d] dark:text-white mt-0.5">
                {activeScenario.tunnelBlocked ? 'Dropped (0 Ports)' : 'Cloudflare Zero Trust'}
              </p>
            </div>

            {/* Link 2 -> 3 */}
            <div className="col-span-1 flex items-center justify-center">
              <svg viewBox="0 0 60 16" className="w-full h-4" aria-hidden="true">
                <line
                  x1="2"
                  y1="8"
                  x2="58"
                  y2="8"
                  stroke="currentColor"
                  strokeWidth="2"
                  className={
                    activeScenario.tunnelBlocked
                      ? 'text-rose-500/40 dark:text-rose-900'
                      : activeScenario.tunnelActive
                      ? 'text-indigo-700 dark:text-indigo-400 animate-packet'
                      : 'text-[#9a9385] dark:text-slate-700'
                  }
                />
              </svg>
            </div>

            {/* Node 3: OptiPlex Host */}
            <div
              className={`col-span-2 p-3 rounded-xl border transition-colors ${
                activeScenario.hostActive
                  ? 'border-[#0e5a8a]/50 dark:border-sky-500/40 bg-[#e3dfd5] dark:bg-[#111827]'
                  : 'border-[#b8b1a3] dark:border-slate-700 bg-[#e3dfd5] dark:bg-[#111827]'
              }`}
            >
              <p className="text-[10px] uppercase text-[#0e5a8a] dark:text-sky-400">ZimaOS Host</p>
              <p className="text-xs font-semibold text-[#1f242d] dark:text-white mt-0.5">
                OptiPlex 7020
              </p>
            </div>

            {/* Link 3 -> 4 */}
            <div className="col-span-1 flex items-center justify-center">
              <svg viewBox="0 0 60 16" className="w-full h-4" aria-hidden="true">
                <line
                  x1="2"
                  y1="8"
                  x2="58"
                  y2="8"
                  stroke="currentColor"
                  strokeWidth="2"
                  className={
                    activeScenario.cmsActive || scenario === 'deploy'
                      ? 'text-emerald-700 dark:text-emerald-400 animate-packet'
                      : 'text-[#9a9385] dark:text-slate-700'
                  }
                />
              </svg>
            </div>

            {/* Node 4: Internal LAN Stack */}
            <div
              className={`col-span-2 p-3 rounded-xl border transition-colors ${
                activeScenario.cmsActive || scenario === 'deploy'
                  ? 'border-emerald-700/50 dark:border-emerald-400/50 bg-[#cfc9bc] dark:bg-emerald-950/20'
                  : 'border-[#b8b1a3] dark:border-slate-700 bg-[#e3dfd5] dark:bg-[#111827]'
              }`}
            >
              <p className="text-[10px] uppercase text-[#4b515c] dark:text-slate-400">Private LAN</p>
              <p className="text-xs font-semibold text-[#1f242d] dark:text-white mt-0.5">
                {scenario === 'deploy' ? 'Portainer CI/CD' : 'Directus + Docker'}
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs text-[#4b515c] dark:text-slate-300 text-center">
            <span className="font-mono font-semibold text-[#0e5a8a] dark:text-sky-400 mr-2">
              [{activeScenario.badge}]
            </span>
            {activeScenario.summary}
          </p>
        </div>

        {/* Lower Split: Container Inspector + Packet Event Log */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Clickable Containers */}
          <div className="lg:col-span-7 rounded-xl border border-[#b8b1a3] dark:border-slate-800 bg-[#d8d3c8]/70 dark:bg-[#0d1320] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase text-[#4b515c] dark:text-slate-400">
                Running Containers (click to inspect)
              </span>
              <span className="font-mono text-[11px] text-[#0e5a8a] dark:text-sky-400">
                6 stacks
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CONTAINERS.map((container) => {
                const active = container.id === selectedContainer.id;
                return (
                  <button
                    key={container.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedContainerId(container.id)}
                    className={`px-2.5 py-1 rounded-md font-mono text-xs border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1f242d] text-[#e3dfd5] border-[#1f242d] dark:bg-sky-500/20 dark:border-sky-400/50 dark:text-sky-300'
                        : 'bg-[#e3dfd5] dark:bg-slate-900 border-[#b8b1a3] dark:border-slate-800 text-[#1f242d] dark:text-slate-300 hover:bg-[#cfc9bc] dark:hover:bg-slate-800'
                    }`}
                  >
                    {container.name}
                  </button>
                );
              })}
            </div>

            <div className="p-3.5 rounded-lg bg-[#e3dfd5] dark:bg-[#111827] border border-[#b8b1a3] dark:border-slate-800 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[#1f242d] dark:text-white">
                  {selectedContainer.name}
                </span>
                <span className="font-mono text-[11px] text-[#0e5a8a] dark:text-sky-400">
                  {selectedContainer.exposure}
                </span>
              </div>
              <p className="text-xs font-medium text-[#1f242d] dark:text-slate-200">
                {selectedContainer.role}
              </p>
              <p className="text-xs text-[#4b515c] dark:text-slate-400 leading-relaxed">
                {selectedContainer.notes}
              </p>
            </div>
          </div>

          {/* Live Event Stream */}
          <div className="lg:col-span-5 rounded-xl border border-[#b8b1a3] dark:border-slate-800 bg-[#d8d3c8]/70 dark:bg-[#0d1320] p-4 flex flex-col justify-between space-y-3 font-mono">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase text-[#4b515c] dark:text-slate-400">
                Telemetry Log
              </span>
              <span className="text-[11px] text-indigo-800 dark:text-indigo-400">
                {scenario}.trace
              </span>
            </div>

            <div className="space-y-2 text-xs leading-relaxed">
              {activeScenario.logs.map((line) => (
                <p
                  key={line}
                  className="p-2 rounded bg-[#e3dfd5] dark:bg-[#111827] border border-[#b8b1a3]/80 dark:border-slate-800 text-[#1f242d] dark:text-slate-300 break-words"
                >
                  {line}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

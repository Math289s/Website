'use client';

import React, { useState, useEffect, useRef } from 'react';

/* =========================================================================
   1. INTERACTIVE HOMELAB REQUEST FLOW EXPLORER
   ========================================================================= */

interface ArchNode {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  role: string;
  security: string;
  detail: string;
  specs: Array<{ label: string; value: string }>;
}

const ARCH_NODES: ArchNode[] = [
  {
    id: 'edge',
    step: '01',
    title: 'Cloudflare Zero Trust',
    subtitle: 'Encrypted Edge Tunnel',
    role: 'Terminates TLS at the edge and routes traffic into the home network over an outbound-only cloudflared tunnel.',
    security: 'Zero open inbound ports on the home router; residential IP stays hidden behind Cloudflare edge.',
    detail:
      'Instead of exposing ports 80/443 via dynamic DNS and port forwarding, the server initiates an outbound encrypted tunnel to Cloudflare.',
    specs: [
      { label: 'Inbound Ports', value: '0 exposed' },
      { label: 'Transport', value: 'QUIC / TLS 1.3' },
      { label: 'DNS & WAF', value: 'Cloudflare Edge' },
    ],
  },
  {
    id: 'nextjs',
    step: '02',
    title: 'Next.js 16 Runtime',
    subtitle: 'Standalone SSR Container',
    role: 'Serves React Server Components, security headers, SEO metadata, and the interactive client workbench.',
    security: 'Non-root node:20-slim container with strict CSP, frame-ancestors none, and sanitized CMS links.',
    detail:
      'Built with output: standalone and Turbopack so only the minimal server trace runs in production inside Docker.',
    specs: [
      { label: 'Framework', value: 'Next.js 16 + React 19' },
      { label: 'Runtime User', value: 'nextjs (uid 1001)' },
      { label: 'Rendering', value: 'RSC + Client Islands' },
    ],
  },
  {
    id: 'directus',
    step: '03',
    title: 'Directus Headless CMS',
    subtitle: 'Internal API & Fallback',
    role: 'Stores project entries and metadata over the internal LAN so content updates need no code redeploy.',
    security: 'Bound strictly to private LAN/Docker network; unreachable from the public internet.',
    detail:
      'Requests use an AbortController 1.5s timeout with 60s ISR caching and fall back gracefully to local seed data if Directus is offline.',
    specs: [
      { label: 'Timeout Guard', value: '1,500ms abort' },
      { label: 'Exposure', value: 'Private LAN only' },
      { label: 'Resilience', value: '60s ISR + fallback' },
    ],
  },
  {
    id: 'hardware',
    step: '04',
    title: 'Dell OptiPlex 7020 Micro',
    subtitle: 'ZimaOS Bare-Metal Host',
    role: 'Runs containerized services 24/7 including Portainer webhooks, Jellyfin, Crafty, and Umami analytics.',
    security: 'Container isolation per service, automated Git-push -> webhook -> Portainer stack rebuilds.',
    detail:
      'Tuned C-states and a 35W-TDP Intel Core i5-14500T keep continuous idle draw around ~12W while retaining 20 threads for burst builds.',
    specs: [
      { label: 'CPU', value: 'i5-14500T (14C/20T)' },
      { label: 'Idle Draw', value: '~12W measured' },
      { label: 'CI/CD', value: 'Portainer Webhook' },
    ],
  },
];

export function ArchitectureExplorer() {
  const [selectedId, setSelectedId] = useState<string>('edge');
  const activeNode = ARCH_NODES.find((n) => n.id === selectedId) ?? ARCH_NODES[0];

  return (
    <div className="rounded-xl border border-[#a69e8e] dark:border-slate-800 bg-[#d8d3c7] dark:bg-[#111827]/90 overflow-hidden">
      <div className="px-5 py-3.5 border-b border-[#a69e8e] dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-[#c1baa9] dark:bg-[#0d1320]">
        <div>
          <h3 className="text-sm font-semibold text-[#181c24] dark:text-white">
            Request &amp; Deployment Flow
          </h3>
          <p className="text-xs text-[#3b414c] dark:text-slate-400">
            Select any layer to inspect how hessellund.dk is served from home hardware.
          </p>
        </div>
        <span className="font-mono text-[11px] text-indigo-800 dark:text-indigo-400">
          4-stage topology
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div
          role="tablist"
          aria-label="Architecture layers"
          aria-orientation="vertical"
          className="lg:col-span-5 divide-y divide-[#a69e8e] dark:divide-slate-800 border-b lg:border-b-0 lg:border-r border-[#a69e8e] dark:border-slate-800"
        >
          {ARCH_NODES.map((node, idx) => {
            const isSelected = node.id === activeNode.id;
            return (
              <button
                key={node.id}
                id={`arch-tab-${node.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`arch-panel-${node.id}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setSelectedId(node.id)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                    e.preventDefault();
                    const next = ARCH_NODES[(idx + 1) % ARCH_NODES.length];
                    setSelectedId(next.id);
                    document.getElementById(`arch-tab-${next.id}`)?.focus();
                  } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                    e.preventDefault();
                    const prev = ARCH_NODES[(idx - 1 + ARCH_NODES.length) % ARCH_NODES.length];
                    setSelectedId(prev.id);
                    document.getElementById(`arch-tab-${prev.id}`)?.focus();
                  }
                }}
                className={`w-full text-left px-5 py-4 transition-colors cursor-pointer flex items-start gap-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500 ${
                  isSelected
                    ? 'bg-[#c1baa9] dark:bg-slate-800/70 text-[#181c24] dark:text-white'
                    : 'bg-transparent hover:bg-[#cbc5b8] dark:hover:bg-slate-800/30 text-[#181c24] dark:text-slate-300'
                }`}
              >
                <span
                  className={`font-mono text-xs mt-0.5 px-1.5 py-0.5 rounded border ${
                    isSelected
                      ? 'border-[#0b4c75]/50 dark:border-sky-400/50 bg-[#0b4c75]/10 text-[#0b4c75] dark:text-sky-300'
                      : 'border-[#a69e8e] dark:border-slate-700 bg-[#cbc5b8] dark:bg-[#0d1320] text-[#3b414c] dark:text-slate-400'
                  }`}
                >
                  {node.step}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium truncate">{node.title}</span>
                    {isSelected && (
                      <span className="font-mono text-[11px] text-[#0b4c75] dark:text-sky-400 shrink-0" aria-hidden="true">
                        -&gt;
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#3b414c] dark:text-slate-400 mt-0.5 truncate">
                    {node.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div
          id={`arch-panel-${activeNode.id}`}
          role="tabpanel"
          aria-labelledby={`arch-tab-${activeNode.id}`}
          className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-6"
        >
          <div className="space-y-4">
            <span className="font-mono text-xs text-[#0b4c75] dark:text-sky-400 block">
              STAGE {activeNode.step} · {activeNode.subtitle.toUpperCase()}
            </span>

            <h4 className="text-lg font-semibold text-[#181c24] dark:text-white">
              {activeNode.title}
            </h4>
            <p className="text-sm text-[#181c24] dark:text-slate-300 leading-relaxed">
              {activeNode.role}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="p-3.5 rounded-lg bg-[#cbc5b8] dark:bg-[#0d1320] border border-[#a69e8e] dark:border-slate-800">
                <p className="font-mono text-[11px] uppercase text-indigo-800 dark:text-indigo-400 mb-1">
                  Security Boundary
                </p>
                <p className="text-xs text-[#181c24] dark:text-slate-300 leading-relaxed">
                  {activeNode.security}
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-[#cbc5b8] dark:bg-[#0d1320] border border-[#a69e8e] dark:border-slate-800">
                <p className="font-mono text-[11px] uppercase text-[#0b4c75] dark:text-sky-400 mb-1">
                  Design Note
                </p>
                <p className="text-xs text-[#181c24] dark:text-slate-300 leading-relaxed">
                  {activeNode.detail}
                </p>
              </div>
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-3 pt-4 border-t border-[#a69e8e] dark:border-slate-800">
            {activeNode.specs.map((spec) => (
              <div key={spec.label}>
                <dt className="font-mono text-[11px] text-[#3b414c] dark:text-slate-400">
                  {spec.label}
                </dt>
                <dd className="text-xs font-medium text-[#181c24] dark:text-white mt-0.5 tabular-nums">
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   2. WEB CRYPTO HASH & AVALANCHE LAB
   ========================================================================= */

type HashAlgo = 'SHA-256' | 'SHA-384' | 'SHA-512';

async function computeDigestHex(input: string, algo: HashAlgo): Promise<string> {
  const encoded = new TextEncoder().encode(input);
  const buffer = await window.crypto.subtle.digest(algo, encoded);
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function CryptoHashLab() {
  const [input, setInput] = useState('hessellund.dk');
  const [algo, setAlgo] = useState<HashAlgo>('SHA-256');
  const [digest, setDigest] = useState<string>('');
  const [compareDigest, setCompareDigest] = useState<string>('');
  const [showAvalanche, setShowAvalanche] = useState(true);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (typeof window === 'undefined' || !window.crypto?.subtle) return;
      try {
        const mainHex = await computeDigestHex(input, algo);
        const variantInput = input.length > 0 ? `${input}!` : '!';
        const variantHex = await computeDigestHex(variantInput, algo);
        if (!cancelled) {
          setDigest(mainHex);
          setCompareDigest(variantHex);
        }
      } catch {
        if (!cancelled) {
          setDigest('Web Crypto API unavailable in this browser context.');
          setCompareDigest('');
        }
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [input, algo]);

  const handleCopyDigest = async () => {
    if (!digest) return;
    if (copyTimer.current) clearTimeout(copyTimer.current);
    try {
      await navigator.clipboard.writeText(digest);
      setCopied(true);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  let diffCount = 0;
  if (digest && compareDigest && digest.length === compareDigest.length) {
    for (let i = 0; i < digest.length; i++) {
      if (digest[i] !== compareDigest[i]) diffCount++;
    }
  }
  const diffPercent =
    digest.length > 0 ? Math.round((diffCount / digest.length) * 100) : 0;

  return (
    <div className="rounded-xl border border-[#a69e8e] dark:border-slate-800 bg-[#d8d3c7] dark:bg-[#111827]/90 overflow-hidden">
      <div className="px-5 py-3.5 border-b border-[#a69e8e] dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-[#c1baa9] dark:bg-[#0d1320]">
        <div>
          <h3 className="text-sm font-semibold text-[#181c24] dark:text-white">
            Cryptographic Digest Playground
          </h3>
          <p className="text-xs text-[#3b414c] dark:text-slate-400">
            Client-side Web Crypto API (<code className="font-mono text-[#181c24] dark:text-slate-200">crypto.subtle.digest</code>) — zero server calls.
          </p>
        </div>

        <div
          role="group"
          aria-label="Hash algorithm"
          className="inline-flex gap-1 p-1 rounded-lg bg-[#d8d3c7] dark:bg-[#0b0f19] border border-[#a69e8e] dark:border-slate-800"
        >
          {(['SHA-256', 'SHA-384', 'SHA-512'] as const).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={algo === item}
              onClick={() => setAlgo(item)}
              className={`px-2.5 py-1 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                algo === item
                  ? 'bg-[#181c24] text-[#d8d3c7] dark:bg-sky-500/20 dark:text-sky-300 border border-[#181c24] dark:border-sky-400/40'
                  : 'text-[#3b414c] dark:text-slate-400 hover:text-[#181c24] dark:hover:text-white border border-transparent'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label htmlFor="hash-input" className="block font-mono text-[11px] text-[#3b414c] dark:text-slate-400 mb-1.5">
              INPUT PAYLOAD
            </label>
            <input
              id="hash-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type any string to hash..."
              className="w-full px-3.5 py-2 rounded-lg bg-[#cbc5b8] dark:bg-[#0d1320] border border-[#a69e8e] dark:border-slate-800 focus:border-[#0b4c75] dark:focus:border-sky-400 focus:outline-none text-sm font-mono text-[#181c24] dark:text-white placeholder-[#636873] dark:placeholder-slate-500"
            />
          </div>

          <div className="flex items-end gap-1.5">
            {['hessellund.dk', 'ZimaOS-12W', 'SDU'].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setInput(preset)}
                className="px-2.5 py-2 rounded-lg bg-[#cbc5b8] dark:bg-[#0d1320] hover:bg-[#c1baa9] dark:hover:bg-slate-800 border border-[#a69e8e] dark:border-slate-800 text-xs font-mono text-[#181c24] dark:text-slate-300 transition-colors cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-[#cbc5b8] dark:bg-[#0d1320] border border-[#a69e8e] dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] text-indigo-800 dark:text-indigo-400">
              {algo} HEX DIGEST ({digest.length * 4} bits)
            </span>
            <button
              type="button"
              onClick={handleCopyDigest}
              className="text-[11px] font-mono text-[#0b4c75] dark:text-sky-400 hover:underline cursor-pointer"
            >
              {copied ? 'Copied' : 'Copy hex'}
            </button>
          </div>
          <p className="font-mono text-xs text-[#181c24] dark:text-slate-200 break-all leading-relaxed select-all">
            {digest || 'Computing...'}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            aria-expanded={showAvalanche}
            onClick={() => setShowAvalanche((prev) => !prev)}
            className="text-xs font-mono text-[#3b414c] dark:text-slate-400 hover:text-[#181c24] dark:hover:text-white transition-colors cursor-pointer"
          >
            {showAvalanche ? '[-] Hide avalanche check' : '[+] Show avalanche check'}
          </button>
          {showAvalanche && compareDigest && (
            <span className="font-mono text-[11px] text-[#0b4c75] dark:text-sky-400 tabular-nums">
              +1 char (&quot;!&quot;) changed {diffPercent}% of hex characters
            </span>
          )}
        </div>

        {showAvalanche && compareDigest && (
          <div className="p-3.5 rounded-lg bg-[#cbc5b8]/70 dark:bg-[#0d1320]/80 border border-[#a69e8e] dark:border-slate-800/80 space-y-1.5">
            <p className="font-mono text-[11px] text-[#3b414c] dark:text-slate-400">
              VARIANT: &quot;{input}!&quot;
            </p>
            <p className="font-mono text-xs text-[#3b414c] dark:text-slate-400 break-all leading-relaxed">
              {compareDigest}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

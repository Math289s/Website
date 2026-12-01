import { cache } from 'react';

export interface Project {
  id: number | string;
  title: string;
  slug?: string;
  category?: string;
  description: string;
  overview?: string;
  architecture?: string[];
  highlights?: string[];
  tech_stack: string[];
  github_url: string | null;
  live_url?: string | null;
}

export const fallbackProjects: Project[] = [
  {
    id: 0,
    title: 'Distributed Search Microservice',
    slug: 'search-microservice',
    category: 'Backend',
    description:
      'Full search microservice written in C# (.NET) backed by Elasticsearch and Kibana, containerized and orchestrated on a Kubernetes cluster for scalable indexing, full-text querying, and observability.',
    overview:
      'Built a dedicated search service in C# designed around clean service boundaries and containerized orchestration. Documents are indexed and queried through Elasticsearch, while Kibana provides index inspection, query debugging, and operational telemetry across the Kubernetes cluster.',
    architecture: [
      'C# (.NET) microservice exposing REST search and indexing endpoints with strongly typed query models.',
      'Elasticsearch cluster backend handling inverted indexing, relevance scoring, and structured filtering.',
      'Kibana dashboards connected to Elasticsearch for query profiling, index health, and log exploration.',
      'Kubernetes manifests managing container deployments, service discovery, and rolling updates.',
    ],
    highlights: [
      'Written end-to-end in C# with typed request/response contracts for search and document ingestion',
      'Integrated Elasticsearch for fast full-text queries paired with Kibana for cluster observability',
      'Packaged and deployed onto a Kubernetes cluster for isolated scaling and service discovery',
    ],
    tech_stack: [
      'C#',
      '.NET',
      'Elasticsearch',
      'Kibana',
      'Kubernetes',
      'Docker',
      'Microservices',
    ],
    github_url: null,
  },
  {
    id: 1,
    title: 'Dell OptiPlex 7020 Homelab',
    slug: 'dell-micro',
    category: 'Homelab',
    description:
      'Bare-metal home server running ZimaOS with isolated Docker Compose stacks, Crafty-managed Minecraft hosting, Jellyfin media streaming, and internal tooling — tuned on an Intel Core i5-14500T for quiet 24/7 operation at ~12W idle.',
    overview:
      'Self-hosted bare-metal infrastructure built to own the full runtime environment from Linux kernel power states up to containerized web services—replacing opaque cloud VMs with predictable local hardware.',
    architecture: [
      'Dell OptiPlex 7020 Micro (1.2L) running an Intel Core i5-14500T (14 cores / 20 threads, 35W TDP).',
      'ZimaOS host managing storage pools and isolated Docker Compose stacks.',
      'Private LAN segmentation for internal services (Directus CMS, Jellyfin, Crafty controller).',
    ],
    highlights: [
      'C-state and power-profile tuned to ~12W idle on 14 cores / 20 threads',
      'Automated stack lifecycle and monitoring via ZimaOS & Portainer',
      'Private LAN service isolation for internal apps and CMS storage',
    ],
    tech_stack: [
      'ZimaOS',
      'Linux',
      'Docker',
      'Crafty',
      'Jellyfin',
      'Power Optimization',
    ],
    github_url: null,
  },
  {
    id: 2,
    title: 'Hessellund.dk & Headless Stack',
    slug: 'website',
    category: 'Web',
    description:
      'Personal engineering portfolio built with Next.js 16 App Router, React 19, and Tailwind CSS v4. Served directly from my home server over a Cloudflare Zero Trust tunnel with headless Directus CMS integration and Umami analytics.',
    overview:
      'Designed as an interactive VS Code-inspired portfolio and engineering workbench. Content syncs from a private Directus instance with 60s ISR caching and automatic static fallback so the site stays fast and resilient.',
    architecture: [
      'Next.js 16 App Router (Turbopack) built as a non-root standalone Docker image (uid 1001).',
      '60-second ISR caching + 1.5s AbortController guard around Directus CMS queries.',
      'GitHub push -> Portainer webhook automated CI/CD stack rebuilds.',
    ],
    highlights: [
      'Standalone non-root Docker build triggered via Git push -> Portainer webhook',
      'Server-side Directus fetch with 1.5s AbortController guard and 60s ISR caching',
      'WCAG AA contrast across light/dark themes and cookieless Umami analytics',
    ],
    tech_stack: [
      'Next.js 16',
      'React 19',
      'TypeScript',
      'Tailwind CSS',
      'Docker',
      'Directus CMS',
      'Portainer',
    ],
    github_url: 'https://github.com/Math289s/Website',
  },
  {
    id: 3,
    title: 'Zero-Trust Edge & Hardening Pipeline',
    slug: 'zero-trust-edge',
    category: 'Security',
    description:
      'End-to-end network and application security architecture for self-hosted web workloads—eliminating inbound router port forwarding while enforcing strict transport and browser security policies.',
    overview:
      'Hosting web applications from a residential network requires strict boundary isolation. Instead of opening ports 80/443 on the router, all public traffic enters exclusively through an outbound-only Cloudflare Zero Trust tunnel.',
    architecture: [
      'Outbound QUIC/TLS 1.3 tunnel daemon (cloudflared) masking the residential IP address.',
      'Strict HTTP security headers: CSP, HSTS, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy.',
      'Runtime CMS URL protocol validation and JSON-LD XSS escaping (< to \\u003c).',
    ],
    highlights: [
      'Outbound-only Cloudflare Zero Trust tunnel with zero exposed WAN ports',
      'Strict CSP, HSTS, X-Frame-Options DENY, and URL protocol sanitization',
      'Least-privilege non-root container images (uid 1001) with minimal surface area',
    ],
    tech_stack: [
      'Cloudflare Zero Trust',
      'CSP',
      'Reverse Proxy',
      'DNS Security',
      'Docker Security',
      'HTTPS / TLS',
    ],
    github_url: null,
  },
  {
    id: 4,
    title: 'Interactive CLI & 3D Crypto Workbench',
    slug: 'dev-workbench',
    category: 'Web',
    description:
      'Client-side developer workbench embedded into the portfolio, featuring a 60fps 3D isometric network & SHA-256 entropy canvas, Web Crypto hashing lab, VS Code Command Palette (Ctrl+K), and terminal mini-games.',
    overview:
      'Built entirely with React 19, TypeScript, Web Crypto API, and a custom 3D isometric HTML5 Canvas engine—zero external 3D or animation libraries.',
    architecture: [
      'Custom 3D perspective/isometric projection engine on high-DPI HTML5 Canvas with pointer orbit and depth sorting.',
      'Browser-native crypto.subtle.digest computing real SHA-256/384/512 hex digests and driving 3D orbital particles.',
      'Pure useReducer Retro Snake game loop and keyboard-accessible VS Code Command Palette.',
    ],
    highlights: [
      '60fps 3D isometric topology & SHA-256 entropy field on native HTML5 Canvas',
      'Zero-dependency Web Crypto subtle.digest hashing with 1-char avalanche inspection',
      'Keyboard shortcuts (Ctrl+K, Ctrl+`, Escape) with prefers-reduced-motion support',
    ],
    tech_stack: [
      'HTML5 Canvas',
      'Web Crypto API',
      'Cryptography',
      'TypeScript',
      'React 19',
      'Accessibility',
    ],
    github_url: 'https://github.com/Math289s/Website',
  },
  {
    id: 5,
    title: 'JHE Regnskab (jheregnskab.dk)',
    slug: 'jheregnskab',
    category: 'Web',
    description:
      'Production business website built for my dad’s Danish bookkeeping firm in Vojens, featuring services, FAQ, Danish GDPR/legal pages, and an email-backed contact API.',
    overview:
      'Built and deployed a fast, accessible website for my dad’s accounting and bookkeeping practice (JHE Regnskab). Centralizes company metadata, services, and legal compliance pages while delivering contact inquiries through SMTP/Resend with honeypot and rate-limit protection.',
    architecture: [
      'Next.js 16 App Router, React 19, TypeScript, and Tailwind CSS v4 with light/dark theme support.',
      'Centralized Danish business copy, services, process steps, and legal pages (GDPR, Databehandleraftale, Handelsbetingelser, Disclaimer).',
      'Rate-limited /api/contact endpoint with honeypot filtering and Nodemailer SMTP / Resend / webhook delivery.',
      'Packaged as a standalone Docker container with /api/health checks, sitemap.xml, and robots.txt.',
    ],
    highlights: [
      'Live production business site at jheregnskab.dk built for my dad’s bookkeeping firm',
      'Rate-limited contact form API with Nodemailer SMTP, Resend fallback, and honeypot check',
      'Dedicated Danish GDPR, data-processing agreement, terms, and disclaimer routes',
    ],
    tech_stack: [
      'Next.js 16',
      'React 19',
      'TypeScript',
      'Tailwind CSS',
      'Nodemailer',
      'Docker',
    ],
    github_url: 'https://github.com/Math289s/JheRegnskab',
    live_url: 'https://jheregnskab.dk',
  },
];

/**
 * Allows only safe http(s) URLs from external CMS payloads to prevent
 * javascript: or data: URI injection in rendered anchor tags.
 */
export function sanitizeExternalUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function normalizeStringList(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  if (typeof raw === 'string') {
    return raw
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function sanitizeSlug(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(trimmed) ? trimmed : undefined;
}

function sanitizeProjects(rawList: unknown): Project[] {
  if (!Array.isArray(rawList)) return [];

  return rawList
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item, idx) => {
      const highlights = normalizeStringList(item.highlights);
      const architecture = normalizeStringList(item.architecture);
      return {
        id: typeof item.id === 'number' || typeof item.id === 'string' ? item.id : `cms-${idx}`,
        title: typeof item.title === 'string' && item.title.trim() ? item.title.trim() : 'Untitled Project',
        slug: sanitizeSlug(item.slug),
        category: typeof item.category === 'string' && item.category.trim() ? item.category.trim() : undefined,
        description: typeof item.description === 'string' ? item.description.trim() : '',
        overview: typeof item.overview === 'string' && item.overview.trim() ? item.overview.trim() : undefined,
        architecture: architecture.length > 0 ? architecture : undefined,
        highlights: highlights.length > 0 ? highlights : undefined,
        tech_stack: normalizeStringList(item.tech_stack),
        github_url: sanitizeExternalUrl(item.github_url),
        live_url: sanitizeExternalUrl(item.live_url),
      };
    });
}

function mergeProjects(cmsProjects: Project[], seeds: Project[]): Project[] {
  const seedBySlug = new Map(
    seeds.filter((s) => s.slug).map((s) => [s.slug as string, s])
  );

  const mergedCms = cmsProjects.map((cms) => {
    const seed = cms.slug ? seedBySlug.get(cms.slug) : undefined;
    if (!seed) return cms;
    return {
      ...seed,
      ...cms,
      category: cms.category ?? seed.category,
      overview: cms.overview ?? seed.overview,
      architecture: cms.architecture ?? seed.architecture,
      highlights: cms.highlights ?? seed.highlights,
      live_url: cms.live_url ?? seed.live_url,
    };
  });

  const seenSlugs = new Set(mergedCms.map((p) => p.slug).filter(Boolean));
  const extraSeeds = seeds.filter((s) => !s.slug || !seenSlugs.has(s.slug));

  // Put featured local projects (e.g. Search Microservice) alongside live CMS projects
  return [...extraSeeds.filter((s) => s.slug === 'search-microservice'), ...mergedCms, ...extraSeeds.filter((s) => s.slug !== 'search-microservice')];
}

export const getProjects = cache(async (): Promise<{ projects: Project[]; isLiveDirectus: boolean }> => {
  const directusBase = (process.env.DIRECTUS_URL || 'http://192.168.0.195:8055').replace(/\/+$/, '');
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 1500);

  try {
    const res = await fetch(`${directusBase}/items/Projects`, {
      next: { revalidate: 60 },
      signal: controller.signal,
    });

    if (!res.ok) {
      return { projects: fallbackProjects, isLiveDirectus: false };
    }

    const payload: unknown = await res.json();
    const rawItems =
      payload && typeof payload === 'object' && 'data' in payload
        ? (payload as { data: unknown }).data
        : null;

    const cmsProjects = sanitizeProjects(rawItems);
    if (cmsProjects.length === 0) {
      return { projects: fallbackProjects, isLiveDirectus: false };
    }

    return {
      projects: mergeProjects(cmsProjects, fallbackProjects),
      isLiveDirectus: true,
    };
  } catch {
    return { projects: fallbackProjects, isLiveDirectus: false };
  } finally {
    clearTimeout(timeoutId);
  }
});

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const { projects } = await getProjects();
  return projects.find((p) => p.slug === slug) ?? null;
}

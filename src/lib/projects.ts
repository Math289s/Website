export interface Project {
  id: number | string;
  title: string;
  slug?: string;
  category?: string;
  description: string;
  highlights?: string[];
  tech_stack: string[];
  github_url: string | null;
}

export const fallbackProjects: Project[] = [
  {
    id: 1,
    title: 'Dell OptiPlex 7020 Homelab',
    slug: 'dell-micro',
    category: 'Homelab',
    description:
      'Bare-metal home server running ZimaOS with isolated Docker Compose stacks, Crafty-managed Minecraft hosting, Jellyfin media streaming, and internal tooling — tuned on an Intel Core i5-14500T for quiet 24/7 operation at ~12W idle.',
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
    highlights: [
      'Standalone non-root Docker build triggered via Git push -> Portainer webhook',
      'Server-side Directus fetch with 1.5s AbortController guard and static fallback',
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
    title: 'Interactive CLI & Web Crypto Workbench',
    slug: 'dev-workbench',
    category: 'Web',
    description:
      'Client-side developer workbench embedded into the portfolio, featuring a live Web Crypto API hashing lab (SHA-256/384/512 with avalanche diffing), keyboard-driven bash terminal, Retro Snake, and Cyber Memory Decryptor.',
    highlights: [
      'Zero-dependency Web Crypto subtle.digest hashing with 1-char avalanche inspection',
      'Pure useReducer game loop for Retro Snake with collision and high-score persistence',
      'Keyboard shortcuts (Ctrl+`, Escape, WASD/Arrows) with reduced-motion support',
    ],
    tech_stack: [
      'Web Crypto API',
      'Cryptography',
      'TypeScript',
      'React 19',
      'Hashing',
      'Accessibility',
    ],
    github_url: 'https://github.com/Math289s/Website',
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

function sanitizeProjects(rawList: unknown): Project[] {
  if (!Array.isArray(rawList)) return [];

  return rawList
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item, idx) => {
      const highlights = normalizeStringList(item.highlights);
      return {
        id: typeof item.id === 'number' || typeof item.id === 'string' ? item.id : `cms-${idx}`,
        title: typeof item.title === 'string' && item.title.trim() ? item.title.trim() : 'Untitled Project',
        slug: typeof item.slug === 'string' && item.slug.trim() ? item.slug.trim() : undefined,
        category: typeof item.category === 'string' && item.category.trim() ? item.category.trim() : undefined,
        description: typeof item.description === 'string' ? item.description.trim() : '',
        highlights: highlights.length > 0 ? highlights : undefined,
        tech_stack: normalizeStringList(item.tech_stack),
        github_url: sanitizeExternalUrl(item.github_url),
      };
    });
}

export async function getProjects(): Promise<{ projects: Project[]; isLiveDirectus: boolean }> {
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

    const projects = sanitizeProjects(rawItems);
    return {
      projects: projects.length > 0 ? projects : fallbackProjects,
      isLiveDirectus: projects.length > 0,
    };
  } catch {
    return { projects: fallbackProjects, isLiveDirectus: false };
  } finally {
    clearTimeout(timeoutId);
  }
}

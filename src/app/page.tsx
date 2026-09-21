import Workspace from '@/components/Workspace';

export const dynamic = 'force-dynamic';

export interface Project {
  id: number | string;
  title: string;
  slug?: string;
  description: string;
  tech_stack: string[] | string;
  github_url: string | null;
}

const fallbackProjects: Project[] = [
  {
    id: 1,
    title: 'Homelab Server Setup',
    slug: 'dell-micro',
    description: 'Dell OptiPlex 7020 Micro running ZimaOS with Docker services, Crafty-managed Minecraft server, Jellyfin, and network tools — all running efficiently on an i5-14500T at ~12W.',
    tech_stack: ['ZimaOS', 'Linux', 'Docker', 'Crafty', 'MinecraftServer', 'Jellyfin', 'HomeServer', 'PowerOptimization', 'HomeLab'],
    github_url: null,
  },
  {
    id: 2,
    title: 'Website & Infrastructure',
    slug: 'website',
    description: 'Hessellund.dk is a fast, modern personal site built with Next.js, served directly through my ZimaOS home server via Cloudflare Zero Trust Tunnel, with DNS managed externally and content powered by Directus.',
    tech_stack: ['NextJS', 'React', 'TypeScript', 'TailwindCSS', 'Docker', 'DirectusCMS', 'CloudflareTunnel', 'Portainer'],
    github_url: 'https://github.com/Math289s/Website',
  },
];

async function getProjects(): Promise<{ projects: Project[]; isLiveDirectus: boolean }> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const res = await fetch('http://192.168.0.195:8055/items/Projects', {
      next: { revalidate: 60 },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      console.warn(`Directus returned status ${res.status}, using cached fallback.`);
      return { projects: fallbackProjects, isLiveDirectus: false };
    }

    const data = await res.json();
    return {
      projects: data.data && data.data.length > 0 ? data.data : fallbackProjects,
      isLiveDirectus: true,
    };
  } catch (error) {
    console.warn('Could not reach Directus backend (homelab offline or testing environment), using fallback data:', error);
    return { projects: fallbackProjects, isLiveDirectus: false };
  }
}

export default async function Home() {
  const { projects, isLiveDirectus } = await getProjects();

  return (
    <main>
      <Workspace projectsData={projects} isLiveDirectus={isLiveDirectus} />
    </main>
  );
}
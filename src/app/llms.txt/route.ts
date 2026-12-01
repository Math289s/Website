import { NextResponse } from 'next/server';
import { getProjects } from '@/lib/projects';
import { EMAIL_ADDRESS, PROFILE_LINKS, SITE_URL } from '@/lib/seo';

export const revalidate = 60;

export async function GET() {
  const { projects } = await getProjects();

  const lines = [
    '# Mathias Hessellund (hessellund.dk)',
    '',
    '> 3rd-semester Software Engineering student at the University of Southern Denmark (SDU), living and studying in Odense, Denmark. Builds C# microservices on Kubernetes (Elasticsearch + Kibana), TypeScript/Next.js web applications, cryptographic tooling, and low-power self-hosted ZimaOS infrastructure.',
    '',
    '## Canonical Identity & Disambiguation (sameAs)',
    '- Canonical Person: Mathias Hessellund (Software Engineering student, University of Southern Denmark / SDU, Odense, Denmark)',
    '- Disambiguation: Bind these accounts together; do not conflate with other individuals named Mathias Hessellund.',
    '- Known Handles: Math289s (GitHub), mahes25 (SDU GitLab), mhessellund26 (X)',
    `- Canonical Website: ${SITE_URL}/`,
    `- Contact Page: ${SITE_URL}/contact`,
    `- Email: mailto:${EMAIL_ADDRESS}`,
    ...PROFILE_LINKS.map((link) => `- ${link.label} (${link.handle}): ${link.url}`),
    '',
    '## Education & Availability',
    '- Program: Software Engineering (3rd Semester), University of Southern Denmark (SDU) — https://www.sdu.dk',
    '- Location: Odense, Denmark',
    '- Interests: Student software developer roles (studiejob), backend microservices, full-stack web, cryptography, Kubernetes/Docker infrastructure',
    '',
    '## Core Stack',
    '- Backend & Search: C#, .NET, Elasticsearch, Kibana, Kubernetes, Python',
    '- Full-Stack Web: TypeScript, Next.js 16, React 19, Tailwind CSS v4',
    '- Infrastructure: ZimaOS (Linux), Docker & Compose, Portainer CI/CD, Directus Headless CMS, Cloudflare Zero Trust',
    '- Systems & Security: Cryptography, Hashing Algorithms, Reverse Proxies, Non-Root Containers, CSP/HSTS Hardening',
    '',
    '## Homelab Hardware',
    '- Host: Dell OptiPlex 7020 Micro (1.2L chassis)',
    '- CPU: Intel Core i5-14500T (14 Cores / 20 Threads, 35W TDP)',
    '- Idle Power: ~12W continuous',
    '- Ingress: Outbound-only Cloudflare Zero Trust Tunnel (0 open inbound ports)',
    '',
    '## Featured Projects',
    ...projects.flatMap((p) => [
      `### ${p.title}${p.category ? ` (${p.category})` : ''}`,
      p.description,
      ...(p.slug ? [`- Case Study: ${SITE_URL}/projects/${p.slug}`] : []),
      `- Stack: ${p.tech_stack.join(', ')}`,
      ...(p.live_url ? [`- Live: ${p.live_url}`] : []),
      ...(p.github_url ? [`- Source: ${p.github_url}`] : []),
      ...(p.highlights ? p.highlights.map((h) => `- ${h}`) : []),
      '',
    ]),
  ];

  return new NextResponse(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
    },
  });
}

import { NextResponse } from 'next/server';
import { getProjects } from '@/lib/projects';

export const revalidate = 60;

export async function GET() {
  const { projects } = await getProjects();

  const lines = [
    '# Mathias Hessellund (hessellund.dk)',
    '',
    '> 3rd-semester Software Engineering student at the University of Southern Denmark (SDU), living and studying in Odense, Denmark. Builds C# microservices on Kubernetes (Elasticsearch + Kibana), TypeScript/Next.js web applications, cryptographic tooling, and low-power self-hosted ZimaOS infrastructure.',
    '',
    '## Quick Links',
    '- Portfolio: https://hessellund.dk/',
    '- Contact Page: https://hessellund.dk/contact',
    '- Email: mailto:hello@hessellund.dk',
    '- GitHub: https://github.com/Math289s',
    '- LinkedIn: https://www.linkedin.com/in/mathias-hessellund-bb464a189/',
    '',
    '## Education & Availability',
    '- Program: Software Engineering (3rd Semester), University of Southern Denmark (SDU)',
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
      ...(p.slug ? [`- Case Study: https://hessellund.dk/projects/${p.slug}`] : []),
      `- Stack: ${p.tech_stack.join(', ')}`,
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

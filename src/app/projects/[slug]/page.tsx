import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProjectBySlug, getProjects, sanitizeExternalUrl } from '@/lib/projects';
import {
  OG_IMAGE_URL,
  PERSON_AUTHOR,
  serializeJsonLd,
  SITE_URL,
  WEBSITE_ID,
  X_HANDLE,
} from '@/lib/seo';
import ThemeToggle from '@/components/ThemeToggle';

export const revalidate = 60;

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const { projects } = await getProjects();
  return projects
    .filter((p): p is typeof p & { slug: string } => Boolean(p.slug))
    .map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    return { title: 'Project Not Found' };
  }

  return {
    title: project.title,
    description: project.description,
    alternates: {
      canonical: `${SITE_URL}/projects/${slug}`,
    },
    openGraph: {
      title: `${project.title} | Mathias Hessellund`,
      description: project.description,
      url: `${SITE_URL}/projects/${slug}`,
      siteName: 'Mathias Hessellund',
      type: 'article',
      images: [
        {
          url: OG_IMAGE_URL,
          width: 1200,
          height: 630,
          alt: `${project.title} — Mathias Hessellund`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      creator: X_HANDLE,
      title: `${project.title} | Mathias Hessellund`,
      description: project.description,
      images: [OG_IMAGE_URL],
    },
  };
}

export default async function ProjectCaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const { projects } = await getProjects();
  const index = projects.findIndex((p) => p.slug === slug);

  if (index === -1) {
    notFound();
  }

  const project = projects[index];
  const prevProject = index > 0 ? projects[index - 1] : null;
  const nextProject = index < projects.length - 1 ? projects[index + 1] : null;
  const safeGithubUrl = sanitizeExternalUrl(project.github_url);
  const safeLiveUrl = sanitizeExternalUrl(project.live_url);
  const currentYear = new Date().getFullYear();
  const projectUrl = `${SITE_URL}/projects/${slug}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': safeGithubUrl ? 'SoftwareSourceCode' : 'CreativeWork',
        '@id': `${projectUrl}#project`,
        name: project.title,
        description: project.description,
        url: projectUrl,
        keywords: project.tech_stack.join(', '),
        ...(safeGithubUrl ? { codeRepository: safeGithubUrl } : {}),
        ...(safeLiveUrl ? { mainEntityOfPage: safeLiveUrl } : {}),
        isPartOf: { '@id': WEBSITE_ID },
        author: PERSON_AUTHOR,
        creator: PERSON_AUTHOR,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: SITE_URL,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Projects',
            item: `${SITE_URL}/#projects`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: project.title,
            item: projectUrl,
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#cbc5b8] dark:bg-[#0b0f19] surface-atmosphere text-[#181c24] dark:text-slate-200 font-sans flex flex-col">
      <a
        href="#project-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#d8d3c7] dark:focus:bg-slate-900 focus:text-[#181c24] dark:focus:text-white focus:border focus:border-sky-600 focus:text-sm focus:font-medium"
      >
        Skip to content
      </a>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(jsonLd),
        }}
      />

      <header className="sticky top-0 z-40 border-b border-[#a69e8e] dark:border-slate-800/80 bg-[#cbc5b8]/90 dark:bg-[#0b0f19]/85 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-semibold tracking-tight text-[#181c24] dark:text-white hover:opacity-80 transition-opacity"
          >
            <span className="font-mono text-[#0b4c75] dark:text-sky-400">~/</span>
            <span>hessellund.dk</span>
          </Link>

          <div className="flex items-center gap-4 sm:gap-5">
            <nav aria-label="Primary" className="flex items-center gap-4 sm:gap-5 text-sm text-[#3b414c] dark:text-slate-400">
              <Link href="/" className="hover:text-[#181c24] dark:hover:text-white transition-colors">
                Portfolio
              </Link>
              <Link href="/#projects" className="hover:text-[#181c24] dark:hover:text-white transition-colors">
                Projects
              </Link>
              <Link href="/contact" className="hover:text-[#181c24] dark:hover:text-white transition-colors">
                Contact
              </Link>
            </nav>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="project-main" className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-12 sm:py-20">
        <Link
          href="/#projects"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-[#3b414c] dark:text-slate-400 hover:text-[#181c24] dark:hover:text-white mb-6 transition-colors"
        >
          <span aria-hidden="true">&lt;-</span>
          <span>All projects</span>
        </Link>

        {project.category && (
          <p className="font-mono text-xs uppercase tracking-wider text-[#0b4c75] dark:text-sky-400 mb-2">
            {project.category}
          </p>
        )}

        <h1 className="text-3xl sm:text-5xl font-semibold text-[#181c24] dark:text-white tracking-tight mb-6">
          {project.title}
        </h1>

        <p className="text-base sm:text-lg text-[#3b414c] dark:text-slate-300 leading-relaxed max-w-3xl mb-8">
          {project.description}
        </p>

        {/* Tech Stack Tags */}
        <div className="flex flex-wrap gap-2 mb-10">
          {project.tech_stack.map((tech) => (
            <span
              key={tech}
              className="px-3 py-1 rounded-md font-mono text-xs bg-[#d8d3c7] dark:bg-[#111827] border border-[#a69e8e] dark:border-slate-800 text-[#181c24] dark:text-slate-200"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-12">
          {/* Overview + Architecture */}
          <div className="lg:col-span-8 space-y-6">
            {project.overview && (
              <section className="rounded-xl border border-[#a69e8e] dark:border-slate-800 bg-[#d8d3c7] dark:bg-[#111827]/90 p-6">
                <h2 className="font-mono text-xs uppercase tracking-wider text-[#0b4c75] dark:text-sky-400 mb-3">
                  Overview
                </h2>
                <p className="text-sm sm:text-base text-[#181c24] dark:text-slate-200 leading-relaxed">
                  {project.overview}
                </p>
              </section>
            )}

            {project.architecture && project.architecture.length > 0 && (
              <section className="rounded-xl border border-[#a69e8e] dark:border-slate-800 bg-[#d8d3c7] dark:bg-[#111827]/90 p-6">
                <h2 className="font-mono text-xs uppercase tracking-wider text-indigo-800 dark:text-indigo-400 mb-4">
                  System Architecture
                </h2>
                <ol className="space-y-3">
                  {project.architecture.map((step, i) => (
                    <li key={step} className="flex items-start gap-3 text-sm text-[#181c24] dark:text-slate-200 leading-relaxed">
                      <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-[#c1baa9] dark:bg-[#0d1320] border border-[#a69e8e] dark:border-slate-700 text-[#0b4c75] dark:text-sky-400 shrink-0 mt-0.5">
                        0{i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>

          {/* Sidebar Highlights & Actions */}
          <aside className="lg:col-span-4 space-y-6">
            {project.highlights && project.highlights.length > 0 && (
              <section className="rounded-xl border border-[#a69e8e] dark:border-slate-800 bg-[#d8d3c7] dark:bg-[#111827]/90 p-6">
                <h2 className="font-mono text-xs uppercase tracking-wider text-[#0b4c75] dark:text-sky-400 mb-3">
                  Key Takeaways
                </h2>
                <ul className="space-y-2.5 text-xs sm:text-sm text-[#3b414c] dark:text-slate-300 leading-relaxed list-disc list-inside">
                  {project.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            )}

            <section className="rounded-xl border border-[#a69e8e] dark:border-slate-800 bg-[#d8d3c7] dark:bg-[#111827]/90 p-6 space-y-3">
              <h2 className="text-sm font-semibold text-[#181c24] dark:text-white">
                Explore &amp; Connect
              </h2>
              {safeLiveUrl && (
                <a
                  href={safeLiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#181c24] hover:bg-[#2c3340] text-[#d8d3c7] dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 text-xs font-semibold transition-colors"
                >
                  Visit Live Site ↗
                </a>
              )}
              {safeGithubUrl && (
                <a
                  href={safeGithubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={
                    safeLiveUrl
                      ? 'w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#c1baa9] dark:bg-[#0d1320] hover:bg-[#b8b1a3] dark:hover:bg-slate-800 border border-[#a69e8e] dark:border-slate-700 text-xs font-medium text-[#181c24] dark:text-slate-200 transition-colors'
                      : 'w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#181c24] hover:bg-[#2c3340] text-[#d8d3c7] dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 text-xs font-semibold transition-colors'
                  }
                >
                  View Source on GitHub ↗
                </a>
              )}
              <Link
                href="/contact"
                className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#c1baa9] dark:bg-[#0d1320] hover:bg-[#b8b1a3] dark:hover:bg-slate-800 border border-[#a69e8e] dark:border-slate-700 text-xs font-medium text-[#181c24] dark:text-slate-200 transition-colors"
              >
                Ask me about this project -&gt;
              </Link>
            </section>
          </aside>
        </div>

        {/* Prev / Next Navigation */}
        <nav
          aria-label="Project navigation"
          className="pt-8 border-t border-[#a69e8e] dark:border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          {prevProject?.slug ? (
            <Link
              href={`/projects/${prevProject.slug}`}
              className="p-4 rounded-xl border border-[#a69e8e] dark:border-slate-800 bg-[#d8d3c7] dark:bg-[#111827]/80 hover:border-[#0b4c75] dark:hover:border-sky-400/50 transition-colors"
            >
              <span className="font-mono text-[11px] text-[#3b414c] dark:text-slate-400 block mb-1">
                &lt;- Previous
              </span>
              <span className="text-sm font-semibold text-[#181c24] dark:text-white">
                {prevProject.title}
              </span>
            </Link>
          ) : (
            <div />
          )}

          {nextProject?.slug && (
            <Link
              href={`/projects/${nextProject.slug}`}
              className="p-4 rounded-xl border border-[#a69e8e] dark:border-slate-800 bg-[#d8d3c7] dark:bg-[#111827]/80 hover:border-[#0b4c75] dark:hover:border-sky-400/50 transition-colors sm:text-right"
            >
              <span className="font-mono text-[11px] text-[#3b414c] dark:text-slate-400 block mb-1">
                Next -&gt;
              </span>
              <span className="text-sm font-semibold text-[#181c24] dark:text-white">
                {nextProject.title}
              </span>
            </Link>
          )}
        </nav>
      </main>

      <footer className="border-t border-[#a69e8e] dark:border-slate-800/80 py-8 px-4 sm:px-6 text-xs text-[#3b414c] dark:text-slate-400">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© {currentYear} Mathias Hessellund · SDU Software Engineering (Odense)</p>
          <Link href="/" className="font-mono hover:text-[#181c24] dark:hover:text-white transition-colors">
            Return to portfolio
          </Link>
        </div>
      </footer>
    </div>
  );
}

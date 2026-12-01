import type { Metadata } from 'next';
import Link from 'next/link';
import ContactForm from '@/components/ContactForm';
import ThemeToggle from '@/components/ThemeToggle';
import {
  EMAIL_ADDRESS,
  OG_IMAGE_URL,
  PERSON_AUTHOR,
  PROFILE_LINKS,
  serializeJsonLd,
  SITE_URL,
  WEBSITE_ID,
  X_HANDLE,
} from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Get in touch with Mathias Hessellund, Software Engineering student at SDU, regarding internships, projects, or self-hosted infrastructure.',
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
  openGraph: {
    title: 'Contact | Mathias Hessellund',
    description:
      'Get in touch with Mathias Hessellund, Software Engineering student at SDU, regarding internships, projects, or self-hosted infrastructure.',
    url: `${SITE_URL}/contact`,
    siteName: 'Mathias Hessellund',
    type: 'website',
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: 'Mathias Hessellund — Software Engineering Portfolio',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    creator: X_HANDLE,
    title: 'Contact | Mathias Hessellund',
    description:
      'Get in touch with Mathias Hessellund, Software Engineering student at SDU, regarding internships, projects, or self-hosted infrastructure.',
    images: [OG_IMAGE_URL],
  },
};

export default function ContactPage() {
  const currentYear = new Date().getFullYear();

  const contactJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    '@id': `${SITE_URL}/contact#contactpage`,
    url: `${SITE_URL}/contact`,
    name: 'Contact Mathias Hessellund',
    inLanguage: 'en',
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: PERSON_AUTHOR,
  };

  return (
    <div className="min-h-screen bg-[#cbc5b8] dark:bg-[#0b0f19] surface-atmosphere text-[#181c24] dark:text-slate-200 font-sans flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(contactJsonLd),
        }}
      />
      <a
        href="#contact-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#d8d3c7] dark:focus:bg-slate-900 focus:text-[#181c24] dark:focus:text-white focus:border focus:border-sky-600 focus:text-sm focus:font-medium"
      >
        Skip to content
      </a>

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
              <Link href="/#projects" className="hover:text-[#181c24] dark:hover:text-white transition-colors hidden sm:inline">
                Projects
              </Link>
              <Link href="/contact" className="text-[#181c24] dark:text-white font-medium" aria-current="page">
                Contact
              </Link>
            </nav>

            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="contact-main" className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-12 sm:py-20">
        <div className="mb-10">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-[#3b414c] dark:text-slate-400 hover:text-[#181c24] dark:hover:text-white mb-6 transition-colors"
          >
            <span aria-hidden="true">&lt;-</span>
            <span>Back to workspace</span>
          </Link>

          <p className="font-mono text-xs uppercase tracking-widest text-[#0b4c75] dark:text-sky-400 mb-3">
            Direct Contact
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#181c24] dark:text-white tracking-tight mb-4">
            Start a conversation
          </h1>
          <p className="text-base text-[#3b414c] dark:text-slate-400 max-w-2xl leading-relaxed">
            Whether you are reaching out about student engineering roles, internships, full-stack
            projects, cryptography, or self-hosted homelab setups, send a note below or reach me
            directly via email.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8">
            <ContactForm />
          </div>

          <aside className="lg:col-span-4 space-y-4">
            <div className="rounded-xl border border-[#a69e8e] dark:border-slate-800 bg-[#d8d3c7] dark:bg-[#111827]/90 p-5 space-y-4">
              <h2 className="text-sm font-semibold text-[#181c24] dark:text-white">Direct Channels</h2>

              <dl className="space-y-3 text-xs">
                <div>
                  <dt className="font-mono text-[#3b414c] dark:text-slate-400 uppercase mb-0.5">Email</dt>
                  <dd>
                    <a
                      href={`mailto:${EMAIL_ADDRESS}`}
                      rel="me"
                      className="text-sm font-medium text-[#0b4c75] dark:text-sky-400 hover:underline"
                    >
                      {EMAIL_ADDRESS}
                    </a>
                  </dd>
                </div>

                {PROFILE_LINKS.map((link) => (
                  <div key={link.url}>
                    <dt className="font-mono text-[#3b414c] dark:text-slate-400 uppercase mb-0.5">{link.label}</dt>
                    <dd>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="me noopener noreferrer"
                        className="text-sm font-medium text-[#181c24] dark:text-slate-200 hover:underline"
                      >
                        {link.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
                      </a>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-xl border border-[#a69e8e] dark:border-slate-800 bg-[#d8d3c7] dark:bg-[#111827]/90 p-5 space-y-2.5 text-xs">
              <h2 className="text-sm font-semibold text-[#181c24] dark:text-white">Location &amp; Studies</h2>
              <p className="text-[#3b414c] dark:text-slate-400 leading-relaxed">
                Living and studying in Odense, Denmark (CET/CEST). Currently in my 3rd semester of
                Software Engineering at the University of Southern Denmark (SDU).
              </p>
              <p className="font-mono text-[#3b414c] dark:text-slate-400 pt-1">
                Open to student jobs (studiejob) &amp; collaborations
              </p>
            </div>
          </aside>
        </div>
      </main>

      <footer className="border-t border-[#a69e8e] dark:border-slate-800/80 py-8 px-4 sm:px-6 text-xs text-[#3b414c] dark:text-slate-400">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© {currentYear} Mathias Hessellund.</p>
          <Link href="/" className="font-mono text-[#3b414c] dark:text-slate-400 hover:text-[#181c24] dark:hover:text-white transition-colors">
            Return to portfolio
          </Link>
        </div>
      </footer>
    </div>
  );
}

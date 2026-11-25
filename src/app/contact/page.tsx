import type { Metadata } from 'next';
import Link from 'next/link';
import ContactForm from '@/components/ContactForm';
import ThemeToggle from '@/components/ThemeToggle';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Get in touch with Mathias Hessellund, Software Engineering student at SDU, regarding internships, projects, or self-hosted infrastructure.',
  alternates: {
    canonical: 'https://hessellund.dk/contact',
  },
  openGraph: {
    title: 'Contact | Mathias Hessellund',
    description:
      'Get in touch with Mathias Hessellund, Software Engineering student at SDU, regarding internships, projects, or self-hosted infrastructure.',
    url: 'https://hessellund.dk/contact',
    siteName: 'Mathias Hessellund',
    type: 'website',
    images: [
      {
        url: 'https://hessellund.dk/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Mathias Hessellund — Software Engineering Portfolio',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact | Mathias Hessellund',
    description:
      'Get in touch with Mathias Hessellund, Software Engineering student at SDU, regarding internships, projects, or self-hosted infrastructure.',
    images: ['https://hessellund.dk/og-image.jpg'],
  },
};

export default function ContactPage() {
  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-[#cbc5b8] dark:bg-[#0b0f19] surface-atmosphere text-[#181c24] dark:text-slate-200 font-sans flex flex-col">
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
                      href="mailto:hello@hessellund.dk"
                      className="text-sm font-medium text-[#0b4c75] dark:text-sky-400 hover:underline"
                    >
                      hello@hessellund.dk
                    </a>
                  </dd>
                </div>

                <div>
                  <dt className="font-mono text-[#3b414c] dark:text-slate-400 uppercase mb-0.5">GitHub</dt>
                  <dd>
                    <a
                      href="https://github.com/Math289s"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-[#181c24] dark:text-slate-200 hover:underline"
                    >
                      github.com/Math289s
                    </a>
                  </dd>
                </div>

                <div>
                  <dt className="font-mono text-[#3b414c] dark:text-slate-400 uppercase mb-0.5">LinkedIn</dt>
                  <dd>
                    <a
                      href="https://www.linkedin.com/in/mathias-hessellund-bb464a189/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-[#181c24] dark:text-slate-200 hover:underline"
                    >
                      Mathias Hessellund
                    </a>
                  </dd>
                </div>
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

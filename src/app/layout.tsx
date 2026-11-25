import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import Script from 'next/script';
import './globals.css';

const geistSans = Geist({
  subsets: ['latin'],
  variable: '--font-geist-sans',
  display: 'swap',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#cbc5b8' },
    { media: '(prefers-color-scheme: dark)', color: '#0b0f19' },
  ],
  colorScheme: 'dark light',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://hessellund.dk'),
  title: {
    default: 'Mathias Hessellund | Software Engineering Student & Builder',
    template: '%s | Mathias Hessellund',
  },
  description:
    'Portfolio of Mathias Hessellund, a 3rd-semester Software Engineering student in Odense, Denmark (SDU) building C# microservices on Kubernetes with Elasticsearch & Kibana, Next.js apps, and self-hosted infrastructure.',
  keywords: [
    'Mathias Hessellund',
    'Hessellund',
    'hessellund.dk',
    'Software Engineering Student Odense',
    'SDU Odense',
    'University of Southern Denmark',
    'C# Microservices',
    'Elasticsearch',
    'Kibana',
    'Kubernetes',
    'Next.js Developer',
    'TypeScript',
    'Python',
    'Docker',
    'Homelab',
    'Cryptography',
  ],
  authors: [{ name: 'Mathias Hessellund', url: 'https://hessellund.dk' }],
  creator: 'Mathias Hessellund',
  publisher: 'Mathias Hessellund',
  category: 'technology',
  alternates: {
    canonical: 'https://hessellund.dk',
    types: {
      'text/markdown': 'https://hessellund.dk/llms.txt',
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: 'Mathias Hessellund | Software Engineering Student & Builder',
    description:
      'Software Engineering student at SDU building web systems with TypeScript, Next.js, Docker, and self-hosted infrastructure.',
    url: 'https://hessellund.dk',
    siteName: 'Mathias Hessellund',
    locale: 'en_US',
    type: 'profile',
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
    title: 'Mathias Hessellund | Software Engineering Student & Builder',
    description:
      'Software Engineering student at SDU building web systems with TypeScript, Next.js, Docker, and self-hosted infrastructure.',
    images: ['https://hessellund.dk/og-image.jpg'],
  },
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('theme');
    var useDark = stored === 'dark' || (!stored && !window.matchMedia('(prefers-color-scheme: light)').matches);
    document.documentElement.classList.toggle('dark', useDark);
  } catch (e) {
    document.documentElement.classList.add('dark');
  }
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': 'https://hessellund.dk/#website',
        url: 'https://hessellund.dk',
        name: 'Mathias Hessellund',
        description:
          'Personal portfolio and homelab architecture notes of Mathias Hessellund, Software Engineering student at SDU.',
        inLanguage: 'en',
      },
      {
        '@type': 'ProfilePage',
        '@id': 'https://hessellund.dk/#profilepage',
        url: 'https://hessellund.dk',
        name: 'Mathias Hessellund | Software Engineering Student',
        isPartOf: { '@id': 'https://hessellund.dk/#website' },
        mainEntity: { '@id': 'https://hessellund.dk/#person' },
      },
      {
        '@type': 'Person',
        '@id': 'https://hessellund.dk/#person',
        name: 'Mathias Hessellund',
        alternateName: 'Hessellund',
        url: 'https://hessellund.dk',
        email: 'mailto:hello@hessellund.dk',
        jobTitle: 'Software Engineering Student',
        sameAs: [
          'https://github.com/Math289s',
          'https://www.linkedin.com/in/mathias-hessellund-bb464a189/',
        ],
        affiliation: {
          '@type': 'CollegeOrUniversity',
          name: 'University of Southern Denmark',
          alternateName: 'SDU',
        },
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Odense',
          addressCountry: 'DK',
        },
        knowsAbout: [
          'C#',
          'Elasticsearch',
          'Kibana',
          'Kubernetes',
          'Microservices',
          'Next.js',
          'React',
          'TypeScript',
          'Python',
          'Docker',
          'Cryptography',
          'Cryptographic Hashing',
          'Homelab / Self-Hosting',
          'Cloudflare Zero Trust',
          'Tailwind CSS',
        ],
      },
    ],
  };

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark scroll-smooth`}
      suppressHydrationWarning
    >
      <head>
        <link rel="dns-prefetch" href="https://stats.hessellund.dk" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased">
        {/* Umami Analytics (GDPR Compliant - Cookieless) */}
        <Script
          strategy="lazyOnload"
          src="https://stats.hessellund.dk/script.js"
          data-website-id="804704dd-4b51-4941-b214-cf8e136af12a"
        />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
          }}
        />
        {children}
      </body>
    </html>
  );
}

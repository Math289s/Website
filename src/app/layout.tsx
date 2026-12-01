import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import Script from 'next/script';
import {
  EMAIL_ADDRESS,
  OG_IMAGE_URL,
  PERSON_ENTITY,
  PERSON_ID,
  PROFILE_PAGE_ID,
  SAME_AS_URLS,
  serializeJsonLd,
  SITE_URL,
  WEBSITE_ID,
  X_HANDLE,
} from '@/lib/seo';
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
  metadataBase: new URL(SITE_URL),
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
    'Math289s',
    'mahes25',
    'mhessellund26',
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
  authors: [{ name: 'Mathias Hessellund', url: SITE_URL }],
  creator: 'Mathias Hessellund',
  publisher: 'Mathias Hessellund',
  category: 'technology',
  alternates: {
    canonical: SITE_URL,
    types: {
      'text/markdown': `${SITE_URL}/llms.txt`,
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
    url: SITE_URL,
    siteName: 'Mathias Hessellund',
    locale: 'en_US',
    type: 'profile',
    firstName: 'Mathias',
    lastName: 'Hessellund',
    username: 'Math289s',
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
    title: 'Mathias Hessellund | Software Engineering Student & Builder',
    description:
      'Software Engineering student at SDU building web systems with TypeScript, Next.js, Docker, and self-hosted infrastructure.',
    images: [OG_IMAGE_URL],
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
        '@id': WEBSITE_ID,
        url: SITE_URL,
        name: 'Mathias Hessellund',
        description:
          'Personal portfolio and homelab architecture notes of Mathias Hessellund, Software Engineering student at SDU.',
        inLanguage: 'en',
        author: { '@id': PERSON_ID },
        publisher: { '@id': PERSON_ID },
        copyrightHolder: { '@id': PERSON_ID },
      },
      {
        '@type': 'ProfilePage',
        '@id': PROFILE_PAGE_ID,
        url: SITE_URL,
        name: 'Mathias Hessellund | Software Engineering Student',
        inLanguage: 'en',
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': PERSON_ID },
        mainEntity: { '@id': PERSON_ID },
      },
      PERSON_ENTITY,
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
        {SAME_AS_URLS.map((url) => (
          <link key={url} rel="me" href={url} />
        ))}
        <link rel="me" href={`mailto:${EMAIL_ADDRESS}`} />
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
            __html: serializeJsonLd(jsonLd),
          }}
        />
        {children}
      </body>
    </html>
  );
}

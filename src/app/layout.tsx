import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import './globals.css';

// 1. Separate Viewport Configuration
export const viewport: Viewport = {
  themeColor: '#020617',
  colorScheme: 'dark',
};

// 2. Upgraded Metadata Configuration
export const metadata: Metadata = {
  metadataBase: new URL('https://hessellund.dk'),
  title: {
    default: 'Mathias Hessellund | Software Engineer',
    template: '%s | Mathias Hessellund',
  },
  description: 'Portfolio of Mathias Hessellund. Software engineer specializing in Next.js, Docker, self-hosted systems, and cloud infrastructure.',
  keywords: [
    'Hessellund',
    'Mathias Hessellund',
    'hessellund.dk',
    'Software Engineer Denmark',
    'Homelab',
    'Next.js Developer',
    'University of Southern Denmark',
    'SDU',
    'C#',
    'C-Sharp',
    'Python',
    'Cryptography',
    'Hashing',
    'Cybersecurity',
    'Full-Stack Development',
  ],
  authors: [{ name: 'Mathias Hessellund', url: 'https://hessellund.dk' }],
  creator: 'Mathias Hessellund',
  category: 'technology',
  alternates: {
    canonical: 'https://hessellund.dk',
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
    title: 'Mathias Hessellund | Software Engineer',
    description: 'Software engineer building systems with Next.js, Docker, and self-hosted infrastructure.',
    url: 'https://hessellund.dk',
    siteName: 'Mathias Hessellund',
    locale: 'en_DK',
    type: 'website',
    images: [
      {
        url: 'https://hessellund.dk/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Mathias Hessellund Portfolio',
      }
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mathias Hessellund | Software Engineer',
    description: 'Software engineer building systems with Next.js, Docker, and self-hosted infrastructure.',
    images: ['https://hessellund.dk/og-image.jpg'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // 3. Upgraded JSON-LD Schema
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Mathias Hessellund',
    alternateName: 'Hessellund',
    url: 'https://hessellund.dk',
    jobTitle: 'Software Engineer',
    sameAs: [
      'https://github.com/Math289s',
      'https://www.linkedin.com/in/mathias-hessellund-bb464a189/',
    ],
    alumniOf: {
      '@type': 'CollegeOrUniversity',
      name: 'University of Southern Denmark',
      alternateName: 'SDU',
    },
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'DK',
    },
    knowsAbout: [
      'Next.js',
      'React',
      'TypeScript',
      'C#',
      'Python',
      'Docker',
      'Cryptography',
      'Cryptographic Hashing',
      'Homelab / Self-Hosting',
      'Cloudflare',
      'Tailwind CSS',
    ],
  };

  return (
    <html lang="en" className="scroll-smooth">
      <body>
        {/* Umami Analytics (GDPR Compliant - No cookies) */}
        <Script 
          defer 
          src="https://stats.hessellund.dk/script.js" 
          data-website-id="804704dd-4b51-4941-b214-cf8e136af12a" 
        />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
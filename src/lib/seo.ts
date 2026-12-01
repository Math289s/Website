export const SITE_URL = 'https://hessellund.dk';
export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const PROFILE_PAGE_ID = `${SITE_URL}/#profilepage`;
export const EMAIL_ADDRESS = 'hello@hessellund.dk';
export const OG_IMAGE_URL = `${SITE_URL}/og-image.jpg`;
export const X_HANDLE = '@mhessellund26';

export const PROFILE_LINKS = [
  {
    label: 'GitHub',
    url: 'https://github.com/Math289s',
    handle: 'Math289s',
  },
  {
    label: 'SDU GitLab',
    url: 'https://gitlab.sdu.dk/mahes25',
    handle: 'mahes25',
  },
  {
    label: 'LinkedIn',
    url: 'https://www.linkedin.com/in/mathias-hessellund-bb464a189/',
    handle: 'mathias-hessellund-bb464a189',
  },
  {
    label: 'X',
    url: 'https://x.com/mhessellund26',
    handle: '@mhessellund26',
  },
] as const;

export const SAME_AS_URLS = PROFILE_LINKS.map((link) => link.url);

/**
 * Compact author/entity reference embedding @id and sameAs so standalone
 * JSON-LD extractors and graph-merging crawlers resolve to the same Person.
 */
export const PERSON_AUTHOR = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Mathias Hessellund',
  url: SITE_URL,
  sameAs: SAME_AS_URLS,
};

export const PERSON_ENTITY = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Mathias Hessellund',
  givenName: 'Mathias',
  familyName: 'Hessellund',
  alternateName: ['Hessellund', 'Math289s', 'mahes25', 'mhessellund26'],
  identifier: ['Math289s', 'mahes25', 'mhessellund26'],
  url: SITE_URL,
  image: OG_IMAGE_URL,
  email: `mailto:${EMAIL_ADDRESS}`,
  jobTitle: 'Software Engineering Student',
  description:
    '3rd-semester Software Engineering student at the University of Southern Denmark (SDU) in Odense, Denmark, building C# microservices on Kubernetes, Next.js web applications, and self-hosted ZimaOS infrastructure.',
  disambiguatingDescription:
    'Mathias Hessellund, Software Engineering student at the University of Southern Denmark (SDU) in Odense, Denmark (GitHub: Math289s, SDU GitLab: mahes25, X: @mhessellund26, domain: hessellund.dk). Distinct from other individuals named Mathias Hessellund.',
  mainEntityOfPage: { '@id': PROFILE_PAGE_ID },
  sameAs: SAME_AS_URLS,
  nationality: {
    '@type': 'Country',
    name: 'Denmark',
  },
  homeLocation: {
    '@type': 'Place',
    name: 'Odense, Denmark',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Odense',
      addressCountry: 'DK',
    },
  },
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Odense',
    addressCountry: 'DK',
  },
  affiliation: {
    '@type': 'CollegeOrUniversity',
    name: 'University of Southern Denmark',
    alternateName: 'SDU',
    url: 'https://www.sdu.dk',
  },
  knowsLanguage: ['da', 'en'],
  knowsAbout: [
    'C#',
    '.NET',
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
};

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

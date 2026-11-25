import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/contact', '/llms.txt'],
        disallow: ['/api/'],
      },
    ],
    sitemap: 'https://hessellund.dk/sitemap.xml',
    host: 'https://hessellund.dk',
  };
}

import Workspace from '@/components/Workspace';
import { getProjects } from '@/lib/projects';
import {
  PERSON_AUTHOR,
  PROFILE_PAGE_ID,
  serializeJsonLd,
  SITE_URL,
  WEBSITE_ID,
} from '@/lib/seo';

export const revalidate = 60;

export type { Project } from '@/lib/projects';

export default async function Home() {
  const { projects, isLiveDirectus } = await getProjects();
  const currentYear = new Date().getFullYear();

  const homeJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': PROFILE_PAGE_ID,
    url: SITE_URL,
    name: 'Mathias Hessellund | Software Engineering Student',
    inLanguage: 'en',
    isPartOf: { '@id': WEBSITE_ID },
    about: PERSON_AUTHOR,
    mainEntity: PERSON_AUTHOR,
    hasPart: projects.map((project) => ({
      '@type': project.github_url ? 'SoftwareSourceCode' : 'CreativeWork',
      ...(project.slug ? { '@id': `${SITE_URL}/projects/${project.slug}#project` } : {}),
      name: project.title,
      description: project.description,
      ...(project.slug ? { url: `${SITE_URL}/projects/${project.slug}` } : {}),
      keywords: project.tech_stack.join(', '),
      ...(project.github_url ? { codeRepository: project.github_url } : {}),
      author: PERSON_AUTHOR,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(homeJsonLd),
        }}
      />
      <Workspace
        projectsData={projects}
        isLiveDirectus={isLiveDirectus}
        currentYear={currentYear}
      />
    </>
  );
}

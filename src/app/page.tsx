import Workspace from '@/components/Workspace';
import { getProjects } from '@/lib/projects';
import { PERSON_AUTHOR, PROFILE_PAGE_ID, serializeJsonLd, SITE_URL } from '@/lib/seo';

export const revalidate = 60;

export type { Project } from '@/lib/projects';

export default async function Home() {
  const { projects, isLiveDirectus } = await getProjects();
  const currentYear = new Date().getFullYear();

  const projectsJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Featured Software & Infrastructure Projects by Mathias Hessellund',
    mainEntityOfPage: { '@id': PROFILE_PAGE_ID },
    itemListElement: projects.map((project, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': project.github_url ? 'SoftwareSourceCode' : 'CreativeWork',
        name: project.title,
        description: project.description,
        ...(project.slug ? { url: `${SITE_URL}/projects/${project.slug}` } : {}),
        keywords: project.tech_stack.join(', '),
        ...(project.github_url ? { codeRepository: project.github_url } : {}),
        author: PERSON_AUTHOR,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(projectsJsonLd),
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

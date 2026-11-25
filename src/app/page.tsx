import Workspace from '@/components/Workspace';
import { getProjects } from '@/lib/projects';

export const revalidate = 60;

export type { Project } from '@/lib/projects';

export default async function Home() {
  const { projects, isLiveDirectus } = await getProjects();
  const currentYear = new Date().getFullYear();

  const projectsJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Featured Software & Infrastructure Projects by Mathias Hessellund',
    itemListElement: projects.map((project, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': project.github_url ? 'SoftwareSourceCode' : 'CreativeWork',
        name: project.title,
        description: project.description,
        keywords: project.tech_stack.join(', '),
        ...(project.github_url ? { codeRepository: project.github_url } : {}),
        author: {
          '@type': 'Person',
          name: 'Mathias Hessellund',
          url: 'https://hessellund.dk',
        },
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(projectsJsonLd).replace(/</g, '\\u003c'),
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

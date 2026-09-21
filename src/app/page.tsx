import Workspace from '@/components/Workspace';

// This function runs on the Next.js server, NOT in the browser
export const dynamic = 'force-dynamic';
async function getProjects() {
  const res = await fetch('http://192.168.0.195:8055/items/Projects', {
    // Next.js caching: this tells it to re-fetch if data is older than 60 seconds
    next: { revalidate: 60 } 
  });
  
  if (!res.ok) {
    throw new Error('Failed to fetch Directus data');
  }
  
  const data = await res.json();
  return data.data; // Directus wraps the array in a 'data' property
}

export default async function Home() {
  // 1. Fetch the data
  const projects = await getProjects();

  // 2. Pass the data into the interactive IDE component
  return (
    <main>
      <Workspace projectsData={projects} />
    </main>
  );
}
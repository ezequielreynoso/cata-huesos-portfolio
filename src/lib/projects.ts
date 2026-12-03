import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;
export const categories = ['illustration', 'animation', 'experiments'] as const;

export async function getProjects() {
  const projects = await getCollection('projects');
  const slugs = new Set<string>();

  for (const { data } of projects) {
    if (slugs.has(data.slug)) {
      throw new Error(`Duplicate project slug: ${data.slug}`);
    }
    slugs.add(data.slug);
  }

  return projects.toSorted((a, b) => a.data.order - b.data.order || a.data.slug.localeCompare(b.data.slug));
}

export async function getProjectPaths() {
  const projects = await getProjects();
  return projects.map((project) => ({
    params: { slug: project.data.slug },
    props: { project },
  }));
}

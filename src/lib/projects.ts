import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;
export type ProjectImage = Project['data']['cover'];
export type ProjectNeighbor = Pick<Project['data'], 'title' | 'slug'>;

export function getProjectImageSpan({ src, span }: ProjectImage) {
  return span ?? (src.width / src.height >= 1.6 ? 'full' : 'half');
}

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
  const neighbors = projects.map(({ data: { slug, title } }) => ({ slug, title }));

  return projects.map((project, index) => ({
    params: { slug: project.data.slug },
    props: {
      project,
      previous: neighbors[index - 1],
      next: neighbors[index + 1],
    },
  }));
}

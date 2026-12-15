import { getCollection, type CollectionEntry } from 'astro:content';
import { copy, pageUrl, type Locale } from './i18n';

export type Project = CollectionEntry<'projects'>;
export type ProjectImage = Project['data']['cover'];
export type ProjectCategory = Project['data']['category'];
export type ProjectNeighbor = Pick<Project['data'], 'title' | 'slug' | 'cover'>;

// Compare original assets at build time, before Astro generates responsive URLs.
export function artworkTransition(
  project: Project['data'],
  locale: Locale,
  page: 'home' | 'illustrations' | 'project',
) {
  const startsWithVideo = project.video && (project.layout ?? 'video') === 'video';
  if (project.category !== 'illustration' || startsWithVideo) return;

  const hero = (project.heroImage ?? project.cover).src.src;
  const galleries: string[] = [];
  if (project.featured && (project.homeCover ?? project.cover).src.src === hero) {
    galleries.push(pageUrl(locale, 'home'));
  }
  if (project.cover.src.src === hero) galleries.push(pageUrl(locale, 'illustrations'));

  if (!galleries.length || (page !== 'project' && !galleries.includes(pageUrl(locale, page)))) return;
  return {
    'data-artwork': project.slug,
    'data-artwork-to': page === 'project' ? galleries.join(' ') : pageUrl(locale, 'project', project.slug),
  };
}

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

export function getProjectNavigation(locale: Locale, category: ProjectCategory) {
  const section = { illustration: 'illustrations', animation: 'animation', experiments: 'home' } as const;
  return { href: pageUrl(locale, section[category]), ...copy[locale].projectLinks[category] };
}

export async function getProjectPaths() {
  const groups = Map.groupBy(await getProjects(), ({ data }) => data.category);

  return Array.from(groups.values()).flatMap((projects) => {
    const neighbors = projects.map(({ data: { slug, title, cover } }) => ({
      slug,
      title,
      cover
    }));
    return projects.map((project, index) => ({
      params: { slug: project.data.slug },
      props: {
        project,
        previous: neighbors.length > 1
          ? neighbors[(index - 1 + neighbors.length) % neighbors.length]
          : undefined,

        next: neighbors.length > 1
          ? neighbors[(index + 1) % neighbors.length]
          : undefined
      },
    }));
  });
}

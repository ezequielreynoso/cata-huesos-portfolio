import { globSync, readFileSync } from 'node:fs';

export const origin = 'https://portfolio.test';
export const fixtures = [1, 2, 4].map(count => {
  const image = index => ({
    src: `../../assets/projects/qa-${index}.jpg`,
    alt: { es: `Muestra ${index}`, en: `Sample ${index}` },
  });
  return {
    slug: `qa-gallery-${count}`, category: 'experiments', order: count === 4 ? 0 : 1, year: 2026,
    title: { es: `Galería ${count}`, en: `Gallery ${count}` },
    description: { es: `Prueba de galería ${count}`, en: `Test gallery ${count}` },
    cover: image(1),
    gallery: Array.from({ length: count - 1 }, (_, i) => image(i + 2)),
    seo: { noindex: count === 2 },
  };
});

export const projects = [
  ...globSync('src/content/projects/**/*.json').map(file => JSON.parse(readFileSync(file, 'utf8'))),
  ...fixtures,
].sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));

export const sections = [
  ['/', '/en/'], ['/ilustraciones/', '/en/illustrations/'], ['/animacion/', '/en/animation/'],
  ['/sobre-mi/', '/en/about/'], ['/contacto/', '/en/contact/'],
];
export const paths = ({ slug }) => [`/proyecto/${slug}/`, `/en/project/${slug}/`];
export const routes = [
  ...sections.map(pair => ({ pair })),
  ...projects.map(project => ({ pair: paths(project), project })),
].flatMap(({ pair, project }) => pair.map((path, i) => ({
  path, pair, project, lang: i ? 'en' : 'es',
})));

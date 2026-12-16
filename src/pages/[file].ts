import type { APIContext } from 'astro';
import { locales, pageUrl } from '../lib/i18n';
import { getProjects } from '../lib/projects';

export function getStaticPaths() {
  const files = ['robots.txt'];
  if (import.meta.env.SITE) files.push('sitemap.xml');
  return files.map(file => ({ params: { file } }));
}

export async function GET({ site, params }: APIContext) {
  if (!site || import.meta.env.DEV) {
    return new Response('User-agent: *\nDisallow: /\n');
  }
  if (params.file === 'robots.txt') {
    return new Response(`User-agent: *\nAllow: /\nSitemap: ${new URL('/sitemap.xml', site)}\n`);
  }

  const projects = (await getProjects()).filter(({ data }) => !data.seo?.noindex);
  const sections = ['home', 'illustrations', 'animation', 'about', 'contact'] as const;
  const paths = locales.flatMap(locale => [
    ...sections.map(page => pageUrl(locale, page)),
    ...projects.map(({ data }) => pageUrl(locale, 'project', data.slug)),
  ]);
  const entries = paths.map(path => `  <url><loc>${new URL(path, site)}</loc></url>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
}

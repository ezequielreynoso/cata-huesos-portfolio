import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { loadEnv } from 'vite';
import { isIP } from 'node:net';

const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), ['SITE_', 'CF_PAGES']);

function publicOrigin() {
  if (process.env.NODE_ENV === 'development' || env.SITE_ENV !== 'production' || !env.SITE_URL) return;
  // Exclude preview branches even when they inherit production settings.
  const pages = env.CF_PAGES || env.CF_PAGES_BRANCH;
  if (pages && env.CF_PAGES_BRANCH !== 'main') return;

  const url = URL.parse(env.SITE_URL);
  if (!url) throw new Error('SITE_URL must be a valid HTTPS origin.');
  const reserved = /(^|\.)(localhost|pages\.dev|local|invalid|example|example\.(org|net|com))$/;
  const validHost = url.hostname.split('.').every(label =>
    /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label)
  );
  if (/\s/.test(env.SITE_URL) || !/^https:\/\/[^/?#@\\]+\/?$/i.test(env.SITE_URL) || url.port ||
      !validHost || !url.hostname.includes('.') || isIP(url.hostname) ||
      reserved.test(url.hostname) || (pages && url.hostname.endsWith('.test'))) {
    throw new Error('SITE_URL must be a public HTTPS origin without a path or credentials.');
  }
  return url.origin;
}

export default defineConfig({
  site: publicOrigin(),
  output: 'static',
  trailingSlash: 'always',

  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: { prefixDefaultLocale: false },
  },

  vite: { plugins: [tailwindcss()] },
});
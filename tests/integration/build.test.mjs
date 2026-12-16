import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import sharp from 'sharp';
import { fixtures, origin, routes } from '../catalog.mjs';

const output = resolve('.testing/production');
const read = path => readFileSync(path, 'utf8');

test('Astro valida el contenido y separa Preview de producción', async t => {
  mkdirSync('.testing', { recursive: true });
  const cwd = mkdtempSync(resolve('.testing/site-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true, maxRetries: 3 }));
  const file = path => join(cwd, path);
  const content = 'src/content/projects';
  const assets = 'src/assets/projects';

  for (const name of ['package.json', 'astro.config.mjs', 'tsconfig.json', 'public', 'src']) {
    cpSync(name, file(name), {
      recursive: true,
      filter: path => ![resolve(content), resolve(assets)].includes(resolve(path)),
    });
  }
  for (const path of [content, assets]) mkdirSync(file(path), { recursive: true });
  for (let i = 1; i <= 4; i++) {
    await sharp({ create: { width: 2600, height: 3000, channels: 3, background: { r: 50 * i, g: 80, b: 150 } } })
      .jpeg().toFile(file(`${assets}/qa-${i}.jpg`));
  }
  const write = (id, data) => writeFileSync(file(`${content}/${id}.json`), JSON.stringify(data));
  const run = (args, env = {}) => {
    const result = spawnSync(process.execPath, [resolve('node_modules/astro/bin/astro.mjs'), ...args], {
      cwd, encoding: 'utf8', timeout: 300_000,
      env: { ...process.env, SITE_ENV: 'production', SITE_URL: origin, CF_PAGES: '', CF_PAGES_BRANCH: '',
        PUBLIC_FORMSPREE_ENDPOINT: 'https://formspree.io/f/testonly', ...env },
    });
    if (result.error) throw result.error;
    return { status: result.status, log: result.stdout + result.stderr };
  };

  for (const project of fixtures) write(project.slug, project);
  await t.test('rechaza datos inválidos con archivo y campo', () => {
    const invalid = [
      [{ title: undefined }, 'title'], [{ title: { es: 'Hola' } }, 'title.en'],
      [{ description: { es: '   ', en: 'Test' } }, 'description.es'],
      [{ slug: 'Bad slug' }, 'slug'], [{ slug: fixtures[0].slug }, 'slug duplicado'],
      [{ cover: { ...fixtures[0].cover, src: '../../assets/projects/missing.jpg' } }, 'cover.src'],
      [{ previewVideo: '/../escape.mp4' }, 'previewVideo'],
      [{ previewVideo: '/previews/%2e%2e/test.mp4' }, 'previewVideo'],
      [{ video: { src: '/missing.mp4', poster: '/missing.png' } }, 'video.poster'],
      [{ process: [{ video: { src: '/missing.mp4', captions: { es: '/es.vtt', en: '/en.vtt' } } }] }, 'video.captions.en'],
      [{ video: { url: 'https://vimeo.com.example.org/123' } }, 'video.url'],
      [{ seo: { noindex: 'true' } }, 'seo.noindex'], [{ seo: { url: 'bad' } }, 'seo'],
    ];
    invalid.forEach(([change], i) => write(`bad-${i}`, { ...fixtures[0], slug: `invalid-${i}`, ...change }));
    const { status, log } = run(['sync']);
    assert.equal(status, 1, log);
    invalid.forEach(([, field], i) => {
      assert.ok(log.split('\n').some(line => line.includes(`bad-${i}.json`) && line.includes(field)), log);
      rmSync(file(`${content}/bad-${i}.json`));
    });
  });

  await t.test('rechaza origen de producción con ruta', () => {
    const { status, log } = run(['build'], { SITE_URL: origin + '/invalid' });
    assert.equal(status, 1);
    assert.match(log, /SITE_URL/);
  });

  await t.test('una rama Preview con variables heredadas queda fuera del índice', () => {
    const { status, log } = run(['build'], { CF_PAGES: '1', CF_PAGES_BRANCH: 'feature' });
    assert.equal(status, 0, log);
    assert.match(read(file('dist/robots.txt')), /Disallow: \//);
    assert.equal(existsSync(file('dist/sitemap.xml')), false);
    for (const html of globSync('dist/**/*.html', { cwd })) {
      assert.match(read(file(html)), /name="robots" content="noindex/);
      assert.doesNotMatch(read(file(html)), /rel="canonical"|portfolio\.test/);
    }
  });

  await t.test('compila el catálogo junto a tres obras nuevas solo en la copia', () => {
    for (const dir of [assets, content]) cpSync(dir, file(dir), { recursive: true, force: false });
    const { status, log } = run(['build', '--outDir', output]);
    assert.equal(status, 0, log);
    const pages = globSync('**/index.html', { cwd: output }).map(path =>
      '/' + path.replaceAll('\\', '/').replace(/index\.html$/, ''));
    assert.deepEqual(pages.sort(), routes.map(r => r.path).sort());
    assert.ok(existsSync(join(output, '404.html')));
    const robots = read(join(output, 'robots.txt'));
    assert.ok(robots.includes('Sitemap: ' + origin + '/sitemap.xml') && !robots.includes('Disallow: /'));
    const urls = [...read(join(output, 'sitemap.xml')).matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
    assert.deepEqual(urls.sort(), routes.filter(r => !r.project?.seo?.noindex).map(r => origin + r.path).sort());
  });
});

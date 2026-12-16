import { existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { origin, paths, projects, routes, sections } from '../catalog.mjs';
import { test, expect, fits, mobile } from './support.mjs';

const output = '.testing/production';
const knownPaths = new Set(routes.map(route => route.path));

async function verifyResources(page) {
  const resources = await page.evaluate(() => {
    const refs = [];
    for (const node of document.querySelectorAll('[href],[src],[srcset],[poster],[data-preview-src],[data-detail-srcset]')) {
      for (const key of ['href', 'src', 'poster', 'data-preview-src']) {
        const value = node.getAttribute(key);
        if (value) refs.push(value);
      }
      for (const value of [node.srcset, node.dataset.detailSrcset]) {
        if (!value || value.startsWith('data:')) continue;
        refs.push(...value.split(',').map(entry => entry.trim().split(/\s+/)[0]));
      }
    }
    return [...new Set(refs)].map(ref => new URL(ref, location.href).href);
  });
  for (const ref of resources) {
    const url = new URL(ref);
    if (url.origin !== origin && url.origin !== new URL(page.url()).origin) continue;
    if (knownPaths.has(url.pathname)) {
      if (url.hash) await expect(page.locator(url.hash)).toHaveCount(1);
    } else {
      expect(existsSync(join(output, decodeURIComponent(url.pathname))), ref).toBeTruthy();
    }
  }
  await page.locator('main img[src]').evaluateAll(images => Promise.all(images.map(img => {
    img.loading = 'eager';
    return img.decode();
  })));
}

for (const { path, pair, lang, project } of routes) {
  test('HTML, enlaces y metadatos ' + path, async ({ page }) => {
    expect((await page.goto(path)).status()).toBe(200);
    await fits(page);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page).toHaveTitle(/^Cata Huesos \| \S.+$/);
    const description = await page.locator('meta[name=description]').getAttribute('content');
    expect(description.trim()).toBeTruthy();
    for (const [i, language] of ['es', 'en'].entries()) {
      await expect(page.locator(`.header-navigation .languages [lang="${language}"]`)).toHaveAttribute('href', pair[i]);
    }
    if (project) {
      await expect(page.locator('h1')).toHaveText(project.title[lang]);
      const group = projects.filter(item => item.category === project.category);
      for (const [direction, delta] of [['previous', -1], ['next', 1]]) {
        const neighbor = page.locator('.project-neighbor--' + direction);
        if (group.length === 1) await expect(neighbor).toHaveCount(0);
        else {
          const other = group[(group.indexOf(project) + delta + group.length) % group.length];
          await expect(neighbor).toHaveAttribute('href', paths(other)[lang === 'es' ? 0 : 1]);
        }
      }
    } else if (sections.slice(0, 3).includes(pair)) {
      const expected = pair === sections[0]
        ? projects.filter(p => p.featured && p.category !== 'experiments').slice(0, 6)
        : projects.filter(p => p.category === (pair === sections[1] ? 'illustration' : 'animation'));
      const cards = page.locator('li:not([aria-hidden]) > .project-card');
      expect(await cards.evaluateAll(links => links.map(a => a.pathname)))
        .toEqual(expected.map(p => paths(p)[lang === 'es' ? 0 : 1]));
    }
    await verifyResources(page);
    if (project?.seo?.noindex) {
      await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
      await expect(page.locator('link[rel=canonical], link[hreflang], meta[property="og:url"]')).toHaveCount(0);
      return;
    }

    await expect(page.locator('meta[name=robots]')).toHaveCount(0);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', origin + path);
    for (const [i, language] of ['es', 'en', 'x-default'].entries()) {
      await expect(page.locator(`link[hreflang="${language}"]`)).toHaveAttribute('href', origin + pair[i % 2]);
    }
    const image = origin + '/social/' + (project ? 'work-' + project.slug : 'portfolio') + '.jpg';
    const og = await page.locator('meta[property]').evaluateAll(tags =>
      Object.fromEntries(tags.map(tag => [tag.getAttribute('property'), tag.content])));
    expect(og).toMatchObject({
      'og:title': await page.title(), 'og:url': origin + path, 'og:description': description,
      'og:image': image, 'og:image:width': '1200', 'og:image:height': '630',
      'og:image:alt': expect.stringMatching(/\S/), 'og:locale': lang === 'es' ? 'es_AR' : 'en_US',
    });
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', image);
    const metadata = await sharp(join(output, new URL(image).pathname)).metadata();
    expect(metadata).toMatchObject({ format: 'jpeg', width: 1200, height: 630 });
    const json = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
    expect(json['@context']).toBe('https://schema.org');
    expect(json['@graph']).toContainEqual(expect.objectContaining({ url: origin + path, inLanguage: lang, description }));
  });
}

test('404 bilingüe y enlaces de regreso @cross', async ({ page }) => {
  expect((await page.goto('/missing-page/')).status()).toBe(404);
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
  await verifyResources(page);
  await page.locator('section[lang=en] a').first().click();
  await expect(page).toHaveURL('/en/');
});

test('teclado, idioma, vecinos e historial @cross', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip-link')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await page.locator('.header-navigation a[href="/ilustraciones/"]').click();
  const card = page.locator('.project-card').last();
  const href = await card.getAttribute('href');
  await card.focus();
  await expect(card).toBeInViewport();
  const scroll = await page.evaluate(() => scrollY);
  await card.press('Enter');
  await expect(page).toHaveURL(href);
  await page.goBack({ waitUntil: 'commit' });
  await expect(page).toHaveURL('/ilustraciones/');
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(scroll, -1);
  await page.goForward({ waitUntil: 'commit' });
  await expect(page).toHaveURL(href);
  await page.locator('.header-navigation .languages [lang=en]').click();
  await expect(page).toHaveURL(href.replace('/proyecto/', '/en/project/'));
  if (await page.locator('.project-neighbor--next').count()) {
    const original = page.url();
    await page.locator('.project-neighbor--next').click();
    await expect(page).not.toHaveURL(original);
    await page.locator('.project-neighbor--previous').click();
    await expect(page).toHaveURL(original);
  }
});

test.describe('móvil', () => {
  test.use(mobile);
  test('menú, Escape, vuelta del foco y navegación @mobile', async ({ page }) => {
    await page.goto('/en/');
    const menu = page.locator('.header-menu summary');
    await menu.tap();
    await expect(page.locator('.menu-panel')).toBeVisible();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Escape');
    await expect(menu).toBeFocused();
    await menu.tap();
    await page.locator('.menu-panel a[href="/en/contact/"]').tap();
    await expect(page).toHaveURL('/en/contact/');
    await page.goBack({ waitUntil: 'commit' });
    await expect(page.locator('.menu-panel')).toBeHidden();
  });
});

test('geometría en móvil, tableta, horizontal y escritorio @cross @mobile', async ({ page }) => {
  for (const path of ['/', '/en/illustrations/', '/animacion/', '/proyecto/qa-gallery-4/']) {
    await page.goto(path);
    for (const width of [320, 390, 430, 768, 844, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: width === 844 ? 390 : 850 });
      await fits(page);
      const frame = page.locator('li:not([aria-hidden]) .project-cover').first();
      if (width < 640 && !path.includes('animacion') && await frame.count()) {
        const box = await frame.boundingBox();
        expect(box.width / box.height).toBeCloseTo(0.706, 2);
      }
    }
  }
});

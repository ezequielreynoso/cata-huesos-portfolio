import { test, expect, mobile, fits, touchInput } from './support.mjs';

test.use(mobile);

const cards = 'li:not([aria-hidden]) .project-card';
async function centered(page, index) {
  await expect(page.locator('.carousel-dot').nth(index)).toHaveAttribute('aria-current', 'true');
  const card = page.locator(cards).nth(index);
  await expect.poll(() => card.evaluate(link => {
    const box = link.getBoundingClientRect();
    return Math.abs((box.left + box.right - innerWidth) / 2);
  })).toBeLessThan(2);
  await expect.poll(() => card.locator('img').evaluate(img =>
    img.complete && img.naturalWidth > 0 && img.currentSrc.endsWith('.webp'))).toBe(true);
}

for (const path of ['/', '/en/illustrations/']) {
  test('carga selectiva, indicadores, extremos y rotación ' + path + ' @mobile', async ({ page }) => {
    const covers = new Set();
    page.on('request', req => {
      if (/\/_astro\/.*\.webp$/.test(req.url())) covers.add(req.url());
    });
    await page.goto(path);
    const dots = page.locator('.carousel-dot');
    const n = await page.locator(cards).count();
    test.skip(n < 2, 'El catálogo actual no forma carrusel');
    await expect(dots).toHaveCount(n);
    await centered(page, 0);
    expect(covers.size).toBeLessThanOrEqual(3);
    const first = page.locator(cards).first().locator('img');
    const size = await first.evaluate(img => {
      const candidate = img.srcset.split(',').find(s => img.currentSrc.endsWith(s.trim().split(' ')[0]));
      return parseInt(candidate.trim().split(' ')[1]);
    });
    expect(size).toBeLessThanOrEqual(1600);
    await dots.last().tap();
    await centered(page, n - 1);
    await page.locator(cards).last().press('ArrowRight');
    await centered(page, 0);
    await page.keyboard.press('ArrowLeft');
    await centered(page, n - 1);
    await expect(page.locator(cards).last()).toBeFocused();
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(dots.first()).toBeHidden();
    await fits(page);
    await page.setViewportSize({ width: 430, height: 900 });
    await centered(page, n - 1);
    await fits(page);
  });

  test('swipe, saltos rápidos y regreso desde ficha ' + path, async ({ page }) => {
    await page.goto(path);
    const n = await page.locator(cards).count();
    test.skip(n < 2, 'El catálogo actual no forma carrusel');
    await centered(page, 0);
    const send = await touchInput(page);
    await send('Start', [290, 300]);
    for (let x = 275; x >= 65; x -= 15) await send('Move', [x, 300]);
    await send('End');
    await centered(page, 1);
    const grid = page.locator('[data-carousel-breakpoint]');
    await grid.evaluate(grid => {
      for (const pos of [0, grid.scrollWidth, 0]) grid.scrollTo({ left: pos, behavior: 'instant' });
    });
    await centered(page, n - 1);
    await page.locator('.carousel-dot').last().click();
    await centered(page, n - 1);
    const link = page.locator(cards).last();
    const href = await link.getAttribute('href');
    await link.tap();
    await expect(page).toHaveURL(href);
    await page.goBack({ waitUntil: 'commit' });
    await expect(page).toHaveURL(path);
    await centered(page, n - 1);
    await fits(page);
  });

  for (const mode of ['sin módulo', 'sin JS']) {
    test.describe(mode + path, () => {
      test.use({ javaScriptEnabled: mode !== 'sin JS' });
      test('scroll nativo y navegación ' + mode + ' ' + path, async ({ page }) => {
        if (mode === 'sin módulo') {
          // Astro inlines this small module. Simulate only its loss, keeping the fallback.
          await page.route(path, async route => {
            const response = await route.fetch();
            const html = await response.text();
            const body = html.replace(/<script type="module">[\s\S]*?<\/script>/g,
              script => script.includes('carouselReady') ? '' : script);
            expect(body).not.toEqual(html);
            await route.fulfill({ response, body });
          });
        }
        await page.goto(path);
        await expect(page.locator('.carousel-dot').first()).toBeHidden();
        const images = page.locator(cards + ' img');
        if (mode === 'sin módulo' && await images.count() > 3) {
          expect(await images.evaluateAll(list => list.some(i => i.currentSrc.startsWith('data:')))).toBe(true);
        }
        for (const img of await images.all()) {
          await img.scrollIntoViewIfNeeded();
          await expect.poll(() => img.evaluate(i =>
            i.complete && i.naturalWidth > 0 && i.currentSrc.endsWith('.webp'))).toBe(true);
        }
        const last = page.locator(cards).last();
        const url = await last.getAttribute('href');
        await last.tap();
        await expect(page).toHaveURL(url);
      });
    });
  }
}

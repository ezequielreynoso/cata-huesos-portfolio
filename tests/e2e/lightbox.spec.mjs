import { test, expect, mobile, openViewer, touchInput } from './support.mjs';

const counter = '[data-lightbox-counter]';
const zoom = '[data-zoom-in]';
const level = '[data-zoom-level]';
const stage = '.lightbox-stage';
const preview = '[data-lightbox-preview]';
const width = image => image.evaluate(img => img.naturalWidth);

for (const count of [1, 2, 4]) {
  test('visor de ' + count + ' imágenes, teclado y foco @cross', async ({ page }) => {
    const image = await openViewer(page, count);
    const next = page.locator('[data-lightbox-next]');
    if (count === 1) {
      await expect(next).toBeHidden();
      await expect(page.locator('[data-lightbox-previous]')).toBeHidden();
    } else {
      await page.keyboard.press('ArrowLeft');
      await expect(image).toHaveAttribute('alt', 'Muestra ' + count);
      await expect(page.locator(counter)).toHaveText(`Imagen ${count} de ${count}`);
      await next.click();
      await expect(image).toHaveAttribute('alt', 'Muestra 1');
      await page.keyboard.press('ArrowRight');
      await expect(image).toHaveAttribute('alt', 'Muestra 2');
    }
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page.locator('[data-project-zoom]').first()).toBeFocused();
  });
}

test('zoom animado, arrastre y controles alternativos', async ({ page }) => {
  const image = await openViewer(page);
  const initial = await image.boundingBox();
  await image.evaluate(img => {
    window.sizes = [];
    new ResizeObserver(() => window.sizes.push(img.clientWidth)).observe(img);
  });
  await page.locator(zoom).click();
  await expect(page.locator(level)).toHaveText('200%');
  expect(await page.evaluate(w => window.sizes.some(s => s > w + 1 && s < 2 * w - 1), initial.width)).toBe(true);
  const left = () => page.locator(stage).evaluate(e => e.scrollLeft);
  const top = () => page.locator(stage).evaluate(e => e.scrollTop);
  const start = await top();
  await page.mouse.move(720, 450);
  await page.mouse.down();
  await page.mouse.move(625, 410, { steps: 5 });
  await page.mouse.up();
  await expect.poll(top).toBeGreaterThan(start);
  for (let i = 0; i < 8; i++) await page.locator('[data-step="1"]').press('Enter');
  await expect(page.locator(level)).toHaveText('400%');
  await expect(page.locator('[data-step="1"]')).toHaveAttribute('aria-disabled', 'true');
  const before = await left();
  await page.locator('[data-pan=left]').press('Enter');
  await expect.poll(left).toBeLessThan(before);
  await page.locator('[data-step="-1"]').press('Enter');
  await expect(page.locator(level)).toHaveText('375%');
  await page.locator('[data-lightbox-next]').click();
  await expect(page.locator(level)).toBeHidden();
  expect(await left()).toBe(0);
  await page.locator(zoom).click();
  await expect(page.locator(level)).toHaveText('200%');
  await page.locator('.lightbox-close').click();
  await page.locator('[data-project-zoom]').first().click();
  await expect(page.locator(level)).toBeHidden();
  expect(await left()).toBe(0);
});

test.describe('táctil', () => {
  test.use(mobile);

  test('deslizamiento progresivo, cancelación y doble toque', async ({ page }) => {
    const image = await openViewer(page);
    const send = await touchInput(page);
    const initial = await image.boundingBox();
    await send('Start', [260, 410]);
    await send('Move', [160, 410]);
    await expect.poll(async () => (await image.boundingBox()).x).toBeLessThan(initial.x - 60);
    await send('Cancel');
    await expect.poll(async () => (await image.boundingBox()).x).toBeCloseTo(initial.x, 0);
    await expect(image).toHaveAttribute('alt', 'Muestra 1');
    await send('Start', [260, 410]);
    await send('Move', [105, 410]);
    await send('End');
    await expect(image).toHaveAttribute('alt', 'Muestra 2');
    for (let i = 0; i < 2; i++) {
      await send('Start', [195, 420]);
      await send('End');
    }
    await expect(page.locator(level)).toHaveText('200%');
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  test('pinza anclada, límites y transición de dos dedos a uno', async ({ page }) => {
    const image = await openViewer(page);
    const send = await touchInput(page);
    const focus = () => image.evaluate(img => {
      const rect = img.getBoundingClientRect();
      return [(175 - rect.x) / rect.width, (420 - rect.y) / rect.height];
    });
    const anchor = await focus();
    await page.evaluate(() => {
      document.addEventListener('pointerdown', e => { window.lastPointer = e.pointerId; });
    });
    await send('Start', [145, 420], [205, 420]);
    await send('Move', [85, 420], [265, 420]);
    await expect(page.locator(level)).toHaveText('300%');
    const after = await focus();
    expect(after[0]).toBeCloseTo(anchor[0], 2);
    expect(after[1]).toBeCloseTo(anchor[1], 2);
    await send('Move', [15, 420], [335, 420]);
    await expect(page.locator(level)).toHaveText('400%');
    await send('Move', [75, 420], [275, 420]);
    await expect(page.locator(level)).toHaveText('250%');
    // CDP ends all contacts together. Cancel just the second pointer in the DOM.
    await image.evaluate(img => img.dispatchEvent(new PointerEvent('pointercancel', {
      pointerId: window.lastPointer, pointerType: 'touch', bubbles: true,
    })));
    const x = (await image.boundingBox()).x;
    await send('Move', [5, 420], [275, 420]);
    await send('End');
    expect((await image.boundingBox()).x).toBeLessThan(x - 60);
    expect(await page.evaluate(() => visualViewport.scale)).toBe(1);
    await expect(page.locator('.lightbox-close')).toBeInViewport();
    await expect(page.locator('[data-lightbox-next]')).toBeInViewport();
  });

  test('movimiento reducido, zoom inmediato y carga progresiva @mobile', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const hits = [];
    page.on('request', r => hits.push(r.url()));
    const image = await openViewer(page);
    const originals = await page.locator('[data-project-zoom]').evaluateAll(links => links.map(a => a.href));
    const initial = await width(image);
    expect(initial).toBeLessThanOrEqual(960);
    const ratio = await page.evaluate(() => {
      const img = document.querySelector('[data-lightbox-preview]');
      const w = img.clientWidth;
      document.querySelector('[data-zoom-in]').click();
      return img.clientWidth / w;
    });
    expect(ratio).toBeCloseTo(2, 1);
    await expect.poll(() => width(image)).toBeGreaterThan(initial);
    expect(hits.filter(url => originals.includes(url))).toEqual([]);
    await page.locator(zoom).tap();
    await expect(page.locator(level)).toBeHidden();
  });

  for (const failure of ['tardía', 'fallida']) {
    test('respuesta ' + failure + ' de la mejora de resolución', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const image = await openViewer(page);
      const initial = await image.getAttribute('src');
      // Hold the actual request, not the UI. Observe the decode promise settling.
      await page.evaluate(() => {
        const decode = HTMLImageElement.prototype.decode;
        HTMLImageElement.prototype.decode = async function () {
          const url = this.src;
          try { await decode.call(this); } finally { (window.settled ??= []).push(url); }
        };
      });
      let held;
      await page.route('**/qa-1*.webp', route => { held = route; });
      await page.locator(zoom).tap();
      await expect.poll(() => Boolean(held)).toBe(true);
      if (failure === 'tardía') {
        await page.locator('[data-lightbox-next]').tap();
        await expect(image).toHaveAttribute('alt', 'Muestra 2');
        await held.continue();
      } else await held.fulfill({ body: 'broken', contentType: 'image/webp' });
      await expect.poll(() => page.evaluate(() => window.settled)).toContain(held.request().url());
      if (failure === 'tardía') await expect(image).toHaveAttribute('src', /qa-2\./);
      else await expect(image).toHaveAttribute('src', initial);
      await expect.poll(() => width(image)).toBeGreaterThan(0);
      await expect(page.locator('.lightbox-error')).toBeHidden();
    });
  }

  for (const [path, message] of [['/proyecto/', 'No se pudo cargar la imagen.'], ['/en/project/', /could not|couldn.t/i]]) {
    test('recuperación y original ' + path, async ({ page }) => {
      const broken = [];
      await page.route('**/qa-1*.webp', route => {
        broken.push(route.request().url());
        return route.fulfill({ body: 'broken', contentType: 'image/webp' });
      });
      await page.goto(path + 'qa-gallery-4/');
      const link = page.locator('[data-project-zoom]').first();
      await link.click();
      await expect(page.getByRole('alert')).toHaveText(message);
      await expect(page.locator('.lightbox-error a')).toHaveJSProperty('href', await link.evaluate(a => a.href));
      expect(broken.length).toBeLessThanOrEqual(5);
      await expect(page.locator('.lightbox-close')).toBeVisible();
      await page.keyboard.press('ArrowRight');
      await expect(page.locator('.lightbox-error')).toBeHidden();
      await expect.poll(() => width(page.locator(preview))).toBeGreaterThan(0);
      await page.keyboard.press('Escape');
      await expect(link).toBeFocused();
    });
  }
});

test.describe('imagen sin JavaScript', () => {
  test.use({ javaScriptEnabled: false, reducedMotion: 'reduce' });
  test('el enlace abre directamente el original @cross', async ({ page }) => {
    await page.goto('/proyecto/qa-gallery-1/');
    const link = page.locator('[data-project-zoom]');
    const href = await link.getAttribute('href');
    await link.click();
    await expect(page).toHaveURL(href);
    await expect(page.locator('img')).toBeVisible();
  });
});

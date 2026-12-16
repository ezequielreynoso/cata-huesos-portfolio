import { test as base, expect } from '@playwright/test';

export { expect };
export const mobile = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true };
export const test = base.extend({
  // Block external traffic even for scripts, HTML submissions and newly opened tabs.
  context: async ({ context, baseURL }, use) => {
    await context.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin === baseURL) return route.continue();
      if (url.origin === 'https://player.vimeo.com') {
        return route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Vimeo fixture</title>' });
      }
      return route.abort();
    });
    await use(context);
  },
  page: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.status() >= 400 && response.url().includes('127.0.0.1') &&
          !response.url().endsWith('/missing-page/')) errors.push(response.status() + ' ' + response.url());
    });
    await use(page);
    expect(errors, 'Errores inesperados de aplicación o recursos locales').toEqual([]);
  },
});

export async function fits(page) {
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => page.evaluate(() =>
    document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
}

export async function touchInput(page) {
  const session = await page.context().newCDPSession(page);
  return (type, ...points) => session.send('Input.dispatchTouchEvent', {
    type: 'touch' + type, touchPoints: points.map(([x, y], id) => ({ x, y, id })),
  });
}

export async function openViewer(page, count = 4) {
  await page.goto('/proyecto/qa-gallery-' + count + '/');
  const link = page.locator('[data-project-zoom]').first();
  await link.focus();
  await link.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  const image = page.locator('[data-lightbox-preview]');
  await expect.poll(() => image.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
  return image;
}

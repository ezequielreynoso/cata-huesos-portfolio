import AxeBuilder from '@axe-core/playwright';
import { routes } from '../catalog.mjs';
import { test, expect, mobile, openViewer } from './support.mjs';

test.use(mobile);
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function scan(page, state) {
  await page.evaluate(() => document.fonts.ready);
  const { violations, incomplete } = await new AxeBuilder({ page }).withTags(tags).analyze();
  if (incomplete.length) {
    await test.info().attach('Revisión manual ' + state, {
      body: JSON.stringify(incomplete.map(rule => ({ id: rule.id, targets: rule.nodes.map(n => n.target) }))),
      contentType: 'application/json',
    });
  }
  expect(violations.map(rule => ({
    id: rule.id, help: rule.helpUrl, findings: rule.nodes.map(n => [n.target, n.failureSummary]),
  })), state).toEqual([]);
}

for (const path of [...routes.map(r => r.path), '/missing-page/']) {
  test('@axe ' + path, async ({ page }) => {
    await page.goto(path);
    await scan(page, path);
  });
}

test('@axe menú y errores de contacto', async ({ page }) => {
  await page.goto('/contacto/');
  await page.locator('summary').first().click();
  await scan(page, 'menú');
  await page.keyboard.press('Escape');
  await page.locator('.contact-submit').click();
  await expect(page.locator('[aria-invalid=true]').first()).toBeFocused();
  await scan(page, 'formulario');
});

test('@axe visor, zoom y desplazamiento', async ({ page }) => {
  await openViewer(page);
  await scan(page, 'visor');
  await page.locator('[data-zoom-in]').click();
  await expect(page.locator('[data-zoom-level]')).toHaveText('200%');
  await scan(page, 'ampliado');
});

test('@axe controles de reproducción y pausa', async ({ page }) => {
  await page.goto('/animacion/');
  const button = page.locator('.preview-control button').first();
  await expect(button).toHaveAttribute('data-active', '');
  await scan(page, 'reproduciendo');
  await button.press('Space');
  await expect(button).not.toHaveAttribute('data-active', '');
  await scan(page, 'en pausa');
});

test('@axe contraste de texto, foco y borde de campo', async ({ page }) => {
  await page.goto('/contacto/');
  const field = page.locator('#contact-name');
  await field.focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('#contact-email')).toBeFocused();
  const [text, outline, border, bg] = await page.locator('#contact-email').evaluate(el => {
    const style = getComputedStyle(el);
    const root = getComputedStyle(document.documentElement);
    return [style.color, style.outlineColor, getComputedStyle(document.querySelector('#contact-name')).borderColor, root.backgroundColor];
  });
  function luminance(rgb) {
    const [r, g, b] = rgb.match(/\d+/g).map(value => {
      const channel = Number(value) / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  for (const color of [text, outline, border]) {
    const ratio = (luminance(bg) + 0.05) / (luminance(color) + 0.05);
    expect(ratio, color).toBeGreaterThanOrEqual(color === text ? 4.5 : 3);
  }
});

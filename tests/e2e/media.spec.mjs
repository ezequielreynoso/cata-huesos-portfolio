import { test, expect, mobile } from './support.mjs';
import { projects, paths } from '../catalog.mjs';
import { getVimeoVideo } from '../../src/lib/vimeo.ts';
import { showreel } from '../../src/config/showreel.ts';

const previews = '[data-preview-src]';
const controls = '.preview-control button';
const playing = '[data-preview-playing]';
async function watchPlayback(page) {
  await page.addInitScript(() => {
    window.peak = 0;
    document.addEventListener('play', () => {
      const active = [...document.querySelectorAll('.project-preview')].filter(video => !video.paused);
      window.peak = Math.max(window.peak, active.length);
    }, true);
  });
}
async function active(page, index) {
  await expect(page.locator(playing)).toHaveCount(1);
  const current = page.locator(previews).nth(index);
  await expect(current).toHaveAttribute('data-preview-playing', '');
  await expect.poll(() => current.locator('video').evaluate(v => v.currentTime)).toBeGreaterThan(0);
  expect(await page.evaluate(() => window.peak)).toBe(1);
}

test('hover de escritorio, un solo clip y pausa por teclado', async ({ page }) => {
  await watchPlayback(page);
  // Some headless hosts expose no physical mouse. Only emulate its capabilities.
  // The pointer events, media requests and video playback remain native.
  await page.addInitScript(() => {
    const query = window.matchMedia.bind(window);
    const mouse = '(any-hover: hover) and (any-pointer: fine)';
    if (!query(mouse).matches) {
      window.matchMedia = media => media === mouse ? query('all') : query(media);
    }
  });
  await page.goto('/animacion/');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('.project-preview[src]')).toHaveCount(0);
  const cards = page.locator(previews);
  for (let i = 0; i < await cards.count(); i++) {
    const card = cards.nth(i);
    await card.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect(card).toBeInViewport();
    await page.mouse.move(20, 450);
    await card.hover();
    await expect.poll(() => card.evaluate(el => el.matches(':hover'))).toBe(true);
    await active(page, i);
  }
  await page.locator(controls).last().press('Space');
  await expect(page.locator(playing)).toHaveCount(0);
  await page.locator(controls).first().press('Enter');
  await active(page, 0);
});

test.describe('previews móviles', () => {
  test.use(mobile);
  test.beforeEach(async ({ page }) => { await watchPlayback(page); });

  test('sesión nueva, pausa persistente y reactivación', async ({ page }) => {
    await page.goto('/en/animation/');
    const paused = () => page.evaluate(() => sessionStorage.getItem('project-previews-paused'));
    expect(await paused()).toBeNull();
    await active(page, 0);
    const button = page.locator(controls).first();
    await button.tap();
    expect(await paused()).toBe('true');
    await page.clock.install();
    await page.reload();
    await page.clock.runFor(500);
    expect(await paused()).toBe('true');
    await expect(page.locator('.project-preview[src]')).toHaveCount(0);
    await button.tap();
    await active(page, 0);
    expect(await paused()).toBe('false');
  });

  test('cambio de pestaña, historial y desplazamiento entre clips', async ({ page }) => {
    await page.goto('/en/animation/');
    await active(page, 0);
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await expect(page.locator(playing)).toHaveCount(0);
    await page.evaluate(() => {
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await active(page, 0);
    if (await page.locator(previews).count() > 1) {
      await page.locator(previews).nth(1).evaluate(el => el.scrollIntoView({ block: 'center' }));
      await active(page, 1);
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await active(page, 0);
    }
    await page.locator(previews).first().tap();
    await expect(page).toHaveURL(/\/en\/project\//);
    await page.goBack({ waitUntil: 'commit' });
    // Chromium can drop CDP touch emulation when restoring a cached document.
    if (!await page.evaluate(() => matchMedia('(pointer: coarse)').matches)) {
      const session = await page.context().newCDPSession(page);
      await session.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    }
    await active(page, 0);
  });

  for (const preference of ['movimiento reducido', 'ahorro de datos']) {
    test(preference + ' requiere reproducción manual', async ({ page }) => {
      await page.clock.install();
      if (preference === 'movimiento reducido') await page.emulateMedia({ reducedMotion: 'reduce' });
      else await page.addInitScript(() => Object.defineProperty(navigator.connection, 'saveData', { value: true }));
      await page.goto('/animacion/');
      await page.clock.runFor(500);
      await expect(page.locator('.project-preview[src]')).toHaveCount(0);
      await page.locator(controls).first().tap();
      await active(page, 0);
    });
  }

  for (const failure of ['red', 'permiso']) {
    test('portada de reserva ante fallo de ' + failure, async ({ page }) => {
      let attempted = false;
      if (failure === 'red') await page.route('**/previews/**', route => {
        attempted = true;
        return route.abort();
      });
      else await page.addInitScript(() => {
        HTMLMediaElement.prototype.play = () => {
          window.attempted = true;
          return Promise.reject(new DOMException('Blocked', 'NotAllowedError'));
        };
      });
      await page.goto('/animacion/');
      const first = page.locator(previews).first();
      await expect.poll(() => attempted || page.evaluate(() => window.attempted)).toBe(true);
      await expect(page.locator(controls).first()).not.toHaveAttribute('data-active', '');
      await expect(first.locator('.project-cover')).toHaveCSS('opacity', '1');
      await expect(page.locator(playing)).toHaveCount(0);
    });
  }
});

for (const lang of ['es', 'en']) {
  test('animatic local, subtítulos y descripción ' + lang, async ({ page }) => {
    const requests = [];
    page.on('request', req => { if (req.url().endsWith('.mp4')) requests.push(req.url()); });
    await page.goto(lang === 'es' ? '/proyecto/jijiji/' : '/en/project/jijiji/');
    const video = page.locator('video[controls]').first();
    await expect(video).toHaveAttribute('preload', 'none');
    await expect(video).toHaveAttribute('poster', /\.webp$/);
    await expect(video.locator('track[kind=captions]')).toHaveAttribute('srclang', lang);
    expect(requests).toHaveLength(0);
    await video.evaluate(v => v.play());
    await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(0);
    await expect.poll(() => video.evaluate(v => v.textTracks[0].cues?.length ?? 0)).toBeGreaterThan(0);
    await video.evaluate(v => { if (v instanceof HTMLVideoElement) v.pause(); });
    const details = page.locator('.project-video details').first();
    await details.locator('summary').click();
    await expect(details.locator('p')).toHaveText(/\S/);
  });
}

const embeds = [
  ...['/', '/en/', '/animacion/', '/en/animation/'].map(path => [path, [showreel]]),
  ...projects.flatMap(p => {
    const videos = [p.video, ...(p.process ?? []).map(s => s.video)].filter(v => v?.url);
    return videos.length ? paths(p).map(path => [path, videos]) : [];
  }),
];
for (const [path, videos] of embeds) {
  test('Vimeo simulado ' + path, async ({ page }) => {
    await page.goto(path);
    for (const video of videos) {
      if (!video.url) continue;
      const { player, watch } = getVimeoVideo(video.url);
      const frame = page.locator(`iframe[src="${player}"]`);
      await expect(frame).toHaveAttribute('allow', /fullscreen/);
      await expect(frame).toHaveAttribute('title', /\S/);
      await expect(frame).toHaveAttribute('loading', 'lazy');
      await frame.scrollIntoViewIfNeeded();
      await expect(frame.contentFrame().locator('title')).toHaveJSProperty('textContent', 'Vimeo fixture');
      const rect = await frame.boundingBox();
      expect(rect.width / rect.height).toBeCloseTo((video.width ?? 16) / (video.height ?? 9), 2);
      await expect(page.locator(`main a[href="${watch}"]`).first()).toBeVisible();
    }
  });
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { getVimeoVideo } from '../../src/lib/vimeo.ts';
import { galleryStyle, frameRatio } from '../../src/lib/gallery.ts';
import { anchoredZoom } from '../../src/scripts/lightbox-viewport.ts';

test('Vimeo conserva el hash privado y descarta parámetros de seguimiento', () => {
  for (const url of ['https://vimeo.com/123/ab9?fl=x', 'https://player.vimeo.com/video/123?h=ab9']) {
    const { player, watch } = getVimeoVideo(url);
    assert.equal(watch, 'https://vimeo.com/123/ab9');
    assert.equal(player, 'https://player.vimeo.com/video/123?autoplay=0&loop=0&controls=1&h=ab9');
  }
  assert.equal(getVimeoVideo('https://www.vimeo.com/789/').watch, 'https://vimeo.com/789');
});

test('Vimeo rechaza hosts engañosos, credenciales y rutas ambiguas', () => {
  for (const url of [null, '', 'http://vimeo.com/123', '//vimeo.com/123', 'https://user@vimeo.com/1',
    'https://vimeo.com:8888/1', 'https://vimeo.com.attacker.test/123', 'https://vimeo.com/not-a-video',
    'https://vimeo.com/1?h=%2F', 'https://player.vimeo.com/123']) {
    assert.equal(getVimeoVideo(url), null, String(url));
  }
});

test('los marcos conservan la proporción vertical y su inversa de escritorio', () => {
  assert.ok(Math.abs(frameRatio - 0.70577) < 0.00001);
  assert.ok(Math.abs(galleryStyle['--cover-height-ratio'] * frameRatio - 1) < 0.0005);
});

test('zoom conserva el punto de referencia y restablece el origen', () => {
  let scale = 1, x = 0, y = 0;
  const stage = {
    scrollBy({ left, top }) { x += left; y += top; },
    scrollTo({ left, top }) { x = left; y = top; },
  };
  const image = { getBoundingClientRect: () => ({ left: 10 - x, top: 20 - y, width: 200 * scale, height: 100 * scale }) };
  const zoom = anchoredZoom(stage, image, 60, 95, value => { scale = value; });
  for (const value of [1.2, 2, 4, 1]) {
    zoom(value);
    assert.deepEqual([50 * scale - x, 75 * scale - y], [50, 75]);
  }
  assert.deepEqual([x, y], [0, 0]);
});

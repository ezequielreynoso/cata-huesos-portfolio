import { test, expect } from './support.mjs';

const endpoint = 'https://formspree.io/f/testonly';
const data = { name: 'Ada', email: 'ada@example.org', subject: 'Prueba', message: 'Mensaje local' };
async function fill(page) {
  for (const [key, value] of Object.entries(data)) await page.locator('#contact-' + key).fill(value);
}

for (const path of ['/contacto/', '/en/contact/']) {
  const es = path === '/contacto/';
  test('validación, errores, reintento y éxito ' + path + ' @cross', async ({ page }) => {
    const requests = [];
    await page.route(endpoint, route => {
      requests.push(route.request());
      if (requests.length === 1) return route.fulfill({ status: 422, json: {} });
      if (requests.length === 2) return route.abort('internetdisconnected');
      return route.fulfill({ json: { ok: true } });
    });
    await page.goto(path);
    const submit = page.locator('.contact-submit');
    const status = page.locator('[data-form-status]');
    await submit.click();
    await expect(page.locator('#contact-name')).toBeFocused();
    await expect(page.locator('#contact-name-error')).toHaveText(es ? 'Completá este campo.' : 'Please fill out this field.');
    await fill(page);
    const email = page.locator('#contact-email');
    await email.fill('bad@');
    await submit.click();
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await expect(email).toBeFocused();
    await expect(page.locator('#contact-email-error')).toHaveText(es ? /válido/ : /valid email/);
    expect(requests).toHaveLength(0);
    await email.fill(data.email);
    await expect(status).toHaveAttribute('role', 'status');
    for (let attempt = 1; attempt <= 3; attempt++) {
      await submit.press('Enter');
      const success = attempt === 3;
      await expect(status).toHaveAttribute('data-state', success ? 'success' : 'error');
      await expect(status).toHaveText(success ? (es ? /Gracias/ : /Thank you/) : (es ? /reintentar/ : /Try again/));
      await expect(submit).toBeFocused();
      expect(requests).toHaveLength(attempt);
      for (const [key, value] of Object.entries(data)) {
        await expect(page.locator('#contact-' + key)).toHaveValue(success ? '' : value);
      }
    }
  });
}

test('una sola solicitud pendiente, timeout y recuperación', async ({ page }) => {
  await page.clock.install();
  let pending;
  let count = 0;
  await page.route(endpoint, route => {
    if (++count === 1) pending = route;
    else return route.fulfill({ json: {} });
  });
  await page.goto('/contacto/');
  await fill(page);
  const submit = page.locator('.contact-submit');
  const status = page.locator('[data-form-status]');
  await submit.click();
  await expect.poll(() => count).toBe(1);
  await expect(submit).toBeDisabled();
  await expect(page.locator('#contact-message')).not.toBeEditable();
  await page.locator('[data-contact-form]').evaluate(form => form.requestSubmit());
  await page.clock.fastForward(20_001);
  await expect(status).toHaveAttribute('data-state', 'error');
  await pending.abort();
  expect(count).toBe(1);
  await expect(page.locator('#contact-message')).toHaveValue(data.message);
  await expect(submit).toBeEnabled();
  await submit.click();
  await expect(status).toHaveAttribute('data-state', 'success');
  expect(count).toBe(2);
});

test.describe('alternativa HTML', () => {
  test.use({ javaScriptEnabled: false });
  test('POST nativo interceptado', async ({ page }) => {
    await page.route(endpoint, route => route.fulfill({ contentType: 'text/plain', body: 'OK' }));
    await page.goto('/en/contact/');
    await fill(page);
    const request = page.waitForRequest(endpoint);
    await page.locator('.contact-submit').click();
    const post = await request;
    expect(post.method()).toBe('POST');
    expect(Object.fromEntries(new URLSearchParams(post.postData()))).toMatchObject(data);
  });
});

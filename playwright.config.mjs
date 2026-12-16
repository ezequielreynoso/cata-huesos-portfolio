import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4391';
export default defineConfig({
  testDir: './tests/e2e',
  workers: 2,
  forbidOnly: !!process.env.CI,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL, serviceWorkers: 'block', viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure', screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'node node_modules/astro/bin/astro.mjs preview --ignore-lock --outDir .testing/production --host 127.0.0.1 --port 4391',
    env: { SITE_ENV: 'preview', SITE_URL: '' },
    url: baseURL + '/proyecto/qa-gallery-4/',
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium', channel: 'chromium', launchOptions: {
      executablePath: process.env.CHROMIUM_PATH,
      ignoreDefaultArgs: ['--disable-back-forward-cache'],
    } } },
    { name: 'firefox', grep: /@cross/, use: { browserName: 'firefox' } },
    { name: 'webkit', grep: /@cross/, use: { browserName: 'webkit' } },
    { name: 'webkit-mobile', grep: /@mobile/, use: {
      browserName: 'webkit', viewport: { width: 390, height: 844 }, deviceScaleFactor: 3,
      hasTouch: true, isMobile: true,
    } },
  ],
});

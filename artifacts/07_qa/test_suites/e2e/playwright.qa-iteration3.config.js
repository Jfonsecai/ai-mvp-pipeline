// P07.1 (iteration 3) — Playwright configuration for the iteration-3 QA browser suite (ordering and photo functions).
// Same stack as the project's playwright.config.js (real API from scripts/dev-server.js on an isolated
// PostgreSQL schema, Vite client proxying /api), but on its own ports and schema, and with a global
// setup that only migrates: every test creates its own data through the API.
//
// Run from the repository root:
//   TEST_DATABASE_URL=... npx playwright test --config artifacts/07_qa/test_suites/e2e/playwright.qa-iteration3.config.js
import { defineConfig, devices } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..', '..', '..');
const appPort = process.env.VETCARE_QA3_WEB_PORT || '5182';
const apiPort = process.env.VETCARE_QA3_API_PORT || '3302';
const appOrigin = `http://127.0.0.1:${appPort}`;
const apiOrigin = `http://127.0.0.1:${apiPort}`;
// The API entry point (tests/e2e/start-api.js) accepts only vetcare_e2e_<12 hex> schema names.
const schema = process.env.VETCARE_E2E_SCHEMA || `vetcare_e2e_${randomUUID().replaceAll('-', '').slice(0, 12)}`;
process.env.VETCARE_E2E_SCHEMA = schema;
process.env.VETCARE_QA_APP_ORIGIN = appOrigin;

export default defineConfig({
  testDir: here,
  testMatch: '*.iteration3.spec.js',
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  globalSetup: join(here, 'qa-global-setup.js'),
  globalTeardown: join(here, 'qa-global-teardown.js'),
  outputDir: join(tmpdir(), 'vetcare-qa3-e2e-results'),
  reporter: [['list']],
  use: {
    ...devices['Desktop Chrome'],
    baseURL: appOrigin,
    browserName: 'chromium',
    headless: true,
    locale: 'es-CO',
    timezoneId: 'America/Bogota',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      command: 'node tests/e2e/start-api.js',
      cwd: root,
      url: `${apiOrigin}/api/health`,
      timeout: 30_000,
      reuseExistingServer: false,
      env: { APP_ORIGIN: appOrigin, NODE_ENV: 'test', PORT: apiPort, VETCARE_E2E_SCHEMA: schema, FEATURES: 'stock,orders,order_status,order_cancel_owner,order_cancel_provider' },
    },
    {
      command: `npm run dev --workspace client -- --config "${join(here, 'vite.qa-iteration3.config.js')}" --host 127.0.0.1 --port ${appPort} --strictPort`,
      cwd: root,
      url: appOrigin,
      timeout: 30_000,
      reuseExistingServer: false,
      env: { API_PROXY_TARGET: apiOrigin },
    },
  ],
});

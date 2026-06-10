import { defineConfig, devices } from '@playwright/test';

/**
 * E2E espera stack con usuarios seed:
 * - Docker: `docker compose up -d` → http://localhost:8081 (nginx proxifica /api)
 * - Dev: API :8001, `pnpm dev` en web :5173 → PLAYWRIGHT_BASE_URL=http://localhost:5173
 */
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:5173';

export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/global-setup.ts',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: 'list',
  timeout: 60_000,
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});

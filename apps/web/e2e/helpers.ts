import { type APIRequestContext, type Page, test } from '@playwright/test';

export const DEMO_PASSWORD = 'Sigerem2024!';

export const DEMO_USERS = {
  admin: 'admin@sigerem.gob.mx',
  estatal: 'estatal@sigerem.gob.mx',
  municipal: 'municipal@sigerem.gob.mx',
} as const;

const apiOrigin = process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:8001';

export async function skipIfApiDown(request: APIRequestContext): Promise<void> {
  try {
    const res = await request.get(`${apiOrigin}/api/health`, { timeout: 5_000 });
    if (!res.ok()) {
      test.skip(true, `API health returned ${res.status()}`);
    }
    const body = await res.json();
    if (body?.status !== 'ok') {
      test.skip(true, 'API health body unexpected');
    }
  } catch {
    test.skip(true, 'API not reachable — start docker compose or dev API + web');
  }
}

export async function login(page: Page, email: string): Promise<void> {
  await page.goto('/login');
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(DEMO_PASSWORD);
  await page.getByRole('button', { name: /Iniciar sesion/i }).click();
  await page.waitForURL(/\/dashboard/, { timeout: 30_000 });
}

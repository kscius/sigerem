import { expect, test } from '@playwright/test';
import { DEMO_USERS, login, skipIfApiDown } from './helpers';

test.describe('Dashboard', () => {
  test.beforeEach(async ({ request }) => {
    await skipIfApiDown(request);
  });

  test('municipal dashboard shows KPI section', async ({ page }) => {
    await login(page, DEMO_USERS.municipal);
    await expect(page.getByRole('heading', { name: /Dashboard/i })).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/Programas activos|Expedientes|Reportes/i).first()).toBeVisible();
  });

  test('estatal dashboard loads graficos', async ({ page }) => {
    await login(page, DEMO_USERS.estatal);
    await expect(page.getByRole('heading', { name: /Dashboard/i })).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/Municipios prioritarios|Urgencias/i).first()).toBeVisible();
  });
});

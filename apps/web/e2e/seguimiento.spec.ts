import { expect, test } from '@playwright/test';
import { DEMO_USERS, login, skipIfApiDown } from './helpers';

test.describe('Seguimiento estatal', () => {
  test.beforeEach(async ({ request }) => {
    await skipIfApiDown(request);
  });

  test('estatal browses panel alertas and asesores', async ({ page }) => {
    await login(page, DEMO_USERS.estatal);
    await page.getByRole('link', { name: /Seguimiento Estatal/i }).click();
    await expect(page.getByRole('heading', { name: /Seguimiento Estatal/i })).toBeVisible();

    await page.getByRole('tab', { name: 'Alertas' }).click();
    await expect(page.getByRole('tabpanel')).toBeVisible();

    await page.getByRole('tab', { name: 'Asesores' }).click();
    await expect(page.getByRole('button', { name: /Nueva asignacion/i })).toBeVisible();
  });
});

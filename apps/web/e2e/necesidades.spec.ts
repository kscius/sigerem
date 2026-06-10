import { expect, test } from '@playwright/test';
import { DEMO_USERS, login, skipIfApiDown } from './helpers';

test.describe('Necesidades', () => {
  test.beforeEach(async ({ request }) => {
    await skipIfApiDown(request);
  });

  test('municipal creates necesidad and transitions in kanban', async ({ page }) => {
    await login(page, DEMO_USERS.municipal);
    await page.getByRole('link', { name: /Necesidades/i }).click();
    await expect(page.getByRole('heading', { name: /Registro de Necesidades/i })).toBeVisible();

    await page.getByRole('button', { name: /Nueva necesidad/i }).click();
    await page.locator('#titulo').fill('E2E Necesidad prueba');
    await page.locator('#descripcion').fill('Descripcion de prueba para flujo e2e de necesidades.');
    await page.getByRole('button', { name: 'Guardar' }).click();
    await expect(page.getByText('Necesidad registrada')).toBeVisible({ timeout: 15_000 });

    const card = page.getByText('E2E Necesidad prueba').first();
    await expect(card).toBeVisible();
    const transitionBtn = page.getByRole('button', { name: /En analisis/i }).first();
    if (await transitionBtn.isVisible()) {
      await transitionBtn.click();
      await expect(page.getByText('Estatus actualizado')).toBeVisible({ timeout: 15_000 });
    }
  });

  test('admin can edit and delete necesidad', async ({ page }) => {
    await login(page, DEMO_USERS.admin);
    await page.goto('/necesidades');
    await expect(page.getByRole('heading', { name: /Registro de Necesidades/i })).toBeVisible();

    const editBtn = page.getByRole('button', { name: 'Editar necesidad' }).first();
    if (!(await editBtn.isVisible())) {
      test.skip(true, 'No hay necesidades para editar en seed');
    }

    await editBtn.click();
    await page.locator('#titulo').fill('E2E Necesidad editada');
    await page.getByRole('button', { name: 'Guardar' }).click();
    await expect(page.getByText('Necesidad actualizada')).toBeVisible({ timeout: 15_000 });

    const deleteTrigger = page.getByRole('button', { name: 'Eliminar necesidad' }).first();
    await deleteTrigger.click();
    await page.getByRole('button', { name: 'Eliminar' }).last().click();
    await expect(page.getByText('Necesidad eliminada')).toBeVisible({ timeout: 15_000 });
  });
});

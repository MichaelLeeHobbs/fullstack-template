import { test as setup, expect } from '@playwright/test';
import { ADMIN, ADMIN_STATE_FILE } from '../fixtures/test-fixtures';

setup('authenticate as admin', async ({ page }) => {
  await page.goto('/login');

  await page.getByLabel('Email').fill(ADMIN.email);
  await page.getByLabel('Password').fill(ADMIN.password);
  await page.getByRole('button', { name: /login/i }).click();

  await expect(page.getByRole('heading', { name: /welcome/i })).toBeVisible();

  await page.context().storageState({ path: ADMIN_STATE_FILE });
});

import { test, expect } from '@playwright/test';

test('public login page loads', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: /login/i })).toBeVisible();
});

test('unauthenticated access to a protected route redirects to login', async ({ page }) => {
  await page.goto('/app/dashboard');
  await expect(page).toHaveURL(/.*\/login/);
  await expect(page.getByRole('heading', { name: /login/i })).toBeVisible();
});

test('invalid routes display the not-found page', async ({ page }) => {
  await page.goto('/app/does-not-exist');
  await expect(page.getByRole('heading', { name: /not found/i })).toBeVisible();
});

test('application shell renders at mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: /login/i })).toBeVisible();
});

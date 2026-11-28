import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('**/api/v1/auth/refresh', (route) =>
    route.fulfill({
      status: 401,
      contentType: 'application/json',
      body: JSON.stringify({ error: { code: 'invalid_token', message: 'No session.' } }),
    })
  );
});

test('public login page loads', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
});

test('unauthenticated access to a protected route redirects to login', async ({ page }) => {
  await page.goto('/app/dashboard');
  await expect(page).toHaveURL(/.*\/login/);
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
});

test('invalid routes display the not-found page', async ({ page }) => {
  await page.goto('/app/does-not-exist');
  await expect(page.getByRole('heading', { name: /not found/i })).toBeVisible();
});

test('application shell renders at mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
});

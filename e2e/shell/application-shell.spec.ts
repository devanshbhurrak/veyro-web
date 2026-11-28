import { expect, test, type Page } from '@playwright/test';

const user = {
  id: 'user-id',
  full_name: 'Asha Rao',
  email: 'asha@veyro.test',
  email_verified: true,
};

const authResult = {
  access_token: 'access-token',
  refresh_token: 'refresh-token',
  token_type: 'Bearer',
  expires_in: 900,
  refresh_expires_in: 2_592_000,
  session_id: 'session-id',
  user,
};

function json(status: number, body: unknown) {
  return {
    status,
    contentType: 'application/json',
    body: JSON.stringify(body),
  };
}

async function mockApplication(page: Page) {
  await page.route('**/api/v1/auth/refresh', (route) => route.fulfill(json(200, authResult)));
  await page.route('**/api/v1/auth/logout', (route) => route.fulfill({ status: 204, body: '' }));
  await page.route('**/api/v1/workspaces', (route) =>
    route.fulfill(
      json(200, {
        workspaces: [
          {
            id: 'tenant-1',
            name: 'Asha Traders',
            slug: 'asha-traders',
            status: 'active',
            roles: ['owner'],
          },
        ],
      })
    )
  );
  await page.route('**/api/v1/workspaces/tenant-1/company', (route) =>
    route.fulfill(
      json(200, {
        company: {
          id: 'company-1',
          trade_name: 'Asha Traders Pvt Ltd',
          legal_name: 'Asha Traders Private Limited',
          city: 'Pune',
          state_code: 'MH',
        },
      })
    )
  );
  await page.route('**/api/v1/workspaces/tenant-1/onboarding/status', (route) =>
    route.fulfill(
      json(200, {
        company: { id: 'company-1' },
        ready: true,
        completed: 2,
        mandatory: 2,
        checklist: [
          { key: 'profile', label: 'Company profile', mandatory: true, complete: true },
          { key: 'tax', label: 'Tax details', mandatory: true, complete: true },
        ],
      })
    )
  );
}

async function openApplication(page: Page, path = '/app/dashboard') {
  await mockApplication(page);
  await page.goto(path);
  await expect(page.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeVisible();
}

test.describe('application shell desktop', () => {
  test.beforeEach(({ page }, testInfo) => {
    const isDesktopViewport = (page.viewportSize()?.width ?? 0) >= 1024;
    test.skip(testInfo.project.name !== 'chromium' || !isDesktopViewport, 'Desktop shell');
  });

  test('shows business identity, navigation groups and truthful availability', async ({ page }) => {
    await openApplication(page);

    const identity = page.getByLabel('Active business');
    await expect(identity).toContainText('Asha Traders Pvt Ltd');
    await expect(identity).toContainText('Asha Traders');

    const navigation = page.getByRole('navigation', { name: 'Application' });
    for (const group of [
      'Overview',
      'Transactions',
      'Business Management',
      'Finance & Reports',
      'Application',
    ]) {
      await expect(navigation.getByRole('button', { name: group })).toBeVisible();
    }

    await expect(navigation.getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    await expect(navigation.getByRole('link', { name: 'Parties' })).toBeVisible();
    await expect(navigation.getByRole('link', { name: 'Sales' })).toHaveCount(0);
    await expect(navigation.getByText('Soon').first()).toBeVisible();

    await expect(page.getByText(/revenue/i)).toHaveCount(0);
    await expect(page.getByText('Company profile')).toBeVisible();
  });

  test('collapses, exposes tooltips and persists the preference after refresh', async ({
    page,
  }) => {
    await openApplication(page);

    await page.getByRole('button', { name: 'Collapse sidebar' }).click();
    await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible();

    await page
      .getByTestId('app-navigation')
      .getByRole('link', { name: 'Dashboard', exact: true })
      .hover();
    await expect(page.getByRole('tooltip')).toContainText('Dashboard');

    await page.reload();
    await expect(page.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible();

    await page.getByRole('button', { name: 'Expand sidebar' }).click();
    await expect(page.getByRole('button', { name: 'Collapse sidebar' })).toBeVisible();
  });

  test('opens an honest global search state and closes with Escape', async ({ page }) => {
    await openApplication(page);

    await page.getByRole('button', { name: 'Search' }).click();
    const dialog = page.getByRole('dialog', { name: 'Global search' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Search isn’t available yet')).toBeVisible();
    await expect(dialog.getByText(/does not include a global search service/)).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('shows planned Quick Create actions as disabled', async ({ page }) => {
    await openApplication(page);

    await page.getByRole('button', { name: 'Quick Create' }).click();
    const menu = page.getByRole('menu');
    await expect(menu.getByText(/Parties and Items & Services are available now/)).toBeVisible();
    await expect(menu.getByRole('menuitem', { name: /Sales invoice/ })).toHaveAttribute(
      'data-disabled',
      ''
    );
  });

  test('opens the available catalogue and renders its company-scoped item list', async ({
    page,
  }) => {
    await mockApplication(page);
    await page.route(
      '**/api/v1/workspaces/tenant-1/companies/company-1/catalogue/categories',
      (route) => route.fulfill(json(200, { categories: [] }))
    );
    await page.route(
      '**/api/v1/workspaces/tenant-1/companies/company-1/catalogue/items**',
      (route) =>
        route.fulfill(
          json(200, {
            items: [
              {
                id: 'item-1',
                tenant_id: 'tenant-1',
                company_id: 'company-1',
                item_type: 'goods',
                sku: 'DESK-001',
                name: 'Office desk',
                description: null,
                category_id: null,
                base_unit_id: 'unit-1',
                hsn_sac_code: null,
                is_sellable: true,
                is_purchasable: true,
                status: 'active',
                created_at: '2026-11-17T00:00:00Z',
                updated_at: '2026-11-17T00:00:00Z',
                row_version: 1,
              },
            ],
            total: 1,
          })
        )
    );
    await page.goto('/app/items');

    await expect(page.getByRole('heading', { name: 'Items & Services', level: 1 })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Office desk' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'DESK-001' })).toBeVisible();
    await expect(page.getByRole('table')).toBeVisible();
  });

  test('supports direct navigation, refresh and 404 handling', async ({ page }) => {
    await openApplication(page);
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeVisible();

    await page.goto('/app/not-a-module');
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  });

  test('has no horizontal overflow at desktop width', async ({ page }) => {
    await openApplication(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
  });
});

test.describe('application shell mobile', () => {
  test.beforeEach(({ page }, testInfo) => {
    const isMobileViewport = (page.viewportSize()?.width ?? 0) < 1024;
    test.skip(testInfo.project.name !== 'mobile-chrome' || !isMobileViewport, 'Mobile shell');
  });

  test('opens the navigation drawer and closes it with Escape', async ({ page }) => {
    await openApplication(page);

    await expect(page.locator('[data-sidebar="desktop"]')).toBeHidden();
    await page.getByRole('button', { name: 'Open navigation' }).click();

    const drawer = page.getByRole('dialog', { name: 'Application navigation' });
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole('navigation', { name: 'Application' })).toBeVisible();
    await expect(drawer.getByText('Asha Traders Pvt Ltd')).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
  });

  test('closes the drawer after selecting a navigation item', async ({ page }) => {
    await openApplication(page);

    await page.getByRole('button', { name: 'Open navigation' }).click();
    const drawer = page.getByRole('dialog', { name: 'Application navigation' });
    await expect(drawer).toBeVisible();

    await drawer.getByRole('link', { name: 'Dashboard', exact: true }).click();
    await expect(drawer).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeVisible();
  });

  test('keeps the compact shell within the viewport', async ({ page }) => {
    await openApplication(page);

    await expect(page.getByRole('button', { name: 'Search' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Quick Create' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Account menu' })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
  });
});

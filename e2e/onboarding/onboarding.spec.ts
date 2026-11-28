import { expect, test, type Page, type Route } from '@playwright/test';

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

const workspace = {
  id: 'tenant-e2e',
  name: 'Asha Traders',
  slug: 'asha-traders',
  status: 'active',
  membership_id: 'membership-1',
  roles: ['owner'],
};

function json(status: number, body: unknown) {
  return { status, contentType: 'application/json', body: JSON.stringify(body) };
}

function notFoundCompany(route: Route) {
  return route.fulfill(
    json(404, {
      error: { code: 'company_not_found', message: 'Complete company onboarding to continue.' },
    })
  );
}

async function mockSession(page: Page) {
  await page.route('**/api/v1/auth/refresh', (route) => route.fulfill(json(200, authResult)));
  await page.route('**/api/v1/auth/logout', (route) => route.fulfill({ status: 204, body: '' }));
}

interface BackendState {
  workspaces: (typeof workspace)[];
  company: { id: string; trade_name: string } | null;
  ready: boolean;
}

async function mockBackend(page: Page, state: BackendState) {
  await page.route('**/api/v1/workspaces', (route) => {
    if (route.request().method() === 'POST') {
      const body = route.request().postDataJSON() as { name: string; slug?: string };
      const created = {
        ...workspace,
        name: body.name,
        slug: body.slug ?? 'generated-workspace',
      };
      state.workspaces = [created];
      return route.fulfill(json(201, { workspace: created }));
    }
    return route.fulfill(
      json(200, { workspaces: state.workspaces.length > 0 ? state.workspaces : null })
    );
  });
  await page.route('**/api/v1/workspaces/tenant-e2e/company', (route) =>
    state.company ? route.fulfill(json(200, { company: state.company })) : notFoundCompany(route)
  );
  await page.route('**/api/v1/workspaces/tenant-e2e/onboarding/status', (route) =>
    route.fulfill(
      json(200, {
        company: state.company,
        ready: state.ready,
        completed: state.ready ? 12 : 10,
        mandatory: 12,
        checklist: state.ready
          ? []
          : [
              {
                key: 'number_series',
                label: 'Document number series',
                complete: false,
                message: 'Create the required document number series.',
              },
              { key: 'company_settings', label: 'Company settings', complete: true },
            ],
      })
    )
  );
  await page.route('**/api/v1/workspaces/tenant-e2e/companies', (route) => {
    state.company = { id: 'company-1', trade_name: 'Asha Traders' };
    state.ready = true;
    return route.fulfill(json(201, { company: state.company, tax_registration: null }));
  });
}

async function fillAddressStep(page: Page) {
  await page.getByLabel('Address line 1').fill('12 Market Road');
  await page.getByLabel('City', { exact: true }).fill('Bengaluru');
  await page.getByLabel('State', { exact: true }).click();
  await page.getByRole('option', { name: 'Karnataka' }).click();
  await page.getByLabel('PIN code').fill('560001');
}

test.describe('workspace and company onboarding', () => {
  test('creates a workspace, refreshes context and continues to company onboarding', async ({
    page,
  }) => {
    const state: BackendState = { workspaces: [], company: null, ready: false };
    await page.route('**/api/v1/auth/login', (route) => route.fulfill(json(200, authResult)));
    let refreshCalls = 0;
    await page.route('**/api/v1/auth/refresh', (route) => {
      refreshCalls += 1;
      return refreshCalls === 1
        ? route.fulfill(json(401, { error: { code: 'invalid_token', message: 'No session.' } }))
        : route.fulfill(json(200, authResult));
    });
    await mockBackend(page, state);

    await page.goto('/login');
    await page.getByLabel('Email').fill(user.email);
    await page.getByLabel('Password', { exact: true }).fill('veyro12345');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page).toHaveURL(/\/app\/onboarding\/workspace$/);
    await expect(page.getByRole('heading', { name: 'Create your workspace' })).toBeVisible();

    await page.getByLabel('Workspace name').fill('Asha Traders');
    await page.getByLabel('Workspace URL name (optional)').fill('asha-traders');
    await page.getByRole('button', { name: 'Create workspace' }).click();

    await expect(page).toHaveURL(/\/app\/onboarding\/company$/);
    await expect(page.getByRole('heading', { name: 'Tell us about your business' })).toBeVisible();

    // A browser refresh rebuilds company context from the backend.
    await page.reload();
    await expect(page).toHaveURL(/\/app\/onboarding\/company$/);
    await expect(page.getByRole('heading', { name: 'Tell us about your business' })).toBeVisible();
  });

  test('completes company onboarding and enters the protected application', async ({ page }) => {
    const state: BackendState = { workspaces: [workspace], company: null, ready: false };
    await mockSession(page);
    await mockBackend(page, state);

    await page.goto('/app/onboarding/company');
    await expect(page.getByRole('heading', { name: 'Tell us about your business' })).toBeVisible();

    await page.getByLabel('Business name').fill('Asha Traders');
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByRole('heading', { name: 'How can customers reach you?' })).toBeVisible();
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(
      page.getByRole('heading', { name: 'Where is your business located?' })
    ).toBeVisible();
    await fillAddressStep(page);
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByRole('heading', { name: 'GST and tax registration' })).toBeVisible();
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByRole('heading', { name: 'Financial preferences' })).toBeVisible();
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByRole('heading', { name: 'Review your business profile' })).toBeVisible();
    await expect(page.getByText('12 Market Road')).toBeVisible();
    await page.getByRole('button', { name: 'Create company' }).click();

    await expect(page).toHaveURL(/\/app\/dashboard$/);
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  });

  test('shows backend validation errors for an invalid GSTIN', async ({ page }) => {
    const state: BackendState = { workspaces: [workspace], company: null, ready: false };
    await mockSession(page);
    await mockBackend(page, state);

    await page.goto('/app/onboarding/company');
    await page.getByLabel('Business name').fill('Asha Traders');
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await fillAddressStep(page);
    await page.getByRole('button', { name: 'Continue' }).click();

    await page.getByLabel('GST registration').click();
    await page.getByRole('option', { name: 'Registered for GST', exact: true }).click();
    await page.getByLabel('GSTIN').fill('INVALID');
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByText('Enter a valid 15-character GSTIN.')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'GST and tax registration' })).toBeVisible();
  });

  test('resumes at the setup checklist for an incomplete company', async ({ page }) => {
    const state: BackendState = {
      workspaces: [workspace],
      company: { id: 'company-1', trade_name: 'Asha Traders' },
      ready: false,
    };
    await mockSession(page);
    await mockBackend(page, state);

    await page.goto('/app/dashboard');

    await expect(page).toHaveURL(/\/app\/onboarding\/complete$/);
    await expect(page.getByText('Setup checklist')).toBeVisible();
    await expect(page.getByText('Create the required document number series.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Go to dashboard' })).toBeDisabled();
  });

  test('keeps the user on workspace creation when the request fails', async ({ page }) => {
    const state: BackendState = { workspaces: [], company: null, ready: false };
    await mockSession(page);
    await mockBackend(page, state);
    await page.route('**/api/v1/workspaces', (route) =>
      route.request().method() === 'POST' ? route.abort() : route.fallback()
    );

    await page.goto('/app/onboarding/workspace');
    await page.getByLabel('Workspace name').fill('Asha Traders');
    await page.getByRole('button', { name: 'Create workspace' }).click();

    await expect(page.getByRole('alert')).toContainText(/Network error|Unable to reach the server/);
    await expect(page).toHaveURL(/\/app\/onboarding\/workspace$/);
  });
});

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

async function mockSignedOut(page: Page) {
  await page.route('**/api/v1/auth/refresh', (route) =>
    route.fulfill(json(401, { error: { code: 'invalid_token', message: 'No session.' } }))
  );
}

async function mockSignedIn(page: Page) {
  await page.route('**/api/v1/auth/refresh', (route) => route.fulfill(json(200, authResult)));
  await page.route('**/api/v1/auth/logout', (route) => route.fulfill({ status: 204, body: '' }));
}

async function mockWorkspaceReady(page: Page) {
  await page.route('**/api/v1/workspaces', (route) =>
    route.fulfill(
      json(200, {
        workspaces: [
          {
            id: 'tenant-1',
            name: 'Asha Traders',
            slug: 'asha-traders',
            status: 'active',
          },
        ],
      })
    )
  );
  await page.route('**/api/v1/workspaces/tenant-1/company', (route) =>
    route.fulfill(json(200, { company: { id: 'company-1', trade_name: 'Asha Traders' } }))
  );
  await page.route('**/api/v1/workspaces/tenant-1/onboarding/status', (route) =>
    route.fulfill(
      json(200, {
        company: { id: 'company-1' },
        ready: true,
        completed: 12,
        mandatory: 12,
        checklist: [],
      })
    )
  );
}

async function mockNoWorkspace(page: Page) {
  await page.route('**/api/v1/workspaces', (route) => route.fulfill(json(200, { workspaces: [] })));
}

async function signIn(page: Page, email = user.email, password = 'veyro12345') {
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
}

test.describe('authentication', () => {
  test('signs in and keeps tokens out of browser storage', async ({ page }) => {
    await mockSignedOut(page);
    await page.route('**/api/v1/auth/login', (route) => route.fulfill(json(200, authResult)));
    await mockWorkspaceReady(page);

    await page.goto('/login');
    await signIn(page);

    await expect(page).toHaveURL(/\/app\/dashboard$/);
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    const persisted = await page.evaluate(() => ({
      local: JSON.stringify({ ...localStorage }),
      session: JSON.stringify({ ...sessionStorage }),
    }));
    expect(persisted.local).not.toContain('access-token');
    expect(persisted.local).not.toContain('refresh-token');
    expect(persisted.session).not.toContain('access-token');
    expect(persisted.session).not.toContain('refresh-token');
  });

  test('shows the server error for invalid credentials', async ({ page }) => {
    await mockSignedOut(page);
    await page.route('**/api/v1/auth/login', (route) =>
      route.fulfill(
        json(401, {
          error: { code: 'invalid_credentials', message: 'Invalid email or password.' },
        })
      )
    );

    await page.goto('/login');
    await signIn(page, user.email, 'wrong-password');

    await expect(page.getByRole('alert')).toContainText('Invalid email or password.');
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByLabel('Email')).toHaveValue(user.email);
  });

  test('returns to the requested page after signing in from a guard redirect', async ({ page }) => {
    await mockSignedOut(page);
    await page.route('**/api/v1/auth/login', (route) => route.fulfill(json(200, authResult)));
    await mockWorkspaceReady(page);

    await page.goto('/app/sales');
    await expect(page).toHaveURL(/\/login\?next=%2Fapp%2Fsales/);

    await signIn(page);
    await expect(page).toHaveURL(/\/app\/sales$/);
    await expect(page.getByRole('heading', { name: 'Sales', exact: true })).toBeVisible();
  });

  test('validates registration before calling the API', async ({ page }) => {
    await mockSignedOut(page);
    let apiCalls = 0;
    await page.route('**/api/v1/auth/register', (route) => {
      apiCalls += 1;
      return route.fulfill({ status: 201, body: '' });
    });

    await page.goto('/register');
    await page.getByRole('button', { name: 'Create account' }).click();

    await expect(page.getByText('Enter your full name.')).toBeVisible();
    await expect(page.getByText('Enter your email address.')).toBeVisible();
    expect(apiCalls).toBe(0);
  });

  test('completes registration and shows the verification step', async ({ page }) => {
    await mockSignedOut(page);
    await page.route('**/api/v1/auth/register', (route) =>
      route.fulfill(json(201, { message: 'Registration successful. Check your email.' }))
    );

    await page.goto('/register');
    await page.getByLabel('Full name').fill(user.full_name);
    await page.getByLabel('Email').fill(user.email);
    await page.getByLabel('Password', { exact: true }).fill('veyro12345');
    await page.getByLabel('Confirm password').fill('veyro12345');
    await page.getByRole('button', { name: 'Create account' }).click();

    await expect(page.getByRole('heading', { name: 'Check your email' })).toBeVisible();
    await expect(page.getByText(user.email)).toBeVisible();
  });

  test('verifies an email token', async ({ page }) => {
    await mockSignedOut(page);
    await page.route('**/api/v1/auth/verify-email', (route) =>
      route.fulfill(json(200, { message: 'Email verified successfully.' }))
    );

    await page.goto('/verify-email?token=verification-token');

    await expect(
      page.getByText('Your email address is verified. You can now sign in.')
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Continue to sign in' })).toBeVisible();
  });

  test('requests a password reset link', async ({ page }) => {
    await mockSignedOut(page);
    await page.route('**/api/v1/auth/password/forgot', (route) =>
      route.fulfill(json(202, { message: 'If the account exists, an email has been sent.' }))
    );

    await page.goto('/forgot-password');
    await page.getByLabel('Email').fill(user.email);
    await page.getByRole('button', { name: 'Send reset link' }).click();

    await expect(page.getByRole('heading', { name: 'Check your email' })).toBeVisible();
  });

  test('resets the password with a token', async ({ page }) => {
    await mockSignedOut(page);
    await page.route('**/api/v1/auth/password/reset', (route) =>
      route.fulfill({ status: 204, body: '' })
    );

    await page.goto('/reset-password?token=reset-token');
    await page.getByLabel('New password', { exact: true }).fill('veyro12345');
    await page.getByLabel('Confirm new password').fill('veyro12345');
    await page.getByRole('button', { name: 'Update password' }).click();

    await expect(page.getByRole('heading', { name: 'Password updated' })).toBeVisible();
  });

  test('restores a session from the refresh cookie and signs out', async ({ page }) => {
    await mockSignedIn(page);
    await mockWorkspaceReady(page);

    await page.goto('/login');
    await expect(page).toHaveURL(/\/app\/dashboard$/);

    await page.getByRole('button', { name: 'Account menu' }).click();
    await page.getByRole('menuitem', { name: 'Sign out', exact: true }).click();

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  });

  test('supports keyboard-only sign in', async ({ page }) => {
    await mockSignedOut(page);
    await page.route('**/api/v1/auth/login', (route) => route.fulfill(json(200, authResult)));
    await mockWorkspaceReady(page);

    await page.goto('/login');
    await page.getByLabel('Email').focus();
    await page.keyboard.type(user.email);
    await page.keyboard.press('Tab');
    await page.keyboard.type('veyro12345');
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/\/app\/dashboard$/);
  });

  test('routes a signed-in user without a workspace to onboarding', async ({ page }) => {
    await mockSignedIn(page);
    await mockNoWorkspace(page);

    await page.goto('/app/dashboard');

    await expect(page).toHaveURL(/\/app\/onboarding\/workspace$/);
    await expect(page.getByRole('heading', { name: 'Create your workspace' })).toBeVisible();
  });

  test('clears the session and explains expiry when renewal is rejected', async ({ page }) => {
    let refreshCalls = 0;
    await page.route('**/api/v1/auth/refresh', (route) => {
      refreshCalls += 1;
      return refreshCalls === 1
        ? route.fulfill(json(200, authResult))
        : route.fulfill(
            json(401, { error: { code: 'expired_token', message: 'The session has expired.' } })
          );
    });
    await page.route('**/api/v1/workspaces', (route) =>
      route.fulfill(json(401, { error: { code: 'unauthenticated', message: 'Sign in again.' } }))
    );

    await page.goto('/app/dashboard');

    await expect(page).toHaveURL(/\/login$/);
    await expect(
      page.getByText('Your session expired or was revoked. Sign in again to continue.')
    ).toBeVisible();
  });
});

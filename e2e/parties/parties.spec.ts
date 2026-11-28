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

interface SeedParty {
  id: string;
  tenant_id: string;
  party_code: string | null;
  display_name: string;
  legal_name: string | null;
  party_kind: 'business' | 'individual';
  email: string | null;
  phone_e164: string | null;
  pan: string | null;
  notes: string | null;
  status: 'active' | 'inactive' | 'archived';
  created_by: string;
  updated_by: string;
  created_at: string;
  updated_at: string;
  row_version: number;
  roles: ('customer' | 'supplier')[];
}

function json(status: number, body: unknown) {
  return { status, contentType: 'application/json', body: JSON.stringify(body) };
}

function rawParty(party: SeedParty) {
  const raw: Record<string, unknown> = { ...party };
  delete raw.roles;
  return raw;
}

function makeParty(id: string, displayName: string, overrides: Partial<SeedParty> = {}): SeedParty {
  return {
    id: id,
    tenant_id: 'tenant-1',
    party_code: null,
    display_name: displayName,
    legal_name: null,
    party_kind: 'business',
    email: null,
    phone_e164: null,
    pan: null,
    notes: null,
    status: 'active',
    created_by: 'user-id',
    updated_by: 'user-id',
    created_at: '2026-11-14T10:00:00Z',
    updated_at: '2026-11-14T10:00:00Z',
    row_version: 1,
    roles: ['customer'],
    ...overrides,
  };
}

async function mockAuthAndContext(page: Page) {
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
        checklist: [],
      })
    )
  );
}

interface BackendState {
  parties: SeedParty[];
  listStatus?: number;
}

async function mockPartiesApi(page: Page, state: BackendState) {
  await page.route('**/api/v1/workspaces/tenant-1/companies/company-1/parties**', (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const suffix = url.pathname.split('/parties')[1] ?? '';
    const method = request.method();

    if (state.listStatus) {
      return route.fulfill(
        json(state.listStatus, {
          error: {
            code: state.listStatus === 403 ? 'forbidden' : 'internal_error',
            message:
              state.listStatus === 403
                ? 'You do not have permission to view parties.'
                : 'The server is temporarily unavailable.',
          },
        })
      );
    }

    if (!suffix) {
      if (method === 'GET') {
        const customer = url.searchParams.get('customer') === 'true';
        const supplier = url.searchParams.get('supplier') === 'true';
        const status = url.searchParams.get('status');
        const pageNumber = Number(url.searchParams.get('page') ?? '1');
        const pageSize = Number(url.searchParams.get('page_size') ?? '20');

        const filtered = state.parties
          .filter((party) => !customer || party.roles.includes('customer'))
          .filter((party) => !supplier || party.roles.includes('supplier'))
          .filter((party) => !status || party.status === status)
          .sort((left, right) => left.display_name.localeCompare(right.display_name));
        const start = (pageNumber - 1) * pageSize;

        return route.fulfill(
          json(200, {
            parties: filtered.slice(start, start + pageSize).map(rawParty),
            total: filtered.length,
          })
        );
      }

      if (method === 'POST') {
        const body = request.postDataJSON() as Record<string, unknown>;
        const created = makeParty(
          `00000000-0000-4000-8000-${String(state.parties.length + 1).padStart(12, '0')}`,
          String(body.display_name),
          {
            party_code: (body.party_code as string | undefined) ?? null,
            legal_name: (body.legal_name as string | undefined) ?? null,
            party_kind: (body.party_kind as SeedParty['party_kind']) ?? 'business',
            email: (body.email as string | undefined) ?? null,
            phone_e164: (body.phone_e164 as string | undefined) ?? null,
            pan: (body.pan as string | undefined) ?? null,
            notes: (body.notes as string | undefined) ?? null,
            status: (body.status as SeedParty['status']) ?? 'active',
            roles: [
              ...(body.customer ? (['customer'] as const) : []),
              ...(body.supplier ? (['supplier'] as const) : []),
            ],
          }
        );
        if (
          created.party_code &&
          state.parties.some(
            (party) => party.status === 'active' && party.party_code === created.party_code
          )
        ) {
          return route.fulfill(
            json(409, {
              error: {
                code: 'conflict',
                message: 'A party with this code already exists in the tenant.',
              },
            })
          );
        }
        state.parties.push(created);
        return route.fulfill(json(201, { party: rawParty(created) }));
      }
    }

    const match = suffix.match(/^\/([^/]+)(?:\/(archive|reactivate))?$/);
    const party = match ? state.parties.find((candidate) => candidate.id === match[1]) : null;
    if (!party) {
      return route.fulfill(
        json(404, { error: { code: 'not_found', message: 'Party not found.' } })
      );
    }

    if (method === 'GET' && !match?.[2]) {
      return route.fulfill(json(200, { party: rawParty(party) }));
    }

    if (method === 'PATCH' && !match?.[2]) {
      const body = request.postDataJSON() as Record<string, unknown>;
      if (Number(body.row_version) !== party.row_version) {
        return route.fulfill(
          json(409, {
            error: {
              code: 'version_conflict',
              message: 'The party was changed by another request. Reload and retry.',
            },
          })
        );
      }
      party.display_name = String(body.display_name);
      party.legal_name = (body.legal_name as string | undefined) ?? party.legal_name;
      party.party_kind = (body.party_kind as SeedParty['party_kind']) ?? party.party_kind;
      if (body.email) party.email = String(body.email);
      party.phone_e164 = (body.phone_e164 as string | undefined) ?? party.phone_e164;
      party.pan = (body.pan as string | undefined) ?? party.pan;
      party.notes = (body.notes as string | undefined) ?? party.notes;
      party.status = (body.status as SeedParty['status']) ?? party.status;
      party.row_version += 1;
      party.updated_at = '2026-11-14T11:00:00Z';
      return route.fulfill(json(200, { party: rawParty(party) }));
    }

    if (method === 'POST' && match?.[2] === 'archive') {
      if (Number(url.searchParams.get('row_version')) !== party.row_version) {
        return route.fulfill(
          json(409, {
            error: {
              code: 'version_conflict',
              message: 'The party was changed by another request or is already archived.',
            },
          })
        );
      }
      party.status = 'archived';
      party.row_version += 1;
      return route.fulfill(json(200, { party: rawParty(party) }));
    }

    if (method === 'POST' && match?.[2] === 'reactivate') {
      if (Number(url.searchParams.get('row_version')) !== party.row_version) {
        return route.fulfill(
          json(409, {
            error: {
              code: 'version_conflict',
              message: 'The party was changed by another request or is not archived.',
            },
          })
        );
      }
      party.status = 'active';
      party.row_version += 1;
      return route.fulfill(json(200, { party: rawParty(party) }));
    }

    return route.fulfill(
      json(400, { error: { code: 'bad_request', message: 'Unsupported party request.' } })
    );
  });
}

async function setup(page: Page, state: BackendState) {
  await mockAuthAndContext(page);
  await mockPartiesApi(page, state);
}

test.describe('parties management', () => {
  test('lists customers from the company-scoped API and paginates', async ({ page }) => {
    const parties = Array.from({ length: 25 }, (_, index) =>
      makeParty(
        `11111111-1111-4111-8111-${String(index + 1).padStart(12, '0')}`,
        `Customer ${String(index + 1).padStart(2, '0')}`,
        { party_code: `CUST-${index + 1}` }
      )
    );
    await setup(page, { parties });

    await page.goto('/app/parties');

    await expect(page.getByRole('heading', { name: 'Parties', level: 1 })).toBeVisible();
    await expect(page.getByText('25 parties · Page 1 of 2')).toBeVisible();
    await expect(page.getByRole('searchbox')).toHaveCount(0);

    await page.getByRole('button', { name: 'Next' }).click();
    await expect(page.getByText('25 parties · Page 2 of 2')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Customer 25' })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
  });

  test('filters by role and status without mixing result sets', async ({ page }) => {
    await setup(page, {
      parties: [
        makeParty('11111111-1111-4111-8111-111111111111', 'Acme Customers', {
          email: 'billing@acme.test',
          party_code: 'CUST-001',
        }),
        makeParty('22222222-2222-4222-8222-222222222222', 'Supply House', {
          roles: ['supplier'],
          party_code: 'SUP-001',
        }),
        makeParty('33333333-3333-4333-8333-333333333333', 'Archived Customer', {
          status: 'archived',
        }),
      ],
    });

    await page.goto('/app/parties');
    await expect(page.getByRole('link', { name: 'Acme Customers' })).toBeVisible();
    await expect(page.getByText('Supply House')).toHaveCount(0);
    await expect(page.getByText('Archived Customer')).toHaveCount(0);

    await page.getByRole('button', { name: 'Suppliers', exact: true }).click();
    await expect(page.getByRole('link', { name: 'Supply House' })).toBeVisible();
    await expect(page.getByText('Acme Customers')).toHaveCount(0);

    await page.getByLabel('status').selectOption('archived');
    await expect(page.getByText('No archived suppliers')).toBeVisible();

    await page.getByLabel('status').selectOption('active');
    await expect(page.getByRole('link', { name: 'Supply House' })).toBeVisible();
  });

  test('creates a party with validated fields and shows the created detail', async ({ page }) => {
    await setup(page, { parties: [] });
    await page.goto('/app/parties');

    await page.getByRole('link', { name: 'Add party' }).first().click();
    await expect(page.getByRole('heading', { name: 'Add party', level: 1 })).toBeVisible();

    await page.getByLabel('Party name').fill('Acme Traders');
    await page.getByLabel('Party code (optional)').fill('CUST-100');
    await page.getByLabel('email (optional)').fill('billing@acme.test');
    await page.getByLabel('Phone (optional)').fill('+919876543210');
    await page.getByRole('checkbox', { name: /Customer/ }).check();
    await page.getByRole('button', { name: 'Add party' }).click();

    await expect(page).toHaveURL(/\/app\/parties\/00000000-0000-4000-8000-000000000001$/);
    await expect(page.getByRole('heading', { name: 'Acme Traders', level: 1 })).toBeVisible();
    await expect(page.getByText('billing@acme.test')).toBeVisible();
    await expect(page.getByText('CUST-100')).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
  });

  test('shows required-field and role validation before submitting', async ({ page }) => {
    await setup(page, { parties: [] });
    await page.goto('/app/parties/new');

    await page.getByRole('button', { name: 'Add party' }).click();
    await expect(page.getByText('Enter the party name.')).toBeVisible();

    await page.getByLabel('Party name').fill('No Role Party');
    await page.getByRole('button', { name: 'Add party' }).click();

    await expect(
      page.getByText('Select at least one role: customer, supplier, or both.')
    ).toBeVisible();
    await expect(page).toHaveURL(/\/app\/parties\/new$/);
  });

  test('shows the backend duplicate conflict without losing the form', async ({ page }) => {
    await setup(page, {
      parties: [
        makeParty('11111111-1111-4111-8111-111111111111', 'Existing Party', {
          party_code: 'CUST-001',
        }),
      ],
    });
    await page.goto('/app/parties/new');

    await page.getByLabel('Party name').fill('Duplicate Party');
    await page.getByLabel('Party code (optional)').fill('CUST-001');
    await page.getByRole('checkbox', { name: /Customer/ }).check();
    await page.getByRole('button', { name: 'Add party' }).click();

    await expect(
      page.getByText('A party with this code already exists in the tenant.')
    ).toBeVisible();
    await expect(page.getByLabel('Party name')).toHaveValue('Duplicate Party');
    await expect(page).toHaveURL(/\/app\/parties\/new$/);
  });

  test('opens a party, edits it and refreshes the list', async ({ page }) => {
    await setup(page, {
      parties: [
        makeParty('11111111-1111-4111-8111-111111111111', 'Acme Traders', {
          party_code: 'CUST-001',
          email: 'billing@acme.test',
        }),
      ],
    });
    await page.goto('/app/parties');
    await page.getByRole('link', { name: 'Acme Traders' }).click();

    await expect(page).toHaveURL(/\/app\/parties\/11111111-1111-4111-8111-111111111111$/, {
      timeout: 15_000,
    });
    await expect(page.getByRole('heading', { name: 'Acme Traders', level: 1 })).toBeVisible();
    await page.getByRole('link', { name: 'Edit party' }).click();
    await page.getByLabel('Party name').fill('Acme Updated');
    await page.getByRole('button', { name: 'Save changes' }).click();

    await expect(page.getByRole('heading', { name: 'Acme Updated', level: 1 })).toBeVisible();
    await page.getByRole('link', { name: 'Parties' }).first().click();
    await expect(page.getByRole('link', { name: 'Acme Updated' })).toBeVisible();
  });

  test('archives and restores a party from the detail page', async ({ page }) => {
    await setup(page, {
      parties: [makeParty('11111111-1111-4111-8111-111111111111', 'Acme Traders')],
    });
    await page.goto('/app/parties/11111111-1111-4111-8111-111111111111');

    await page.getByRole('button', { name: 'Archive' }).click();
    await expect(page.getByRole('heading', { name: 'Archive Acme Traders?' })).toBeVisible();
    await expect(page.getByText('This is not a permanent deletion.')).toBeVisible();
    await page.getByRole('button', { name: 'Archive party' }).click();

    await expect(page.getByRole('button', { name: 'Restore party' })).toBeVisible();
    await expect(page.getByText('Archived', { exact: true }).first()).toBeVisible();

    await page.getByRole('button', { name: 'Restore party' }).click();
    await expect(page.getByRole('button', { name: 'Archive' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Restore party' })).toHaveCount(0);
  });

  test('shows not-found and forbidden states distinctly', async ({ page }) => {
    await setup(page, { parties: [] });
    await page.goto('/app/parties/99999999-9999-4999-8999-999999999999');
    await expect(page.getByRole('heading', { name: 'Party not found' })).toBeVisible();

    await mockAuthAndContext(page);
    await mockPartiesApi(page, { parties: [], listStatus: 403 });
    await page.goto('/app/parties');
    await expect(page.getByText('Access denied')).toBeVisible();
    await expect(page.getByText('No customers yet')).toHaveCount(0);
  });
});

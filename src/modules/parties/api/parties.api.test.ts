import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  archiveParty,
  createParty,
  getParty,
  listParties,
  reactivateParty,
  updateParty,
} from '@/modules/parties/api/parties.api';

const fetchMock = vi.fn();

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'x-request-id': 'req-party' },
  });
}

const rawParty = {
  id: '11111111-1111-4111-8111-111111111111',
  tenant_id: 'tenant-1',
  party_code: 'CUST-001',
  display_name: 'Acme Traders',
  legal_name: 'Acme Traders Private Limited',
  party_kind: 'business',
  email: 'billing@acme.test',
  phone_e164: '+919876543210',
  pan: 'AAAAA9999A',
  notes: 'Priority account',
  status: 'active',
  created_by: 'user-1',
  updated_by: 'user-1',
  created_at: '2026-11-14T10:00:00Z',
  updated_at: '2026-11-14T10:00:00Z',
  row_version: 3,
};

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('parties API', () => {
  it('lists role-scoped parties with server pagination and normalises responses', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ parties: [rawParty], total: 42 }));

    const result = await listParties('tenant-1', 'company-1', {
      role: 'customers',
      status: 'active',
      page: 2,
      pageSize: 20,
    });

    expect(result.total).toBe(42);
    expect(result.parties[0]).toMatchObject({
      id: rawParty.id,
      displayName: 'Acme Traders',
      phone: '+919876543210',
      rowVersion: 3,
    });

    const [url] = fetchMock.mock.calls[0] as [string, RequestInit];
    const parsed = new URL(url);
    expect(parsed.pathname).toBe('/api/v1/workspaces/tenant-1/companies/company-1/parties');
    expect(parsed.searchParams.get('customer')).toBe('true');
    expect(parsed.searchParams.get('supplier')).toBeNull();
    expect(parsed.searchParams.get('status')).toBe('active');
    expect(parsed.searchParams.get('page')).toBe('2');
    expect(parsed.searchParams.get('page_size')).toBe('20');
    expect(parsed.searchParams.has('search')).toBe(false);
  });

  it('requests both roles together and omits status for all statuses', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ parties: null, total: 0 }));

    await listParties('tenant-1', 'company-1', {
      role: 'both',
      status: 'all',
      page: 1,
      pageSize: 20,
    });

    const [url] = fetchMock.mock.calls[0] as [string, RequestInit];
    const parsed = new URL(url);
    expect(parsed.searchParams.get('customer')).toBe('true');
    expect(parsed.searchParams.get('supplier')).toBe('true');
    expect(parsed.searchParams.has('status')).toBe(false);
  });

  it('gets one party from the company path', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ party: rawParty }));

    const party = await getParty('tenant-1', 'company-1', rawParty.id);

    expect(party.legalName).toBe('Acme Traders Private Limited');
    const [url] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain(`/companies/company-1/parties/${rawParty.id}`);
  });

  it('creates only the supported base fields and roles', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ party: rawParty }, 201));

    await createParty('tenant-1', 'company-1', {
      display_name: 'Acme Traders',
      party_kind: 'business',
      party_code: 'CUST-001',
      email: 'billing@acme.test',
      status: 'active',
      customer: true,
      supplier: false,
    });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain('/companies/company-1/parties');
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toEqual({
      display_name: 'Acme Traders',
      party_kind: 'business',
      party_code: 'CUST-001',
      email: 'billing@acme.test',
      status: 'active',
      customer: true,
      supplier: false,
    });
  });

  it('updates with the row version and does not submit immutable party code', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ party: { ...rawParty, row_version: 4 } }));

    await updateParty('tenant-1', 'company-1', rawParty.id, {
      display_name: 'Acme Updated',
      legal_name: '',
      party_kind: 'business',
      phone_e164: '',
      pan: '',
      notes: '',
      status: 'active',
      row_version: 3,
    });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain(`/parties/${rawParty.id}`);
    expect(init.method).toBe('PATCH');
    const body = JSON.parse(String(init.body));
    expect(body.row_version).toBe(3);
    expect(body).not.toHaveProperty('party_code');
    expect(body).not.toHaveProperty('customer');
  });

  it('archives and reactivates with row_version in the query string and no body', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ party: { ...rawParty, status: 'archived' } }))
      .mockResolvedValueOnce(jsonResponse({ party: rawParty }));

    await archiveParty('tenant-1', 'company-1', rawParty.id, 3);
    await reactivateParty('tenant-1', 'company-1', rawParty.id, 4);

    const [archiveUrl, archiveInit] = fetchMock.mock.calls[0] as [string, RequestInit];
    const [reactivateUrl, reactivateInit] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect(archiveUrl).toContain(`/parties/${rawParty.id}/archive?row_version=3`);
    expect(archiveInit.method).toBe('POST');
    expect(archiveInit.body).toBeUndefined();
    expect(reactivateUrl).toContain(`/parties/${rawParty.id}/reactivate?row_version=4`);
    expect(reactivateInit.method).toBe('POST');
  });
});

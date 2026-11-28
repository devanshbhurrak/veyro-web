import { Route, Routes } from 'react-router-dom';
import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '@/test/render';
import { ApiErrorClass } from '@/services/api/api-error';
import { normalizeApiError } from '@/services/api/errors';
import * as partiesApi from '@/modules/parties/api/parties.api';
import { PartiesListPage } from '@/modules/parties/pages/parties-list-page';
import { CreatePartyPage } from '@/modules/parties/pages/create-party-page';
import { EditPartyPage } from '@/modules/parties/pages/edit-party-page';
import { PartyDetailPage } from '@/modules/parties/pages/party-detail-page';
import type { Party } from '@/modules/parties/types/party.types';

vi.mock('@/modules/auth/hooks/use-auth', () => ({
  useAuth: () => ({ user: { id: 'user-1' } }),
}));

vi.mock('@/modules/workspaces/hooks/use-workspace-setup', () => ({
  useWorkspaceSetup: () => ({
    workspace: { id: 'tenant-1', name: 'Asha Traders' },
    company: { id: 'company-1', trade_name: 'Asha Traders Pvt Ltd' },
  }),
}));

vi.mock('@/modules/parties/api/parties.api', () => ({
  listParties: vi.fn(),
  getParty: vi.fn(),
  createParty: vi.fn(),
  updateParty: vi.fn(),
  archiveParty: vi.fn(),
  reactivateParty: vi.fn(),
}));

const listMock = vi.mocked(partiesApi.listParties);
const getMock = vi.mocked(partiesApi.getParty);
const createMock = vi.mocked(partiesApi.createParty);
const updateMock = vi.mocked(partiesApi.updateParty);
const archiveMock = vi.mocked(partiesApi.archiveParty);
const reactivateMock = vi.mocked(partiesApi.reactivateParty);

const party: Party = {
  id: '11111111-1111-4111-8111-111111111111',
  tenantId: 'tenant-1',
  partyCode: 'CUST-001',
  displayName: 'Acme Traders',
  legalName: 'Acme Traders Private Limited',
  kind: 'business',
  email: 'billing@acme.test',
  phone: '+919876543210',
  pan: 'AAAAA9999A',
  notes: 'Priority account',
  status: 'active',
  createdAt: '2026-11-14T10:00:00Z',
  updatedAt: '2026-11-14T10:00:00Z',
  rowVersion: 3,
};

function apiError(status: number, message: string, fieldErrors?: Record<string, string[]>) {
  return new ApiErrorClass(
    normalizeApiError(status, { error: { code: 'error', message, details: fieldErrors } })
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('PartiesListPage', () => {
  it('renders a company-scoped customer list without a client-side search substitute', async () => {
    listMock.mockResolvedValue({ parties: [party], total: 1 });

    renderWithProviders(<PartiesListPage />, { route: '/app/parties' });

    expect((await screen.findAllByText('Acme Traders')).length).toBeGreaterThan(0);
    expect(screen.getAllByText('billing@acme.test').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Active').length).toBeGreaterThan(0);
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
    expect(listMock).toHaveBeenCalledWith('tenant-1', 'company-1', {
      role: 'customers',
      status: 'active',
      page: 1,
      pageSize: 20,
    });
  });

  it('switches role filters and resets pagination', async () => {
    listMock.mockResolvedValue({ parties: [party], total: 1 });
    const user = userEvent.setup();

    renderWithProviders(<PartiesListPage />, { route: '/app/parties?page=3' });
    await screen.findAllByText('Acme Traders');

    await user.click(screen.getByRole('button', { name: 'Suppliers' }));

    await waitFor(() =>
      expect(listMock).toHaveBeenLastCalledWith('tenant-1', 'company-1', {
        role: 'suppliers',
        status: 'active',
        page: 1,
        pageSize: 20,
      })
    );
  });

  it('shows a first-use empty state and keeps the add action real', async () => {
    listMock.mockResolvedValue({ parties: [], total: 0 });

    renderWithProviders(<PartiesListPage />, { route: '/app/parties' });

    expect(await screen.findByText('No customers yet')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Add party/ })[0]).toHaveAttribute(
      'href',
      '/app/parties/new'
    );
  });

  it('distinguishes a forbidden list from an empty list', async () => {
    listMock.mockRejectedValue(apiError(403, 'You do not have permission.'));

    renderWithProviders(<PartiesListPage />, { route: '/app/parties' });

    expect(await screen.findByText('Access denied')).toBeInTheDocument();
    expect(screen.queryByText('No customers yet')).not.toBeInTheDocument();
  });

  it('moves to the next server page', async () => {
    listMock.mockResolvedValue({ parties: [party], total: 45 });
    const user = userEvent.setup();

    renderWithProviders(<PartiesListPage />, { route: '/app/parties' });
    await screen.findAllByText('Acme Traders');

    await user.click(screen.getByRole('button', { name: 'Next' }));

    await waitFor(() =>
      expect(listMock).toHaveBeenLastCalledWith('tenant-1', 'company-1', {
        role: 'customers',
        status: 'active',
        page: 2,
        pageSize: 20,
      })
    );
  });
});

describe('CreatePartyPage', () => {
  function renderCreate() {
    return renderWithProviders(
      <Routes>
        <Route path="/app/parties/new" element={<CreatePartyPage />} />
        <Route path="/app/parties/:partyId" element={<div>party detail destination</div>} />
      </Routes>,
      { route: '/app/parties/new' }
    );
  }

  it('submits the verified payload and navigates to the server-returned party', async () => {
    createMock.mockResolvedValue(party);
    const user = userEvent.setup();
    renderCreate();

    await user.type(screen.getByLabelText('Party name'), 'Acme Traders');
    await user.type(screen.getByLabelText('Party code (optional)'), 'CUST-001');
    await user.type(screen.getByLabelText('Email (optional)'), 'billing@acme.test');
    await user.click(screen.getByRole('checkbox', { name: /Customer/ }));
    await user.click(screen.getByRole('button', { name: 'Add party' }));

    expect(await screen.findByText('party detail destination')).toBeInTheDocument();
    expect(createMock).toHaveBeenCalledWith(
      'tenant-1',
      'company-1',
      expect.objectContaining({
        display_name: 'Acme Traders',
        party_code: 'CUST-001',
        email: 'billing@acme.test',
        customer: true,
        supplier: false,
      })
    );
  });

  it('requires at least one role before calling the API', async () => {
    const user = userEvent.setup();
    renderCreate();

    await user.type(screen.getByLabelText('Party name'), 'Acme Traders');
    await user.click(screen.getByRole('button', { name: 'Add party' }));

    expect(
      await screen.findByText('Select at least one role: customer, supplier, or both.')
    ).toBeInTheDocument();
    expect(createMock).not.toHaveBeenCalled();
  });

  it('shows a backend duplicate conflict and preserves entered values', async () => {
    createMock.mockRejectedValue(
      apiError(409, 'A party with this code already exists in the tenant.')
    );
    const user = userEvent.setup();
    renderCreate();

    const name = screen.getByLabelText('Party name');
    await user.type(name, 'Acme Traders');
    await user.click(screen.getByRole('checkbox', { name: /Customer/ }));
    await user.click(screen.getByRole('button', { name: 'Add party' }));

    expect(
      await screen.findByText('A party with this code already exists in the tenant.')
    ).toBeInTheDocument();
    expect(name).toHaveValue('Acme Traders');
  });

  it('maps structured backend field errors to the matching field', async () => {
    createMock.mockRejectedValue(
      apiError(422, 'Check the party details and retry.', {
        display_name: ['Display name is required and must be at most 180 characters.'],
      })
    );
    const user = userEvent.setup();
    renderCreate();

    await user.type(screen.getByLabelText('Party name'), 'Acme');
    await user.click(screen.getByRole('checkbox', { name: /Customer/ }));
    await user.click(screen.getByRole('button', { name: 'Add party' }));

    expect(
      await screen.findByText('Display name is required and must be at most 180 characters.')
    ).toBeInTheDocument();
  });
});

describe('PartyDetailPage and EditPartyPage', () => {
  function renderDetail() {
    return renderWithProviders(
      <Routes>
        <Route path="/app/parties/:partyId" element={<PartyDetailPage />} />
      </Routes>,
      { route: `/app/parties/${party.id}` }
    );
  }

  function renderEdit() {
    return renderWithProviders(
      <Routes>
        <Route path="/app/parties/:partyId/edit" element={<EditPartyPage />} />
        <Route path="/app/parties/:partyId" element={<div>party detail destination</div>} />
      </Routes>,
      { route: `/app/parties/${party.id}/edit` }
    );
  }

  it('shows a distinct not-found state for an unknown party', async () => {
    getMock.mockRejectedValue(apiError(404, 'Party not found.'));

    renderDetail();

    expect(await screen.findByText('Party not found')).toBeInTheDocument();
  });

  it('loads the latest party for editing and updates with the row version', async () => {
    getMock.mockResolvedValue(party);
    updateMock.mockResolvedValue({ ...party, displayName: 'Acme Updated', rowVersion: 4 });
    const user = userEvent.setup();
    renderEdit();

    const name = await screen.findByLabelText('Party name');
    expect(name).toHaveValue('Acme Traders');
    await user.clear(name);
    await user.type(name, 'Acme Updated');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('party detail destination')).toBeInTheDocument();
    expect(updateMock).toHaveBeenCalledWith(
      'tenant-1',
      'company-1',
      party.id,
      expect.objectContaining({
        display_name: 'Acme Updated',
        row_version: 3,
      })
    );
  });

  it('submits the row version captured when the form opened after a background refresh', async () => {
    getMock
      .mockResolvedValueOnce(party)
      .mockResolvedValueOnce({ ...party, displayName: 'Acme Traders Renamed', rowVersion: 4 });
    updateMock.mockResolvedValue({ ...party, displayName: 'Acme Updated', rowVersion: 5 });
    const user = userEvent.setup();
    const { queryClient } = renderWithProviders(
      <Routes>
        <Route path="/app/parties/:partyId/edit" element={<EditPartyPage />} />
        <Route path="/app/parties/:partyId" element={<div>party detail destination</div>} />
      </Routes>,
      { route: `/app/parties/${party.id}/edit` }
    );

    const name = await screen.findByLabelText('Party name');
    await user.clear(name);
    await user.type(name, 'Acme Updated');

    await act(async () => {
      await queryClient.invalidateQueries();
    });
    await waitFor(() => expect(getMock).toHaveBeenCalledTimes(2));
    expect(name).toHaveValue('Acme Updated');

    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('party detail destination')).toBeInTheDocument();
    expect(updateMock).toHaveBeenCalledWith(
      'tenant-1',
      'company-1',
      party.id,
      expect.objectContaining({ display_name: 'Acme Updated', row_version: 3 })
    );
  });

  it('prevents clearing an existing email that the backend cannot clear', async () => {
    getMock.mockResolvedValue(party);
    const user = userEvent.setup();
    renderEdit();

    const email = await screen.findByLabelText('Email (optional)');
    await user.clear(email);
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(
      (
        await screen.findAllByText(
          'An existing email cannot be removed. Enter a replacement address.'
        )
      ).length
    ).toBeGreaterThan(0);
    expect(updateMock).not.toHaveBeenCalled();
  });

  it('archives with confirmation and restores the archived party', async () => {
    let current: Party = party;
    getMock.mockImplementation(async () => current);
    archiveMock.mockImplementation(async () => {
      current = { ...current, status: 'archived', rowVersion: 4 };
      return current;
    });
    reactivateMock.mockImplementation(async () => {
      current = { ...current, status: 'active', rowVersion: 5 };
      return current;
    });
    const user = userEvent.setup();

    renderDetail();
    expect(await screen.findByRole('heading', { name: 'Acme Traders' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Archive' }));
    expect(screen.getByRole('heading', { name: 'Archive Acme Traders?' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Archive party' }));

    const restore = await screen.findByRole('button', { name: 'Restore party' });
    expect(archiveMock).toHaveBeenCalledWith('tenant-1', 'company-1', party.id, 3);

    await user.click(restore);
    await waitFor(() =>
      expect(reactivateMock).toHaveBeenCalledWith('tenant-1', 'company-1', party.id, 4)
    );
    expect(await screen.findByRole('button', { name: 'Archive' })).toBeInTheDocument();
  });
});

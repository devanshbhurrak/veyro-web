import type { ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestQueryClient } from '@/test/render';
import { partyKeys, useArchiveParty, useCreateParty } from '@/modules/parties/hooks/use-parties';
import { archiveParty, createParty } from '@/modules/parties/api/parties.api';
import type { Party } from '@/modules/parties/types/party.types';

vi.mock('@/modules/parties/api/parties.api', () => ({
  listParties: vi.fn(),
  getParty: vi.fn(),
  createParty: vi.fn(),
  updateParty: vi.fn(),
  archiveParty: vi.fn(),
  reactivateParty: vi.fn(),
}));

const party: Party = {
  id: '11111111-1111-4111-8111-111111111111',
  tenantId: 'tenant-a',
  partyCode: 'CUST-001',
  displayName: 'Acme Traders',
  legalName: null,
  kind: 'business',
  email: null,
  phone: null,
  pan: null,
  notes: null,
  status: 'active',
  createdAt: '2026-11-14T10:00:00Z',
  updatedAt: '2026-11-14T10:00:00Z',
  rowVersion: 1,
};

function wrapperFor(client: ReturnType<typeof createTestQueryClient>) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

beforeEach(() => {
  vi.mocked(createParty).mockReset();
  vi.mocked(archiveParty).mockReset();
});

describe('party query cache', () => {
  it('separates list and detail keys by tenant, company and party', () => {
    const listA = partyKeys.list('tenant-a', 'company-a', {
      role: 'customers',
      status: 'active',
      page: 1,
      pageSize: 20,
    });
    const listB = partyKeys.list('tenant-a', 'company-b', {
      role: 'customers',
      status: 'active',
      page: 1,
      pageSize: 20,
    });

    expect(listA).not.toEqual(listB);
    expect(partyKeys.detail('tenant-a', 'company-a', party.id)).not.toEqual(
      partyKeys.detail('tenant-a', 'company-a', 'another-party')
    );
  });

  it('invalidates only the active company after create', async () => {
    vi.mocked(createParty).mockResolvedValue(party);
    const client = createTestQueryClient();
    const invalidate = vi.spyOn(client, 'invalidateQueries');
    const { result } = renderHook(() => useCreateParty('tenant-a', 'company-a'), {
      wrapper: wrapperFor(client),
    });

    await act(async () => {
      await result.current.mutateAsync({
        display_name: 'Acme Traders',
        party_kind: 'business',
        status: 'active',
        customer: true,
        supplier: false,
      });
    });

    const keys = invalidate.mock.calls.map(([filters]) => filters?.queryKey);
    expect(keys).toContainEqual(partyKeys.listRoot('tenant-a', 'company-a'));
    expect(keys).toContainEqual(partyKeys.detailRoot('tenant-a', 'company-a'));
    expect(keys).not.toContainEqual(partyKeys.listRoot('tenant-a', 'company-b'));
    expect(keys).not.toContainEqual(partyKeys.detailRoot('tenant-b', 'company-a'));
    expect(
      client.getQueryState(partyKeys.listRoot('tenant-a', 'company-b'))?.isInvalidated
    ).toBeUndefined();
  });

  it('invalidates only the active company after archive', async () => {
    vi.mocked(archiveParty).mockResolvedValue({ ...party, status: 'archived', rowVersion: 2 });
    const client = createTestQueryClient();
    const invalidate = vi.spyOn(client, 'invalidateQueries');
    const { result } = renderHook(() => useArchiveParty('tenant-a', 'company-a', party.id), {
      wrapper: wrapperFor(client),
    });

    await act(async () => {
      await result.current.mutateAsync(1);
    });

    expect(archiveParty).toHaveBeenCalledWith('tenant-a', 'company-a', party.id, 1);
    const keys = invalidate.mock.calls.map(([filters]) => filters?.queryKey);
    expect(keys).toEqual([
      partyKeys.listRoot('tenant-a', 'company-a'),
      partyKeys.detailRoot('tenant-a', 'company-a'),
    ]);
  });
});

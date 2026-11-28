import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isApiError } from '@/services/api';
import {
  archiveParty,
  createParty,
  getParty,
  listParties,
  reactivateParty,
  updateParty,
} from '@/modules/parties/api/parties.api';
import type {
  CreatePartyPayload,
  PartyListParams,
  UpdatePartyPayload,
} from '@/modules/parties/types/party.types';

export const partyKeys = {
  all: ['parties'] as const,
  listRoot: (tenantId: string, companyId: string) =>
    [...partyKeys.all, 'list', tenantId, companyId] as const,
  list: (tenantId: string, companyId: string, params: PartyListParams) =>
    [...partyKeys.listRoot(tenantId, companyId), params] as const,
  detailRoot: (tenantId: string, companyId: string) =>
    [...partyKeys.all, 'detail', tenantId, companyId] as const,
  detail: (tenantId: string, companyId: string, partyId: string) =>
    [...partyKeys.detailRoot(tenantId, companyId), partyId] as const,
};

function retryUnlessClientError(failureCount: number, error: unknown): boolean {
  if (isApiError(error)) return error.status >= 500 && failureCount < 2;
  return failureCount < 2;
}

export function useParties(
  tenantId: string | null,
  companyId: string | null,
  params: PartyListParams
) {
  return useQuery({
    queryKey: partyKeys.list(tenantId ?? 'none', companyId ?? 'none', params),
    queryFn: () => listParties(tenantId!, companyId!, params),
    enabled: Boolean(tenantId && companyId),
    staleTime: 30_000,
    retryOnMount: false,
    retry: retryUnlessClientError,
  });
}

export function useParty(
  tenantId: string | null,
  companyId: string | null,
  partyId: string | null
) {
  return useQuery({
    queryKey: partyKeys.detail(tenantId ?? 'none', companyId ?? 'none', partyId ?? 'none'),
    queryFn: () => getParty(tenantId!, companyId!, partyId!),
    enabled: Boolean(tenantId && companyId && partyId),
    staleTime: 30_000,
    retryOnMount: false,
    retry: retryUnlessClientError,
  });
}

/** Invalidates only the active company's party collection and details. */
function invalidateParties(
  queryClient: ReturnType<typeof useQueryClient>,
  tenantId: string,
  companyId: string
) {
  void queryClient.invalidateQueries({
    queryKey: partyKeys.listRoot(tenantId, companyId),
  });
  void queryClient.invalidateQueries({
    queryKey: partyKeys.detailRoot(tenantId, companyId),
  });
}

export function useCreateParty(tenantId: string, companyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePartyPayload) => createParty(tenantId, companyId, payload),
    onSuccess: () => invalidateParties(queryClient, tenantId, companyId),
  });
}

export function useUpdateParty(tenantId: string, companyId: string, partyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdatePartyPayload) => updateParty(tenantId, companyId, partyId, payload),
    onSuccess: () => invalidateParties(queryClient, tenantId, companyId),
  });
}

export function useArchiveParty(tenantId: string, companyId: string, partyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (rowVersion: number) => archiveParty(tenantId, companyId, partyId, rowVersion),
    onSuccess: () => invalidateParties(queryClient, tenantId, companyId),
  });
}

export function useReactivateParty(tenantId: string, companyId: string, partyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (rowVersion: number) => reactivateParty(tenantId, companyId, partyId, rowVersion),
    onSuccess: () => invalidateParties(queryClient, tenantId, companyId),
  });
}

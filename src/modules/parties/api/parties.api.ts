import type { RequestOptions } from '@/services/api';
import { buildUrl, get, patch, post } from '@/services/api';
import { env } from '@/lib/env';
import type {
  CreatePartyPayload,
  Party,
  PartyKind,
  PartyListParams,
  PartyListResult,
  PartyStatus,
  UpdatePartyPayload,
} from '@/modules/parties/types/party.types';

const BASE = env.apiBaseUrl;

/** Raw API shape kept isolated so transport details do not leak into components. */
interface RawParty {
  id: string;
  tenant_id: string;
  party_code: string | null;
  display_name: string;
  legal_name: string | null;
  party_kind: PartyKind;
  email: string | null;
  phone_e164: string | null;
  pan: string | null;
  notes: string | null;
  status: PartyStatus;
  created_at: string;
  updated_at: string;
  row_version: number;
}

interface RawPartyEnvelope {
  party: RawParty;
}

interface RawPartyListEnvelope {
  parties: RawParty[] | null;
  total: number;
}

function normalizeParty(raw: RawParty): Party {
  return {
    id: raw.id,
    tenantId: raw.tenant_id,
    partyCode: raw.party_code,
    displayName: raw.display_name,
    legalName: raw.legal_name,
    kind: raw.party_kind,
    email: raw.email,
    phone: raw.phone_e164,
    pan: raw.pan,
    notes: raw.notes,
    status: raw.status,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
    rowVersion: raw.row_version,
  };
}

function partyPath(tenantId: string, companyId: string, suffix = ''): string {
  return `/workspaces/${encodeURIComponent(tenantId)}/companies/${encodeURIComponent(
    companyId
  )}/parties${suffix}`;
}

function listRoleParams(
  role: PartyListParams['role']
): Partial<Record<'customer' | 'supplier', boolean>> {
  switch (role) {
    case 'customers':
      return { customer: true };
    case 'suppliers':
      return { supplier: true };
    case 'both':
      return { customer: true, supplier: true };
  }
}

/** GET company-scoped parties. */
export async function listParties(
  tenantId: string,
  companyId: string,
  params: PartyListParams,
  options?: RequestOptions
): Promise<PartyListResult> {
  const response = await get<RawPartyListEnvelope>(
    buildUrl(BASE, partyPath(tenantId, companyId), {
      page: params.page,
      page_size: params.pageSize,
      ...listRoleParams(params.role),
      ...(params.status === 'all' ? {} : { status: params.status }),
    }),
    options
  );

  return {
    parties: (response.parties ?? []).map(normalizeParty),
    total: response.total,
  };
}

/** GET a party by ID. */
export async function getParty(
  tenantId: string,
  companyId: string,
  partyId: string,
  options?: RequestOptions
): Promise<Party> {
  const response = await get<RawPartyEnvelope>(
    buildUrl(BASE, partyPath(tenantId, companyId, `/${encodeURIComponent(partyId)}`)),
    options
  );
  return normalizeParty(response.party);
}

/** POST a party. Roles are required by the backend business rules. */
export async function createParty(
  tenantId: string,
  companyId: string,
  body: CreatePartyPayload,
  options?: RequestOptions
): Promise<Party> {
  const response = await post<RawPartyEnvelope>(
    buildUrl(BASE, partyPath(tenantId, companyId)),
    body,
    options
  );
  return normalizeParty(response.party);
}

/** PATCH a party with optimistic concurrency via row_version. */
export async function updateParty(
  tenantId: string,
  companyId: string,
  partyId: string,
  body: UpdatePartyPayload,
  options?: RequestOptions
): Promise<Party> {
  const response = await patch<RawPartyEnvelope>(
    buildUrl(BASE, partyPath(tenantId, companyId, `/${encodeURIComponent(partyId)}`)),
    body,
    options
  );
  return normalizeParty(response.party);
}

/** POST /archive?row_version=N. Archive is a soft delete. */
export async function archiveParty(
  tenantId: string,
  companyId: string,
  partyId: string,
  rowVersion: number,
  options?: RequestOptions
): Promise<Party> {
  const response = await post<RawPartyEnvelope>(
    buildUrl(BASE, partyPath(tenantId, companyId, `/${encodeURIComponent(partyId)}/archive`), {
      row_version: rowVersion,
    }),
    undefined,
    options
  );
  return normalizeParty(response.party);
}

/** POST /reactivate?row_version=N. */
export async function reactivateParty(
  tenantId: string,
  companyId: string,
  partyId: string,
  rowVersion: number,
  options?: RequestOptions
): Promise<Party> {
  const response = await post<RawPartyEnvelope>(
    buildUrl(BASE, partyPath(tenantId, companyId, `/${encodeURIComponent(partyId)}/reactivate`), {
      row_version: rowVersion,
    }),
    undefined,
    options
  );
  return normalizeParty(response.party);
}

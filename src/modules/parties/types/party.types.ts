export const PARTY_KINDS = ['business', 'individual'] as const;
export type PartyKind = (typeof PARTY_KINDS)[number];

export const PARTY_STATUSES = ['active', 'inactive', 'archived'] as const;
export type PartyStatus = (typeof PARTY_STATUSES)[number];

export const PARTY_ROLE_FILTERS = ['customers', 'suppliers', 'both'] as const;
export type PartyRoleFilter = (typeof PARTY_ROLE_FILTERS)[number];

export const PARTY_ROLE_FILTER_LABELS: Record<PartyRoleFilter, string> = {
  customers: 'Customers',
  suppliers: 'Suppliers',
  both: 'Customers & suppliers',
};

export const PARTY_STATUS_LABELS: Record<PartyStatus, string> = {
  active: 'Active',
  inactive: 'Inactive',
  archived: 'Archived',
};

export const PARTY_KIND_LABELS: Record<PartyKind, string> = {
  business: 'Business',
  individual: 'Individual',
};

/**
 * Normalised party model. The Go API emits snake_case JSON; `normalizeParty`
 * converts that response into this camelCase UI-facing model at the API
 * boundary.
 */
export interface Party {
  id: string;
  tenantId: string;
  partyCode: string | null;
  displayName: string;
  legalName: string | null;
  kind: PartyKind;
  email: string | null;
  phone: string | null;
  pan: string | null;
  notes: string | null;
  status: PartyStatus;
  createdAt: string;
  updatedAt: string;
  rowVersion: number;
}

export interface PartyListParams {
  role: PartyRoleFilter;
  status: PartyStatus | 'all';
  page: number;
  pageSize: number;
}

export interface PartyListResult {
  parties: Party[];
  total: number;
}

export interface CreatePartyPayload {
  display_name: string;
  legal_name?: string;
  party_kind: PartyKind;
  party_code?: string;
  email?: string;
  phone_e164?: string;
  pan?: string;
  notes?: string;
  status: 'active' | 'inactive';
  customer: boolean;
  supplier: boolean;
}

/** The update endpoint is PATCH-like but requires the row version. */
export interface UpdatePartyPayload {
  display_name: string;
  legal_name: string;
  party_kind: PartyKind;
  email?: string;
  phone_e164: string;
  pan: string;
  notes: string;
  status: 'active' | 'inactive';
  row_version: number;
}

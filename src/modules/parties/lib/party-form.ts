import type {
  CreatePartyPayload,
  Party,
  UpdatePartyPayload,
} from '@/modules/parties/types/party.types';
import type { PartyFormData } from '@/modules/parties/schemas/party.schema';

function optional(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export function partyToFormValues(party: Party): PartyFormData {
  return {
    display_name: party.displayName,
    legal_name: party.legalName ?? '',
    party_kind: party.kind,
    party_code: party.partyCode ?? '',
    email: party.email ?? '',
    phone_e164: party.phone ?? '',
    pan: party.pan ?? '',
    notes: party.notes ?? '',
    status: party.status === 'archived' ? 'active' : party.status,
    customer: false,
    supplier: false,
  };
}

/** Omits blank optional values because the create endpoint rejects an empty email. */
export function buildCreatePayload(values: PartyFormData): CreatePartyPayload {
  return {
    display_name: values.display_name.trim(),
    legal_name: optional(values.legal_name),
    party_kind: values.party_kind,
    party_code: optional(values.party_code),
    email: optional(values.email),
    phone_e164: optional(values.phone_e164),
    pan: optional(values.pan)?.toUpperCase(),
    notes: optional(values.notes),
    status: values.status,
    customer: values.customer,
    supplier: values.supplier,
  };
}

/**
 * The update endpoint accepts empty strings to clear legal name, phone, PAN and
 * notes, but rejects an empty email. Callers must prevent clearing an existing
 * email before using this payload builder.
 */
export function buildUpdatePayload(values: PartyFormData, rowVersion: number): UpdatePartyPayload {
  return {
    display_name: values.display_name.trim(),
    legal_name: values.legal_name?.trim() ?? '',
    party_kind: values.party_kind,
    ...(optional(values.email) ? { email: optional(values.email) } : {}),
    phone_e164: values.phone_e164?.trim() ?? '',
    pan: values.pan?.trim().toUpperCase() ?? '',
    notes: values.notes?.trim() ?? '',
    status: values.status,
    row_version: rowVersion,
  };
}

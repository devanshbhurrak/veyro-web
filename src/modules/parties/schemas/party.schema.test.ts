import { describe, expect, it } from 'vitest';
import {
  PARTY_FORM_DEFAULTS,
  hasPartyRole,
  partyFormSchema,
} from '@/modules/parties/schemas/party.schema';

describe('party form schema', () => {
  it('accepts the verified party defaults with a display name', () => {
    const result = partyFormSchema.safeParse({
      ...PARTY_FORM_DEFAULTS,
      display_name: 'Acme Traders',
      customer: true,
    });

    expect(result.success).toBe(true);
  });

  it('rejects a blank display name and overlong values', () => {
    const result = partyFormSchema.safeParse({
      ...PARTY_FORM_DEFAULTS,
      display_name: '   ',
      legal_name: 'x'.repeat(221),
      party_code: 'x'.repeat(51),
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.flatten().fieldErrors;
      expect(fields.display_name?.[0]).toContain('Enter the party name');
      expect(fields.legal_name?.[0]).toContain('at most 220');
      expect(fields.party_code?.[0]).toContain('at most 50');
    }
  });

  it('validates optional email, E.164 phone and PAN', () => {
    const invalid = partyFormSchema.safeParse({
      ...PARTY_FORM_DEFAULTS,
      display_name: 'Acme',
      email: 'not-an-email',
      phone_e164: '98765',
      pan: 'INVALID',
    });
    expect(invalid.success).toBe(false);

    const valid = partyFormSchema.safeParse({
      ...PARTY_FORM_DEFAULTS,
      display_name: 'Acme',
      email: 'billing@acme.test',
      phone_e164: '+919876543210',
      pan: 'aaaaa9999a',
      customer: true,
    });
    expect(valid.success).toBe(true);
    if (valid.success) expect(valid.data.pan).toBe('AAAAA9999A');
  });

  it('allows a party to have both roles and reports whether any role is selected', () => {
    expect(hasPartyRole({ customer: true, supplier: true })).toBe(true);
    expect(hasPartyRole({ customer: false, supplier: true })).toBe(true);
    expect(hasPartyRole({ customer: false, supplier: false })).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import { companySchema } from '@/modules/onboarding/schemas/company.schema';
import { COMPANY_DRAFT_DEFAULTS } from '@/modules/onboarding/types/onboarding.types';

const valid = {
  ...COMPANY_DRAFT_DEFAULTS,
  trade_name: 'Asha Traders',
  address_line1: '12 Market Road',
  city: 'Bengaluru',
  state_code: '29',
  postal_code: '560001',
};

function parse(overrides: Record<string, unknown> = {}) {
  return companySchema.safeParse({ ...valid, ...overrides });
}

describe('companySchema', () => {
  it('accepts a minimal unregistered business profile', () => {
    const result = parse();
    expect(result.success).toBe(true);
  });

  it('requires business name, address, city, state and PIN code', () => {
    const result = parse({
      trade_name: '',
      address_line1: '',
      city: '',
      state_code: '',
      postal_code: '',
    });
    expect(result.success).toBe(false);
    if (result.success) return;
    const paths = result.error.issues.map((issue) => issue.path[0]);
    expect(paths).toEqual(
      expect.arrayContaining(['trade_name', 'address_line1', 'city', 'state_code', 'postal_code'])
    );
  });

  it('requires a GSTIN and registration state when registered', () => {
    const result = parse({ gst_profile: 'registered' });
    expect(result.success).toBe(false);
    if (result.success) return;
    const paths = result.error.issues.map((issue) => issue.path[0]);
    expect(paths).toContain('gstin');
    expect(paths).toContain('registration_state');
  });

  it('rejects a GSTIN whose prefix does not match the registration state', () => {
    const result = parse({
      gst_profile: 'registered',
      gstin: '27AAAAA9999A1Z5',
      registration_state: '29',
    });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error.issues.some((issue) => issue.path[0] === 'gstin')).toBe(true);
  });

  it('accepts a registered business with matching GST state', () => {
    const result = parse({
      gst_profile: 'registered',
      gstin: '29AAAAA9999A1Z5',
      registration_state: '29',
    });
    expect(result.success).toBe(true);
  });

  it('rejects an invalid PAN and non-E.164 phone', () => {
    const result = parse({ pan: 'ABCDE1234', phone: '9876543210' });
    expect(result.success).toBe(false);
    if (result.success) return;
    const paths = result.error.issues.map((issue) => issue.path[0]);
    expect(paths).toContain('pan');
    expect(paths).toContain('phone');
  });

  it('requires both financial year dates when either is provided', () => {
    const result = parse({ financial_year_start: '2026-04-01' });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error.issues.some((issue) => issue.path[0] === 'financial_year_end')).toBe(true);
  });

  it('rejects a financial year longer than one year', () => {
    const result = parse({
      financial_year_start: '2026-04-01',
      financial_year_end: '2028-03-31',
    });
    expect(result.success).toBe(false);
  });
});

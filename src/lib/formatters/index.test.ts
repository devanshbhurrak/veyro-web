import { describe, it, expect } from 'vitest';
import { formatCurrencyINR, formatDate } from '@/lib/formatters';

describe('formatCurrencyINR', () => {
  it('formats an amount as INR', () => {
    expect(formatCurrencyINR(1234.56)).toContain('₹');
    expect(formatCurrencyINR(1234.56)).toContain('1,234.56');
  });
});

describe('formatDate', () => {
  it('formats a date string', () => {
    expect(formatDate('2026-01-15')).toBe('15 Jan 2026');
  });
});

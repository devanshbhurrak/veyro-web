import { format } from 'date-fns';
import { Decimal } from 'decimal.js';

/** Format an amount as INR currency for display only. Never use for arithmetic. */
export function formatCurrencyINR(
  amount: number | string | Decimal,
  options?: Intl.NumberFormatOptions
): string {
  const value = new Decimal(amount.toString()).toNumber();
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    ...options,
  }).format(value);
}

/** Format a date string for display. */
export function formatDate(value: string | Date, pattern = 'dd MMM yyyy'): string {
  const d = typeof value === 'string' ? new Date(value) : value;
  return format(d, pattern);
}

/** Format a number with grouping separators. */
export function formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat('en-IN', options).format(value);
}

/** Format a percentage. */
export function formatPercentage(value: number, decimals = 2): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'percent',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value / 100);
}

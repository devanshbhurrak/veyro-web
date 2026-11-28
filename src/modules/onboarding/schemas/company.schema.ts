import { z } from 'zod';
import { BUSINESS_TYPES, DATE_FORMATS } from '@/modules/onboarding/types/onboarding.types';

const GSTIN_PATTERN = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const PAN_PATTERN = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const PHONE_PATTERN = /^\+[1-9][0-9]{7,14}$/;
const STATE_CODES = new Set([
  '01',
  '02',
  '03',
  '04',
  '05',
  '06',
  '07',
  '08',
  '09',
  '10',
  '11',
  '12',
  '13',
  '14',
  '15',
  '16',
  '17',
  '18',
  '19',
  '20',
  '21',
  '22',
  '23',
  '24',
  '26',
  '27',
  '29',
  '30',
  '31',
  '32',
  '33',
  '34',
  '35',
  '36',
  '37',
  '38',
]);

const optionalText = (max: number, message: string) =>
  z.string().trim().max(max, message).optional().or(z.literal(''));

export const companySchema = z
  .object({
    trade_name: z
      .string()
      .trim()
      .min(1, 'Enter the business name.')
      .max(160, 'Use at most 160 characters.'),
    legal_name: optionalText(200, 'Use at most 200 characters.'),
    business_type: z.enum(BUSINESS_TYPES.map((type) => type.value) as [string, ...string[]]),
    pan: z
      .string()
      .trim()
      .toUpperCase()
      .refine((value) => value === '' || PAN_PATTERN.test(value), 'Use the format AAAAA9999A.')
      .optional()
      .or(z.literal('')),
    email: z
      .string()
      .trim()
      .max(254, 'Email address is too long.')
      .email('Enter a valid email address.')
      .optional()
      .or(z.literal('')),
    phone: z
      .string()
      .trim()
      .refine(
        (value) => value === '' || PHONE_PATTERN.test(value),
        'Use E.164 format, for example +919876543210.'
      )
      .optional()
      .or(z.literal('')),
    website: optionalText(200, 'Use at most 200 characters.'),

    address_line1: z
      .string()
      .trim()
      .min(1, 'Enter the building, street or area.')
      .max(200, 'Use at most 200 characters.'),
    address_line2: optionalText(200, 'Use at most 200 characters.'),
    city: z.string().trim().min(1, 'Enter the city.').max(100, 'Use at most 100 characters.'),
    district: optionalText(100, 'Use at most 100 characters.'),
    state_code: z
      .string()
      .refine((value) => STATE_CODES.has(value), 'Select the state where the business is located.'),
    postal_code: z
      .string()
      .trim()
      .min(1, 'Enter the PIN code.')
      .max(10, 'Use at most 10 characters.'),
    country_code: z.literal('IN'),

    gst_profile: z.enum(['not_registered', 'registered']),
    registration_type: z.enum(['regular', 'composition']).optional(),
    gstin: z
      .string()
      .trim()
      .toUpperCase()
      .refine(
        (value) => value === '' || GSTIN_PATTERN.test(value),
        'Enter a valid 15-character GSTIN.'
      )
      .optional()
      .or(z.literal('')),
    registration_state: z
      .string()
      .refine(
        (value) => value === '' || STATE_CODES.has(value),
        'Select the GST registration state.'
      )
      .optional()
      .or(z.literal('')),
    registration_legal_name: optionalText(220, 'Use at most 220 characters.'),
    registration_trade_name: optionalText(180, 'Use at most 180 characters.'),

    base_currency: z.literal('INR'),
    timezone: z.string().trim().min(1, 'Select a time zone.'),
    financial_year_start: z.string().optional().or(z.literal('')),
    financial_year_end: z.string().optional().or(z.literal('')),
    date_format: z.enum(DATE_FORMATS),
    invoice_prefix: z.string().trim().max(20, 'Use at most 20 characters.').optional(),
    number_padding: z
      .number()
      .int('Use a whole number.')
      .min(1, 'Use at least 1.')
      .max(10, 'Use at most 10.'),
    starting_number: z.number().int('Use a whole number.').min(1, 'Use at least 1.'),
  })
  .superRefine((data, ctx) => {
    if (data.gst_profile === 'registered') {
      if (!data.gstin) {
        ctx.addIssue({ code: 'custom', path: ['gstin'], message: 'Enter the GSTIN.' });
      }
      if (!data.registration_state) {
        ctx.addIssue({
          code: 'custom',
          path: ['registration_state'],
          message: 'Select the GST registration state.',
        });
      }
      if (
        data.gstin &&
        data.registration_state &&
        data.gstin.slice(0, 2) !== data.registration_state
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['gstin'],
          message: 'The GSTIN state prefix must match the registration state.',
        });
      }
    }

    const start = data.financial_year_start;
    const end = data.financial_year_end;
    if ((start && !end) || (!start && end)) {
      ctx.addIssue({
        code: 'custom',
        path: ['financial_year_end'],
        message: 'Provide both financial year dates, or neither.',
      });
      return;
    }
    if (start && end) {
      const startDate = new Date(`${start}T00:00:00Z`);
      const endDate = new Date(`${end}T00:00:00Z`);
      if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
        ctx.addIssue({
          code: 'custom',
          path: ['financial_year_start'],
          message: 'Enter valid dates.',
        });
        return;
      }
      const oneYearMs = 366 * 24 * 60 * 60 * 1000;
      if (endDate <= startDate || endDate.getTime() - startDate.getTime() > oneYearMs) {
        ctx.addIssue({
          code: 'custom',
          path: ['financial_year_end'],
          message: 'The end date must be after the start and at most one year later.',
        });
      }
    }
  });

export type CompanyFormData = z.infer<typeof companySchema>;

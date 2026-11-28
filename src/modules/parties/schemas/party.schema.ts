import { z } from 'zod';

const PHONE_PATTERN = /^\+[1-9][0-9]{7,14}$/;
const PAN_PATTERN = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

const optionalText = (max: number, message: string) =>
  z.string().trim().max(max, message).optional().or(z.literal(''));

/**
 * Mirrors the verified CreatePartyRequest and UpdatePartyRequest constraints.
 * The backend remains authoritative; this only provides early field feedback.
 */
export const partyFormSchema = z.object({
  display_name: z
    .string()
    .trim()
    .min(1, 'Enter the party name.')
    .max(180, 'Use at most 180 characters.'),
  legal_name: optionalText(220, 'Use at most 220 characters.'),
  party_kind: z.enum(['business', 'individual']),
  party_code: optionalText(50, 'Use at most 50 characters.'),
  email: z
    .string()
    .trim()
    .max(254, 'Email address is too long.')
    .email('Enter a valid email address.')
    .optional()
    .or(z.literal('')),
  phone_e164: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || PHONE_PATTERN.test(value),
      'Use E.164 format, for example +919876543210.'
    )
    .optional()
    .or(z.literal('')),
  pan: z
    .string()
    .trim()
    .toUpperCase()
    .refine((value) => value === '' || PAN_PATTERN.test(value), 'Use the format AAAAA9999A.')
    .optional()
    .or(z.literal('')),
  notes: z.string().trim().optional().or(z.literal('')),
  status: z.enum(['active', 'inactive']),
  customer: z.boolean(),
  supplier: z.boolean(),
});

export type PartyFormData = z.infer<typeof partyFormSchema>;

export const PARTY_FORM_DEFAULTS: PartyFormData = {
  display_name: '',
  legal_name: '',
  party_kind: 'business',
  party_code: '',
  email: '',
  phone_e164: '',
  pan: '',
  notes: '',
  status: 'active',
  customer: false,
  supplier: false,
};

export function hasPartyRole(values: Pick<PartyFormData, 'customer' | 'supplier'>): boolean {
  return values.customer || values.supplier;
}

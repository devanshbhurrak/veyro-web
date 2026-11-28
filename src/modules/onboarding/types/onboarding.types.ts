import type { CreateCompanyRequest } from '@/services/api/generated';

export const BUSINESS_TYPES = [
  { value: 'proprietorship', label: 'Proprietorship' },
  { value: 'partnership', label: 'Partnership' },
  { value: 'llp', label: 'Limited liability partnership (LLP)' },
  { value: 'private_limited', label: 'Private limited company' },
  { value: 'public_limited', label: 'Public limited company' },
  { value: 'huf', label: 'Hindu undivided family (HUF)' },
  { value: 'trust', label: 'Trust' },
  { value: 'society', label: 'Society' },
  { value: 'other', label: 'Other' },
] as const;

// GST state codes accepted by the backend organization module.
export const GST_STATES = [
  { value: '01', label: 'Jammu and Kashmir' },
  { value: '02', label: 'Himachal Pradesh' },
  { value: '03', label: 'Punjab' },
  { value: '04', label: 'Chandigarh' },
  { value: '05', label: 'Uttarakhand' },
  { value: '06', label: 'Haryana' },
  { value: '07', label: 'Delhi' },
  { value: '08', label: 'Rajasthan' },
  { value: '09', label: 'Uttar Pradesh' },
  { value: '10', label: 'Bihar' },
  { value: '11', label: 'Sikkim' },
  { value: '12', label: 'Arunachal Pradesh' },
  { value: '13', label: 'Nagaland' },
  { value: '14', label: 'Manipur' },
  { value: '15', label: 'Mizoram' },
  { value: '16', label: 'Tripura' },
  { value: '17', label: 'Meghalaya' },
  { value: '18', label: 'Assam' },
  { value: '19', label: 'West Bengal' },
  { value: '20', label: 'Jharkhand' },
  { value: '21', label: 'Odisha' },
  { value: '22', label: 'Chhattisgarh' },
  { value: '23', label: 'Madhya Pradesh' },
  { value: '24', label: 'Gujarat' },
  { value: '26', label: 'Dadra and Nagar Haveli and Daman and Diu' },
  { value: '27', label: 'Maharashtra' },
  { value: '29', label: 'Karnataka' },
  { value: '30', label: 'Goa' },
  { value: '31', label: 'Lakshadweep' },
  { value: '32', label: 'Kerala' },
  { value: '33', label: 'Tamil Nadu' },
  { value: '34', label: 'Puducherry' },
  { value: '35', label: 'Andaman and Nicobar Islands' },
  { value: '36', label: 'Telangana' },
  { value: '37', label: 'Andhra Pradesh' },
  { value: '38', label: 'Ladakh' },
] as const;

export const DATE_FORMATS = ['dd/MM/yyyy', 'dd-MM-yyyy', 'yyyy-MM-dd', 'MM/dd/yyyy'] as const;

export const REGISTRATION_TYPES = [
  { value: 'regular', label: 'Regular' },
  { value: 'composition', label: 'Composition' },
] as const;

export type CompanyDraft = CreateCompanyRequest & {
  registration_type?: 'regular' | 'composition';
  financial_year_start?: string;
  financial_year_end?: string;
  date_format?: (typeof DATE_FORMATS)[number];
};

export const COMPANY_DRAFT_DEFAULTS: CompanyDraft = {
  trade_name: '',
  legal_name: '',
  business_type: 'other',
  pan: '',
  email: '',
  phone: '',
  website: '',
  address_line1: '',
  address_line2: '',
  city: '',
  district: '',
  state_code: '',
  postal_code: '',
  country_code: 'IN',
  gst_profile: 'not_registered',
  registration_type: 'regular',
  gstin: '',
  registration_state: '',
  registration_legal_name: '',
  registration_trade_name: '',
  base_currency: 'INR',
  timezone: 'Asia/Kolkata',
  financial_year_start: '',
  financial_year_end: '',
  date_format: 'dd/MM/yyyy',
  invoice_prefix: 'INV',
  number_padding: 4,
  starting_number: 1,
};

export const COMPANY_STEPS = [
  { id: 'business', label: 'Business' },
  { id: 'contact', label: 'Contact' },
  { id: 'address', label: 'Address' },
  { id: 'tax', label: 'Tax' },
  { id: 'preferences', label: 'Preferences' },
  { id: 'review', label: 'Review' },
] as const;

export type CompanyStep = (typeof COMPANY_STEPS)[number]['id'];

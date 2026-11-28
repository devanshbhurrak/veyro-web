/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

export interface ImportRow {
  line?: number;
  status?: "valid" | "error";
  error?: string;
  fields?: Record<string, string>;
}

export interface ImportBatch {
  /** @format uuid */
  id?: string;
  entity_type?: "parties" | "items";
  status?: "uploaded" | "validating" | "preview" | "failed" | "completed";
  source_filename?: string;
  row_count?: number;
  error_count?: number;
  /** @format date-time */
  created_at?: string;
  rows?: ImportRow[];
}

export interface ImportCommitResult {
  /** @format uuid */
  batch_id?: string;
  created?: number;
}

export interface Error {
  error: {
    code: string;
    message: string;
    details?: Record<string, string>;
    request_id?: string;
  };
}

export interface Message {
  message?: string;
}

export interface TokenRequest {
  token: string;
}

export interface EmailRequest {
  /** @format email */
  email: string;
}

export interface RegisterRequest {
  /**
   * @minLength 1
   * @maxLength 120
   */
  full_name: string;
  /** @format email */
  email: string;
  /**
   * @format password
   * @minLength 10
   */
  password: string;
}

export interface LoginRequest {
  /** @format email */
  email: string;
  /** @format password */
  password: string;
}

export interface User {
  /** @format uuid */
  id?: string;
  full_name?: string;
  /** @format email */
  email?: string;
  email_verified?: boolean;
}

export interface AuthResult {
  access_token?: string;
  /** Omitted for browser requests and for cookie-based refreshes. Non-browser clients receive it for persistence. */
  refresh_token?: string;
  /** @example "Bearer" */
  token_type?: string;
  expires_in?: number;
  refresh_expires_in?: number;
  /** @format uuid */
  session_id?: string;
  user?: User;
}

export interface Session {
  /** @format uuid */
  id?: string;
  /** @format date-time */
  created_at?: string;
  /** @format date-time */
  last_used_at?: string | null;
  /** @format date-time */
  expires_at?: string;
  ip_address?: string | null;
  user_agent?: string | null;
}

export interface Workspace {
  /** @format uuid */
  id?: string;
  name?: string;
  slug?: string;
  status?: "active" | "suspended";
  timezone?: string;
  locale?: string;
  /** @format uuid */
  membership_id?: string;
  roles?: string[];
  /** @format date-time */
  created_at?: string;
}

export interface WorkspaceDetail {
  workspace?: Workspace;
}

export interface CreateWorkspaceRequest {
  /**
   * @minLength 2
   * @maxLength 120
   */
  name: string;
  /** @pattern ^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$ */
  slug?: string;
  timezone?: string;
  locale?: string;
}

export interface UpdateWorkspaceRequest {
  name?: string;
  timezone?: string;
  locale?: string;
}

export interface Role {
  /** @format uuid */
  id?: string;
  code?: string;
  name?: string;
  description?: string | null;
  is_system?: boolean;
  permissions?: string[];
}

export interface RoleRequest {
  name: string;
  description?: string;
  permissions?: string[];
}

/** scope_type defaults to tenant. A tenant assignment takes neither a company nor a branch, a company assignment takes only its company, and a branch assignment takes both the company and the branch. The caller must already hold every permission the role grants at that scope. */
export interface RoleAssignmentRequest {
  /** @format uuid */
  role_id: string;
  scope_type?: "tenant" | "company" | "branch";
  /** @format uuid */
  company_id?: string | null;
  /** @format uuid */
  branch_id?: string | null;
}

export interface Invitation {
  /** @format uuid */
  id?: string;
  /** @format email */
  email?: string;
  /** @format uuid */
  role_id?: string;
  role_code?: string;
  role_name?: string;
  status?: "pending" | "accepted" | "revoked" | "expired";
  message?: string | null;
  /** @format date-time */
  expires_at?: string;
  /** @format uuid */
  invited_by?: string;
  inviter_name?: string;
  /** @format date-time */
  created_at?: string;
}

export interface CreateInvitationRequest {
  /** @format email */
  email: string;
  /** @format uuid */
  role_id: string;
  /** @maxLength 500 */
  message?: string;
}

/** Authoritative readiness state. `company` is null before company onboarding. */
export interface OnboardingStatus {
  company?: Company | null;
  ready?: boolean;
  completed?: number;
  mandatory?: number;
  checklist?: {
    key?: string;
    label?: string;
    mandatory?: boolean;
    complete?: boolean;
    message?: string;
    resource_id?: string;
  }[];
}

export interface Company {
  /** @format uuid */
  id?: string;
  /** @format uuid */
  tenant_id?: string;
  trade_name?: string;
  legal_name?: string | null;
  business_type?: string | null;
  pan?: string | null;
  gst_profile?: "not_registered" | "registered";
  email?: string | null;
  phone?: string | null;
  website?: string | null;
  address_line1?: string | null;
  address_line2?: string | null;
  city?: string | null;
  district?: string | null;
  state_code?: string | null;
  postal_code?: string | null;
  country_code?: string;
  base_currency?: string;
  timezone?: string;
  is_primary?: boolean;
  status?: string;
  /** @format date-time */
  created_at?: string;
  row_version?: number;
}

export interface CompanyResult {
  company?: Company;
  tax_registration?: TaxRegistration | null;
}

export interface CreateCompanyRequest {
  /** @maxLength 160 */
  trade_name: string;
  /** @maxLength 200 */
  legal_name?: string;
  business_type:
    | "proprietorship"
    | "partnership"
    | "llp"
    | "private_limited"
    | "public_limited"
    | "huf"
    | "trust"
    | "other";
  /**
   * @minLength 10
   * @maxLength 10
   */
  pan?: string;
  /** @format email */
  email?: string;
  /** E.164 format */
  phone?: string;
  /** @maxLength 200 */
  website?: string;
  /** @maxLength 200 */
  address_line1: string;
  /** @maxLength 200 */
  address_line2?: string;
  /** @maxLength 100 */
  city: string;
  /** @maxLength 100 */
  district?: string;
  /** Two-digit GST state code */
  state_code: string;
  /** @maxLength 10 */
  postal_code: string;
  country_code?: "IN";
  gst_profile: "not_registered" | "registered";
  registration_type?: "regular" | "composition";
  /**
   * @minLength 15
   * @maxLength 15
   */
  gstin?: string;
  registration_state?: string;
  /** @maxLength 220 */
  registration_legal_name?: string;
  /** @maxLength 180 */
  registration_trade_name?: string;
  base_currency?: "INR";
  timezone?: string;
  /** @format date */
  financial_year_start?: string;
  /** @format date */
  financial_year_end?: string;
  date_format?: "dd/MM/yyyy" | "dd-MM-yyyy" | "yyyy-MM-dd" | "MM/dd/yyyy";
  /** @maxLength 20 */
  invoice_prefix?: string;
  /**
   * @min 1
   * @max 10
   */
  number_padding?: number;
  /** @min 1 */
  starting_number?: number;
}

export interface UpdateCompanyRequest {
  trade_name?: string;
  legal_name?: string;
  email?: string;
  phone?: string;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  district?: string;
  state_code?: string;
  postal_code?: string;
  row_version: number;
}

export interface TaxRegistration {
  /** @format uuid */
  id?: string;
  gstin?: string | null;
  state_code?: string;
  registration_type?: string;
  legal_name?: string | null;
  trade_name?: string | null;
  address_line1?: string | null;
  city?: string | null;
  district?: string | null;
  postal_code?: string | null;
  country_code?: string;
  /** @format date-time */
  valid_from?: string;
  is_default?: boolean;
  status?: string;
}

export interface TaxRegistrationRequest {
  /**
   * @minLength 15
   * @maxLength 15
   */
  gstin?: string;
  state_code: string;
  registration_type: "regular" | "composition";
  legal_name?: string;
  trade_name?: string;
  address_line1?: string;
  city?: string;
  district?: string;
  postal_code?: string;
  /** @format date */
  valid_from?: string;
}

export interface Party {
  /** @format uuid */
  id: string;
  /** @format uuid */
  tenant_id: string;
  /** @maxLength 50 */
  party_code?: string | null;
  /** @maxLength 180 */
  display_name: string;
  /** @maxLength 220 */
  legal_name?: string | null;
  party_kind: "business" | "individual";
  /** @format email */
  email?: string | null;
  phone_e164?: string | null;
  /** @maxLength 10 */
  pan?: string | null;
  notes?: string | null;
  status: "active" | "inactive" | "archived";
  /** @format uuid */
  created_by?: string | null;
  /** @format uuid */
  updated_by?: string | null;
  /** @format date-time */
  created_at: string;
  /** @format date-time */
  updated_at: string;
  /** @format int64 */
  row_version: number;
}

export interface PartyResponse {
  party: Party;
}

export interface PageInfo {
  page: number;
  page_size: number;
  /** @format int64 */
  total: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
}

export interface PartyListResponse {
  parties: Party[];
  /** @format int64 */
  total: number;
  pagination: PageInfo;
}

export interface CreatePartyAddressRequest {
  address_type: "billing" | "shipping";
  /** @maxLength 120 */
  attention?: string | null;
  /**
   * @minLength 1
   * @maxLength 180
   */
  line1: string;
  /** @maxLength 180 */
  line2?: string | null;
  /** @maxLength 120 */
  landmark?: string | null;
  /** @maxLength 100 */
  city?: string | null;
  /** @maxLength 100 */
  district?: string | null;
  /** @maxLength 2 */
  state_code?: string | null;
  /** @maxLength 12 */
  postal_code?: string | null;
  /** @maxLength 2 */
  country_code?: string;
  is_default_billing?: boolean;
  is_default_shipping?: boolean;
}

export interface CreatePartyTaxRegistrationRequest {
  registration_type: "gstin" | "unregistered" | "other";
  /** @maxLength 30 */
  registration_number?: string | null;
  /** @maxLength 15 */
  gstin?: string | null;
  /** @maxLength 2 */
  state_code?: string | null;
  /** @maxLength 220 */
  legal_name_snapshot?: string | null;
  /** @format date */
  valid_from: string;
  /** @format date */
  valid_to?: string | null;
  is_default?: boolean;
  status?: "active" | "inactive";
}

export interface CreatePartyCompanySettingsRequest {
  /** @format uuid */
  default_tax_registration_id?: string | null;
  /** @min 0 */
  credit_limit?: number | null;
  /**
   * @min 0
   * @max 365
   */
  credit_days?: number;
  credit_limit_action?: "none" | "warn" | "block";
  /** @maxLength 160 */
  default_payment_terms_note?: string | null;
}

/** At least one of customer or supplier must be true. The company comes from the authenticated route context. */
export interface CreatePartyRequest {
  /**
   * @minLength 1
   * @maxLength 180
   */
  display_name: string;
  /** @maxLength 220 */
  legal_name?: string | null;
  party_kind?: "business" | "individual";
  /** @maxLength 50 */
  party_code?: string | null;
  /** @format email */
  email?: string | null;
  phone_e164?: string | null;
  /** @maxLength 10 */
  pan?: string | null;
  notes?: string | null;
  status?: "active" | "inactive";
  customer?: boolean;
  supplier?: boolean;
  addresses?: CreatePartyAddressRequest[];
  tax_registrations?: CreatePartyTaxRegistrationRequest[];
  company_settings?: CreatePartyCompanySettingsRequest;
}

/**
 * Partial update. An omitted field keeps its current value; legal_name,
 * email, phone_e164, pan and notes may be explicitly set to null to clear
 * them. display_name and party_kind cannot be cleared. Use archive and
 * reactivate for lifecycle changes.
 */
export interface UpdatePartyRequest {
  /** @maxLength 180 */
  display_name?: string | null;
  /** @maxLength 220 */
  legal_name?: string | null;
  party_kind?: "business" | "individual" | null;
  /** @format email */
  email?: string | null;
  phone_e164?: string | null;
  /** @maxLength 10 */
  pan?: string | null;
  notes?: string | null;
  status?: "active" | "inactive" | null;
  /**
   * @format int64
   * @min 1
   */
  row_version: number;
}

export interface CreateItemCategoryRequest {
  /** @format uuid */
  parent_category_id?: string | null;
  /** @maxLength 50 */
  code?: string | null;
  /**
   * @minLength 1
   * @maxLength 120
   */
  name: string;
  /** @default "active" */
  status?: "active" | "inactive";
}

export interface CreateUnitRequest {
  /** @maxLength 20 */
  unit_code: string;
  /** @maxLength 80 */
  name: string;
  /** @maxLength 10 */
  symbol: string;
  /**
   * @min 0
   * @max 6
   * @default 2
   */
  precision_scale?: number;
  /** @default "active" */
  status?: "active" | "inactive";
}

export interface CreateItemRequest {
  item_type: "goods" | "service";
  /** @maxLength 60 */
  sku?: string | null;
  /**
   * @minLength 1
   * @maxLength 180
   */
  name: string;
  description?: string | null;
  /** @format uuid */
  category_id?: string | null;
  /** @format uuid */
  base_unit_id: string;
  /** @maxLength 12 */
  hsn_sac_code?: string | null;
  /**
   * @pattern ^[0-9]+(\.[0-9]{1,6})?$
   * @example "1250.50"
   */
  default_sales_rate?: string | null;
  /**
   * @pattern ^[0-9]+(\.[0-9]{1,6})?$
   * @example "900.00"
   */
  default_purchase_rate?: string | null;
  /** @format uuid */
  default_tax_code_id?: string | null;
  /** @default false */
  track_inventory?: boolean;
  /** @default true */
  is_sellable?: boolean;
  /** @default true */
  is_purchasable?: boolean;
  /**
   * @pattern ^[0-9]+(\.[0-9]{1,6})?$
   * @example "10"
   */
  reorder_level?: string | null;
  /** @format uuid */
  sales_account_id?: string | null;
  /** @format uuid */
  purchase_account_id?: string | null;
  /** @format uuid */
  inventory_account_id?: string | null;
  /** @format uuid */
  cogs_account_id?: string | null;
  /** @default "active" */
  status?: "active" | "inactive";
}

export interface UpdateItemRequest {
  /** @maxLength 180 */
  name?: string | null;
  description?: string | null;
  /** @format uuid */
  category_id?: string | null;
  /** @format uuid */
  base_unit_id?: string | null;
  /** @maxLength 12 */
  hsn_sac_code?: string | null;
  /**
   * @pattern ^[0-9]+(\.[0-9]{1,6})?$
   * @example "1250.50"
   */
  default_sales_rate?: string | null;
  /**
   * @pattern ^[0-9]+(\.[0-9]{1,6})?$
   * @example "900.00"
   */
  default_purchase_rate?: string | null;
  /** @format uuid */
  default_tax_code_id?: string | null;
  track_inventory?: boolean | null;
  is_sellable?: boolean | null;
  is_purchasable?: boolean | null;
  /**
   * @pattern ^[0-9]+(\.[0-9]{1,6})?$
   * @example "10"
   */
  reorder_level?: string | null;
  /** @format uuid */
  sales_account_id?: string | null;
  /** @format uuid */
  purchase_account_id?: string | null;
  /** @format uuid */
  inventory_account_id?: string | null;
  /** @format uuid */
  cogs_account_id?: string | null;
  status?: "active" | "inactive" | null;
  row_version: number;
}

export interface Item {
  /** @format uuid */
  id: string;
  /** @format uuid */
  tenant_id: string;
  /** @format uuid */
  company_id: string;
  item_type: "goods" | "service" | "digital" | "asset" | "consumable";
  /** @maxLength 80 */
  sku: string | null;
  /** @maxLength 180 */
  name: string;
  description: string | null;
  /** @format uuid */
  category_id: string | null;
  /** @format uuid */
  base_unit_id: string;
  /** @maxLength 12 */
  hsn_sac_code: string | null;
  /** @pattern ^[0-9]+(\.[0-9]{1,6})?$ */
  default_sales_rate: string | null;
  /** @pattern ^[0-9]+(\.[0-9]{1,6})?$ */
  default_purchase_rate: string | null;
  /** @format uuid */
  default_tax_code_id: string | null;
  track_inventory: boolean;
  is_sellable: boolean;
  is_purchasable: boolean;
  /** @pattern ^[0-9]+(\.[0-9]{1,6})?$ */
  reorder_level: string | null;
  /** @format uuid */
  sales_account_id: string | null;
  /** @format uuid */
  purchase_account_id: string | null;
  /** @format uuid */
  inventory_account_id: string | null;
  /** @format uuid */
  cogs_account_id: string | null;
  /** @format uuid */
  image_asset_id: string | null;
  status: "active" | "inactive" | "archived";
  /** @format uuid */
  created_by: string | null;
  /** @format uuid */
  updated_by: string | null;
  /** @format date-time */
  created_at: string;
  /** @format date-time */
  updated_at: string;
  /** @format int64 */
  row_version: number;
}

export interface ItemResponse {
  item: Item;
}

export interface ItemListResponse {
  items: Item[];
  /** @format int64 */
  total: number;
}

export interface ItemCategory {
  /** @format uuid */
  id: string;
  /** @format uuid */
  tenant_id: string;
  /** @format uuid */
  company_id: string;
  /** @format uuid */
  parent_category_id: string | null;
  /** @maxLength 50 */
  code: string | null;
  /** @maxLength 120 */
  name: string;
  status: "active" | "inactive";
  /** @format date-time */
  created_at: string;
  /** @format date-time */
  updated_at: string;
  /** @format int64 */
  row_version: number;
}

export interface ItemCategoryResponse {
  category: ItemCategory;
}

export interface ItemCategoriesResponse {
  categories: ItemCategory[];
}

export interface Unit {
  /** @format uuid */
  id: string;
  /** @format uuid */
  tenant_id: string;
  /** @format uuid */
  company_id: string;
  /** @maxLength 30 */
  unit_code: string;
  /** @maxLength 80 */
  name: string;
  /** @maxLength 20 */
  symbol: string;
  /**
   * @min 0
   * @max 6
   */
  precision_scale: number;
  is_system_seed: boolean;
  status: "active" | "inactive";
  /** @format date-time */
  created_at: string;
  /** @format date-time */
  updated_at: string;
  /** @format int64 */
  row_version: number;
}

export interface UnitResponse {
  unit: Unit;
}

export interface UnitsResponse {
  units: Unit[];
}

export interface CreateItemConversionRequest {
  /** @format uuid */
  unit_id: string;
  /**
   * @pattern ^[0-9]+(\.[0-9]{1,8})?$
   * @example "12.5"
   */
  conversion_to_base: string;
  is_default_sales_unit?: boolean;
  is_default_purchase_unit?: boolean;
}

export interface ItemUnitConversion {
  /** @format uuid */
  id: string;
  /** @format uuid */
  tenant_id: string;
  /** @format uuid */
  company_id: string;
  /** @format uuid */
  item_id: string;
  /** @format uuid */
  unit_id: string;
  /** @pattern ^[0-9]+(\.[0-9]{1,8})?$ */
  conversion_to_base: string;
  is_default_sales_unit: boolean;
  is_default_purchase_unit: boolean;
  /** @format date-time */
  created_at: string;
}

export interface ItemConversionResponse {
  conversion: ItemUnitConversion;
}

export interface ItemConversionsResponse {
  conversions: ItemUnitConversion[];
}

export interface ItemImage {
  /** @format uuid */
  id: string;
  /** @format uuid */
  tenant_id: string;
  /** @format uuid */
  company_id: string;
  /** @format uuid */
  item_id: string;
  /** @format uuid */
  media_asset_id: string;
  is_default: boolean;
  sort_order: number;
  /** @format date-time */
  created_at: string;
  /**
   * Authenticated API path that serves the image. The request must
   * carry the bearer token, for example when fetching the bytes for
   * rendering.
   */
  access_url?: string;
}

export interface ItemImageResponse {
  image: ItemImage;
}

export interface ItemImagesResponse {
  images: ItemImage[];
}

export interface PartyDetailResponse {
  party: Party;
  roles: PartyRole[];
  addresses: PartyAddress[];
  tax_registrations: PartyTaxRegistration[];
  company_settings?: PartyCompanySettings | null;
}

export interface PartyRole {
  /** @format uuid */
  id: string;
  /** @format uuid */
  tenant_id: string;
  /** @format uuid */
  company_id: string;
  /** @format uuid */
  party_id: string;
  role: "customer" | "supplier";
  /** @format uuid */
  group_id?: string | null;
  is_active: boolean;
  /** @format date-time */
  created_at: string;
  /** @format date-time */
  updated_at: string;
  /** @format int64 */
  row_version: number;
}

export interface PartyRoleRequest {
  role: "customer" | "supplier";
}

export interface PartyRoleStatusRequest {
  is_active: boolean;
}

export interface PartyRoleResponse {
  role: PartyRole;
}

export interface PartyAddress {
  /** @format uuid */
  id: string;
  /** @format uuid */
  tenant_id: string;
  /** @format uuid */
  party_id: string;
  address_type: "billing" | "shipping";
  attention?: string | null;
  line1: string;
  line2?: string | null;
  landmark?: string | null;
  city?: string | null;
  district?: string | null;
  state_code?: string | null;
  postal_code?: string | null;
  country_code: string;
  is_default_billing: boolean;
  is_default_shipping: boolean;
  /** @format date-time */
  created_at: string;
  /** @format date-time */
  updated_at: string;
  /** @format int64 */
  row_version: number;
}

export interface PartyAddressResponse {
  address: PartyAddress;
}

export interface UpdatePartyAddressRequest {
  address_type?: "billing" | "shipping";
  attention?: string | null;
  /** @maxLength 180 */
  line1?: string;
  line2?: string | null;
  landmark?: string | null;
  city?: string | null;
  district?: string | null;
  /** @maxLength 2 */
  state_code?: string | null;
  /** @maxLength 12 */
  postal_code?: string | null;
  /** @maxLength 2 */
  country_code?: string;
  is_default_billing?: boolean;
  is_default_shipping?: boolean;
  /**
   * @format int64
   * @min 1
   */
  row_version: number;
}

export interface PartyTaxRegistration {
  /** @format uuid */
  id: string;
  /** @format uuid */
  tenant_id: string;
  /** @format uuid */
  party_id: string;
  registration_type: "gstin" | "unregistered" | "other";
  registration_number?: string | null;
  gstin?: string | null;
  state_code?: string | null;
  legal_name_snapshot?: string | null;
  /** @format date */
  valid_from: string;
  /** @format date */
  valid_to?: string | null;
  is_default: boolean;
  status: "active" | "inactive";
  /** @format date-time */
  created_at: string;
  /** @format int64 */
  row_version: number;
}

export interface PartyTaxRegistrationResponse {
  tax_registration: PartyTaxRegistration;
}

export interface UpdatePartyTaxRegistrationRequest {
  registration_type: "gstin" | "unregistered" | "other";
  /** @maxLength 30 */
  registration_number?: string | null;
  /** @maxLength 15 */
  gstin?: string | null;
  /** @maxLength 2 */
  state_code?: string | null;
  /** @maxLength 220 */
  legal_name_snapshot?: string | null;
  /** @format date */
  valid_from: string;
  /** @format date */
  valid_to?: string | null;
  is_default?: boolean;
  status: "active" | "inactive";
  /**
   * @format int64
   * @min 1
   */
  row_version: number;
}

export interface PartyCompanySettings {
  /** @format uuid */
  tenant_id: string;
  /** @format uuid */
  company_id: string;
  /** @format uuid */
  party_id: string;
  /** @format uuid */
  default_tax_registration_id?: string | null;
  credit_limit?: number | null;
  credit_days: number;
  credit_limit_action: "none" | "warn" | "block";
  default_payment_terms_note?: string | null;
  /** @format date-time */
  created_at: string;
  /** @format date-time */
  updated_at: string;
  /** @format int64 */
  row_version: number;
}

export interface PartyCompanySettingsResponse {
  company_settings: PartyCompanySettings;
}

export interface UpdateItemCategoryRequest {
  /** @format uuid */
  parent_category_id?: string | null;
  /** @maxLength 50 */
  code?: string | null;
  /** @maxLength 120 */
  name?: string;
  status?: "active" | "inactive";
  /**
   * @format int64
   * @min 1
   */
  row_version: number;
}

export interface UpdateUnitRequest {
  /** @maxLength 80 */
  name?: string;
  /** @maxLength 10 */
  symbol?: string;
  /**
   * @min 0
   * @max 6
   */
  precision_scale?: number;
  status?: "active" | "inactive";
  /**
   * @format int64
   * @min 1
   */
  row_version: number;
}

export interface UpdateItemConversionRequest {
  /**
   * @pattern ^[0-9]+(\.[0-9]{1,8})?$
   * @example "12.5"
   */
  conversion_to_base?: string;
  is_default_sales_unit?: boolean;
  is_default_purchase_unit?: boolean;
}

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

export interface Error {
  error?: {
    code?: string;
    message?: string;
    fields?: Record<string, string>;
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
  status?: 'active' | 'suspended';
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

export interface RoleAssignmentRequest {
  /** @format uuid */
  role_id: string;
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
  status?: 'pending' | 'accepted' | 'revoked' | 'expired';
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

export interface OnboardingStatus {
  ready?: boolean;
  completed?: number;
  mandatory?: number;
  checklist?: {
    key?: string;
    label?: string;
    mandatory?: boolean;
    complete?: boolean;
    message?: string;
  }[];
}

export interface Company {
  /** @format uuid */
  id?: string;
  /** @format uuid */
  tenant_id?: string;
  trade_name?: string;
  legal_name?: string | null;
  business_type?: string;
  gst_profile?: 'not_registered' | 'registered';
  email?: string | null;
  phone?: string | null;
  address_line1?: string | null;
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
  trade_name: string;
  legal_name?: string;
  business_type:
    | 'proprietorship'
    | 'partnership'
    | 'llp'
    | 'private_limited'
    | 'public_limited'
    | 'huf'
    | 'trust'
    | 'other';
  email?: string;
  phone?: string;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  district?: string;
  state_code?: string;
  postal_code?: string;
  gst_profile: 'not_registered' | 'registered';
  registration_type?: 'regular' | 'composition';
  /**
   * @minLength 15
   * @maxLength 15
   */
  gstin?: string;
  registration_state?: string;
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
  registration_type: 'regular' | 'composition';
  legal_name?: string;
  trade_name?: string;
  address_line1?: string;
  city?: string;
  district?: string;
  postal_code?: string;
  /** @format date */
  valid_from?: string;
}

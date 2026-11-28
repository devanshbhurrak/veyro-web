/**
 * Handwritten auth contract types mirroring backend/api/openapi.yaml.
 * The generated equivalents live in src/services/api/generated/schema.ts.
 * Fields are non-optional here because the backend always returns them on
 * a successful auth response, which keeps UI code free of null guards.
 */
export interface AuthUser {
  id: string;
  full_name: string;
  email: string;
  email_verified: boolean;
}

export interface AuthResult {
  access_token: string;
  /**
   * Returned to non-browser API clients only. Browser requests authenticate
   * with the HttpOnly refresh cookie, so this field is intentionally absent
   * and must not be copied into JavaScript-readable storage.
   */
  refresh_token?: string;
  token_type: string;
  expires_in: number;
  refresh_expires_in: number;
  session_id: string;
  user: AuthUser;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  full_name: string;
  email: string;
  password: string;
}

export interface MessageResponse {
  message: string;
}

export interface MeResponse {
  user: AuthUser;
}

export interface ActiveSession {
  id: string;
  created_at: string;
  last_used_at: string | null;
  expires_at: string;
  ip_address: string | null;
  user_agent: string | null;
}

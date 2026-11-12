import { buildUrl, get, post } from '@/services/api';
import type { RequestOptions } from '@/services/api';
import { env } from '@/lib/env';
import type {
  ActiveSession,
  AuthResult,
  LoginRequest,
  MeResponse,
  MessageResponse,
  RegisterRequest,
} from '@/modules/auth/types/auth.types';

const BASE = env.apiBaseUrl;

function authUrl(path: string): string {
  return buildUrl(BASE, `/auth${path}`);
}

export function readCsrfToken(): string | null {
  const match = document.cookie.split('; ').find((cookie) => cookie.startsWith('veyro_csrf='));
  if (!match) return null;
  const value = match.slice('veyro_csrf='.length);
  return value ? decodeURIComponent(value) : null;
}

export function registerAccount(
  body: RegisterRequest,
  options?: RequestOptions
): Promise<MessageResponse> {
  return post<MessageResponse>(authUrl('/register'), body, { ...options, skipAuth: true });
}

export function login(body: LoginRequest, options?: RequestOptions): Promise<AuthResult> {
  return post<AuthResult>(authUrl('/login'), body, { ...options, skipAuth: true });
}

/**
 * Renews the session using the HttpOnly refresh cookie. The backend requires
 * the double-submit CSRF header because the refresh token travels in a cookie.
 */
export function refreshSession(options?: RequestOptions): Promise<AuthResult> {
  const csrfToken = readCsrfToken();
  return post<AuthResult>(authUrl('/refresh'), undefined, {
    ...options,
    skipAuth: true,
    headers: {
      ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
      ...options?.headers,
    },
  });
}

export function logout(options?: RequestOptions): Promise<void> {
  return post<void>(authUrl('/logout'), undefined, options);
}

export function logoutAllSessions(options?: RequestOptions): Promise<void> {
  return post<void>(authUrl('/logout-all'), undefined, options);
}

export function getCurrentUser(options?: RequestOptions): Promise<MeResponse> {
  return get<MeResponse>(authUrl('/me'), options);
}

export function listSessions(options?: RequestOptions): Promise<{ sessions: ActiveSession[] }> {
  return get<{ sessions: ActiveSession[] }>(authUrl('/sessions'), options);
}

export function verifyEmail(token: string, options?: RequestOptions): Promise<MessageResponse> {
  return post<MessageResponse>(authUrl('/verify-email'), { token }, { ...options, skipAuth: true });
}

export function resendVerificationEmail(
  email: string,
  options?: RequestOptions
): Promise<MessageResponse> {
  return post<MessageResponse>(
    authUrl('/verify-email/resend'),
    { email },
    { ...options, skipAuth: true }
  );
}

export function requestPasswordReset(
  email: string,
  options?: RequestOptions
): Promise<MessageResponse> {
  return post<MessageResponse>(
    authUrl('/password/forgot'),
    { email },
    { ...options, skipAuth: true }
  );
}

export function resetPassword(
  token: string,
  newPassword: string,
  options?: RequestOptions
): Promise<void> {
  return post<void>(
    authUrl('/password/reset'),
    { token, new_password: newPassword },
    { ...options, skipAuth: true }
  );
}

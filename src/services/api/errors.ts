/**
 * Normalises the Go backend error envelope into a stable frontend model.
 *
 * Backend contract (see backend/internal/shared/response):
 *   { "error": { "code", "message", "details"?, "request_id"? } }
 *
 * `details` is a map of field name to a safe message. The OpenAPI schema
 * still labels this `fields`; both spellings are accepted so the frontend
 * does not break while the specification is corrected.
 */
export const API_ERROR_CODES = {
  VALIDATION_ERROR: 'validation_failed',
  NOT_FOUND: 'not_found',
  UNAUTHORIZED: 'unauthenticated',
  FORBIDDEN: 'forbidden',
  CONFLICT: 'conflict',
  TOO_MANY_REQUESTS: 'too_many_requests',
  INTERNAL_SERVER_ERROR: 'internal_error',
  NETWORK_ERROR: 'network_error',
  INVALID_CREDENTIALS: 'invalid_credentials',
  EMAIL_UNVERIFIED: 'email_not_verified',
  INVALID_TOKEN: 'invalid_token',
  EXPIRED_TOKEN: 'expired_token',
  TOKEN_ALREADY_USED: 'token_already_used',
  CSRF_FAILED: 'csrf_failed',
} as const;

export interface ApiError {
  status: number;
  code: string;
  message: string;
  fieldErrors?: Record<string, string[]>;
  requestId?: string;
  retryable: boolean;
}

interface RawErrorBody {
  code?: unknown;
  message?: unknown;
  details?: unknown;
  fields?: unknown;
  request_id?: unknown;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' ? (value as Record<string, unknown>) : null;
}

function pickString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value : undefined;
}

function pickFieldErrors(value: unknown): Record<string, string[]> | undefined {
  const record = asRecord(value);
  if (!record) return undefined;

  const fieldErrors: Record<string, string[]> = {};
  for (const [field, message] of Object.entries(record)) {
    if (typeof message === 'string' && message.trim() !== '') {
      fieldErrors[field] = [message];
    } else if (Array.isArray(message)) {
      const messages = message.filter((item): item is string => typeof item === 'string');
      if (messages.length > 0) fieldErrors[field] = messages;
    }
  }
  return Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined;
}

function fallbackCode(status: number): string {
  switch (status) {
    case 400:
    case 422:
      return API_ERROR_CODES.VALIDATION_ERROR;
    case 401:
      return API_ERROR_CODES.UNAUTHORIZED;
    case 403:
      return API_ERROR_CODES.FORBIDDEN;
    case 404:
      return API_ERROR_CODES.NOT_FOUND;
    case 409:
      return API_ERROR_CODES.CONFLICT;
    case 429:
      return API_ERROR_CODES.TOO_MANY_REQUESTS;
    case 0:
      return API_ERROR_CODES.NETWORK_ERROR;
    default:
      return status >= 500
        ? API_ERROR_CODES.INTERNAL_SERVER_ERROR
        : API_ERROR_CODES.VALIDATION_ERROR;
  }
}

function fallbackMessage(status: number): string {
  switch (status) {
    case 0:
      return 'Unable to reach the server. Check your connection and try again.';
    case 401:
      return 'Your session has expired. Please sign in again.';
    case 403:
      return 'You do not have permission to perform this action.';
    case 404:
      return 'The requested resource was not found.';
    case 409:
      return 'This action conflicts with the current state.';
    case 429:
      return 'Too many attempts. Please wait a moment and try again.';
    case 500:
    case 502:
    case 503:
    case 504:
      return 'The server is temporarily unavailable. Please try again.';
    default:
      return 'Something went wrong. Please try again.';
  }
}

export function normalizeApiError(status: number, body: unknown, requestId?: string): ApiError {
  const outer = asRecord(body);
  const nested = asRecord(outer?.error);
  const raw: RawErrorBody = nested ?? outer ?? {};

  const code = pickString(raw.code) ?? fallbackCode(status);
  const message = pickString(raw.message) ?? fallbackMessage(status);
  const fieldErrors = pickFieldErrors(raw.details) ?? pickFieldErrors(raw.fields);

  return {
    status,
    code,
    message,
    fieldErrors,
    requestId: pickString(raw.request_id) ?? requestId,
    retryable: status === 0 || status === 408 || status === 429 || status >= 500,
  };
}

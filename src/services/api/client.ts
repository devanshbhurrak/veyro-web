import { normalizeApiError } from '@/services/api/errors';
import { ApiErrorClass as ApiError } from '@/services/api/api-error';
import { getAccessToken } from '@/services/api/access-token';
import { createApiConfig } from '@/services/api/config';
import { emitSessionExpired, refreshAccessToken } from '@/services/api/session-bridge';

export interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
  timeout?: number;
  /** Skip the in-memory bearer token (used by public auth endpoints). */
  skipAuth?: boolean;
}

const config = createApiConfig();

const AUTH_ENDPOINT_PATTERN = /\/auth\/(login|refresh|register|password\/|verify-email)/;

export function buildUrl(baseUrl: string, path: string, params?: RequestOptions['params']): string {
  const relative = path.startsWith('http') ? path : `${baseUrl}${path}`;
  const url = new URL(relative, window.location.origin);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value));
      }
    }
  }

  return url.toString();
}

async function performRequest<T>(
  url: string,
  init: RequestOptions,
  token: string | null
): Promise<T> {
  const timeout = init.timeout ?? config.timeout;

  const controller = new AbortController();
  const signal = init.signal ?? controller.signal;
  const timeoutId = timeout ? setTimeout(() => controller.abort(), timeout) : null;

  try {
    const headers = new Headers(init.headers);
    if (!headers.has('Content-Type') && init.body !== undefined) {
      headers.set('Content-Type', 'application/json');
    }
    if (token) headers.set('Authorization', `Bearer ${token}`);

    const response = await fetch(url, {
      ...init,
      signal,
      credentials: init.credentials ?? config.credentials,
      headers,
    });

    const requestId = response.headers.get('x-request-id') ?? undefined;

    if (!response.ok) {
      let body: unknown = null;
      const contentType = response.headers.get('content-type') ?? '';
      if (contentType.includes('application/json')) {
        body = await response.json();
      } else {
        body = await response.text();
      }
      throw new ApiError(normalizeApiError(response.status, body, requestId));
    }

    if (response.status === 204) return undefined as T;

    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      return (await response.json()) as T;
    }
    return (await response.text()) as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError(normalizeApiError(408, { message: 'Request timed out' }));
    }
    throw new ApiError(normalizeApiError(0, { message: 'Network error' }));
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

export async function request<T = unknown>(
  input: RequestInfo | URL,
  init: RequestOptions = {}
): Promise<T> {
  const url = input.toString();
  const isAuthEndpoint = AUTH_ENDPOINT_PATTERN.test(url);

  try {
    return await performRequest<T>(url, init, init.skipAuth ? null : getAccessToken());
  } catch (error) {
    const retryableAuthFailure =
      error instanceof ApiError &&
      error.status === 401 &&
      !isAuthEndpoint &&
      !init.skipAuth &&
      !init.signal?.aborted;

    if (!retryableAuthFailure) throw error;

    const refreshedToken = await refreshAccessToken();
    if (!refreshedToken) {
      emitSessionExpired();
      throw error;
    }

    try {
      return await performRequest<T>(url, init, refreshedToken);
    } catch (retryError) {
      if (retryError instanceof ApiError && retryError.status === 401) {
        emitSessionExpired();
      }
      throw retryError;
    }
  }
}

export function get<T>(input: RequestInfo | URL, init?: RequestOptions): Promise<T> {
  return request<T>(input, { ...init, method: 'GET' });
}

export function post<T>(
  input: RequestInfo | URL,
  body?: unknown,
  init?: RequestOptions
): Promise<T> {
  return request<T>(input, {
    ...init,
    method: 'POST',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

export function put<T>(
  input: RequestInfo | URL,
  body?: unknown,
  init?: RequestOptions
): Promise<T> {
  return request<T>(input, {
    ...init,
    method: 'PUT',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

export function del<T>(input: RequestInfo | URL, init?: RequestOptions): Promise<T> {
  return request<T>(input, { ...init, method: 'DELETE' });
}

export function patch<T>(
  input: RequestInfo | URL,
  body?: unknown,
  init?: RequestOptions
): Promise<T> {
  return request<T>(input, {
    ...init,
    method: 'PATCH',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

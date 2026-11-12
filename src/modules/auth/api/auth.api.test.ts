import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  login,
  refreshSession,
  registerAccount,
  requestPasswordReset,
  resetPassword,
  verifyEmail,
} from '@/modules/auth/api/auth.api';
import { clearAccessToken, setAccessToken } from '@/services/api/access-token';

const fetchMock = vi.fn();

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'x-request-id': 'req-test' },
  });
}

const authResult = {
  access_token: 'access-token',
  refresh_token: 'refresh-token',
  token_type: 'Bearer',
  expires_in: 900,
  refresh_expires_in: 2_592_000,
  session_id: 'session-id',
  user: {
    id: 'user-id',
    full_name: 'Asha Rao',
    email: 'asha@veyro.test',
    email_verified: true,
  },
};

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  clearAccessToken();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('auth API functions', () => {
  it('logs in with credentials included and without a stale bearer token', async () => {
    setAccessToken('old-token');
    fetchMock.mockResolvedValue(jsonResponse(authResult));

    const result = await login({ email: 'asha@veyro.test', password: 'veyro12345' });

    expect(result.user.email).toBe('asha@veyro.test');
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('http://localhost:3000/api/v1/auth/login');
    expect(init.method).toBe('POST');
    expect(init.credentials).toBe('include');
    expect((init.headers as Headers).get('Authorization')).toBeNull();
    expect(JSON.parse(String(init.body))).toEqual({
      email: 'asha@veyro.test',
      password: 'veyro12345',
    });
  });

  it('sends the CSRF header when refreshing from the cookie', async () => {
    document.cookie = 'veyro_csrf=csrf-value; path=/';
    fetchMock.mockResolvedValue(jsonResponse(authResult));

    await refreshSession();

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect((init.headers as Headers).get('X-CSRF-Token')).toBe('csrf-value');
    expect(init.body).toBeUndefined();
  });

  it('maps registration payload to the backend field names', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: 'Check your email.' }, 201));

    await registerAccount({
      full_name: 'Asha Rao',
      email: 'asha@veyro.test',
      password: 'veyro12345',
    });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain('/api/v1/auth/register');
    expect(JSON.parse(String(init.body)).full_name).toBe('Asha Rao');
  });

  it('maps reset password to new_password', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await resetPassword('reset-token', 'veyro12345');

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(String(init.body))).toEqual({
      token: 'reset-token',
      new_password: 'veyro12345',
    });
  });

  it('verifies email and requests a password reset through the documented endpoints', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ message: 'Email verified.' }))
      .mockResolvedValueOnce(jsonResponse({ message: 'If the account exists…' }, 202));

    await verifyEmail('verify-token');
    await requestPasswordReset('asha@veyro.test');

    const urls = fetchMock.mock.calls.map(([url]) => String(url));
    expect(urls[0]).toContain('/api/v1/auth/verify-email');
    expect(urls[1]).toContain('/api/v1/auth/password/forgot');
  });

  it('normalises backend errors with field details', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        {
          error: {
            code: 'validation_failed',
            message: 'Check the highlighted fields.',
            details: { email: 'Email is already registered.' },
          },
        },
        409
      )
    );

    await expect(
      registerAccount({ full_name: 'Asha', email: 'asha@veyro.test', password: 'veyro12345' })
    ).rejects.toMatchObject({
      status: 409,
      code: 'validation_failed',
      fieldErrors: { email: ['Email is already registered.'] },
      requestId: 'req-test',
    });
  });
});

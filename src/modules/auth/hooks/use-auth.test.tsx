import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  useAuth,
  useLogin,
  useLogout,
  useLogoutAll,
  useSession,
} from '@/modules/auth/hooks/use-auth';
import * as authApi from '@/modules/auth/api/auth.api';
import { ApiErrorClass } from '@/services/api/api-error';
import { normalizeApiError } from '@/services/api/errors';
import { getAccessToken, setAccessToken } from '@/services/api/access-token';
import { emitSessionExpired } from '@/services/api/session-bridge';
import { useAppStore } from '@/stores/app.store';

vi.mock('@/modules/auth/api/auth.api', () => ({
  login: vi.fn(),
  logout: vi.fn(),
  logoutAllSessions: vi.fn(),
  refreshSession: vi.fn(),
  registerAccount: vi.fn(),
  requestPasswordReset: vi.fn(),
  resendVerificationEmail: vi.fn(),
  resetPassword: vi.fn(),
  verifyEmail: vi.fn(),
}));

const refreshMock = vi.mocked(authApi.refreshSession);
const loginMock = vi.mocked(authApi.login);
const logoutMock = vi.mocked(authApi.logout);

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

function unauthorized(): ApiErrorClass {
  return new ApiErrorClass(
    normalizeApiError(401, {
      error: { code: 'invalid_token', message: 'The refresh token is invalid.' },
    })
  );
}

function wrapperFor(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

function createQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false, retryDelay: 0 }, mutations: { retry: false } },
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  setAccessToken(null);
  useAppStore.setState({ sessionExpired: false });
  useAppStore.getState().clearCompanyContext();
});

describe('session restoration', () => {
  it('restores an authenticated session from the refresh cookie', async () => {
    refreshMock.mockResolvedValue(authResult);
    const queryClient = createQueryClient();

    const { result } = renderHook(() => useSession(), {
      wrapper: wrapperFor(queryClient),
    });

    await waitFor(() => expect(result.current.status).toBe('authenticated'));
    expect(result.current.user?.email).toBe('asha@veyro.test');
    expect(getAccessToken()).toBe('access-token');
  });

  it('treats an invalid refresh token as signed out', async () => {
    refreshMock.mockRejectedValue(unauthorized());
    const queryClient = createQueryClient();

    const { result } = renderHook(() => useAuth(), {
      wrapper: wrapperFor(queryClient),
    });

    await waitFor(() => expect(result.current.status).toBe('unauthenticated'));
    expect(result.current.isAuthenticated).toBe(false);
    expect(getAccessToken()).toBeNull();
  });

  it('does not treat a 403 as a signed-out session', async () => {
    refreshMock.mockRejectedValue(
      new ApiErrorClass(
        normalizeApiError(403, {
          error: { code: 'csrf_failed', message: 'A valid CSRF token is required.' },
        })
      )
    );
    const queryClient = createQueryClient();

    const { result } = renderHook(() => useSession(), {
      wrapper: wrapperFor(queryClient),
    });

    await waitFor(() => expect(result.current.status).toBe('error'));
  });

  it('surfaces server failures instead of silently signing the user out', async () => {
    refreshMock.mockRejectedValue(
      new ApiErrorClass(
        normalizeApiError(503, { error: { code: 'internal_error', message: 'Unavailable' } })
      )
    );
    const queryClient = createQueryClient();

    const { result } = renderHook(() => useSession(), {
      wrapper: wrapperFor(queryClient),
    });

    await waitFor(() => expect(result.current.status).toBe('error'), { timeout: 3000 });
  });

  it('clears the session when the API client reports expiry', async () => {
    refreshMock.mockResolvedValue(authResult);
    const queryClient = createQueryClient();

    const { result } = renderHook(() => useSession(), {
      wrapper: wrapperFor(queryClient),
    });

    await waitFor(() => expect(result.current.status).toBe('authenticated'));
    queryClient.setQueryData(['workspaces', 'setup', 'user-id'], { workspace: {} });
    useAppStore.getState().setCompanyContext({ companyId: 'company-1' });

    act(() => emitSessionExpired());

    await waitFor(() => expect(result.current.status).toBe('unauthenticated'));
    expect(getAccessToken()).toBeNull();
    expect(useAppStore.getState().sessionExpired).toBe(true);
    expect(useAppStore.getState().companyId).toBeNull();
    expect(queryClient.getQueryData(['workspaces', 'setup', 'user-id'])).toBeUndefined();
  });
});

describe('login', () => {
  it('stores the access token in memory and seeds the session cache only', async () => {
    loginMock.mockResolvedValue(authResult);
    const queryClient = createQueryClient();
    queryClient.setQueryData(['workspaces'], [{ id: 'stale-workspace' }]);

    const { result } = renderHook(() => useLogin(), {
      wrapper: wrapperFor(queryClient),
    });

    let returned: unknown;
    await act(async () => {
      returned = await result.current.mutateAsync({
        email: 'asha@veyro.test',
        password: 'veyro12345',
      });
    });

    expect(getAccessToken()).toBe('access-token');
    expect(queryClient.getQueryData(['auth', 'session'])).toEqual(authResult.user);
    expect(queryClient.getQueryData(['workspaces'])).toBeUndefined();
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
    expect(returned).toEqual(authResult.user);
    expect(JSON.stringify(returned)).not.toContain('refresh-token');
  });

  it('clears the expired-session notice after a successful login', async () => {
    loginMock.mockResolvedValue(authResult);
    const queryClient = createQueryClient();
    useAppStore.getState().markSessionExpired();

    const { result } = renderHook(() => useLogin(), {
      wrapper: wrapperFor(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({ email: 'asha@veyro.test', password: 'veyro12345' });
    });

    expect(useAppStore.getState().sessionExpired).toBe(false);
  });
});

describe('logout', () => {
  it('revokes the session and removes all user-specific cached data', async () => {
    logoutMock.mockResolvedValue(undefined);
    const queryClient = createQueryClient();
    queryClient.setQueryData(['auth', 'session'], authResult.user);
    queryClient.setQueryData(['workspaces'], [{ id: 'workspace-1' }]);
    queryClient.setQueryData(['invoices'], [{ id: 'invoice-1' }]);

    const { result } = renderHook(() => useLogout(), {
      wrapper: wrapperFor(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync();
    });

    expect(queryClient.getQueryData(['auth', 'session'])).toBeNull();
    expect(queryClient.getQueryData(['workspaces'])).toBeUndefined();
    expect(queryClient.getQueryData(['invoices'])).toBeUndefined();
    expect(getAccessToken()).toBeNull();
  });

  it('treats an expired session as a successful local logout', async () => {
    logoutMock.mockRejectedValue(unauthorized());
    const queryClient = createQueryClient();
    queryClient.setQueryData(['auth', 'session'], authResult.user);

    const { result } = renderHook(() => useLogout(), {
      wrapper: wrapperFor(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync();
    });

    expect(queryClient.getQueryData(['auth', 'session'])).toBeNull();
  });

  it('revokes every session through the backend', async () => {
    vi.mocked(authApi.logoutAllSessions).mockResolvedValue(undefined);
    const queryClient = createQueryClient();

    const { result } = renderHook(() => useLogoutAll(), {
      wrapper: wrapperFor(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync();
    });

    expect(authApi.logoutAllSessions).toHaveBeenCalledTimes(1);
  });
});

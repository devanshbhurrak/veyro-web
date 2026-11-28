import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  login,
  logout,
  logoutAllSessions,
  refreshSession,
  registerAccount,
  requestPasswordReset,
  resendVerificationEmail,
  resetPassword,
  verifyEmail,
} from '@/modules/auth/api/auth.api';
import type { AuthUser, LoginRequest, RegisterRequest } from '@/modules/auth/types/auth.types';
import type {
  ForgotPasswordFormData,
  ResendVerificationFormData,
} from '@/modules/auth/schemas/auth.schemas';
import {
  clearAccessToken,
  isApiError,
  registerAccessTokenRefresh,
  setAccessToken,
  subscribeToSessionExpired,
} from '@/services/api';
import { useAppStore } from '@/stores/app.store';

export const authKeys = {
  all: ['auth'] as const,
  session: () => [...authKeys.all, 'session'] as const,
};

/**
 * The backend returns an access token and a refresh token. The access token is
 * kept in memory only; the refresh token is delivered in an HttpOnly cookie and
 * is deliberately never persisted or cached by the SPA.
 */
async function restoreSession(): Promise<AuthUser | null> {
  try {
    const result = await refreshSession();
    setAccessToken(result.access_token);
    return result.user;
  } catch (error) {
    // 401 means there is no valid session. A 403 is a contract/configuration
    // failure (currently the CSRF cookie scope), so surface it as an error
    // instead of silently treating the user as signed out.
    if (isApiError(error) && error.status === 401) {
      clearAccessToken();
      return null;
    }
    throw error;
  }
}

// Lets the API client renew an expired access token once and retry the request.
registerAccessTokenRefresh(async () => {
  const result = await refreshSession();
  setAccessToken(result.access_token);
  return result.access_token;
});

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'error';

export function useSession() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: authKeys.session(),
    queryFn: restoreSession,
    staleTime: Infinity,
    gcTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: (failureCount, error) => {
      if (isApiError(error)) return error.status >= 500 && failureCount < 2;
      return failureCount < 2;
    },
  });

  useEffect(
    () =>
      subscribeToSessionExpired(() => {
        clearAccessToken();
        queryClient.removeQueries({
          predicate: (cached) => cached.queryKey[0] !== authKeys.all[0],
        });
        queryClient.setQueryData(authKeys.session(), null);
        useAppStore.getState().clearCompanyContext();
        useAppStore.getState().markSessionExpired();
      }),
    [queryClient]
  );

  const status: AuthStatus = query.isPending
    ? 'loading'
    : query.isError
      ? 'error'
      : query.data
        ? 'authenticated'
        : 'unauthenticated';

  return {
    ...query,
    user: query.data ?? null,
    status,
    isAuthenticated: status === 'authenticated',
    isLoading: status === 'loading',
  };
}

/** Session state used by route guards and layouts. */
export function useAuth() {
  const session = useSession();
  return {
    user: session.user,
    status: session.status,
    isAuthenticated: session.isAuthenticated,
    isLoading: session.isLoading,
    isError: session.status === 'error',
    error: session.error,
    refetchSession: session.refetch,
  };
}

/** Removes every cached value that belongs to the previous user/session. */
function resetUserScopedState(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.removeQueries({
    predicate: (query) => query.queryKey[0] !== authKeys.all[0],
  });
  queryClient.setQueryData(authKeys.session(), null);
  useAppStore.getState().clearCompanyContext();
}

function clearUserData(queryClient: ReturnType<typeof useQueryClient>) {
  clearAccessToken();
  resetUserScopedState(queryClient);
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    // Only the safe user profile is returned to the mutation cache. The access
    // token stays in memory and the refresh token never leaves the cookie.
    mutationFn: async (body: LoginRequest): Promise<AuthUser> => {
      const result = await login(body);
      setAccessToken(result.access_token);
      return result.user;
    },
    onSuccess: (user) => {
      resetUserScopedState(queryClient);
      queryClient.setQueryData(authKeys.session(), user);
      useAppStore.getState().clearSessionExpired();
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: (body: RegisterRequest) => registerAccount(body),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      try {
        await logout();
      } catch (error) {
        // A session that is already invalid is effectively logged out.
        if (!isApiError(error) || error.status !== 401) throw error;
      }
    },
    onSuccess: () => {
      clearUserData(queryClient);
      useAppStore.getState().clearSessionExpired();
    },
  });
}

export function useLogoutAll() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutAllSessions,
    onSuccess: () => {
      clearUserData(queryClient);
      useAppStore.getState().clearSessionExpired();
    },
  });
}

export function useVerifyEmail() {
  return useMutation({
    mutationFn: (token: string) => verifyEmail(token),
  });
}

export function useResendVerification() {
  return useMutation({
    mutationFn: (values: ResendVerificationFormData) => resendVerificationEmail(values.email),
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (values: ForgotPasswordFormData) => requestPasswordReset(values.email),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (values: { token: string; password: string }) =>
      resetPassword(values.token, values.password),
  });
}

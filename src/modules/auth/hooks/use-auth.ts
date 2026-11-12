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
import type {
  AuthResult,
  AuthUser,
  LoginRequest,
  RegisterRequest,
} from '@/modules/auth/types/auth.types';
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

/** Attempts to restore a session from the HttpOnly refresh cookie. */
async function restoreSession(): Promise<AuthUser | null> {
  try {
    const result = await refreshSession();
    setAccessToken(result.access_token);
    return result.user;
  } catch (error) {
    if (isApiError(error) && (error.status === 401 || error.status === 403)) {
      return null;
    }
    throw error;
  }
}

// Lets the API client renew access tokens and retry one 401 automatically.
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
        queryClient.setQueryData(authKeys.session(), null);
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
    refetchSession: session.refetch,
  };
}

function clearUserData(queryClient: ReturnType<typeof useQueryClient>) {
  clearAccessToken();
  queryClient.removeQueries({
    predicate: (query) => query.queryKey[0] !== authKeys.all[0],
  });
  queryClient.setQueryData(authKeys.session(), null);
  useAppStore.getState().clearCompanyContext();
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: LoginRequest) => login(body),
    onSuccess: (result: AuthResult) => {
      setAccessToken(result.access_token);
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== authKeys.all[0],
      });
      queryClient.setQueryData(authKeys.session(), result.user);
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
    onSuccess: () => clearUserData(queryClient),
  });
}

export function useLogoutAll() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutAllSessions,
    onSuccess: () => clearUserData(queryClient),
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

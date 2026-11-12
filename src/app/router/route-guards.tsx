import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { SessionErrorScreen, SessionLoadingScreen } from '@/modules/auth/components/session-status';
import { useAuth } from '@/modules/auth/hooks/use-auth';
import { resolvePostLoginPath } from '@/modules/auth/lib/redirect';
import { PATHS } from '@/app/router/paths';

/** Waits for the initial session check before deciding to redirect. */
export function RequireAuth() {
  const { status, refetchSession } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <SessionLoadingScreen />;

  if (status === 'error') {
    return <SessionErrorScreen onRetry={() => void refetchSession()} />;
  }

  if (status === 'unauthenticated') {
    const next = `${location.pathname}${location.search}`;
    const loginUrl =
      next === PATHS.appDashboard ? PATHS.login : `${PATHS.login}?next=${encodeURIComponent(next)}`;
    return <Navigate to={loginUrl} replace />;
  }

  return <Outlet />;
}

/** Keeps signed-in users out of the public authentication pages. */
export function RedirectIfAuthenticated() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <SessionLoadingScreen />;
  if (status === 'authenticated') {
    return <Navigate to={resolvePostLoginPath(location.search)} replace />;
  }

  return <Outlet />;
}

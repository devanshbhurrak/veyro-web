import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { SessionErrorScreen, SessionLoadingScreen } from '@/modules/auth/components/session-status';
import { useAuth } from '@/modules/auth/hooks/use-auth';
import { resolvePostLoginPath } from '@/modules/auth/lib/redirect';
import { useWorkspaceSetup } from '@/modules/workspaces/hooks/use-workspace-setup';
import { isApiError } from '@/services/api';
import { PATHS } from '@/app/router/paths';

/** Waits for the initial session check before deciding to redirect. */
export function RequireAuth() {
  const { status, error, refetchSession } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <SessionLoadingScreen />;

  if (status === 'error') {
    return (
      <SessionErrorScreen
        detail={isApiError(error) ? error.message : undefined}
        onRetry={() => void refetchSession()}
      />
    );
  }

  if (status === 'unauthenticated') {
    const next = `${location.pathname}${location.search}`;
    const loginUrl =
      next === PATHS.appDashboard ? PATHS.login : `${PATHS.login}?next=${encodeURIComponent(next)}`;
    return <Navigate to={loginUrl} replace />;
  }

  return <Outlet />;
}

/**
 * Loads backend workspace/company context once for every authenticated route.
 * Guards are UX only; the backend remains the authorization authority.
 */
export function RequireWorkspace() {
  const { status, user } = useAuth();
  const setup = useWorkspaceSetup(status === 'authenticated' ? user?.id : undefined);

  if (status === 'authenticated' && (setup.status === 'loading' || setup.status === 'idle')) {
    return <SessionLoadingScreen message="Loading your workspace…" />;
  }

  if (setup.status === 'error') {
    return (
      <SessionErrorScreen
        title="We couldn’t load your workspace"
        detail={
          isApiError(setup.error)
            ? setup.error.message
            : 'We could not load your workspace. Check your connection and try again.'
        }
        onRetry={() => void setup.refetch()}
      />
    );
  }

  return <Outlet />;
}

/** Resolves the canonical onboarding step from authoritative backend state. */
function useOnboardingTarget(): string | null {
  const { status, user } = useAuth();
  const setup = useWorkspaceSetup(status === 'authenticated' ? user?.id : undefined);

  switch (setup.status) {
    case 'no_workspace':
      return PATHS.appOnboardingWorkspace;
    case 'company_missing':
      return PATHS.appOnboardingCompany;
    case 'company_incomplete':
      return PATHS.appOnboardingComplete;
    case 'ready':
      return PATHS.appDashboard;
    default:
      return null;
  }
}

export function OnboardingEntryGate() {
  const target = useOnboardingTarget();
  return target ? <Navigate to={target} replace /> : <Outlet />;
}

function isResolving(status: string): boolean {
  return status === 'idle' || status === 'loading';
}

export function WorkspaceSetupGate() {
  const { status, user } = useAuth();
  const setup = useWorkspaceSetup(status === 'authenticated' ? user?.id : undefined);

  if (isResolving(setup.status)) {
    return <SessionLoadingScreen message="Loading your workspace…" />;
  }
  if (setup.status !== 'no_workspace') {
    return <Navigate to={PATHS.appOnboarding} replace />;
  }
  return <Outlet />;
}

export function CompanySetupGate() {
  const { status, user } = useAuth();
  const setup = useWorkspaceSetup(status === 'authenticated' ? user?.id : undefined);

  if (isResolving(setup.status)) {
    return <SessionLoadingScreen message="Loading your workspace…" />;
  }
  if (setup.status === 'no_workspace') {
    return <Navigate to={PATHS.appOnboardingWorkspace} replace />;
  }
  if (setup.status !== 'company_missing') {
    return <Navigate to={PATHS.appOnboarding} replace />;
  }
  return <Outlet />;
}

export function OnboardingCompleteGate() {
  const { status, user } = useAuth();
  const setup = useWorkspaceSetup(status === 'authenticated' ? user?.id : undefined);

  if (isResolving(setup.status)) {
    return <SessionLoadingScreen message="Checking setup status…" />;
  }
  if (setup.status === 'no_workspace') {
    return <Navigate to={PATHS.appOnboardingWorkspace} replace />;
  }
  if (setup.status === 'company_missing') {
    return <Navigate to={PATHS.appOnboardingCompany} replace />;
  }
  if (setup.status === 'ready') {
    return <Navigate to={PATHS.appDashboard} replace />;
  }
  return <Outlet />;
}

/** Blocks the protected application until backend readiness is true. */
export function RequireReady() {
  const { status, user } = useAuth();
  const setup = useWorkspaceSetup(status === 'authenticated' ? user?.id : undefined);

  if (isResolving(setup.status)) {
    return <SessionLoadingScreen message="Loading your workspace…" />;
  }
  if (setup.status !== 'ready') {
    return <Navigate to={PATHS.appOnboarding} replace />;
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

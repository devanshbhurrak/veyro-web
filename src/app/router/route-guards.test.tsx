import { Route, Routes, useLocation } from 'react-router-dom';
import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CompanySetupGate,
  OnboardingCompleteGate,
  OnboardingEntryGate,
  RedirectIfAuthenticated,
  RequireAuth,
  RequireReady,
  RequireWorkspace,
  WorkspaceSetupGate,
} from '@/app/router/route-guards';
import { useAuth } from '@/modules/auth/hooks/use-auth';
import { useWorkspaceSetup } from '@/modules/workspaces/hooks/use-workspace-setup';
import { ApiErrorClass } from '@/services/api/api-error';
import { normalizeApiError } from '@/services/api/errors';
import { renderWithProviders } from '@/test/render';

vi.mock('@/modules/auth/hooks/use-auth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('@/modules/workspaces/hooks/use-workspace-setup', () => ({
  useWorkspaceSetup: vi.fn(),
}));

const useAuthMock = vi.mocked(useAuth);
const useWorkspaceSetupMock = vi.mocked(useWorkspaceSetup);

type SetupStatus =
  | 'idle'
  | 'loading'
  | 'error'
  | 'no_workspace'
  | 'company_missing'
  | 'company_incomplete'
  | 'ready';

function LoginProbe() {
  const location = useLocation();
  return <div>Login page {location.search}</div>;
}

function mockAuth(
  status: 'loading' | 'authenticated' | 'unauthenticated' | 'error',
  error: Error | null = null
) {
  useAuthMock.mockReturnValue({
    user:
      status === 'authenticated'
        ? { id: 'user-id', full_name: 'Asha Rao', email: 'asha@veyro.test', email_verified: true }
        : null,
    status,
    isAuthenticated: status === 'authenticated',
    isLoading: status === 'loading',
    isError: status === 'error',
    error,
    refetchSession: vi.fn().mockResolvedValue(undefined),
  } as ReturnType<typeof useAuth>);
}

function mockWorkspace(status: SetupStatus) {
  useWorkspaceSetupMock.mockReturnValue({
    status,
    error: null,
    workspace: status === 'no_workspace' ? null : { id: 'tenant-1', name: 'Asha Traders' },
    workspaces: [],
    company: null,
    readiness: null,
    isFetching: false,
    refetch: vi.fn().mockResolvedValue(undefined),
    setActiveWorkspace: vi.fn(),
  } as unknown as ReturnType<typeof useWorkspaceSetup>);
}

function renderGuarded(route: string) {
  return renderWithProviders(
    <Routes>
      <Route element={<RequireAuth />}>
        <Route path="/app/private" element={<div>Private page</div>} />
      </Route>
      <Route element={<RedirectIfAuthenticated />}>
        <Route path="/login" element={<LoginProbe />} />
      </Route>
      <Route path="/app/dashboard" element={<div>Authenticated dashboard</div>} />
    </Routes>,
    { route }
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  mockWorkspace('ready');
});

describe('RequireAuth', () => {
  it('waits for the initial session check before redirecting', () => {
    mockAuth('loading');
    renderGuarded('/app/private');

    expect(screen.getByText('Checking your session…')).toBeInTheDocument();
    expect(screen.queryByText('Login page')).not.toBeInTheDocument();
  });

  it('redirects unauthenticated users with a safe return path', () => {
    mockAuth('unauthenticated');
    renderGuarded('/app/private?tab=recent');

    expect(screen.getByText(/^Login page/)).toBeInTheDocument();
    expect(screen.getByText(/next=%2Fapp%2Fprivate%3Ftab%3Drecent/)).toBeInTheDocument();
  });

  it('renders the protected route for authenticated users', () => {
    mockAuth('authenticated');
    renderGuarded('/app/private');

    expect(screen.getByText('Private page')).toBeInTheDocument();
  });

  it('shows a retry screen with the API message when the session check fails', () => {
    mockAuth(
      'error',
      new ApiErrorClass(
        normalizeApiError(403, {
          error: { code: 'csrf_failed', message: 'A valid CSRF token is required.' },
        })
      )
    );
    renderGuarded('/app/private');

    expect(screen.getByText('We couldn’t check your session')).toBeInTheDocument();
    expect(screen.getByText('A valid CSRF token is required.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});

describe('RequireWorkspace', () => {
  function renderWorkspace(route: string) {
    return renderWithProviders(
      <Routes>
        <Route element={<RequireWorkspace />}>
          <Route path="/app/private" element={<div>Private page</div>} />
        </Route>
      </Routes>,
      { route }
    );
  }

  it('waits for workspace state before rendering business routes', () => {
    mockAuth('authenticated');
    mockWorkspace('loading');
    renderWorkspace('/app/private');

    expect(screen.getByText('Loading your workspace…')).toBeInTheDocument();
    expect(screen.queryByText('Private page')).not.toBeInTheDocument();
  });

  it('shows a retry screen when workspace state cannot be loaded', () => {
    mockAuth('authenticated');
    mockWorkspace('error');
    renderWorkspace('/app/private');

    expect(screen.getByText('We couldn’t load your workspace')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});

describe('onboarding gates', () => {
  function renderOnboarding(route: string) {
    return renderWithProviders(
      <Routes>
        <Route path="/app/onboarding" element={<OnboardingEntryGate />} />
        <Route element={<WorkspaceSetupGate />}>
          <Route path="/app/onboarding/workspace" element={<div>Workspace form</div>} />
        </Route>
        <Route element={<CompanySetupGate />}>
          <Route path="/app/onboarding/company" element={<div>Company form</div>} />
        </Route>
        <Route element={<OnboardingCompleteGate />}>
          <Route path="/app/onboarding/complete" element={<div>Setup checklist</div>} />
        </Route>
        <Route element={<RequireReady />}>
          <Route path="/app/dashboard" element={<div>Dashboard page</div>} />
        </Route>
      </Routes>,
      { route }
    );
  }

  it('sends users without a workspace to workspace creation', () => {
    mockAuth('authenticated');
    mockWorkspace('no_workspace');
    renderOnboarding('/app/onboarding');

    expect(screen.getByText('Workspace form')).toBeInTheDocument();
  });

  it('sends a workspace without a company to company onboarding', () => {
    mockAuth('authenticated');
    mockWorkspace('company_missing');
    renderOnboarding('/app/onboarding');

    expect(screen.getByText('Company form')).toBeInTheDocument();
  });

  it('sends an incomplete company to the setup checklist', () => {
    mockAuth('authenticated');
    mockWorkspace('company_incomplete');
    renderOnboarding('/app/onboarding');

    expect(screen.getByText('Setup checklist')).toBeInTheDocument();
  });

  it('sends ready users to the dashboard', () => {
    mockAuth('authenticated');
    mockReady();
    renderOnboarding('/app/onboarding');

    expect(screen.getByText('Dashboard page')).toBeInTheDocument();
  });

  it('blocks the protected application until readiness is true', () => {
    mockAuth('authenticated');
    mockWorkspace('company_incomplete');
    renderOnboarding('/app/dashboard');

    expect(screen.queryByText('Dashboard page')).not.toBeInTheDocument();
    expect(screen.getByText('Setup checklist')).toBeInTheDocument();
  });

  it('prevents a ready company from re-entering onboarding', () => {
    mockAuth('authenticated');
    mockReady();
    renderOnboarding('/app/onboarding/complete');

    expect(screen.getByText('Dashboard page')).toBeInTheDocument();
  });

  function mockReady() {
    mockWorkspace('ready');
  }
});

describe('RedirectIfAuthenticated', () => {
  it('keeps signed-out users on the login page', () => {
    mockAuth('unauthenticated');
    renderGuarded('/login');

    expect(screen.getByText(/^Login page/)).toBeInTheDocument();
    expect(screen.queryByText('Authenticated dashboard')).not.toBeInTheDocument();
  });

  it('redirects authenticated users to their requested destination', () => {
    mockAuth('authenticated');
    renderGuarded('/login?next=%2Fapp%2Fdashboard');

    expect(screen.getByText('Authenticated dashboard')).toBeInTheDocument();
  });
});

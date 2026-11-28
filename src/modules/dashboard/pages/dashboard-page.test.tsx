import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DashboardPage } from '@/modules/dashboard/pages/DashboardPage';
import { useAuth } from '@/modules/auth/hooks/use-auth';
import { useWorkspaceSetup } from '@/modules/workspaces/hooks/use-workspace-setup';
import { renderWithProviders } from '@/test/render';

vi.mock('@/modules/auth/hooks/use-auth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('@/modules/workspaces/hooks/use-workspace-setup', () => ({
  useWorkspaceSetup: vi.fn(),
}));

const useAuthMock = vi.mocked(useAuth);
const useWorkspaceSetupMock = vi.mocked(useWorkspaceSetup);

function mockDashboard(
  overrides: Partial<ReturnType<typeof useWorkspaceSetup>> = {}
): ReturnType<typeof useWorkspaceSetup> {
  return {
    status: 'ready',
    workspaces: [],
    workspace: {
      id: 'tenant-1',
      name: 'Asha Traders',
      roles: ['owner'],
    },
    company: {
      id: 'company-1',
      trade_name: 'Asha Traders',
      legal_name: 'Asha Traders Private Limited',
      city: 'Pune',
      state_code: 'MH',
    },
    readiness: {
      ready: true,
      completed: 2,
      mandatory: 2,
      checklist: [
        { key: 'profile', label: 'Company profile', mandatory: true, complete: true },
        { key: 'tax', label: 'Tax details', mandatory: true, complete: true },
      ],
    },
    error: null,
    isFetching: false,
    refetch: vi.fn().mockResolvedValue(undefined),
    setActiveWorkspace: vi.fn(),
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  useAuthMock.mockReturnValue({
    user: {
      id: 'user-id',
      full_name: 'Asha Rao',
      email: 'asha@veyro.test',
      email_verified: true,
    },
    status: 'authenticated',
    isAuthenticated: true,
    isLoading: false,
    isError: false,
    error: null,
    refetchSession: vi.fn().mockResolvedValue(undefined),
  } as ReturnType<typeof useAuth>);
  useWorkspaceSetupMock.mockReturnValue(mockDashboard());
});

describe('DashboardPage', () => {
  it('renders the minimal landing page with real company and workspace context', () => {
    renderWithProviders(<DashboardPage />);

    expect(screen.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeInTheDocument();
    expect(screen.getByText(/Welcome to Asha Traders/)).toBeInTheDocument();
    expect(screen.getAllByText('Asha Traders').length).toBeGreaterThan(0);
    expect(screen.getByText('Asha Traders Private Limited')).toBeInTheDocument();
    expect(screen.getByText('Pune, MH')).toBeInTheDocument();
    expect(screen.getByText('owner')).toBeInTheDocument();
  });

  it('shows the backend readiness checklist instead of invented setup data', () => {
    renderWithProviders(<DashboardPage />);

    expect(screen.getByText('2 of 2 required setup steps complete.')).toBeInTheDocument();
    expect(screen.getByText('Company profile')).toBeInTheDocument();
    expect(screen.getByText('Tax details')).toBeInTheDocument();
    expect(screen.getAllByText('Complete')).toHaveLength(2);
  });

  it('does not fabricate business metrics or analytics', () => {
    renderWithProviders(<DashboardPage />);

    expect(screen.queryByText(/revenue/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/receivable/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/cash balance/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/recent transactions/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/₹/)).not.toBeInTheDocument();
  });

  it('renders a loading context without a full-page spinner', () => {
    useWorkspaceSetupMock.mockReturnValue(mockDashboard({ status: 'loading', company: null }));
    renderWithProviders(<DashboardPage />);

    expect(screen.getByLabelText('Loading business context')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Current context' })).toBeInTheDocument();
  });
});

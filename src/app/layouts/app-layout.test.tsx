import { Route, Routes } from 'react-router-dom';
import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppLayout } from '@/app/layouts/AppLayout';
import { UnavailableModulePage } from '@/app/pages/UnavailableModulePage';
import { useAuth } from '@/modules/auth/hooks/use-auth';
import { useWorkspaceSetup } from '@/modules/workspaces/hooks/use-workspace-setup';
import { renderWithProviders } from '@/test/render';

vi.mock('@/modules/auth/hooks/use-auth', () => ({
  useAuth: vi.fn(),
  useLogout: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useLogoutAll: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

vi.mock('@/modules/workspaces/hooks/use-workspace-setup', () => ({
  useWorkspaceSetup: vi.fn(),
}));

const useAuthMock = vi.mocked(useAuth);
const useWorkspaceSetupMock = vi.mocked(useWorkspaceSetup);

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
  useWorkspaceSetupMock.mockReturnValue({
    status: 'ready',
    workspaces: [],
    workspace: { id: 'tenant-1', name: 'Asha Traders', roles: ['owner'] },
    company: { id: 'company-1', trade_name: 'Asha Traders Pvt Ltd' },
    readiness: { ready: true, checklist: [] },
    error: null,
    isFetching: false,
    refetch: vi.fn().mockResolvedValue(undefined),
    setActiveWorkspace: vi.fn(),
  } as unknown as ReturnType<typeof useWorkspaceSetup>);
});

describe('AppLayout', () => {
  it('composes sidebar, header and nested route content with real identity', () => {
    renderWithProviders(
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/app/dashboard" element={<div>Nested dashboard content</div>} />
        </Route>
      </Routes>,
      { route: '/app/dashboard' }
    );

    expect(screen.getByText('Asha Traders Pvt Ltd')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Application' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('Nested dashboard content')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
      'href',
      '#main-content'
    );
  });
});

describe('UnavailableModulePage', () => {
  it('presents a planned module honestly instead of a functional placeholder', () => {
    renderWithProviders(<UnavailableModulePage />, { route: '/app/parties' });

    expect(screen.getByRole('heading', { name: 'Parties', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('Planned')).toBeInTheDocument();
    expect(screen.getByText('Parties isn’t available yet')).toBeInTheDocument();
    expect(
      screen.getByText(/No forms, records or sample data are available here yet/)
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to dashboard' })).toHaveAttribute(
      'href',
      '/app/dashboard'
    );
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});

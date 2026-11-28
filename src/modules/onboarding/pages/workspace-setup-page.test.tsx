import { Route, Routes } from 'react-router-dom';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { WorkspaceSetupPage } from '@/modules/onboarding/pages/workspace-setup-page';
import { useAuth, useLogout } from '@/modules/auth/hooks/use-auth';
import { useWorkspaceSetup } from '@/modules/workspaces/hooks/use-workspace-setup';
import { useCreateWorkspace } from '@/modules/onboarding/hooks/use-onboarding';
import { ApiErrorClass } from '@/services/api/api-error';
import { normalizeApiError } from '@/services/api/errors';
import { renderWithProviders } from '@/test/render';

vi.mock('@/modules/auth/hooks/use-auth', () => ({
  useAuth: vi.fn(),
  useLogout: vi.fn(),
}));

vi.mock('@/modules/workspaces/hooks/use-workspace-setup', () => ({
  useWorkspaceSetup: vi.fn(),
}));

vi.mock('@/modules/onboarding/hooks/use-onboarding', () => ({
  useCreateWorkspace: vi.fn(),
}));

const useAuthMock = vi.mocked(useAuth);
const useLogoutMock = vi.mocked(useLogout);
const useWorkspaceSetupMock = vi.mocked(useWorkspaceSetup);
const useCreateWorkspaceMock = vi.mocked(useCreateWorkspace);

const mutateAsync = vi.fn();

function renderPage() {
  return renderWithProviders(
    <Routes>
      <Route path="/app/onboarding/workspace" element={<WorkspaceSetupPage />} />
      <Route path="/app/onboarding/company" element={<div>Company onboarding</div>} />
    </Routes>,
    { route: '/app/onboarding/workspace' }
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  useAuthMock.mockReturnValue({
    user: { id: 'user-id', full_name: 'Asha Rao', email: 'asha@veyro.test', email_verified: true },
    status: 'authenticated',
    isAuthenticated: true,
    isLoading: false,
    isError: false,
    error: null,
    refetchSession: vi.fn(),
  } as unknown as ReturnType<typeof useAuth>);
  useLogoutMock.mockReturnValue({
    mutateAsync: vi.fn(),
    isPending: false,
  } as unknown as ReturnType<typeof useLogout>);
  useWorkspaceSetupMock.mockReturnValue({
    status: 'no_workspace',
    workspaces: [],
    workspace: null,
    isFetching: false,
    refetch: vi.fn().mockResolvedValue(undefined),
    setActiveWorkspace: vi.fn(),
  } as unknown as ReturnType<typeof useWorkspaceSetup>);
  useCreateWorkspaceMock.mockReturnValue({
    mutateAsync,
    isPending: false,
  } as unknown as ReturnType<typeof useCreateWorkspace>);
});

describe('WorkspaceSetupPage', () => {
  it('validates the name and slug before submitting', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('button', { name: 'Create workspace' }));

    expect(await screen.findByText('Enter a workspace name.')).toBeInTheDocument();
    expect(mutateAsync).not.toHaveBeenCalled();
  });

  it('creates a workspace and continues to company onboarding', async () => {
    mutateAsync.mockResolvedValue({ workspace: { id: 'tenant-1' } });
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText('Workspace name'), 'Asha Traders');
    await user.type(screen.getByLabelText('Workspace URL name (optional)'), 'asha-traders');
    await user.click(screen.getByRole('button', { name: 'Create workspace' }));

    await waitFor(() =>
      expect(mutateAsync).toHaveBeenCalledWith({
        idempotencyKey: expect.any(String),
        values: { name: 'Asha Traders', slug: 'asha-traders' },
      })
    );
    expect(await screen.findByText('Company onboarding')).toBeInTheDocument();
  });

  it('maps a backend validation error onto the name field', async () => {
    mutateAsync.mockRejectedValue(
      new ApiErrorClass(
        normalizeApiError(422, {
          error: {
            code: 'validation_failed',
            message: 'Check the workspace details.',
            details: { name: 'That workspace name is not allowed.' },
          },
        })
      )
    );
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText('Workspace name'), 'Asha Traders');
    await user.click(screen.getByRole('button', { name: 'Create workspace' }));

    expect(await screen.findByText('That workspace name is not allowed.')).toBeInTheDocument();
  });
});

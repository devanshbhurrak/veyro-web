import { Route, Routes } from 'react-router-dom';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CompanyProfilePage } from '@/modules/onboarding/pages/company-profile-page';
import { useAuth, useLogout } from '@/modules/auth/hooks/use-auth';
import { useWorkspaceSetup } from '@/modules/workspaces/hooks/use-workspace-setup';
import { useCreateCompany } from '@/modules/onboarding/hooks/use-onboarding';
import { COMPANY_DRAFT_DEFAULTS } from '@/modules/onboarding/types/onboarding.types';
import { renderWithProviders } from '@/test/render';

vi.mock('@/modules/auth/hooks/use-auth', () => ({
  useAuth: vi.fn(),
  useLogout: vi.fn(),
}));

vi.mock('@/modules/workspaces/hooks/use-workspace-setup', () => ({
  useWorkspaceSetup: vi.fn(),
}));

vi.mock('@/modules/onboarding/hooks/use-onboarding', () => ({
  useCreateCompany: vi.fn(),
  useCreateWorkspace: vi.fn(),
}));

const useAuthMock = vi.mocked(useAuth);
const useLogoutMock = vi.mocked(useLogout);
const useWorkspaceSetupMock = vi.mocked(useWorkspaceSetup);
const useCreateCompanyMock = vi.mocked(useCreateCompany);
const mutateAsync = vi.fn();

const DRAFT_KEY = 'veyro.company-draft.tenant-1';

function renderPage() {
  return renderWithProviders(
    <Routes>
      <Route path="/app/onboarding/company" element={<CompanyProfilePage />} />
      <Route path="/app/onboarding/complete" element={<div>Setup checklist</div>} />
    </Routes>,
    { route: '/app/onboarding/company' }
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  window.sessionStorage.clear();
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
    status: 'company_missing',
    workspaces: [{ id: 'tenant-1', name: 'Asha Traders' }],
    workspace: { id: 'tenant-1', name: 'Asha Traders' },
    company: null,
    readiness: null,
    isFetching: false,
    refetch: vi.fn().mockResolvedValue(undefined),
    setActiveWorkspace: vi.fn(),
  } as unknown as ReturnType<typeof useWorkspaceSetup>);
  useCreateCompanyMock.mockReturnValue({
    mutateAsync,
    isPending: false,
  } as unknown as ReturnType<typeof useCreateCompany>);
});

describe('CompanyProfilePage', () => {
  it('shows validation errors before moving past the business step', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('button', { name: 'Continue' }));

    expect(await screen.findByText('Enter the business name.')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Tell us about your business' })
    ).toBeInTheDocument();
  });

  it('walks through all steps and submits the verified company payload', async () => {
    window.sessionStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({
        ...COMPANY_DRAFT_DEFAULTS,
        trade_name: 'Asha Traders',
        address_line1: '12 Market Road',
        city: 'Bengaluru',
        state_code: '29',
        postal_code: '560001',
      })
    );
    mutateAsync.mockResolvedValue({ company: { id: 'company-1' } });
    const user = userEvent.setup();
    renderPage();

    for (const heading of [
      'How can customers reach you?',
      'Where is your business located?',
      'GST and tax registration',
      'Financial preferences',
      'Review your business profile',
    ]) {
      await user.click(screen.getByRole('button', { name: 'Continue' }));
      expect(await screen.findByRole('heading', { name: heading })).toBeInTheDocument();
    }

    expect(screen.getAllByText('Asha Traders').length).toBeGreaterThan(0);
    await user.click(screen.getByRole('button', { name: 'Create company' }));

    await waitFor(() => expect(mutateAsync).toHaveBeenCalledTimes(1));
    expect(mutateAsync).toHaveBeenCalledWith({
      idempotencyKey: expect.any(String),
      values: expect.objectContaining({
        trade_name: 'Asha Traders',
        address_line1: '12 Market Road',
        city: 'Bengaluru',
        state_code: '29',
        postal_code: '560001',
        country_code: 'IN',
        base_currency: 'INR',
        gst_profile: 'not_registered',
        number_padding: 4,
        starting_number: 1,
      }),
    });
    expect(await screen.findByText('Setup checklist')).toBeInTheDocument();
  });
});

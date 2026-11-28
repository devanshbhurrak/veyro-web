import { Route, Routes } from 'react-router-dom';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppHeader } from '@/components/layout/app-header';
import { renderWithProviders } from '@/test/render';
import { useUiStore } from '@/stores/ui.store';

const mutateAsync = vi.fn().mockResolvedValue(undefined);
const logoutAllMutateAsync = vi.fn().mockResolvedValue(undefined);

vi.mock('@/modules/auth/hooks/use-auth', () => ({
  useAuth: () => ({
    user: {
      id: 'user-id',
      full_name: 'Asha Rao',
      email: 'asha@veyro.test',
      email_verified: true,
    },
  }),
  useLogout: () => ({ mutateAsync, isPending: false }),
  useLogoutAll: () => ({ mutateAsync: logoutAllMutateAsync, isPending: false }),
}));

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

function renderHeader(route = '/app/parties') {
  return renderWithProviders(
    <Routes>
      <Route path="*" element={<AppHeader />} />
      <Route path="/login" element={<div>Login page</div>} />
    </Routes>,
    { route }
  );
}

beforeEach(() => {
  mutateAsync.mockClear();
  logoutAllMutateAsync.mockClear();
  useUiStore.setState({ sidebarOpen: true, mobileNavOpen: false, collapsedGroups: [] });
});

describe('AppHeader', () => {
  it('renders route-derived breadcrumbs', () => {
    renderHeader();

    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(within(breadcrumb).getByText('Business Management')).toBeInTheDocument();
    expect(within(breadcrumb).getByText('Parties')).toBeInTheDocument();
  });

  it('opens the mobile navigation drawer', async () => {
    const user = userEvent.setup();
    renderHeader();

    await user.click(screen.getByRole('button', { name: 'Open navigation' }));
    expect(useUiStore.getState().mobileNavOpen).toBe(true);
  });

  it('opens the global search with a keyboard shortcut and shows the honest unavailable state', async () => {
    const user = userEvent.setup();
    renderHeader();

    await user.keyboard('{Control>}k{/Control}');
    const dialog = await screen.findByRole('dialog', { name: 'Global search' });
    expect(within(dialog).getByText('Search isn’t available yet')).toBeInTheDocument();

    const input = within(dialog).getByRole('textbox', { name: 'Search query' });
    await user.type(input, 'asha');
    expect(input).toHaveValue('asha');
    await user.click(within(dialog).getByRole('button', { name: 'Clear search' }));
    expect(input).toHaveValue('');

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Global search' })).not.toBeInTheDocument();
    });
  });

  it('opens Quick Create with supported Party and catalogue actions enabled', async () => {
    const user = userEvent.setup();
    renderHeader();

    await user.click(screen.getByRole('button', { name: 'Quick Create' }));
    expect(
      screen.getByText(
        'Parties and Items & Services are available now. More business workflows arrive in future milestones.'
      )
    ).toBeInTheDocument();

    for (const label of ['Sales invoice', 'Purchase bill', 'Payment']) {
      const item = screen.getByRole('menuitem', { name: new RegExp(label) });
      expect(item).toHaveAttribute('data-disabled');
    }

    const party = screen.getByRole('menuitem', { name: /Party/ });
    expect(party).not.toHaveAttribute('data-disabled');
    expect(party).toHaveAttribute('href', '/app/parties/new');

    const item = screen.getByRole('menuitem', { name: /Item or service/ });
    expect(item).not.toHaveAttribute('data-disabled');
    expect(item).toHaveAttribute('href', '/app/items/new');
  });

  it('shows actual user identity and signs out through the existing hook', async () => {
    const user = userEvent.setup();
    renderHeader();

    await user.click(screen.getByRole('button', { name: 'Account menu' }));
    const menu = screen.getByRole('menu');
    expect(within(menu).getByText('Asha Rao')).toBeInTheDocument();
    expect(within(menu).getByText('asha@veyro.test')).toBeInTheDocument();

    await user.click(screen.getByRole('menuitem', { name: 'Sign out' }));
    await waitFor(() => expect(mutateAsync).toHaveBeenCalledTimes(1));
    expect(await screen.findByText('Login page')).toBeInTheDocument();
    expect(logoutAllMutateAsync).not.toHaveBeenCalled();
  });
});

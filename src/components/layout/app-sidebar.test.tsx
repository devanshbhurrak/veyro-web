import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppSidebar, SidebarContent, type SidebarIdentity } from '@/components/layout/app-sidebar';
import { MobileNavigationDrawer } from '@/components/layout/mobile-navigation-drawer';
import { renderWithProviders } from '@/test/render';
import { useUiStore } from '@/stores/ui.store';

const identity: SidebarIdentity = {
  workspaceName: 'Asha Traders',
  companyName: 'Asha Traders Pvt Ltd',
  ready: true,
};

beforeEach(() => {
  localStorage.clear();
  useUiStore.setState({ sidebarOpen: true, mobileNavOpen: false, collapsedGroups: [] });
});

describe('SidebarContent', () => {
  it('renders backend workspace and company identity', () => {
    renderWithProviders(<SidebarContent identity={identity} />, { route: '/app/dashboard' });

    expect(screen.getByText('Asha Traders Pvt Ltd')).toBeInTheDocument();
    expect(screen.getByText('Asha Traders')).toBeInTheDocument();
    expect(screen.getByText('Setup complete')).toBeInTheDocument();
  });

  it('renders every navigation group and marks planned items unavailable', () => {
    renderWithProviders(<SidebarContent identity={identity} />, { route: '/app/dashboard' });

    const navigation = screen.getByRole('navigation', { name: 'Application' });
    for (const label of [
      'Overview',
      'Transactions',
      'Business Management',
      'Finance & Reports',
      'Application',
    ]) {
      expect(screen.getByRole('button', { name: label })).toBeInTheDocument();
    }

    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page');
    expect(navigation).toHaveTextContent('Sales');
    expect(navigation).toHaveTextContent('Soon');
    expect(screen.queryByRole('link', { name: /Sales/ })).not.toBeInTheDocument();
  });

  it('expands the parent group of the current route', async () => {
    useUiStore.setState({ collapsedGroups: ['transactions'] });
    renderWithProviders(<SidebarContent identity={identity} />, { route: '/app/sales' });

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Transactions' })).toHaveAttribute(
        'aria-expanded',
        'true'
      );
    });
  });
});

describe('AppSidebar', () => {
  it('collapses, hides labels and persists the preference', async () => {
    const user = userEvent.setup();
    const { container } = renderWithProviders(<AppSidebar identity={identity} />, {
      route: '/app/dashboard',
    });

    expect(container.querySelector('[data-sidebar="desktop"]')).toHaveAttribute(
      'data-collapsed',
      'false'
    );
    expect(screen.getByText('Dashboard')).not.toHaveClass('sr-only');

    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }));

    expect(container.querySelector('[data-sidebar="desktop"]')).toHaveAttribute(
      'data-collapsed',
      'true'
    );
    expect(screen.getByText('Dashboard')).toHaveClass('sr-only');
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('veyro-ui') ?? '{}').state.sidebarOpen).toBe(false);
  });
});

describe('MobileNavigationDrawer', () => {
  it('closes with Escape', async () => {
    const user = userEvent.setup();
    useUiStore.setState({ mobileNavOpen: true });
    renderWithProviders(<MobileNavigationDrawer identity={identity} />, {
      route: '/app/dashboard',
    });

    expect(screen.getByRole('dialog', { name: 'Application navigation' })).toBeInTheDocument();
    await user.keyboard('{Escape}');

    await waitFor(() => {
      expect(useUiStore.getState().mobileNavOpen).toBe(false);
    });
  });

  it('closes after selecting a navigation item', async () => {
    const user = userEvent.setup();
    useUiStore.setState({ mobileNavOpen: true });
    renderWithProviders(<MobileNavigationDrawer identity={identity} />, {
      route: '/app/dashboard',
    });

    await user.click(screen.getByRole('link', { name: 'Dashboard' }));

    await waitFor(() => {
      expect(useUiStore.getState().mobileNavOpen).toBe(false);
    });
  });
});

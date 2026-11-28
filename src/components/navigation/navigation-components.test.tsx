import { Route, Routes } from 'react-router-dom';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { NavigationGroup } from '@/components/navigation/navigation-group';
import { NavigationItem } from '@/components/navigation/navigation-item';
import { Breadcrumbs } from '@/components/navigation/breadcrumbs';
import { NAVIGATION_GROUPS } from '@/app/navigation/navigation.config';
import { renderWithProviders } from '@/test/render';

const transactions = NAVIGATION_GROUPS.find((group) => group.id === 'transactions')!;
const dashboard = NAVIGATION_GROUPS[0]!.items[0]!;

function renderNav(ui: React.ReactElement, route = '/app/dashboard') {
  return renderWithProviders(
    <Routes>
      <Route path="*" element={ui} />
    </Routes>,
    { route }
  );
}

describe('NavigationItem', () => {
  it('renders an available destination as a link and marks it active', () => {
    renderNav(<NavigationItem item={dashboard} />);

    const link = screen.getByRole('link', { name: 'Dashboard' });
    expect(link).toHaveAttribute('href', '/app/dashboard');
    expect(link).toHaveAttribute('aria-current', 'page');
  });

  it('renders a planned destination without a link or route', () => {
    renderNav(<NavigationItem item={transactions.items[0]!} />);

    expect(screen.queryByRole('link', { name: /Sales/ })).not.toBeInTheDocument();
    expect(screen.getByText('Sales').closest('[aria-disabled="true"]')).toBeInTheDocument();
    expect(screen.getByText('Soon')).toBeInTheDocument();
  });

  it('keeps the label accessible while collapsed', () => {
    renderNav(<NavigationItem item={dashboard} collapsed />);

    expect(screen.getByRole('link', { name: 'Dashboard' })).toBeInTheDocument();
  });
});

describe('NavigationGroup', () => {
  it('exposes group heading and expanded state', () => {
    renderNav(
      <NavigationGroup group={transactions} open onToggle={vi.fn()} onNavigate={vi.fn()} />
    );

    expect(
      screen.getByRole('button', { name: 'Transactions', expanded: true })
    ).toBeInTheDocument();
    expect(screen.getByText('Sales')).toBeVisible();
  });

  it('hides group items when collapsed and asks to toggle', async () => {
    const onToggle = vi.fn();
    const user = userEvent.setup();
    renderNav(
      <NavigationGroup group={transactions} open={false} onToggle={onToggle} onNavigate={vi.fn()} />
    );

    expect(
      screen.getByRole('button', { name: 'Transactions', expanded: false })
    ).toBeInTheDocument();
    expect(screen.getByText('Sales').closest('ul')).toHaveAttribute('hidden');

    await user.click(screen.getByRole('button', { name: 'Transactions' }));
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('renders collapsed groups with accessible item labels', () => {
    renderNav(
      <NavigationGroup
        group={transactions}
        collapsed
        open
        onToggle={vi.fn()}
        onNavigate={vi.fn()}
      />
    );

    const group = screen.getByRole('list', { name: 'Transactions' });
    expect(within(group).getAllByRole('listitem')).toHaveLength(transactions.items.length);
    expect(within(group).getByText('Sales')).toHaveClass('sr-only');
  });
});

describe('Breadcrumbs', () => {
  it('links parent crumbs and marks the current page', () => {
    renderNav(
      <Breadcrumbs
        items={[{ label: 'Business Management', to: '/app/parties' }, { label: 'Parties' }]}
      />
    );

    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Business Management' })).toHaveAttribute(
      'href',
      '/app/parties'
    );
    expect(screen.getByText('Parties', { selector: '[aria-current="page"]' })).toBeInTheDocument();
  });

  it('renders nothing without crumbs', () => {
    const { container } = renderNav(<Breadcrumbs items={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});

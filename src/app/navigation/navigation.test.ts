import { describe, expect, it } from 'vitest';
import { NAVIGATION_GROUPS, NAVIGATION_ITEMS } from '@/app/navigation/navigation.config';
import {
  getActiveNavigationItem,
  getBreadcrumbs,
  getNavigationGroup,
  isNavigationItemActive,
} from '@/app/navigation/navigation.utils';

describe('navigation configuration', () => {
  it('exposes the milestone navigation groups in order', () => {
    expect(NAVIGATION_GROUPS.map((group) => group.id)).toEqual([
      'overview',
      'transactions',
      'business',
      'finance',
      'application',
    ]);
  });

  it('only enables implemented destinations', () => {
    expect(NAVIGATION_ITEMS.filter((item) => item.availability === 'available')).toEqual([
      expect.objectContaining({ id: 'dashboard', to: '/app/dashboard' }),
      expect.objectContaining({ id: 'parties', to: '/app/parties' }),
      expect.objectContaining({ id: 'items', to: '/app/items' }),
    ]);
  });

  it('uses unique ids and absolute routes without duplicates', () => {
    const ids = NAVIGATION_ITEMS.map((item) => item.id);
    const routes = NAVIGATION_ITEMS.map((item) => item.to);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(routes).size).toBe(routes.length);
    expect(routes.every((route) => route.startsWith('/app/'))).toBe(true);
  });

  it('assigns every item to its parent group', () => {
    for (const group of NAVIGATION_GROUPS) {
      for (const item of group.items) {
        expect(item.groupId).toBe(group.id);
      }
    }
  });
});

describe('route matching', () => {
  it('matches exact routes only when no nested path exists', () => {
    expect(isNavigationItemActive('/app/dashboard', '/app/dashboard')).toBe(true);
    expect(isNavigationItemActive('/app/sales', '/app/sales')).toBe(true);
  });

  it('supports nested routes, trailing slashes, hashes and query strings', () => {
    expect(isNavigationItemActive('/app/sales/123/edit/', '/app/sales')).toBe(true);
    expect(isNavigationItemActive('/app/sales?tab=recent', '/app/sales')).toBe(true);
    expect(isNavigationItemActive('/app/sales#top', '/app/sales')).toBe(true);
  });

  it('does not match sibling or prefix-similar routes', () => {
    expect(isNavigationItemActive('/app/sales-returns', '/app/sales')).toBe(false);
    expect(isNavigationItemActive('/app/purchases', '/app/sales')).toBe(false);
  });

  it('selects the most specific active destination', () => {
    expect(getActiveNavigationItem('/app/cash-bank/accounts')?.id).toBe('cash-bank');
    expect(getActiveNavigationItem('/app/unknown')).toBeNull();
  });
});

describe('breadcrumbs', () => {
  it('renders a single crumb for dashboard', () => {
    expect(getBreadcrumbs('/app/dashboard')).toEqual([{ label: 'Dashboard' }]);
  });

  it('derives group and item crumbs from navigation metadata', () => {
    expect(getBreadcrumbs('/app/parties/123')).toEqual([
      { label: 'Business Management' },
      { label: 'Parties', to: '/app/parties' },
    ]);
  });

  it('returns no crumbs for an unknown route', () => {
    expect(getBreadcrumbs('/app/does-not-exist')).toEqual([]);
  });
});

describe('navigation group lookup', () => {
  it('finds known groups and rejects unknown ids', () => {
    expect(getNavigationGroup('transactions')?.label).toBe('Transactions');
    expect(getNavigationGroup('missing')).toBeNull();
  });
});

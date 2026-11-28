import { beforeEach, describe, it, expect } from 'vitest';
import { useUiStore } from '@/stores/ui.store';

describe('useUiStore', () => {
  it('defaults sidebar to open', () => {
    const { sidebarOpen } = useUiStore.getState();
    expect(sidebarOpen).toBe(true);
  });

  it('toggles sidebar', () => {
    useUiStore.setState({ sidebarOpen: false });
    expect(useUiStore.getState().sidebarOpen).toBe(false);
    useUiStore.getState().toggleSidebar();
    expect(useUiStore.getState().sidebarOpen).toBe(true);
  });

  it('toggles and expands navigation groups', () => {
    useUiStore.setState({ collapsedGroups: [] });
    useUiStore.getState().toggleNavigationGroup('transactions');
    expect(useUiStore.getState().collapsedGroups).toEqual(['transactions']);

    useUiStore.getState().toggleNavigationGroup('transactions');
    expect(useUiStore.getState().collapsedGroups).toEqual([]);

    useUiStore.setState({ collapsedGroups: ['finance'] });
    useUiStore.getState().expandNavigationGroup('finance');
    expect(useUiStore.getState().collapsedGroups).toEqual([]);
  });

  it('persists only sidebar and group preferences', () => {
    localStorage.clear();
    useUiStore.setState({ sidebarOpen: false, mobileNavOpen: true, collapsedGroups: ['business'] });

    const stored = JSON.parse(localStorage.getItem('veyro-ui') ?? '{}');
    expect(stored.state).toEqual({ sidebarOpen: false, collapsedGroups: ['business'] });
    expect(stored.state).not.toHaveProperty('mobileNavOpen');

    useUiStore.setState({ mobileNavOpen: false, sidebarOpen: true, collapsedGroups: [] });
  });
});

beforeEach(() => {
  useUiStore.setState({ sidebarOpen: true, mobileNavOpen: false, collapsedGroups: [] });
});

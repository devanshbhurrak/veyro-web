import { describe, it, expect } from 'vitest';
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
});

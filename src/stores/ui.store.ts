import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface UiState {
  sidebarOpen: boolean;
  mobileNavOpen: boolean;
  collapsedGroups: string[];
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setMobileNavOpen: (open: boolean) => void;
  toggleNavigationGroup: (groupId: string) => void;
  expandNavigationGroup: (groupId: string) => void;
}

/**
 * Persisted UI preferences only. Never store session, user, tenant or
 * authorization state here.
 */
export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      sidebarOpen: true,
      mobileNavOpen: false,
      collapsedGroups: [],
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
      toggleNavigationGroup: (groupId) =>
        set((state) => ({
          collapsedGroups: state.collapsedGroups.includes(groupId)
            ? state.collapsedGroups.filter((id) => id !== groupId)
            : [...state.collapsedGroups, groupId],
        })),
      expandNavigationGroup: (groupId) =>
        set((state) => ({
          collapsedGroups: state.collapsedGroups.filter((id) => id !== groupId),
        })),
    }),
    {
      name: 'veyro-ui',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        sidebarOpen: state.sidebarOpen,
        collapsedGroups: state.collapsedGroups,
      }),
    }
  )
);

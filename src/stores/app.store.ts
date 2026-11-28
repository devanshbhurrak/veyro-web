import { create } from 'zustand';

export interface CompanyContext {
  companyId: string | null;
  companyName: string | null;
  branchId: string | null;
  branchName: string | null;
}

interface AppState extends CompanyContext {
  /** Client-side selection only; the backend authorizes every workspace read. */
  activeWorkspaceId: string | null;
  sessionExpired: boolean;
  setActiveWorkspaceId: (workspaceId: string | null) => void;
  setCompanyContext: (context: Partial<CompanyContext>) => void;
  clearCompanyContext: () => void;
  markSessionExpired: () => void;
  clearSessionExpired: () => void;
}

// UI-only company/branch context. NOT a security boundary: the backend
// derives and validates tenant/company access on every request.
export const useAppStore = create<AppState>((set) => ({
  companyId: null,
  companyName: null,
  branchId: null,
  branchName: null,
  activeWorkspaceId: null,
  sessionExpired: false,
  setActiveWorkspaceId: (workspaceId) => set({ activeWorkspaceId: workspaceId }),
  setCompanyContext: (context) => set((state) => ({ ...state, ...context })),
  clearCompanyContext: () =>
    set({
      companyId: null,
      companyName: null,
      branchId: null,
      branchName: null,
      activeWorkspaceId: null,
    }),
  markSessionExpired: () => set({ sessionExpired: true }),
  clearSessionExpired: () => set({ sessionExpired: false }),
}));

import { create } from 'zustand';

export interface CompanyContext {
  companyId: string | null;
  companyName: string | null;
  branchId: string | null;
  branchName: string | null;
}

interface AppState extends CompanyContext {
  setCompanyContext: (context: Partial<CompanyContext>) => void;
  clearCompanyContext: () => void;
}

// UI-only company/branch context. NOT a security boundary: the backend
// derives and validates tenant/company access on every request.
export const useAppStore = create<AppState>((set) => ({
  companyId: null,
  companyName: null,
  branchId: null,
  branchName: null,
  setCompanyContext: (context) => set((state) => ({ ...state, ...context })),
  clearCompanyContext: () =>
    set({ companyId: null, companyName: null, branchId: null, branchName: null }),
}));

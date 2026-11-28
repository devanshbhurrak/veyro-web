import type { CompanyDraft } from '@/modules/onboarding/types/onboarding.types';

const PREFIX = 'veyro.company-draft.';

function storageKey(workspaceId: string): string {
  return `${PREFIX}${workspaceId}`;
}

/**
 * The backend only persists a complete company, so incomplete input is kept in
 * sessionStorage for the current browser tab. It is not a backend draft.
 */
export function readCompanyDraft(workspaceId: string): Partial<CompanyDraft> | null {
  try {
    const raw = window.sessionStorage.getItem(storageKey(workspaceId));
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return parsed !== null && typeof parsed === 'object' ? (parsed as Partial<CompanyDraft>) : null;
  } catch {
    return null;
  }
}

export function writeCompanyDraft(workspaceId: string, values: Partial<CompanyDraft>): void {
  try {
    window.sessionStorage.setItem(storageKey(workspaceId), JSON.stringify(values));
  } catch {
    // Storage can be unavailable (private mode, quota). The in-memory form
    // still preserves values while the user moves between steps.
  }
}

export function clearCompanyDraft(workspaceId: string): void {
  try {
    window.sessionStorage.removeItem(storageKey(workspaceId));
  } catch {
    // Nothing to clean up when storage is unavailable.
  }
}

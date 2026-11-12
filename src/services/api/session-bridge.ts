import { clearAccessToken } from '@/services/api/access-token';

type RefreshHandler = () => Promise<string | null>;

let refreshHandler: RefreshHandler | null = null;
let inFlightRefresh: Promise<string | null> | null = null;
const sessionExpiredListeners = new Set<() => void>();

/** Registered by the auth module; the API client stays transport-only. */
export function registerAccessTokenRefresh(handler: RefreshHandler | null): void {
  refreshHandler = handler;
}

/**
 * Refreshes once even when several requests receive 401 at the same time.
 * Returns the new access token, or null when no session can be restored.
 */
export function refreshAccessToken(): Promise<string | null> {
  if (!refreshHandler) return Promise.resolve(null);
  if (inFlightRefresh) return inFlightRefresh;

  inFlightRefresh = refreshHandler()
    .catch(() => {
      clearAccessToken();
      return null;
    })
    .finally(() => {
      inFlightRefresh = null;
    });

  return inFlightRefresh;
}

export function subscribeToSessionExpired(listener: () => void): () => void {
  sessionExpiredListeners.add(listener);
  return () => {
    sessionExpiredListeners.delete(listener);
  };
}

export function emitSessionExpired(): void {
  for (const listener of sessionExpiredListeners) listener();
}

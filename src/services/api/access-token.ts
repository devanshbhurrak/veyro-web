/**
 * The Go backend issues a short-lived opaque access token in the
 * login/refresh response body and a long-lived refresh token in an
 * HttpOnly cookie. The access token is kept in memory only — never in
 * localStorage, sessionStorage or IndexedDB.
 */
let accessToken: string | null = null;

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function clearAccessToken(): void {
  accessToken = null;
}

export const DEFAULT_AUTHENTICATED_PATH = '/app/dashboard';

const UNSAFE_PREFIXES = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
];

/**
 * Only allow same-origin absolute paths. Rejects protocol-relative URLs
 * (`//evil.example`), backslash tricks and auth pages that could cause loops.
 */
export function sanitizeRedirect(value: string | null | undefined): string | null {
  if (!value) return null;
  if (!value.startsWith('/')) return null;
  if (value.startsWith('//')) return null;
  if (value.includes('\\')) return null;
  if (value.length > 2048) return null;

  const path = value.split(/[?#]/)[0] ?? '';
  if (UNSAFE_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
    return null;
  }

  return value;
}

/** Reads `?next=` from a location search string and falls back safely. */
export function resolvePostLoginPath(
  search: string,
  fallback: string = DEFAULT_AUTHENTICATED_PATH
): string {
  const next = sanitizeRedirect(new URLSearchParams(search).get('next'));
  return next ?? fallback;
}

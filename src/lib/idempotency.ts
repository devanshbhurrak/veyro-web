/**
 * Client-generated idempotency key for backend mutations that support the
 * Idempotency-Key header. Reuse the same key when reconciling an uncertain
 * submission so the backend can return the original result.
 */
export function newIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `idem-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

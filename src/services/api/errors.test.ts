import { describe, expect, it } from 'vitest';
import { normalizeApiError } from '@/services/api/errors';

describe('normalizeApiError', () => {
  it('parses the backend error envelope and maps details to field errors', () => {
    const error = normalizeApiError(
      400,
      {
        error: {
          code: 'validation_failed',
          message: 'Check the highlighted fields.',
          details: { email: 'Enter a valid email address.' },
          request_id: 'req-123',
        },
      },
      'fallback-id'
    );

    expect(error).toMatchObject({
      status: 400,
      code: 'validation_failed',
      message: 'Check the highlighted fields.',
      fieldErrors: { email: ['Enter a valid email address.'] },
      requestId: 'req-123',
      retryable: false,
    });
  });

  it('accepts the legacy fields key from the OpenAPI schema', () => {
    const error = normalizeApiError(422, {
      error: { code: 'validation_failed', message: 'Invalid', fields: { password: 'Too short.' } },
    });
    expect(error.fieldErrors).toEqual({ password: ['Too short.'] });
  });

  it('uses safe fallbacks for a non-JSON or empty error body', () => {
    const error = normalizeApiError(503, 'upstream unavailable');
    expect(error.code).toBe('internal_error');
    expect(error.message).toContain('temporarily unavailable');
    expect(error.retryable).toBe(true);
  });

  it('normalises network failures', () => {
    const error = normalizeApiError(0, null);
    expect(error.code).toBe('network_error');
    expect(error.retryable).toBe(true);
  });

  it('does not leak arbitrary backend strings', () => {
    const error = normalizeApiError(500, { error: { code: 'internal_error' } });
    expect(error.message).toBe('The server is temporarily unavailable. Please try again.');
  });
});

import { describe, expect, it } from 'vitest';
import {
  forgotPasswordSchema,
  loginSchema,
  passwordSchema,
  registerSchema,
  resetPasswordSchema,
} from '@/modules/auth/schemas/auth.schemas';
import { resolvePostLoginPath, sanitizeRedirect } from '@/modules/auth/lib/redirect';

describe('passwordSchema', () => {
  it('accepts a password matching the backend policy', () => {
    expect(passwordSchema.safeParse('veyro12345').success).toBe(true);
  });

  it.each([
    ['short1', 'at least 10 characters'],
    ['onlyletters', 'at least one number'],
    ['1234567890', 'at least one letter'],
    [`${'a'.repeat(129)}1`, 'at most 128 characters'],
  ])('rejects %s', (password, expectedMessage) => {
    const result = passwordSchema.safeParse(password);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toContain(expectedMessage);
    }
  });
});

describe('loginSchema', () => {
  it('trims and accepts a valid email', () => {
    const result = loginSchema.safeParse({ email: '  owner@veyro.test ', password: 'secret' });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.email).toBe('owner@veyro.test');
  });

  it('requires a password', () => {
    const result = loginSchema.safeParse({ email: 'owner@veyro.test', password: '' });
    expect(result.success).toBe(false);
  });

  it('rejects malformed emails', () => {
    const result = loginSchema.safeParse({ email: 'not-an-email', password: 'secret' });
    expect(result.success).toBe(false);
  });
});

describe('registerSchema', () => {
  const valid = {
    fullName: 'Asha Rao',
    email: 'asha@veyro.test',
    password: 'veyro12345',
    confirmPassword: 'veyro12345',
  };

  it('accepts a complete registration', () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects mismatched passwords on the confirmation field', () => {
    const result = registerSchema.safeParse({ ...valid, confirmPassword: 'different123' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(['confirmPassword']);
    }
  });

  it('requires a full name', () => {
    expect(registerSchema.safeParse({ ...valid, fullName: '   ' }).success).toBe(false);
  });
});

describe('forgot and reset schemas', () => {
  it('validates forgot-password email', () => {
    expect(forgotPasswordSchema.safeParse({ email: 'owner@veyro.test' }).success).toBe(true);
    expect(forgotPasswordSchema.safeParse({ email: 'nope' }).success).toBe(false);
  });

  it('requires a password for reset', () => {
    expect(
      resetPasswordSchema.safeParse({
        password: 'veyro12345',
        confirmPassword: 'veyro12345',
      }).success
    ).toBe(true);
  });
});

describe('safe redirects', () => {
  it('accepts internal paths', () => {
    expect(sanitizeRedirect('/app/dashboard?tab=1')).toBe('/app/dashboard?tab=1');
  });

  it.each([
    'https://evil.example',
    '//evil.example',
    '/\\evil.example',
    '/login',
    '/register?next=/app',
    '',
  ])('rejects unsafe destination %s', (value) => {
    expect(sanitizeRedirect(value)).toBeNull();
  });

  it('falls back for missing next values', () => {
    expect(resolvePostLoginPath('')).toBe('/app/dashboard');
    expect(resolvePostLoginPath('?next=%2Fapp%2Fsales')).toBe('/app/sales');
    expect(resolvePostLoginPath('?next=https%3A%2F%2Fevil.example')).toBe('/app/dashboard');
  });
});

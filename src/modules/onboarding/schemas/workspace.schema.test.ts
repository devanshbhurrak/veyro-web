import { describe, expect, it } from 'vitest';
import { workspaceSchema } from '@/modules/onboarding/schemas/workspace.schema';

describe('workspaceSchema', () => {
  it('accepts a name with an optional empty slug', () => {
    expect(workspaceSchema.safeParse({ name: 'Asha Traders', slug: '' }).success).toBe(true);
  });

  it('requires a workspace name', () => {
    const result = workspaceSchema.safeParse({ name: '   ', slug: '' });
    expect(result.success).toBe(false);
  });

  it('rejects uppercase and trailing-hyphen slugs', () => {
    expect(workspaceSchema.safeParse({ name: 'Asha', slug: 'Asha' }).success).toBe(false);
    expect(workspaceSchema.safeParse({ name: 'Asha', slug: 'asha-' }).success).toBe(false);
  });

  it('accepts a lowercase hyphenated slug', () => {
    expect(workspaceSchema.safeParse({ name: 'Asha', slug: 'asha-traders' }).success).toBe(true);
  });
});

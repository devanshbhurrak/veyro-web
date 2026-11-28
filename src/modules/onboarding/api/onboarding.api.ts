import type { CompanyResult, CreateCompanyRequest } from '@/services/api/generated';
import { buildUrl, post } from '@/services/api';
import type { RequestOptions } from '@/services/api';
import { env } from '@/lib/env';

const BASE = env.apiBaseUrl;

/**
 * POST /api/v1/workspaces/{tenantID}/companies — creates the primary company
 * and seeds every mandatory default in one backend transaction.
 */
export function createCompany(
  tenantId: string,
  body: CreateCompanyRequest,
  idempotencyKey: string,
  options?: RequestOptions
): Promise<CompanyResult> {
  return post<CompanyResult>(
    buildUrl(BASE, `/workspaces/${encodeURIComponent(tenantId)}/companies`),
    body,
    {
      ...options,
      headers: { 'Idempotency-Key': idempotencyKey, ...options?.headers },
    }
  );
}

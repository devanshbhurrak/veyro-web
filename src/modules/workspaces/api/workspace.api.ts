import type {
  Company,
  CreateWorkspaceRequest,
  OnboardingStatus,
  Workspace,
} from '@/services/api/generated';
import { buildUrl, get, post } from '@/services/api';
import type { RequestOptions } from '@/services/api';
import { env } from '@/lib/env';

const BASE = env.apiBaseUrl;

/** GET /api/v1/workspaces — workspaces the authenticated user belongs to. */
export function listWorkspaces(options?: RequestOptions): Promise<{ workspaces: Workspace[] }> {
  return get<{ workspaces: Workspace[] }>(buildUrl(BASE, '/workspaces'), options);
}

/** POST /api/v1/workspaces — creates a workspace with an owner membership. */
export function createWorkspace(
  body: CreateWorkspaceRequest,
  idempotencyKey: string,
  options?: RequestOptions
): Promise<{ workspace: Workspace }> {
  return post<{ workspace: Workspace }>(buildUrl(BASE, '/workspaces'), body, {
    ...options,
    headers: { 'Idempotency-Key': idempotencyKey, ...options?.headers },
  });
}

/** GET /api/v1/workspaces/{tenantID} — a workspace the caller belongs to. */
export function getWorkspace(
  tenantId: string,
  options?: RequestOptions
): Promise<{ workspace: Workspace }> {
  return get<{ workspace: Workspace }>(
    buildUrl(BASE, `/workspaces/${encodeURIComponent(tenantId)}`),
    options
  );
}

/**
 * GET /api/v1/workspaces/{tenantID}/company — the primary company.
 * The backend returns 404 `company_not_found` until onboarding completes.
 */
export function getPrimaryCompany(
  tenantId: string,
  options?: RequestOptions
): Promise<{ company: Company }> {
  return get<{ company: Company }>(
    buildUrl(BASE, `/workspaces/${encodeURIComponent(tenantId)}/company`),
    options
  );
}

/**
 * GET /api/v1/workspaces/{tenantID}/onboarding/status — backend readiness.
 * Returns ready=false and a null company before company onboarding.
 */
export function getOnboardingStatus(
  tenantId: string,
  options?: RequestOptions
): Promise<OnboardingStatus> {
  return get<OnboardingStatus>(
    buildUrl(BASE, `/workspaces/${encodeURIComponent(tenantId)}/onboarding/status`),
    options
  );
}

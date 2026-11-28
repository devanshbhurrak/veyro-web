import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { Company, OnboardingStatus, Workspace } from '@/services/api/generated';
import { isApiError } from '@/services/api';
import { getOnboardingStatus, getPrimaryCompany } from '@/modules/workspaces/api/workspace.api';
import { useWorkspaces, workspaceKeys } from '@/modules/workspaces/hooks/use-workspaces';
import { useAppStore } from '@/stores/app.store';

/**
 * Frontend decision states derived from backend responses. These are not
 * server enum values; the backend remains the source of truth.
 */
export type WorkspaceSetupStatus =
  | 'idle'
  | 'loading'
  | 'error'
  | 'no_workspace'
  | 'company_missing'
  | 'company_incomplete'
  | 'ready';

export interface WorkspaceSetupState {
  status: WorkspaceSetupStatus;
  workspaces: Workspace[];
  workspace: Workspace | null;
  company: Company | null;
  readiness: OnboardingStatus | null;
  error: unknown;
  isFetching: boolean;
  refetch: () => Promise<void>;
  setActiveWorkspace: (workspaceId: string) => void;
}

function retryUnlessClientError(failureCount: number, error: unknown): boolean {
  if (isApiError(error)) return error.status >= 500 && failureCount < 2;
  return failureCount < 2;
}

function isCompanyMissing(error: unknown): boolean {
  return isApiError(error) && error.status === 404;
}

/**
 * Loads the authenticated user's workspace, its primary company, and the
 * backend readiness checklist. A 404 from the company endpoint is the expected
 * "company not onboarded" signal rather than an error.
 */
export function useWorkspaceSetup(userId?: string): WorkspaceSetupState {
  const list = useWorkspaces(userId);
  const setActiveWorkspaceId = useAppStore((state) => state.setActiveWorkspaceId);
  const setCompanyContext = useAppStore((state) => state.setCompanyContext);
  const workspace = list.workspace;

  const companyQuery = useQuery({
    queryKey: workspaceKeys.company(workspace?.id ?? 'none'),
    queryFn: () => getPrimaryCompany(workspace!.id!),
    enabled: Boolean(workspace?.id),
    staleTime: 60_000,
    // A 404 is an expected onboarding signal. Without this, every guard
    // remount would re-request an already-failed query and flash loading.
    retryOnMount: false,
    retry: (failureCount, error) =>
      isCompanyMissing(error) ? false : retryUnlessClientError(failureCount, error),
  });

  const company = companyQuery.data?.company ?? null;
  const statusQuery = useQuery({
    queryKey: workspaceKeys.readiness(workspace?.id ?? 'none'),
    queryFn: () => getOnboardingStatus(workspace!.id!),
    enabled: Boolean(workspace?.id) && companyQuery.isSuccess,
    staleTime: 30_000,
    retryOnMount: false,
    retry: retryUnlessClientError,
  });

  let status: WorkspaceSetupStatus;
  if (!userId) {
    status = 'idle';
  } else if (list.isPending) {
    status = 'loading';
  } else if (list.isError) {
    status = 'error';
  } else if (!workspace) {
    status = 'no_workspace';
  } else if (companyQuery.isPending) {
    status = 'loading';
  } else if (companyQuery.isError) {
    status = isCompanyMissing(companyQuery.error) ? 'company_missing' : 'error';
  } else if (!company) {
    status = 'company_missing';
  } else if (statusQuery.isPending) {
    status = 'loading';
  } else if (statusQuery.isError) {
    status = 'error';
  } else {
    status = statusQuery.data?.ready ? 'ready' : 'company_incomplete';
  }

  const error = status === 'error' ? (list.error ?? companyQuery.error ?? statusQuery.error) : null;

  useEffect(() => {
    if (status === 'ready' && company) {
      setCompanyContext({
        companyId: company.id ?? null,
        companyName: company.trade_name ?? null,
      });
    }
  }, [status, company, setCompanyContext]);

  async function refetch() {
    await list.refetch();
    if (!workspace?.id) return;

    const companyResult = await companyQuery.refetch();
    if (companyResult.isSuccess) {
      await statusQuery.refetch();
    }
  }

  return {
    status,
    workspaces: list.workspaces,
    workspace,
    company,
    readiness: statusQuery.data ?? null,
    error,
    isFetching: list.isFetching || companyQuery.isFetching || statusQuery.isFetching,
    refetch,
    setActiveWorkspace: (workspaceId: string) => {
      setActiveWorkspaceId(workspaceId);
      void list.refetch();
    },
  };
}

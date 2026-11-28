import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CreateCompanyRequest, CreateWorkspaceRequest } from '@/services/api/generated';
import { createWorkspace } from '@/modules/workspaces/api/workspace.api';
import { workspaceKeys } from '@/modules/workspaces/hooks/use-workspaces';
import { createCompany } from '@/modules/onboarding/api/onboarding.api';

/** Invalidates every workspace-derived query after a backend mutation. */
export function invalidateWorkspaceState(queryClient: ReturnType<typeof useQueryClient>) {
  return queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
}

export function useCreateWorkspace() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      values,
      idempotencyKey,
    }: {
      values: CreateWorkspaceRequest;
      idempotencyKey: string;
    }) => createWorkspace(values, idempotencyKey),
    onSuccess: () => invalidateWorkspaceState(queryClient),
  });
}

export function useCreateCompany(tenantId: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      values,
      idempotencyKey,
    }: {
      values: CreateCompanyRequest;
      idempotencyKey: string;
    }) => {
      if (!tenantId) throw new Error('A workspace is required to create a company.');
      return createCompany(tenantId, values, idempotencyKey);
    },
    onSuccess: () => invalidateWorkspaceState(queryClient),
  });
}

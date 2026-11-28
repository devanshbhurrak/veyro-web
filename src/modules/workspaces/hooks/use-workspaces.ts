import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { Workspace } from '@/services/api/generated';
import { isApiError } from '@/services/api';
import { listWorkspaces } from '@/modules/workspaces/api/workspace.api';
import { useAppStore } from '@/stores/app.store';

export const workspaceKeys = {
  all: ['workspaces'] as const,
  list: (userId: string) => [...workspaceKeys.all, 'list', userId] as const,
  company: (workspaceId: string) => [...workspaceKeys.all, 'company', workspaceId] as const,
  readiness: (workspaceId: string) => [...workspaceKeys.all, 'readiness', workspaceId] as const,
};

function retryUnlessClientError(failureCount: number, error: unknown): boolean {
  if (isApiError(error)) return error.status >= 500 && failureCount < 2;
  return failureCount < 2;
}

/**
 * The workspace list is backend-owned. The active workspace is a client-side
 * selection used only to decide which authorized context to display; the
 * backend still validates every workspace request.
 */
export function useWorkspaces(userId?: string) {
  const activeWorkspaceId = useAppStore((state) => state.activeWorkspaceId);
  const setActiveWorkspaceId = useAppStore((state) => state.setActiveWorkspaceId);

  const query = useQuery({
    queryKey: workspaceKeys.list(userId ?? 'anonymous'),
    queryFn: () => listWorkspaces(),
    enabled: Boolean(userId),
    staleTime: 60_000,
    retryOnMount: false,
    retry: retryUnlessClientError,
  });

  // The Go API serializes an empty slice as null rather than [].
  const workspaces = query.data?.workspaces ?? [];
  const workspace: Workspace | null =
    workspaces.find((candidate) => candidate.id === activeWorkspaceId) ?? workspaces[0] ?? null;

  useEffect(() => {
    if (workspace?.id && workspace.id !== activeWorkspaceId) {
      setActiveWorkspaceId(workspace.id);
    }
  }, [workspace?.id, activeWorkspaceId, setActiveWorkspaceId]);

  return { ...query, workspaces, workspace, activeWorkspaceId };
}

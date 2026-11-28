import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useWorkspaceSetup } from '@/modules/workspaces/hooks/use-workspace-setup';
import * as workspaceApi from '@/modules/workspaces/api/workspace.api';
import { ApiErrorClass } from '@/services/api/api-error';
import { normalizeApiError } from '@/services/api/errors';
import { useAppStore } from '@/stores/app.store';

vi.mock('@/modules/workspaces/api/workspace.api', () => ({
  listWorkspaces: vi.fn(),
  getPrimaryCompany: vi.fn(),
  getOnboardingStatus: vi.fn(),
}));

const listMock = vi.mocked(workspaceApi.listWorkspaces);
const companyMock = vi.mocked(workspaceApi.getPrimaryCompany);
const statusMock = vi.mocked(workspaceApi.getOnboardingStatus);

const workspace = {
  id: 'tenant-1',
  name: 'Asha Traders',
  slug: 'asha-traders',
  status: 'active' as const,
};

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, retryDelay: 0 } },
  });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

function apiError(status: number, code: string): ApiErrorClass {
  return new ApiErrorClass(
    normalizeApiError(status, { error: { code, message: 'Request failed.' } })
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  act(() => {
    useAppStore.setState({ activeWorkspaceId: null });
  });
});

describe('useWorkspaceSetup', () => {
  it('does not call the API until a user is available', () => {
    const { result } = renderHook(() => useWorkspaceSetup(), { wrapper });

    expect(result.current.status).toBe('idle');
    expect(listMock).not.toHaveBeenCalled();
  });

  it('reports no_workspace when the user has no workspace', async () => {
    listMock.mockResolvedValue({ workspaces: [] });

    const { result } = renderHook(() => useWorkspaceSetup('user-id'), { wrapper });

    await waitFor(() => expect(result.current.status).toBe('no_workspace'));
    expect(companyMock).not.toHaveBeenCalled();
  });

  it('tolerates the API serializing an empty workspace list as null', async () => {
    listMock.mockResolvedValue({ workspaces: null as unknown as [] });

    const { result } = renderHook(() => useWorkspaceSetup('user-id'), { wrapper });

    await waitFor(() => expect(result.current.status).toBe('no_workspace'));
  });

  it('reports company_missing on the expected 404 without loading status', async () => {
    listMock.mockResolvedValue({ workspaces: [workspace] });
    companyMock.mockRejectedValue(apiError(404, 'company_not_found'));

    const { result } = renderHook(() => useWorkspaceSetup('user-id'), { wrapper });

    await waitFor(() => expect(result.current.status).toBe('company_missing'));
    expect(result.current.workspace).toEqual(workspace);
    expect(statusMock).not.toHaveBeenCalled();
  });

  it('reports ready only when the backend readiness check is true', async () => {
    listMock.mockResolvedValue({ workspaces: [workspace] });
    companyMock.mockResolvedValue({ company: { id: 'company-1', trade_name: 'Asha Traders' } });
    statusMock.mockResolvedValue({ ready: true, completed: 12, mandatory: 12, checklist: [] });

    const { result } = renderHook(() => useWorkspaceSetup('user-id'), { wrapper });

    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(result.current.company?.id).toBe('company-1');
    expect(result.current.readiness?.ready).toBe(true);
  });

  it('resumes setup when a company exists but readiness is false', async () => {
    listMock.mockResolvedValue({ workspaces: [workspace] });
    companyMock.mockResolvedValue({ company: { id: 'company-1', trade_name: 'Asha Traders' } });
    statusMock.mockResolvedValue({
      ready: false,
      completed: 10,
      mandatory: 12,
      checklist: [{ key: 'number_series', label: 'Number series', complete: false }],
    });

    const { result } = renderHook(() => useWorkspaceSetup('user-id'), { wrapper });

    await waitFor(() => expect(result.current.status).toBe('company_incomplete'));
    expect(result.current.readiness?.checklist).toHaveLength(1);
  });

  it('surfaces workspace load failures as a retryable error state', async () => {
    listMock.mockRejectedValue(apiError(503, 'internal_error'));

    const { result } = renderHook(() => useWorkspaceSetup('user-id'), { wrapper });

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.error).toBeTruthy();
  });

  it('selects the stored workspace when the user belongs to several', async () => {
    const second = { ...workspace, id: 'tenant-2', name: 'Second Co', slug: 'second-co' };
    listMock.mockResolvedValue({ workspaces: [workspace, second] });
    companyMock.mockResolvedValue({ company: { id: 'company-2' } });
    statusMock.mockResolvedValue({ ready: true, checklist: [] });

    act(() => {
      useAppStore.setState({ activeWorkspaceId: 'tenant-2' });
    });

    const { result } = renderHook(() => useWorkspaceSetup('user-id'), { wrapper });

    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(result.current.workspace?.id).toBe('tenant-2');
    expect(companyMock).toHaveBeenCalledWith('tenant-2');
  });
});

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isApiError } from '@/services/api';
import {
  archiveCatalogueItem,
  createCatalogueCategory,
  createCatalogueItem,
  createCatalogueUnit,
  getCatalogueItem,
  listCatalogueCategories,
  listCatalogueItems,
  listCatalogueUnits,
  reactivateCatalogueItem,
  updateCatalogueItem,
} from '@/modules/catalogue/api/catalogue.api';
import type {
  CatalogueListParams,
  CreateCatalogueCategoryPayload,
  CreateCatalogueItemPayload,
  CreateCatalogueUnitPayload,
  UpdateCatalogueItemPayload,
} from '@/modules/catalogue/types/catalogue.types';

export const catalogueKeys = {
  all: ['catalogue'] as const,
  listRoot: (tenantId: string, companyId: string) =>
    [...catalogueKeys.all, 'items', tenantId, companyId] as const,
  list: (tenantId: string, companyId: string, params: CatalogueListParams) =>
    [...catalogueKeys.listRoot(tenantId, companyId), params] as const,
  detailRoot: (tenantId: string, companyId: string) =>
    [...catalogueKeys.all, 'detail', tenantId, companyId] as const,
  detail: (tenantId: string, companyId: string, itemId: string) =>
    [...catalogueKeys.detailRoot(tenantId, companyId), itemId] as const,
  categories: (tenantId: string, companyId: string) =>
    [...catalogueKeys.all, 'categories', tenantId, companyId] as const,
  units: (tenantId: string, companyId: string) =>
    [...catalogueKeys.all, 'units', tenantId, companyId] as const,
};

function retryUnlessClientError(failureCount: number, error: unknown): boolean {
  if (isApiError(error)) return error.status >= 500 && failureCount < 2;
  return failureCount < 2;
}

export function useCatalogueItems(
  tenantId: string | null,
  companyId: string | null,
  params: CatalogueListParams
) {
  return useQuery({
    queryKey: catalogueKeys.list(tenantId ?? 'none', companyId ?? 'none', params),
    queryFn: () => listCatalogueItems(tenantId!, companyId!, params),
    enabled: Boolean(tenantId && companyId),
    staleTime: 30_000,
    retryOnMount: false,
    retry: retryUnlessClientError,
  });
}

export function useCatalogueItem(
  tenantId: string | null,
  companyId: string | null,
  itemId: string | null
) {
  return useQuery({
    queryKey: catalogueKeys.detail(tenantId ?? 'none', companyId ?? 'none', itemId ?? 'none'),
    queryFn: () => getCatalogueItem(tenantId!, companyId!, itemId!),
    enabled: Boolean(tenantId && companyId && itemId),
    staleTime: 30_000,
    retryOnMount: false,
    retry: retryUnlessClientError,
  });
}

export function useCatalogueCategories(tenantId: string | null, companyId: string | null) {
  return useQuery({
    queryKey: catalogueKeys.categories(tenantId ?? 'none', companyId ?? 'none'),
    queryFn: () => listCatalogueCategories(tenantId!, companyId!),
    enabled: Boolean(tenantId && companyId),
    staleTime: 60_000,
    retryOnMount: false,
    retry: retryUnlessClientError,
  });
}

export function useCatalogueUnits(tenantId: string | null, companyId: string | null) {
  return useQuery({
    queryKey: catalogueKeys.units(tenantId ?? 'none', companyId ?? 'none'),
    queryFn: () => listCatalogueUnits(tenantId!, companyId!),
    enabled: Boolean(tenantId && companyId),
    staleTime: 60_000,
    retryOnMount: false,
    retry: retryUnlessClientError,
  });
}

function invalidateCatalogue(
  queryClient: ReturnType<typeof useQueryClient>,
  tenantId: string,
  companyId: string
) {
  void queryClient.invalidateQueries({ queryKey: catalogueKeys.listRoot(tenantId, companyId) });
  void queryClient.invalidateQueries({ queryKey: catalogueKeys.detailRoot(tenantId, companyId) });
}

export function useCreateCatalogueItem(tenantId: string, companyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateCatalogueItemPayload) =>
      createCatalogueItem(tenantId, companyId, payload),
    onSuccess: () => invalidateCatalogue(queryClient, tenantId, companyId),
  });
}

export function useCreateCatalogueCategory(tenantId: string, companyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateCatalogueCategoryPayload) =>
      createCatalogueCategory(tenantId, companyId, payload),
    onSuccess: () =>
      void queryClient.invalidateQueries({
        queryKey: catalogueKeys.categories(tenantId, companyId),
      }),
  });
}

export function useCreateCatalogueUnit(tenantId: string, companyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateCatalogueUnitPayload) =>
      createCatalogueUnit(tenantId, companyId, payload),
    onSuccess: () =>
      void queryClient.invalidateQueries({
        queryKey: catalogueKeys.units(tenantId, companyId),
      }),
  });
}

export function useUpdateCatalogueItem(tenantId: string, companyId: string, itemId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateCatalogueItemPayload) =>
      updateCatalogueItem(tenantId, companyId, itemId, payload),
    onSuccess: () => invalidateCatalogue(queryClient, tenantId, companyId),
  });
}

function useItemLifecycleMutation(
  tenantId: string,
  companyId: string,
  mutationFn: (rowVersion: number) => ReturnType<typeof archiveCatalogueItem>
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => invalidateCatalogue(queryClient, tenantId, companyId),
  });
}

export function useArchiveCatalogueItem(tenantId: string, companyId: string, itemId: string) {
  return useItemLifecycleMutation(tenantId, companyId, (rowVersion) =>
    archiveCatalogueItem(tenantId, companyId, itemId, rowVersion)
  );
}

export function useReactivateCatalogueItem(tenantId: string, companyId: string, itemId: string) {
  return useItemLifecycleMutation(tenantId, companyId, (rowVersion) =>
    reactivateCatalogueItem(tenantId, companyId, itemId, rowVersion)
  );
}

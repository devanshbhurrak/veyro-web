import type { RequestOptions } from '@/services/api';
import { buildUrl, get, patch, post } from '@/services/api';
import { env } from '@/lib/env';
import type {
  CatalogueCategory,
  CatalogueItem,
  CatalogueListParams,
  CatalogueListResult,
  CatalogueUnit,
  CreateCatalogueCategoryPayload,
  CreateCatalogueItemPayload,
  CreateCatalogueUnitPayload,
  UpdateCatalogueItemPayload,
} from '@/modules/catalogue/types/catalogue.types';

const BASE = env.apiBaseUrl;

interface RawCatalogueItem {
  id: string;
  tenant_id: string;
  company_id: string;
  item_type: CatalogueItem['itemType'];
  sku: string | null;
  name: string;
  description: string | null;
  category_id: string | null;
  base_unit_id: string;
  hsn_sac_code: string | null;
  is_sellable: boolean;
  is_purchasable: boolean;
  status: CatalogueItem['status'];
  created_at: string;
  updated_at: string;
  row_version: number;
}

interface RawItemEnvelope {
  item: RawCatalogueItem;
}

interface RawItemListEnvelope {
  items: RawCatalogueItem[] | null;
  total: number;
}

interface RawCategoryEnvelope {
  categories: Array<{
    id: string;
    parent_category_id: string | null;
    code: string | null;
    name: string;
    status: CatalogueCategory['status'];
  }> | null;
}

interface RawUnitEnvelope {
  units: Array<{
    id: string;
    unit_code: string;
    name: string;
    symbol: string;
    precision_scale: number;
    is_system_seed: boolean;
    status: CatalogueUnit['status'];
  }> | null;
}

interface RawCategoryResponse {
  category: {
    id: string;
    parent_category_id: string | null;
    code: string | null;
    name: string;
    status: CatalogueCategory['status'];
  };
}

interface RawUnitResponse {
  unit: {
    id: string;
    unit_code: string;
    name: string;
    symbol: string;
    precision_scale: number;
    is_system_seed: boolean;
    status: CatalogueUnit['status'];
  };
}

function normalizeItem(raw: RawCatalogueItem): CatalogueItem {
  return {
    id: raw.id,
    tenantId: raw.tenant_id,
    companyId: raw.company_id,
    itemType: raw.item_type,
    sku: raw.sku,
    name: raw.name,
    description: raw.description,
    categoryId: raw.category_id,
    baseUnitId: raw.base_unit_id,
    hsnSacCode: raw.hsn_sac_code,
    isSellable: raw.is_sellable,
    isPurchasable: raw.is_purchasable,
    status: raw.status,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
    rowVersion: raw.row_version,
  };
}

function cataloguePath(tenantId: string, companyId: string, suffix = ''): string {
  return `/workspaces/${encodeURIComponent(tenantId)}/companies/${encodeURIComponent(
    companyId
  )}/catalogue${suffix}`;
}

export async function listCatalogueItems(
  tenantId: string,
  companyId: string,
  params: CatalogueListParams,
  options?: RequestOptions
): Promise<CatalogueListResult> {
  const response = await get<RawItemListEnvelope>(
    buildUrl(BASE, cataloguePath(tenantId, companyId, '/items'), {
      search: params.search || undefined,
      item_type: params.itemType === 'all' ? undefined : params.itemType,
      status: params.status === 'all' ? undefined : params.status,
      category_id: params.categoryId || undefined,
      page: params.page,
      page_size: params.pageSize,
    }),
    options
  );
  return { items: (response.items ?? []).map(normalizeItem), total: response.total };
}

export async function getCatalogueItem(
  tenantId: string,
  companyId: string,
  itemId: string,
  options?: RequestOptions
): Promise<CatalogueItem> {
  const response = await get<RawItemEnvelope>(
    buildUrl(BASE, cataloguePath(tenantId, companyId, `/items/${encodeURIComponent(itemId)}`)),
    options
  );
  return normalizeItem(response.item);
}

export async function createCatalogueItem(
  tenantId: string,
  companyId: string,
  payload: CreateCatalogueItemPayload,
  options?: RequestOptions
): Promise<CatalogueItem> {
  const response = await post<RawItemEnvelope>(
    buildUrl(BASE, cataloguePath(tenantId, companyId, '/items')),
    payload,
    options
  );
  return normalizeItem(response.item);
}

export async function updateCatalogueItem(
  tenantId: string,
  companyId: string,
  itemId: string,
  payload: UpdateCatalogueItemPayload,
  options?: RequestOptions
): Promise<CatalogueItem> {
  const response = await patch<RawItemEnvelope>(
    buildUrl(BASE, cataloguePath(tenantId, companyId, `/items/${encodeURIComponent(itemId)}`)),
    payload,
    options
  );
  return normalizeItem(response.item);
}

export async function archiveCatalogueItem(
  tenantId: string,
  companyId: string,
  itemId: string,
  rowVersion: number,
  options?: RequestOptions
): Promise<CatalogueItem> {
  const response = await post<RawItemEnvelope>(
    buildUrl(
      BASE,
      cataloguePath(tenantId, companyId, `/items/${encodeURIComponent(itemId)}/archive`),
      { row_version: rowVersion }
    ),
    undefined,
    options
  );
  return normalizeItem(response.item);
}

export async function reactivateCatalogueItem(
  tenantId: string,
  companyId: string,
  itemId: string,
  rowVersion: number,
  options?: RequestOptions
): Promise<CatalogueItem> {
  const response = await post<RawItemEnvelope>(
    buildUrl(
      BASE,
      cataloguePath(tenantId, companyId, `/items/${encodeURIComponent(itemId)}/reactivate`),
      { row_version: rowVersion }
    ),
    undefined,
    options
  );
  return normalizeItem(response.item);
}

export async function listCatalogueCategories(
  tenantId: string,
  companyId: string,
  options?: RequestOptions
): Promise<CatalogueCategory[]> {
  const response = await get<RawCategoryEnvelope>(
    buildUrl(BASE, cataloguePath(tenantId, companyId, '/categories')),
    options
  );
  return (response.categories ?? []).map((category) => ({
    id: category.id,
    parentCategoryId: category.parent_category_id,
    code: category.code,
    name: category.name,
    status: category.status,
  }));
}

export async function listCatalogueUnits(
  tenantId: string,
  companyId: string,
  options?: RequestOptions
): Promise<CatalogueUnit[]> {
  const response = await get<RawUnitEnvelope>(
    buildUrl(BASE, cataloguePath(tenantId, companyId, '/units')),
    options
  );
  return (response.units ?? []).map((unit) => ({
    id: unit.id,
    unitCode: unit.unit_code,
    name: unit.name,
    symbol: unit.symbol,
    precisionScale: unit.precision_scale,
    isSystemSeed: unit.is_system_seed,
    status: unit.status,
  }));
}

export async function createCatalogueCategory(
  tenantId: string,
  companyId: string,
  payload: CreateCatalogueCategoryPayload,
  options?: RequestOptions
): Promise<CatalogueCategory> {
  const response = await post<RawCategoryResponse>(
    buildUrl(BASE, cataloguePath(tenantId, companyId, '/categories')),
    payload,
    options
  );
  return {
    id: response.category.id,
    parentCategoryId: response.category.parent_category_id,
    code: response.category.code,
    name: response.category.name,
    status: response.category.status,
  };
}

export async function createCatalogueUnit(
  tenantId: string,
  companyId: string,
  payload: CreateCatalogueUnitPayload,
  options?: RequestOptions
): Promise<CatalogueUnit> {
  const response = await post<RawUnitResponse>(
    buildUrl(BASE, cataloguePath(tenantId, companyId, '/units')),
    payload,
    options
  );
  return {
    id: response.unit.id,
    unitCode: response.unit.unit_code,
    name: response.unit.name,
    symbol: response.unit.symbol,
    precisionScale: response.unit.precision_scale,
    isSystemSeed: response.unit.is_system_seed,
    status: response.unit.status,
  };
}

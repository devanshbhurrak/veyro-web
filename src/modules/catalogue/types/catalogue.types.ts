export const CATALOGUE_CREATE_ITEM_TYPES = ['goods', 'service'] as const;
export type CatalogueItemType =
  (typeof CATALOGUE_CREATE_ITEM_TYPES)[number] | 'digital' | 'asset' | 'consumable';

export type CatalogueItemStatus = 'active' | 'inactive' | 'archived';

export interface CatalogueItem {
  id: string;
  tenantId: string;
  companyId: string;
  itemType: CatalogueItemType;
  sku: string | null;
  name: string;
  description: string | null;
  categoryId: string | null;
  baseUnitId: string;
  hsnSacCode: string | null;
  isSellable: boolean;
  isPurchasable: boolean;
  status: CatalogueItemStatus;
  createdAt: string;
  updatedAt: string;
  rowVersion: number;
}

export interface CatalogueCategory {
  id: string;
  parentCategoryId: string | null;
  code: string | null;
  name: string;
  status: 'active' | 'inactive';
}

export interface CatalogueUnit {
  id: string;
  unitCode: string;
  name: string;
  symbol: string;
  precisionScale: number;
  isSystemSeed: boolean;
  status: 'active' | 'inactive';
}

export interface CatalogueListParams {
  search: string;
  itemType: CatalogueItemType | 'all';
  status: CatalogueItemStatus | 'all';
  categoryId: string;
  page: number;
  pageSize: number;
}

export interface CatalogueListResult {
  items: CatalogueItem[];
  total: number;
}

export interface CreateCatalogueItemPayload {
  item_type: CatalogueItemType;
  sku?: string;
  name: string;
  description?: string;
  category_id?: string;
  base_unit_id: string;
  hsn_sac_code?: string;
  is_sellable: boolean;
  is_purchasable: boolean;
  status: 'active' | 'inactive';
}

export interface UpdateCatalogueItemPayload {
  name: string;
  description: string;
  category_id: string;
  base_unit_id: string;
  hsn_sac_code: string;
  is_sellable: boolean;
  is_purchasable: boolean;
  status: 'active' | 'inactive';
  row_version: number;
}

export interface CreateCatalogueCategoryPayload {
  parent_category_id?: string;
  code?: string;
  name: string;
  status: 'active' | 'inactive';
}

export interface CreateCatalogueUnitPayload {
  unit_code: string;
  name: string;
  symbol: string;
  precision_scale: number;
  status: 'active' | 'inactive';
}

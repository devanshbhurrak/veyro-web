import type {
  CatalogueItem,
  CreateCatalogueItemPayload,
  UpdateCatalogueItemPayload,
} from '@/modules/catalogue/types/catalogue.types';
import type { CatalogueItemFormData } from '@/modules/catalogue/schemas/catalogue-item.schema';

function optional(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed || undefined;
}

export function catalogueItemToFormValues(item: CatalogueItem): CatalogueItemFormData {
  return {
    item_type: item.itemType,
    sku: item.sku ?? '',
    name: item.name,
    description: item.description ?? '',
    category_id: item.categoryId ?? '',
    base_unit_id: item.baseUnitId,
    hsn_sac_code: item.hsnSacCode ?? '',
    is_sellable: item.isSellable,
    is_purchasable: item.isPurchasable,
    status: item.status === 'inactive' ? 'inactive' : 'active',
  };
}

export function buildCreateCatalogueItemPayload(
  values: CatalogueItemFormData
): CreateCatalogueItemPayload {
  return {
    item_type: values.item_type,
    ...(optional(values.sku) ? { sku: optional(values.sku) } : {}),
    name: values.name.trim(),
    ...(optional(values.description) ? { description: optional(values.description) } : {}),
    ...(values.category_id ? { category_id: values.category_id } : {}),
    base_unit_id: values.base_unit_id,
    ...(optional(values.hsn_sac_code)
      ? { hsn_sac_code: optional(values.hsn_sac_code)?.toUpperCase() }
      : {}),
    is_sellable: values.is_sellable,
    is_purchasable: values.is_purchasable,
    status: values.status,
  };
}

export function buildUpdateCatalogueItemPayload(
  values: CatalogueItemFormData,
  rowVersion: number
): UpdateCatalogueItemPayload {
  return {
    name: values.name.trim(),
    description: values.description.trim(),
    category_id: values.category_id,
    base_unit_id: values.base_unit_id,
    hsn_sac_code: values.hsn_sac_code.trim().toUpperCase(),
    is_sellable: values.is_sellable,
    is_purchasable: values.is_purchasable,
    status: values.status,
    row_version: rowVersion,
  };
}

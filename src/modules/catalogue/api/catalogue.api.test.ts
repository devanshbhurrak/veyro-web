import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  archiveCatalogueItem,
  createCatalogueCategory,
  createCatalogueItem,
  createCatalogueUnit,
  listCatalogueItems,
  reactivateCatalogueItem,
  updateCatalogueItem,
} from '@/modules/catalogue/api/catalogue.api';

const fetchMock = vi.fn();

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

const rawItem = {
  id: '11111111-1111-4111-8111-111111111111',
  tenant_id: 'tenant-1',
  company_id: 'company-1',
  item_type: 'goods',
  sku: 'ITEM-001',
  name: 'Desk',
  description: null,
  category_id: null,
  base_unit_id: '22222222-2222-4222-8222-222222222222',
  hsn_sac_code: null,
  track_inventory: true,
  is_sellable: true,
  is_purchasable: true,
  status: 'active',
  created_at: '2026-11-17T00:00:00Z',
  updated_at: '2026-11-17T00:00:00Z',
  row_version: 3,
};

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('catalogue API', () => {
  it('uses only supported list filters and normalizes item responses', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ items: [rawItem], total: 1 }));

    const result = await listCatalogueItems('tenant-1', 'company-1', {
      search: 'desk',
      itemType: 'goods',
      status: 'active',
      categoryId: '',
      page: 2,
      pageSize: 20,
    });

    expect(result.items[0]).toMatchObject({
      tenantId: 'tenant-1',
      companyId: 'company-1',
      itemType: 'goods',
      baseUnitId: rawItem.base_unit_id,
      rowVersion: 3,
    });
    expect(result.items[0]).not.toHaveProperty('trackInventory');
    const [url] = fetchMock.mock.calls[0] as [string, RequestInit];
    const parsed = new URL(url);
    expect(parsed.pathname).toContain('/companies/company-1/catalogue/items');
    expect(parsed.searchParams.get('search')).toBe('desk');
    expect(parsed.searchParams.get('item_type')).toBe('goods');
    expect(parsed.searchParams.get('page')).toBe('2');
    expect(parsed.searchParams.get('sort')).toBeNull();
  });

  it('creates supported fields and updates without immutable SKU/type or rates', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ item: rawItem }, 201))
      .mockResolvedValueOnce(jsonResponse({ item: { ...rawItem, row_version: 4 } }));

    await createCatalogueItem('tenant-1', 'company-1', {
      item_type: 'goods',
      name: 'Desk',
      base_unit_id: rawItem.base_unit_id,
      is_sellable: true,
      is_purchasable: true,
      status: 'active',
    });
    await updateCatalogueItem('tenant-1', 'company-1', rawItem.id, {
      name: 'Desk',
      description: '',
      category_id: '',
      base_unit_id: rawItem.base_unit_id,
      hsn_sac_code: '',
      is_sellable: true,
      is_purchasable: true,
      status: 'active',
      row_version: 3,
    });

    const [, createInit] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(createInit.method).toBe('POST');
    expect(JSON.parse(String(createInit.body))).not.toHaveProperty('default_sales_rate');
    const [, updateInit] = fetchMock.mock.calls[1] as [string, RequestInit];
    const updatePayload = JSON.parse(String(updateInit.body));
    expect(updatePayload.row_version).toBe(3);
    expect(updatePayload).not.toHaveProperty('sku');
    expect(updatePayload).not.toHaveProperty('item_type');
  });

  it('archives and reactivates through versioned lifecycle endpoints', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ item: { ...rawItem, status: 'archived' } }))
      .mockResolvedValueOnce(jsonResponse({ item: rawItem }));

    await archiveCatalogueItem('tenant-1', 'company-1', rawItem.id, 3);
    await reactivateCatalogueItem('tenant-1', 'company-1', rawItem.id, 4);

    const [archiveUrl, archiveInit] = fetchMock.mock.calls[0] as [string, RequestInit];
    const [restoreUrl, restoreInit] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect(archiveUrl).toContain(`/items/${rawItem.id}/archive?row_version=3`);
    expect(archiveInit.method).toBe('POST');
    expect(restoreUrl).toContain(`/items/${rawItem.id}/reactivate?row_version=4`);
    expect(restoreInit.method).toBe('POST');
  });

  it('creates categories and units using company-scoped reference endpoints', async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse({
          category: {
            id: 'category-1',
            parent_category_id: null,
            code: 'OFFICE',
            name: 'Office',
            status: 'active',
          },
        })
      )
      .mockResolvedValueOnce(
        jsonResponse({
          unit: {
            id: 'unit-1',
            unit_code: 'PCS',
            name: 'Pieces',
            symbol: 'pcs',
            precision_scale: 0,
            is_system_seed: false,
            status: 'active',
          },
        })
      );

    await createCatalogueCategory('tenant-1', 'company-1', {
      name: 'Office',
      code: 'OFFICE',
      status: 'active',
    });
    await createCatalogueUnit('tenant-1', 'company-1', {
      unit_code: 'PCS',
      name: 'Pieces',
      symbol: 'pcs',
      precision_scale: 0,
      status: 'active',
    });

    const [categoryUrl, categoryInit] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(categoryUrl).toContain('/companies/company-1/catalogue/categories');
    expect(categoryInit.method).toBe('POST');
    const [unitUrl, unitInit] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect(unitUrl).toContain('/companies/company-1/catalogue/units');
    expect(JSON.parse(String(unitInit.body))).toMatchObject({
      unit_code: 'PCS',
      precision_scale: 0,
    });
  });
});

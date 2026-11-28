import { describe, expect, it } from 'vitest';
import {
  CATALOGUE_ITEM_FORM_DEFAULTS,
  catalogueItemFormSchema,
} from '@/modules/catalogue/schemas/catalogue-item.schema';
import {
  buildCreateCatalogueItemPayload,
  buildUpdateCatalogueItemPayload,
} from '@/modules/catalogue/lib/catalogue-item-form';

describe('catalogue item form schema and payloads', () => {
  it('accepts goods and services for the P0 form', () => {
    const goods = catalogueItemFormSchema.safeParse({
      ...CATALOGUE_ITEM_FORM_DEFAULTS,
      name: 'Desk',
      base_unit_id: 'unit-1',
    });
    const service = catalogueItemFormSchema.safeParse({
      ...CATALOGUE_ITEM_FORM_DEFAULTS,
      item_type: 'service',
      name: 'Consulting',
      base_unit_id: 'unit-1',
    });

    expect(goods.success).toBe(true);
    expect(service.success).toBe(true);
  });

  it('normalizes optional create values and excludes price fields', () => {
    const payload = buildCreateCatalogueItemPayload({
      ...CATALOGUE_ITEM_FORM_DEFAULTS,
      name: '  Consulting  ',
      sku: '  ',
      hsn_sac_code: 'abc123',
      base_unit_id: 'unit-1',
    });

    expect(payload).toMatchObject({
      item_type: 'goods',
      name: 'Consulting',
      base_unit_id: 'unit-1',
      hsn_sac_code: 'ABC123',
      is_sellable: true,
      is_purchasable: true,
    });
    expect(payload).not.toHaveProperty('sku');
    expect(payload).not.toHaveProperty('default_sales_rate');
    expect(payload).not.toHaveProperty('default_purchase_rate');
    expect(payload).not.toHaveProperty('track_inventory');
  });

  it('rejects missing identity fields and overlong HSN/SAC values', () => {
    const result = catalogueItemFormSchema.safeParse({
      ...CATALOGUE_ITEM_FORM_DEFAULTS,
      name: ' ',
      base_unit_id: '',
      hsn_sac_code: '1234567890123',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = result.error.flatten().fieldErrors;
      expect(errors.name?.[0]).toContain('Enter an item name');
      expect(errors.base_unit_id?.[0]).toContain('Choose a unit');
      expect(errors.hsn_sac_code?.[0]).toContain('at most 12 characters');
    }
  });

  it('does not send immutable type or SKU fields in an update payload', () => {
    const payload = buildUpdateCatalogueItemPayload(
      {
        ...CATALOGUE_ITEM_FORM_DEFAULTS,
        item_type: 'service',
        name: 'Consulting',
        base_unit_id: 'unit-1',
      },
      7
    );

    expect(payload.row_version).toBe(7);
    expect(payload).not.toHaveProperty('item_type');
    expect(payload).not.toHaveProperty('sku');
  });
});

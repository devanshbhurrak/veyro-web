import { z } from 'zod';

export const catalogueItemFormSchema = z.object({
  item_type: z.enum(['goods', 'service', 'digital', 'asset', 'consumable']),
  sku: z.string().trim().max(60, 'Use at most 60 characters.'),
  name: z.string().trim().min(1, 'Enter an item name.').max(180, 'Use at most 180 characters.'),
  description: z.string().trim(),
  category_id: z.string(),
  base_unit_id: z.string().min(1, 'Choose a unit of measure.'),
  hsn_sac_code: z.string().trim().max(12, 'Use at most 12 characters.'),
  is_sellable: z.boolean(),
  is_purchasable: z.boolean(),
  status: z.enum(['active', 'inactive']),
});

export type CatalogueItemFormData = z.infer<typeof catalogueItemFormSchema>;

export const CATALOGUE_ITEM_FORM_DEFAULTS: CatalogueItemFormData = {
  item_type: 'goods',
  sku: '',
  name: '',
  description: '',
  category_id: '',
  base_unit_id: '',
  hsn_sac_code: '',
  is_sellable: true,
  is_purchasable: true,
  status: 'active',
};

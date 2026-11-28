import { Controller, type UseFormReturn } from 'react-hook-form';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { TextField } from '@/modules/auth/components/text-field';
import { PageSection } from '@/components/shared/page-section/page-section';
import { Button } from '@/components/ui/button';
import { useCatalogueCategories, useCatalogueUnits } from '@/modules/catalogue/hooks/use-catalogue';
import type { CatalogueItemFormData } from '@/modules/catalogue/schemas/catalogue-item.schema';
import { cn } from '@/lib/utils';

const selectClassName =
  'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50';

interface CatalogueItemFormFieldsProps {
  form: UseFormReturn<CatalogueItemFormData>;
  tenantId: string;
  companyId: string;
  mode: 'create' | 'edit';
  itemType?: string;
  sku?: string | null;
}

export function CatalogueItemFormFields({
  form,
  tenantId,
  companyId,
  mode,
  itemType: displayedItemType,
  sku,
}: CatalogueItemFormFieldsProps) {
  const categories = useCatalogueCategories(tenantId, companyId);
  const units = useCatalogueUnits(tenantId, companyId);
  const {
    register,
    control,
    formState: { errors },
  } = form;

  return (
    <>
      {mode === 'edit' ? (
        <PageSection
          title="Record type"
          description="Type and SKU cannot be changed after creation."
        >
          <Card>
            <CardContent className="grid gap-4 p-5 sm:grid-cols-2">
              <div>
                <p className="text-sm font-medium text-heading">Type</p>
                <p className="mt-1 text-sm capitalize text-muted-foreground">{displayedItemType}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-heading">SKU</p>
                <p className="mt-1 text-sm text-muted-foreground">{sku || 'Not provided'}</p>
              </div>
            </CardContent>
          </Card>
        </PageSection>
      ) : null}

      <PageSection title="Item details">
        <Card>
          <CardContent className="grid gap-4 p-5 sm:grid-cols-2">
            {mode === 'create' ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="item_type">Type</Label>
                  <select id="item_type" className={selectClassName} {...register('item_type')}>
                    <option value="goods">Goods</option>
                    <option value="service">Service</option>
                  </select>
                </div>
                <TextField
                  id="sku"
                  label="SKU (optional)"
                  placeholder="ITEM-001"
                  error={errors.sku?.message}
                  {...register('sku')}
                />
              </>
            ) : null}
            <TextField
              id="name"
              label="Name"
              placeholder="Consulting service"
              error={errors.name?.message}
              containerClassName="sm:col-span-2"
              {...register('name')}
            />
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="description">Description (optional)</Label>
              <textarea
                id="description"
                rows={3}
                className="flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                {...register('description')}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category_id">Category (optional)</Label>
              <select
                id="category_id"
                className={cn(selectClassName, errors.category_id && 'border-destructive')}
                disabled={categories.isPending || categories.isError}
                {...register('category_id')}
              >
                <option value="">No category</option>
                {(categories.data ?? [])
                  .filter((category) => category.status === 'active')
                  .map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
              </select>
              {categories.isError ? (
                <div className="flex items-center gap-2 text-sm text-destructive" role="alert">
                  <span>Categories could not be loaded.</span>
                  <Button type="button" variant="link" onClick={() => void categories.refetch()}>
                    Retry
                  </Button>
                </div>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="base_unit_id">Base unit</Label>
              <select
                id="base_unit_id"
                className={cn(selectClassName, errors.base_unit_id && 'border-destructive')}
                aria-invalid={errors.base_unit_id ? true : undefined}
                disabled={units.isPending || units.isError}
                {...register('base_unit_id')}
              >
                <option value="">Choose a unit</option>
                {(units.data ?? [])
                  .filter((unit) => unit.status === 'active')
                  .map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {unit.name} ({unit.symbol})
                    </option>
                  ))}
              </select>
              {errors.base_unit_id?.message ? (
                <p role="alert" className="text-sm font-medium text-destructive">
                  {errors.base_unit_id.message}
                </p>
              ) : null}
              {units.isError ? (
                <div className="flex items-center gap-2 text-sm text-destructive" role="alert">
                  <span>Units could not be loaded.</span>
                  <Button type="button" variant="link" onClick={() => void units.refetch()}>
                    Retry
                  </Button>
                </div>
              ) : null}
              {units.isSuccess && !units.data.some((unit) => unit.status === 'active') ? (
                <p role="status" className="text-xs text-muted-foreground">
                  No active units are available in this company.
                </p>
              ) : null}
            </div>
            <TextField
              id="hsn_sac_code"
              label="HSN/SAC code (optional)"
              maxLength={12}
              error={errors.hsn_sac_code?.message}
              {...register('hsn_sac_code')}
            />
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <select id="status" className={selectClassName} {...register('status')}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </CardContent>
        </Card>
      </PageSection>

      <PageSection title="Availability">
        <Card>
          <CardContent className="grid gap-4 p-5 sm:grid-cols-2">
            <Controller
              control={control}
              name="is_sellable"
              render={({ field }) => (
                <label className="flex items-center gap-3">
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={(checked) => field.onChange(checked === true)}
                  />
                  <span className="text-sm font-medium text-heading">Available for sale</span>
                </label>
              )}
            />
            <Controller
              control={control}
              name="is_purchasable"
              render={({ field }) => (
                <label className="flex items-center gap-3">
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={(checked) => field.onChange(checked === true)}
                  />
                  <span className="text-sm font-medium text-heading">Available for purchase</span>
                </label>
              )}
            />
          </CardContent>
        </Card>
      </PageSection>
    </>
  );
}

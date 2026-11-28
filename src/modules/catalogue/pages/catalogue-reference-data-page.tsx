import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { ErrorState } from '@/components/shared/error-state/error-state';
import { LoadingState } from '@/components/shared/loading-state/loading-state';
import { PageContainer } from '@/components/shared/page-container/page-container';
import { PageHeader } from '@/components/shared/page-header/page-header';
import { PageSection } from '@/components/shared/page-section/page-section';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { AuthAlert } from '@/modules/auth/components/auth-alert';
import { getFormErrorMessage } from '@/modules/auth/lib/field-errors';
import { useAuth } from '@/modules/auth/hooks/use-auth';
import { useZodForm } from '@/lib/use-zod-form';
import {
  useCatalogueCategories,
  useCatalogueUnits,
  useCreateCatalogueCategory,
  useCreateCatalogueUnit,
} from '@/modules/catalogue/hooks/use-catalogue';
import { useWorkspaceSetup } from '@/modules/workspaces/hooks/use-workspace-setup';
import { TextField } from '@/modules/auth/components/text-field';
import { z } from 'zod';
import { PATHS } from '@/app/router/paths';

const categorySchema = z.object({
  name: z.string().trim().min(1, 'Enter a category name.').max(120, 'Use at most 120 characters.'),
  code: z.string().trim().max(50, 'Use at most 50 characters.'),
  parent_category_id: z.string(),
  status: z.enum(['active', 'inactive']),
});
type CategoryFormData = z.infer<typeof categorySchema>;

const unitSchema = z.object({
  unit_code: z.string().trim().min(1, 'Enter a unit code.').max(20, 'Use at most 20 characters.'),
  name: z.string().trim().min(1, 'Enter a unit name.').max(80, 'Use at most 80 characters.'),
  symbol: z.string().trim().min(1, 'Enter a unit symbol.').max(10, 'Use at most 10 characters.'),
  precision_scale: z.number().int().min(0).max(6),
  status: z.enum(['active', 'inactive']),
});
type UnitFormData = z.infer<typeof unitSchema>;

const selectClassName =
  'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';

export function CatalogueReferenceDataPage() {
  useDocumentTitle('Catalogue categories and units');
  const { user } = useAuth();
  const setup = useWorkspaceSetup(user?.id);
  const tenantId = setup.workspace?.id ?? null;
  const companyId = setup.company?.id ?? null;
  const categories = useCatalogueCategories(tenantId, companyId);
  const units = useCatalogueUnits(tenantId, companyId);
  const createCategory = useCreateCatalogueCategory(tenantId ?? '', companyId ?? '');
  const createUnit = useCreateCatalogueUnit(tenantId ?? '', companyId ?? '');
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [unitError, setUnitError] = useState<string | null>(null);

  const categoryForm = useZodForm<CategoryFormData>(categorySchema, {
    defaultValues: {
      name: '',
      code: '',
      parent_category_id: '',
      status: 'active',
    },
    mode: 'onBlur',
  });
  const unitForm = useZodForm<UnitFormData>(unitSchema, {
    defaultValues: {
      unit_code: '',
      name: '',
      symbol: '',
      precision_scale: 2,
      status: 'active',
    },
    mode: 'onBlur',
  });

  if (!tenantId || !companyId) {
    return (
      <PageContainer>
        <LoadingState message="Loading company context…" />
      </PageContainer>
    );
  }

  async function submitCategory(values: CategoryFormData) {
    setCategoryError(null);
    try {
      const category = await createCategory.mutateAsync({
        name: values.name.trim(),
        ...(values.code.trim() ? { code: values.code.trim() } : {}),
        ...(values.parent_category_id ? { parent_category_id: values.parent_category_id } : {}),
        status: values.status,
      });
      toast.success(`${category.name} was added.`);
      categoryForm.reset();
    } catch (error) {
      setCategoryError(getFormErrorMessage(error));
    }
  }

  async function submitUnit(values: UnitFormData) {
    setUnitError(null);
    try {
      const unit = await createUnit.mutateAsync({
        unit_code: values.unit_code.trim().toUpperCase(),
        name: values.name.trim(),
        symbol: values.symbol.trim(),
        precision_scale: values.precision_scale,
        status: values.status,
      });
      toast.success(`${unit.name} was added.`);
      unitForm.reset();
    } catch (error) {
      setUnitError(getFormErrorMessage(error));
    }
  }

  const referenceDataError = categories.isError || units.isError;
  if (referenceDataError && !categories.data && !units.data) {
    return (
      <PageContainer>
        <ErrorState
          title="We couldn’t load catalogue reference data"
          description="Category and unit records are required for this page."
          onRetry={() => {
            void categories.refetch();
            void units.refetch();
          }}
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="space-y-6">
      <PageHeader
        title="Categories & units"
        description="Create company-scoped categories and units for catalogue records."
        breadcrumbs={[
          { label: 'Items & Services', to: PATHS.appItems },
          { label: 'Categories & units' },
        ]}
        actions={
          <Link to={PATHS.appItems} className={buttonVariants({ variant: 'outline' })}>
            Back to catalogue
          </Link>
        }
      />
      <p className="text-sm text-muted-foreground">
        The current API supports creating and listing these records. Editing or deactivating an
        existing category or unit is not available here.
      </p>

      <div className="grid gap-8 xl:grid-cols-2">
        <PageSection title="Categories">
          <Card>
            <CardContent className="p-5">
              <form
                onSubmit={categoryForm.handleSubmit(submitCategory)}
                className="space-y-4"
                noValidate
              >
                {categoryError ? <AuthAlert>{categoryError}</AuthAlert> : null}
                <TextField
                  id="category-name"
                  label="Name"
                  error={categoryForm.formState.errors.name?.message}
                  {...categoryForm.register('name')}
                />
                <TextField
                  id="category-code"
                  label="Code (optional)"
                  error={categoryForm.formState.errors.code?.message}
                  {...categoryForm.register('code')}
                />
                <div className="space-y-2">
                  <Label htmlFor="parent-category">Parent category (optional)</Label>
                  <select
                    id="parent-category"
                    className={selectClassName}
                    {...categoryForm.register('parent_category_id')}
                  >
                    <option value="">No parent</option>
                    {(categories.data ?? [])
                      .filter((category) => category.status === 'active')
                      .map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category-status">Status</Label>
                  <select
                    id="category-status"
                    className={selectClassName}
                    {...categoryForm.register('status')}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <Button type="submit" disabled={createCategory.isPending}>
                  {createCategory.isPending ? (
                    <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
                  ) : null}
                  Add category
                </Button>
              </form>
            </CardContent>
          </Card>
          {categories.isError ? (
            <p role="alert" className="text-sm text-destructive">
              Existing categories could not be loaded; retry before choosing a parent.
            </p>
          ) : null}
          <ul className="divide-y divide-border rounded-xl border border-border">
            {(categories.data ?? []).map((category) => (
              <li key={category.id} className="flex items-center justify-between gap-3 p-3 text-sm">
                <span>{category.name}</span>
                <span className="text-muted-foreground">
                  {category.code ? `${category.code} · ` : ''}
                  {category.status}
                </span>
              </li>
            ))}
          </ul>
        </PageSection>

        <PageSection title="Units of measure">
          <Card>
            <CardContent className="p-5">
              <form onSubmit={unitForm.handleSubmit(submitUnit)} className="space-y-4" noValidate>
                {unitError ? <AuthAlert>{unitError}</AuthAlert> : null}
                <TextField
                  id="unit-code"
                  label="Unit code"
                  error={unitForm.formState.errors.unit_code?.message}
                  {...unitForm.register('unit_code')}
                />
                <TextField
                  id="unit-name"
                  label="Name"
                  error={unitForm.formState.errors.name?.message}
                  {...unitForm.register('name')}
                />
                <TextField
                  id="unit-symbol"
                  label="Symbol"
                  error={unitForm.formState.errors.symbol?.message}
                  {...unitForm.register('symbol')}
                />
                <TextField
                  id="unit-precision"
                  label="Precision scale"
                  type="number"
                  min={0}
                  max={6}
                  error={unitForm.formState.errors.precision_scale?.message}
                  {...unitForm.register('precision_scale', { valueAsNumber: true })}
                />
                <div className="space-y-2">
                  <Label htmlFor="unit-status">Status</Label>
                  <select
                    id="unit-status"
                    className={selectClassName}
                    {...unitForm.register('status')}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <Button type="submit" disabled={createUnit.isPending}>
                  {createUnit.isPending ? (
                    <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
                  ) : null}
                  Add unit
                </Button>
              </form>
            </CardContent>
          </Card>
          {units.isError ? (
            <p role="alert" className="text-sm text-destructive">
              Existing units could not be loaded.
            </p>
          ) : null}
          <ul className="divide-y divide-border rounded-xl border border-border">
            {(units.data ?? []).map((unit) => (
              <li key={unit.id} className="flex items-center justify-between gap-3 p-3 text-sm">
                <span>
                  {unit.name} ({unit.symbol})
                </span>
                <span className="text-muted-foreground">
                  {unit.unitCode} · {unit.status}
                </span>
              </li>
            ))}
          </ul>
        </PageSection>
      </div>
    </PageContainer>
  );
}

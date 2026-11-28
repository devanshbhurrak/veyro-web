import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { AccessDeniedState } from '@/components/shared/access-denied-state/access-denied-state';
import { ConfirmDialog } from '@/components/shared/confirm-dialog/confirm-dialog';
import { EmptyState } from '@/components/shared/empty-state/empty-state';
import { ErrorState } from '@/components/shared/error-state/error-state';
import { LoadingState } from '@/components/shared/loading-state/loading-state';
import { PageContainer } from '@/components/shared/page-container/page-container';
import { PageHeader } from '@/components/shared/page-header/page-header';
import { Button, buttonVariants } from '@/components/ui/button';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { AuthAlert } from '@/modules/auth/components/auth-alert';
import { applyServerFieldErrors, getFormErrorMessage } from '@/modules/auth/lib/field-errors';
import { useAuth } from '@/modules/auth/hooks/use-auth';
import { CatalogueItemFormFields } from '@/modules/catalogue/components/catalogue-item-form-fields';
import {
  buildCreateCatalogueItemPayload,
  buildUpdateCatalogueItemPayload,
  catalogueItemToFormValues,
} from '@/modules/catalogue/lib/catalogue-item-form';
import {
  useCatalogueItem,
  useCreateCatalogueItem,
  useUpdateCatalogueItem,
} from '@/modules/catalogue/hooks/use-catalogue';
import {
  CATALOGUE_ITEM_FORM_DEFAULTS,
  catalogueItemFormSchema,
  type CatalogueItemFormData,
} from '@/modules/catalogue/schemas/catalogue-item.schema';
import { useWorkspaceSetup } from '@/modules/workspaces/hooks/use-workspace-setup';
import { isApiError } from '@/services/api';
import { useZodForm } from '@/lib/use-zod-form';
import { PATHS, catalogueItemPaths } from '@/app/router/paths';

const KNOWN_FIELDS: (keyof CatalogueItemFormData)[] = [
  'item_type',
  'sku',
  'name',
  'description',
  'category_id',
  'base_unit_id',
  'hsn_sac_code',
  'is_sellable',
  'is_purchasable',
  'status',
];

export function CatalogueItemFormPage({ mode }: { mode: 'create' | 'edit' }) {
  const { itemId } = useParams<{ itemId: string }>();
  const actualItemId = mode === 'edit' ? (itemId ?? null) : null;
  const navigate = useNavigate();
  const { user } = useAuth();
  const setup = useWorkspaceSetup(user?.id);
  const tenantId = setup.workspace?.id ?? null;
  const companyId = setup.company?.id ?? null;
  const query = useCatalogueItem(tenantId, companyId, actualItemId);
  const item = query.data ?? null;
  const create = useCreateCatalogueItem(tenantId ?? '', companyId ?? '');
  const update = useUpdateCatalogueItem(tenantId ?? '', companyId ?? '', actualItemId ?? '');
  const [formError, setFormError] = useState<string | null>(null);
  const [discardOpen, setDiscardOpen] = useState(false);
  const initializedItemId = useRef<string | null>(null);
  const [baselineRowVersion, setBaselineRowVersion] = useState<number | null>(null);

  useDocumentTitle(mode === 'create' ? 'Add item or service' : `Edit ${item?.name ?? 'item'}`);
  const form = useZodForm<CatalogueItemFormData>(catalogueItemFormSchema, {
    defaultValues: CATALOGUE_ITEM_FORM_DEFAULTS,
    mode: 'onBlur',
  });
  const {
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = form;

  useEffect(() => {
    if (mode !== 'edit' || !item || initializedItemId.current === item.id) return;
    initializedItemId.current = item.id;
    setBaselineRowVersion(item.rowVersion);
    reset(catalogueItemToFormValues(item));
  }, [item, mode, reset]);

  if (!tenantId || !companyId || (mode === 'edit' && !actualItemId)) {
    return (
      <PageContainer>
        <LoadingState message="Loading company context…" />
      </PageContainer>
    );
  }

  if (mode === 'edit' && query.isPending) {
    return (
      <PageContainer>
        <LoadingState variant="skeleton" message="Loading item…" />
      </PageContainer>
    );
  }

  if (mode === 'edit' && query.isError) {
    if (isApiError(query.error) && query.error.status === 404) {
      return (
        <PageContainer>
          <EmptyState
            title="Item not found"
            description="This record does not exist, or it is not available in the current company."
            action={
              <Link to={PATHS.appItems} className={buttonVariants({ variant: 'outline' })}>
                Back to items
              </Link>
            }
          />
        </PageContainer>
      );
    }
    if (isApiError(query.error) && query.error.status === 403) {
      return (
        <PageContainer>
          <AccessDeniedState description="You don’t have permission to edit this catalogue record." />
        </PageContainer>
      );
    }
    return (
      <PageContainer>
        <ErrorState
          title="We couldn’t load this item"
          description={
            isApiError(query.error) ? query.error.message : 'Check your connection and try again.'
          }
          onRetry={() => void query.refetch()}
        />
      </PageContainer>
    );
  }

  if (mode === 'edit' && !item) {
    return (
      <PageContainer>
        <EmptyState title="Item not found" />
      </PageContainer>
    );
  }

  if (mode === 'edit' && item?.status === 'archived') {
    return (
      <PageContainer>
        <EmptyState
          title="This item is archived"
          description="Restore it from its detail page before editing."
          action={
            <Link
              to={catalogueItemPaths.detail(item.id)}
              className={buttonVariants({ variant: 'outline' })}
            >
              View archived item
            </Link>
          }
        />
      </PageContainer>
    );
  }

  const pending = isSubmitting || create.isPending || update.isPending;
  const currentItem = item;

  async function onSubmit(values: CatalogueItemFormData) {
    setFormError(null);
    if (mode === 'edit' && !currentItem) {
      setFormError('This item is no longer available. Return to the catalogue and try again.');
      return;
    }
    try {
      if (mode === 'create') {
        const created = await create.mutateAsync(buildCreateCatalogueItemPayload(values));
        toast.success(`${created.name} was added.`);
        navigate(catalogueItemPaths.detail(created.id), { replace: true });
        return;
      }

      const rowVersion = baselineRowVersion ?? currentItem?.rowVersion;
      if (rowVersion === undefined) {
        setFormError('This item could not be loaded. Return to the catalogue and try again.');
        return;
      }
      const updated = await update.mutateAsync(buildUpdateCatalogueItemPayload(values, rowVersion));
      toast.success(`${updated.name} was updated.`);
      navigate(catalogueItemPaths.detail(updated.id), { replace: true });
    } catch (error) {
      const unmapped = applyServerFieldErrors(error, setError, KNOWN_FIELDS);
      setFormError(unmapped[0] ?? getFormErrorMessage(error));
    }
  }

  function requestCancel() {
    if (isDirty) setDiscardOpen(true);
    else navigate(currentItem ? catalogueItemPaths.detail(currentItem.id) : PATHS.appItems);
  }

  const title = mode === 'create' ? 'Add item or service' : 'Edit catalogue record';
  return (
    <PageContainer className="space-y-6">
      <PageHeader
        title={title}
        description={
          mode === 'create'
            ? 'Add a goods or service record to this company’s catalogue.'
            : currentItem?.name
        }
        breadcrumbs={[
          { label: 'Items & Services', to: PATHS.appItems },
          ...(currentItem
            ? [{ label: currentItem.name, to: catalogueItemPaths.detail(currentItem.id) }]
            : []),
          { label: mode === 'create' ? 'Add' : 'Edit' },
        ]}
      />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
        {formError ? <AuthAlert>{formError}</AuthAlert> : null}
        {Object.keys(errors).length > 0 && !formError ? (
          <AuthAlert>Check the highlighted fields and try again.</AuthAlert>
        ) : null}
        <CatalogueItemFormFields
          form={form}
          tenantId={tenantId}
          companyId={companyId}
          mode={mode}
          itemType={currentItem?.itemType}
          sku={currentItem?.sku}
        />
        <div className="flex flex-col-reverse gap-2 border-t border-border pt-5 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={requestCancel} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" /> : null}
            {mode === 'create' ? 'Add item' : 'Save changes'}
          </Button>
        </div>
        <p className="sr-only" role="status" aria-live="polite">
          {pending ? (mode === 'create' ? 'Adding item…' : 'Saving item…') : ''}
        </p>
      </form>
      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title={mode === 'create' ? 'Discard this item?' : 'Discard your changes?'}
        description="Your changes have not been saved."
        confirmLabel="Discard"
        destructive
        onConfirm={() =>
          navigate(currentItem ? catalogueItemPaths.detail(currentItem.id) : PATHS.appItems)
        }
      />
    </PageContainer>
  );
}

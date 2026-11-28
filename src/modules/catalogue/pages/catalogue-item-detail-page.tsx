import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Archive, Loader2, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { AccessDeniedState } from '@/components/shared/access-denied-state/access-denied-state';
import { ConfirmDialog } from '@/components/shared/confirm-dialog/confirm-dialog';
import { EmptyState } from '@/components/shared/empty-state/empty-state';
import { ErrorState } from '@/components/shared/error-state/error-state';
import { LoadingState } from '@/components/shared/loading-state/loading-state';
import { PageContainer } from '@/components/shared/page-container/page-container';
import { PageHeader } from '@/components/shared/page-header/page-header';
import { PageSection } from '@/components/shared/page-section/page-section';
import { Button, buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { getFormErrorMessage } from '@/modules/auth/lib/field-errors';
import { useAuth } from '@/modules/auth/hooks/use-auth';
import {
  useArchiveCatalogueItem,
  useCatalogueCategories,
  useCatalogueItem,
  useCatalogueUnits,
  useReactivateCatalogueItem,
} from '@/modules/catalogue/hooks/use-catalogue';
import { useWorkspaceSetup } from '@/modules/workspaces/hooks/use-workspace-setup';
import { isApiError } from '@/services/api';
import { PATHS, catalogueItemPaths } from '@/app/router/paths';

function DetailRow({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="space-y-1">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd
        className={value ? 'break-words text-sm text-foreground' : 'text-sm text-muted-foreground'}
      >
        {value || 'Not provided'}
      </dd>
    </div>
  );
}

export function CatalogueItemDetailPage() {
  const { itemId } = useParams<{ itemId: string }>();
  const { user } = useAuth();
  const setup = useWorkspaceSetup(user?.id);
  const tenantId = setup.workspace?.id ?? null;
  const companyId = setup.company?.id ?? null;
  const query = useCatalogueItem(tenantId, companyId, itemId ?? null);
  const item = query.data ?? null;
  const categories = useCatalogueCategories(tenantId, companyId);
  const units = useCatalogueUnits(tenantId, companyId);
  const archive = useArchiveCatalogueItem(tenantId ?? '', companyId ?? '', itemId ?? '');
  const reactivate = useReactivateCatalogueItem(tenantId ?? '', companyId ?? '', itemId ?? '');
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useDocumentTitle(item?.name ?? 'Catalogue record');

  if (!tenantId || !companyId || !itemId || query.isPending) {
    return (
      <PageContainer>
        <LoadingState message="Loading catalogue record…" />
      </PageContainer>
    );
  }

  if (query.isError) {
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
          <AccessDeniedState description="You don’t have permission to view this catalogue record." />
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

  if (!item) {
    return (
      <PageContainer>
        <EmptyState title="Item not found" />
      </PageContainer>
    );
  }

  const currentItem = item;

  async function handleReactivate() {
    setActionError(null);
    try {
      await reactivate.mutateAsync(currentItem.rowVersion);
      toast.success(`${currentItem.name} was restored.`);
    } catch (error) {
      setActionError(getFormErrorMessage(error));
    }
  }

  const itemTypeLabel =
    currentItem.itemType.charAt(0).toUpperCase() + currentItem.itemType.slice(1);
  const categoryName =
    categories.data?.find((category) => category.id === item.categoryId)?.name ??
    (item.categoryId ? 'Unavailable' : 'Not assigned');
  const baseUnit = units.data?.find((unit) => unit.id === item.baseUnitId);
  const baseUnitLabel = baseUnit ? `${baseUnit.name} (${baseUnit.symbol})` : 'Unavailable';

  return (
    <PageContainer className="space-y-6">
      <PageHeader
        title={item.name}
        description={itemTypeLabel}
        breadcrumbs={[{ label: 'Items & Services', to: PATHS.appItems }, { label: item.name }]}
        secondaryActions={
          <Badge variant={item.status === 'active' ? 'default' : 'secondary'}>
            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
          </Badge>
        }
        actions={
          item.status === 'archived' ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => void handleReactivate()}
              disabled={reactivate.isPending}
            >
              {reactivate.isPending ? (
                <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
              ) : (
                <RotateCcw className="mr-2 size-4" aria-hidden="true" />
              )}
              Restore
            </Button>
          ) : (
            <>
              <Link
                to={catalogueItemPaths.edit(item.id)}
                className={buttonVariants({ variant: 'outline' })}
              >
                Edit item
              </Link>
              <Button type="button" variant="destructive" onClick={() => setArchiveOpen(true)}>
                <Archive className="mr-2 size-4" aria-hidden="true" />
                Archive
              </Button>
            </>
          )
        }
      />

      {actionError ? (
        <p role="alert" className="text-sm font-medium text-destructive">
          {actionError}
        </p>
      ) : null}
      {categories.isError || units.isError ? (
        <p role="alert" className="text-sm text-destructive">
          Some reference details could not be loaded. Retry the page to view category and unit
          names.
        </p>
      ) : null}

      <PageSection title="Catalogue details">
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardContent className="p-5">
              <h2 className="text-base font-semibold text-heading">Classification</h2>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                <DetailRow label="Type" value={itemTypeLabel} />
                <DetailRow label="SKU" value={item.sku} />
                <DetailRow label="Category" value={categoryName} />
                <DetailRow label="Base unit" value={baseUnitLabel} />
                <DetailRow label="HSN/SAC code" value={item.hsnSacCode} />
                <DetailRow label="Status" value={item.status} />
              </dl>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <h2 className="text-base font-semibold text-heading">Availability</h2>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                {' '}
                <DetailRow label="Available for sale" value={item.isSellable ? 'Yes' : 'No'} />
                <DetailRow
                  label="Available for purchase"
                  value={item.isPurchasable ? 'Yes' : 'No'}
                />
              </dl>
            </CardContent>
          </Card>
          <Card className="lg:col-span-2">
            <CardContent className="p-5">
              <h2 className="text-base font-semibold text-heading">Description</h2>
              <p className="mt-2 whitespace-pre-wrap text-sm text-foreground">
                {item.description || 'No description has been added.'}
              </p>
            </CardContent>
          </Card>
        </div>
      </PageSection>

      <ConfirmDialog
        open={archiveOpen}
        onOpenChange={setArchiveOpen}
        title="Archive this catalogue record?"
        description="It will remain in the catalogue but will no longer be active. This does not change stock or transactions."
        confirmLabel="Archive"
        destructive
        errorMessage="We couldn’t archive this item. It may have changed; reload and try again."
        onConfirm={async () => {
          await archive.mutateAsync(item.rowVersion);
          toast.success(`${item.name} was archived.`);
        }}
      />
    </PageContainer>
  );
}

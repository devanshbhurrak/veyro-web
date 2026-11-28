import { useEffect, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Package, Plus, Search } from 'lucide-react';
import { PageContainer } from '@/components/shared/page-container/page-container';
import { PageHeader } from '@/components/shared/page-header/page-header';
import { EmptyState } from '@/components/shared/empty-state/empty-state';
import { ErrorState } from '@/components/shared/error-state/error-state';
import { AccessDeniedState } from '@/components/shared/access-denied-state/access-denied-state';
import { LoadingState } from '@/components/shared/loading-state/loading-state';
import { Button, buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { useAuth } from '@/modules/auth/hooks/use-auth';
import { useWorkspaceSetup } from '@/modules/workspaces/hooks/use-workspace-setup';
import { useCatalogueCategories, useCatalogueItems } from '@/modules/catalogue/hooks/use-catalogue';
import { PATHS, catalogueItemPaths } from '@/app/router/paths';
import { isApiError } from '@/services/api';
import type {
  CatalogueItemStatus,
  CatalogueListParams,
} from '@/modules/catalogue/types/catalogue.types';

const PAGE_SIZE = 20;
const ITEM_TYPES = ['goods', 'service'] as const;
const ITEM_STATUSES: CatalogueItemStatus[] = ['active', 'inactive', 'archived'];
const selectClassName =
  'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';

function readPage(value: string | null): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

function readType(value: string | null): CatalogueListParams['itemType'] {
  return value === 'goods' || value === 'service' ? value : 'all';
}

function readStatus(value: string | null): CatalogueListParams['status'] {
  if (value === 'all') return 'all';
  return ITEM_STATUSES.includes(value as CatalogueItemStatus)
    ? (value as CatalogueItemStatus)
    : 'active';
}

function statusLabel(status: CatalogueItemStatus): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function CatalogueItemsListPage() {
  useDocumentTitle('Items & Services');
  const { user } = useAuth();
  const setup = useWorkspaceSetup(user?.id);
  const tenantId = setup.workspace?.id ?? null;
  const companyId = setup.company?.id ?? null;
  const [searchParams, setSearchParams] = useSearchParams();
  const categories = useCatalogueCategories(tenantId, companyId);
  const page = readPage(searchParams.get('page'));
  const itemType = readType(searchParams.get('item_type'));
  const status = readStatus(searchParams.get('status'));
  const search = searchParams.get('search') ?? '';
  const query = useCatalogueItems(tenantId, companyId, {
    search,
    itemType,
    status,
    categoryId: searchParams.get('category_id') ?? '',
    page,
    pageSize: PAGE_SIZE,
  });

  const total = query.data?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const pageOutOfRange = Boolean(query.data && total > 0 && page > pageCount);

  useEffect(() => {
    if (!query.data || total === 0 || page <= pageCount) return;
    const next = new URLSearchParams(searchParams);
    if (pageCount === 1) next.delete('page');
    else next.set('page', String(pageCount));
    setSearchParams(next, { replace: true });
  }, [query.data, total, page, pageCount, searchParams, setSearchParams]);

  function updateFilter(key: 'item_type' | 'status' | 'category_id', value: string) {
    const next = new URLSearchParams(searchParams);
    if (value === 'all' || value === '') next.delete(key);
    else next.set(key, value);
    next.delete('page');
    setSearchParams(next, { replace: true });
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = new URLSearchParams(searchParams);
    const formData = new FormData(event.currentTarget);
    const value = String(formData.get('search') ?? '').trim();
    if (value) next.set('search', value);
    else next.delete('search');
    next.delete('page');
    setSearchParams(next, { replace: true });
  }

  function goToPage(nextPage: number) {
    const next = new URLSearchParams(searchParams);
    if (nextPage === 1) next.delete('page');
    else next.set('page', String(nextPage));
    setSearchParams(next);
  }

  const categoryId = searchParams.get('category_id') ?? '';
  const hasFilters = Boolean(search || categoryId) || itemType !== 'all' || status !== 'active';

  let content;
  if (query.isPending) {
    content = <LoadingState variant="skeleton" message="Loading items and services…" />;
  } else if (query.isError) {
    content =
      isApiError(query.error) && query.error.status === 403 ? (
        <AccessDeniedState description="You don’t have permission to view this company’s catalogue." />
      ) : (
        <ErrorState
          title="We couldn’t load the catalogue"
          description={
            isApiError(query.error) ? query.error.message : 'Check your connection and try again.'
          }
          onRetry={() => void query.refetch()}
        />
      );
  } else if (pageOutOfRange) {
    content = <LoadingState message="Loading page…" />;
  } else if (query.data.items.length === 0) {
    content = (
      <EmptyState
        icon={Package}
        title={hasFilters ? 'No items match these filters' : 'No items or services yet'}
        description={
          hasFilters
            ? 'Try another search or filter, or clear the current filters.'
            : 'Create the first catalogue record for this company.'
        }
        action={
          hasFilters ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSearchParams(new URLSearchParams(), { replace: true });
              }}
            >
              Clear filters
            </Button>
          ) : (
            <Link to={PATHS.appItemNew} className={buttonVariants()}>
              <Plus className="mr-2 size-4" aria-hidden="true" />
              Add item or service
            </Link>
          )
        }
      />
    );
  } else {
    content = (
      <>
        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          <table className="hidden w-full text-sm md:table">
            <thead>
              <tr className="border-b border-border bg-muted/50 text-left">
                <th className="px-4 py-3 font-medium text-muted-foreground">Name</th>
                <th className="px-4 py-3 font-medium text-muted-foreground">SKU</th>
                <th className="px-4 py-3 font-medium text-muted-foreground">Type</th>
                <th className="px-4 py-3 font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {query.data.items.map((item) => (
                <tr key={item.id} className="hover:bg-muted/30">
                  <td className="max-w-80 px-4 py-3">
                    <Link
                      to={catalogueItemPaths.detail(item.id)}
                      className="font-medium text-heading underline-offset-4 hover:underline"
                    >
                      {item.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{item.sku ?? '—'}</td>
                  <td className="px-4 py-3">
                    <Badge variant="secondary" className="capitalize">
                      {item.itemType}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={item.status === 'active' ? 'default' : 'secondary'}>
                      {statusLabel(item.status)}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <ul className="divide-y divide-border md:hidden">
            {query.data.items.map((item) => (
              <li key={item.id} className="p-4">
                <Link
                  to={catalogueItemPaths.detail(item.id)}
                  className="font-medium text-heading underline-offset-4 hover:underline"
                >
                  {item.name}
                </Link>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" className="capitalize">
                    {item.itemType}
                  </Badge>
                  <Badge variant={item.status === 'active' ? 'default' : 'secondary'}>
                    {statusLabel(item.status)}
                  </Badge>
                  {item.sku ? (
                    <span className="text-xs text-muted-foreground">SKU: {item.sku}</span>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            {total === 0 ? 'No records' : `Page ${page} of ${pageCount} · ${total} records`}
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => goToPage(page - 1)}
              disabled={page <= 1}
              aria-label="Previous page"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => goToPage(page + 1)}
              disabled={page >= pageCount}
              aria-label="Next page"
            >
              Next
              <ChevronRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </>
    );
  }

  if (!tenantId || !companyId) {
    return (
      <PageContainer>
        <LoadingState message="Loading company context…" />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="space-y-6">
      <PageHeader
        title="Items & Services"
        description="Manage the goods and services available to your business."
        breadcrumbs={[{ label: 'Items & Services' }]}
        actions={
          <>
            <Link to={PATHS.appItemSettings} className={buttonVariants({ variant: 'outline' })}>
              Categories & units
            </Link>
            <Link to={PATHS.appItemNew} className={buttonVariants()}>
              <Plus className="mr-2 size-4" aria-hidden="true" />
              Add item or service
            </Link>
          </>
        }
      />
      <form
        onSubmit={submitSearch}
        className="grid gap-3 rounded-xl border border-border p-4 md:grid-cols-[minmax(12rem,1fr)_12rem_12rem_12rem_auto] md:items-end"
      >
        <div className="space-y-2">
          <Label htmlFor="catalogue-search">Search</Label>
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="catalogue-search"
              key={search}
              name="search"
              type="search"
              defaultValue={search}
              className="pl-9"
              placeholder="Name or SKU"
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="catalogue-type">Type</Label>
          <select
            id="catalogue-type"
            className={selectClassName}
            value={itemType}
            onChange={(event) => updateFilter('item_type', event.target.value)}
          >
            <option value="all">All types</option>
            {ITEM_TYPES.map((type) => (
              <option key={type} value={type}>
                {type === 'goods' ? 'Goods' : 'Services'}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="catalogue-status">Status</Label>
          <select
            id="catalogue-status"
            className={selectClassName}
            value={status}
            onChange={(event) => updateFilter('status', event.target.value)}
          >
            <option value="all">All statuses</option>
            {ITEM_STATUSES.map((value) => (
              <option key={value} value={value}>
                {statusLabel(value)}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="catalogue-category">Category</Label>
          <select
            id="catalogue-category"
            className={selectClassName}
            value={categoryId}
            onChange={(event) => updateFilter('category_id', event.target.value)}
            disabled={categories.isPending || categories.isError}
          >
            <option value="">All categories</option>
            {(categories.data ?? [])
              .filter((category) => category.status === 'active')
              .map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
          </select>
          {categories.isError ? (
            <p role="alert" className="text-xs text-destructive">
              Categories could not be loaded.
            </p>
          ) : null}
        </div>
        <Button type="submit">Search</Button>
      </form>
      {content}
    </PageContainer>
  );
}

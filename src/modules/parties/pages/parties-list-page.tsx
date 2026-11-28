import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, Plus, Users } from 'lucide-react';
import { PageContainer } from '@/components/shared/page-container/page-container';
import { PageHeader } from '@/components/shared/page-header/page-header';
import { PageSection } from '@/components/shared/page-section/page-section';
import { EmptyState } from '@/components/shared/empty-state/empty-state';
import { ErrorState } from '@/components/shared/error-state/error-state';
import { AccessDeniedState } from '@/components/shared/access-denied-state/access-denied-state';
import { LoadingState } from '@/components/shared/loading-state/loading-state';
import { Button, buttonVariants } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { useAuth } from '@/modules/auth/hooks/use-auth';
import { useWorkspaceSetup } from '@/modules/workspaces/hooks/use-workspace-setup';
import { useParties } from '@/modules/parties/hooks/use-parties';
import { PartyStatusBadge } from '@/modules/parties/components/party-status-badge';
import { isApiError } from '@/services/api';
import { PATHS, partyPaths } from '@/app/router/paths';
import {
  PARTY_KIND_LABELS,
  PARTY_ROLE_FILTERS,
  PARTY_ROLE_FILTER_LABELS,
  PARTY_STATUSES,
  PARTY_STATUS_LABELS,
  type Party,
  type PartyRoleFilter,
  type PartyStatus,
} from '@/modules/parties/types/party.types';

const PAGE_SIZE = 20;
const selectClassName =
  'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';

function readRole(value: string | null): PartyRoleFilter {
  return PARTY_ROLE_FILTERS.includes(value as PartyRoleFilter)
    ? (value as PartyRoleFilter)
    : 'customers';
}

function readStatus(value: string | null): PartyStatus | 'all' {
  if (value === 'all') return 'all';
  return PARTY_STATUSES.includes(value as PartyStatus) ? (value as PartyStatus) : 'active';
}

function readPage(value: string | null): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

function ContactDetails({ party }: { party: Party }) {
  if (!party.email && !party.phone) {
    return <span className="text-muted-foreground">Not provided</span>;
  }
  return (
    <div className="space-y-0.5">
      {party.email ? <p className="break-all">{party.email}</p> : null}
      {party.phone ? <p className="text-xs text-muted-foreground">{party.phone}</p> : null}
    </div>
  );
}

function PartyName({ party }: { party: Party }) {
  return (
    <div className="min-w-0">
      <Link
        to={partyPaths.detail(party.id)}
        className="font-medium text-heading underline-offset-4 hover:underline"
      >
        {party.displayName}
      </Link>
      {party.legalName && party.legalName !== party.displayName ? (
        <p className="truncate text-xs text-muted-foreground">{party.legalName}</p>
      ) : null}
    </div>
  );
}

export function PartiesListPage() {
  useDocumentTitle('Parties');
  const { user } = useAuth();
  const setup = useWorkspaceSetup(user?.id);
  const tenantId = setup.workspace?.id ?? null;
  const companyId = setup.company?.id ?? null;
  const [searchParams, setSearchParams] = useSearchParams();

  const role = readRole(searchParams.get('role'));
  const status = readStatus(searchParams.get('status'));
  const page = readPage(searchParams.get('page'));

  const query = useParties(tenantId, companyId, {
    role,
    status,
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

  function updateFilter(key: 'role' | 'status', value: string) {
    const next = new URLSearchParams(searchParams);
    next.set(key, value);
    next.delete('page');
    setSearchParams(next, { replace: true });
  }

  function goToPage(nextPage: number) {
    const next = new URLSearchParams(searchParams);
    if (nextPage === 1) next.delete('page');
    else next.set('page', String(nextPage));
    setSearchParams(next);
  }

  const resetFilters = () => {
    const next = new URLSearchParams();
    next.set('role', role);
    setSearchParams(next, { replace: true });
  };

  const isFiltered = status !== 'active';
  const selectedRoleLabel = PARTY_ROLE_FILTER_LABELS[role].toLowerCase();
  const statusDescription =
    status === 'all' ? 'all statuses' : PARTY_STATUS_LABELS[status].toLowerCase();

  let content;
  if (query.isPending) {
    content = <LoadingState variant="skeleton" message="Loading parties…" />;
  } else if (query.isError) {
    content =
      isApiError(query.error) && query.error.status === 403 ? (
        <AccessDeniedState description="You don’t have permission to view parties in this company. Ask a workspace administrator for party access." />
      ) : (
        <ErrorState
          title="We couldn’t load parties"
          description={
            isApiError(query.error) ? query.error.message : 'Check your connection and try again.'
          }
          onRetry={() => void query.refetch()}
        />
      );
  } else if (pageOutOfRange) {
    content = <LoadingState message="Loading page…" />;
  } else if (query.data.parties.length === 0) {
    content = (
      <EmptyState
        icon={Users}
        title={
          isFiltered
            ? `No ${statusDescription} ${selectedRoleLabel}`
            : `No ${selectedRoleLabel} yet`
        }
        description={
          isFiltered
            ? 'No parties match this status and role. Reset the filter or choose another role.'
            : `Add your first ${role === 'suppliers' ? 'supplier' : 'party'} to start keeping contact and tax details in one place.`
        }
        action={
          isFiltered ? (
            <Button type="button" variant="outline" onClick={resetFilters}>
              Reset status filter
            </Button>
          ) : (
            <Link to={PATHS.appPartyNew} className={buttonVariants()}>
              <Plus className="mr-2 size-4" aria-hidden="true" />
              Add party
            </Link>
          )
        }
      />
    );
  } else {
    content = (
      <div className="space-y-4">
        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          <table className="hidden w-full text-sm md:table">
            <thead>
              <tr className="border-b border-border bg-muted/50 text-left">
                <th className="px-4 py-3 font-medium text-muted-foreground">Party</th>
                <th className="px-4 py-3 font-medium text-muted-foreground">Code</th>
                <th className="px-4 py-3 font-medium text-muted-foreground">Type</th>
                <th className="px-4 py-3 font-medium text-muted-foreground">Contact</th>
                <th className="px-4 py-3 font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {query.data.parties.map((party) => (
                <tr key={party.id} className="hover:bg-muted/30">
                  <td className="max-w-80 px-4 py-3">
                    <PartyName party={party} />
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{party.partyCode ?? '—'}</td>
                  <td className="px-4 py-3">
                    <Badge variant="secondary">{PARTY_KIND_LABELS[party.kind]}</Badge>
                  </td>
                  <td className="max-w-64 px-4 py-3">
                    <ContactDetails party={party} />
                  </td>
                  <td className="px-4 py-3">
                    <PartyStatusBadge status={party.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <ul className="divide-y divide-border md:hidden">
            {query.data.parties.map((party) => (
              <li key={party.id}>
                <Link
                  to={partyPaths.detail(party.id)}
                  className="flex items-start gap-3 p-4 no-underline hover:bg-muted/30"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate font-medium text-heading">{party.displayName}</span>
                      <PartyStatusBadge status={party.status} />
                    </div>
                    {party.legalName && party.legalName !== party.displayName ? (
                      <p className="truncate text-xs text-muted-foreground">{party.legalName}</p>
                    ) : null}
                    <p className="text-xs text-muted-foreground">
                      {PARTY_KIND_LABELS[party.kind]}
                      {party.partyCode ? ` · ${party.partyCode}` : ''}
                    </p>
                    <ContactDetails party={party} />
                  </div>
                  <ChevronRight
                    className="mt-1 size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {total} {total === 1 ? 'party' : 'parties'} · Page {page} of {pageCount}
            {query.isFetching ? <span className="ml-2 text-xs">Refreshing…</span> : null}
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => goToPage(page - 1)}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= pageCount}
              onClick={() => goToPage(page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <PageContainer className="space-y-6">
      <PageHeader
        title="Parties"
        description="Customers and suppliers for this company, with their verified contact and tax details."
        actions={
          <Link to={PATHS.appPartyNew} className={buttonVariants()}>
            <Plus className="mr-2 size-4" aria-hidden="true" />
            Add party
          </Link>
        }
      />

      <PageSection>
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-medium text-heading">Party role</p>
              <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Party role">
                {PARTY_ROLE_FILTERS.map((value) => (
                  <Button
                    key={value}
                    type="button"
                    size="sm"
                    variant={role === value ? 'default' : 'outline'}
                    aria-pressed={role === value}
                    onClick={() => updateFilter('role', value)}
                  >
                    {PARTY_ROLE_FILTER_LABELS[value]}
                  </Button>
                ))}
              </div>
            </div>
            <div className="w-full space-y-1 sm:w-48">
              <Label htmlFor="party-status-filter">Status</Label>
              <select
                id="party-status-filter"
                className={selectClassName}
                value={status}
                onChange={(event) => updateFilter('status', event.target.value)}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="archived">Archived</option>
                <option value="all">All statuses</option>
              </select>
            </div>
          </div>
          {content}
        </div>
      </PageSection>
    </PageContainer>
  );
}

import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Archive, ArrowLeft, Loader2, RotateCcw, Users } from 'lucide-react';
import { toast } from 'sonner';
import { PageContainer } from '@/components/shared/page-container/page-container';
import { PageHeader } from '@/components/shared/page-header/page-header';
import { PageSection } from '@/components/shared/page-section/page-section';
import { LoadingState } from '@/components/shared/loading-state/loading-state';
import { ErrorState } from '@/components/shared/error-state/error-state';
import { AccessDeniedState } from '@/components/shared/access-denied-state/access-denied-state';
import { EmptyState } from '@/components/shared/empty-state/empty-state';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { PATHS, partyPaths } from '@/app/router/paths';
import { formatDate } from '@/lib/formatters';
import { isApiError } from '@/services/api';
import { useAuth } from '@/modules/auth/hooks/use-auth';
import { useWorkspaceSetup } from '@/modules/workspaces/hooks/use-workspace-setup';
import { useArchiveParty, useParty, useReactivateParty } from '@/modules/parties/hooks/use-parties';
import { PartyStatusBadge } from '@/modules/parties/components/party-status-badge';
import { ArchivePartyDialog } from '@/modules/parties/components/archive-party-dialog';
import { getFormErrorMessage } from '@/modules/auth/lib/field-errors';
import { PARTY_KIND_LABELS, type Party } from '@/modules/parties/types/party.types';

function DetailRow({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="space-y-1">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className={value ? 'text-sm text-foreground' : 'text-sm text-muted-foreground'}>
        {value || 'Not provided'}
      </dd>
    </div>
  );
}

function PartyOverview({ party }: { party: Party }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardContent className="p-5">
          <h2 className="text-base font-semibold text-heading">Business details</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <DetailRow label="Legal name" value={party.legalName} />
            <DetailRow label="Party code" value={party.partyCode} />
            <DetailRow label="Party type" value={PARTY_KIND_LABELS[party.kind]} />
            <DetailRow
              label="Status"
              value={
                party.status === 'active'
                  ? 'Active'
                  : party.status === 'inactive'
                    ? 'Inactive'
                    : 'Archived'
              }
            />
            <DetailRow label="Created" value={formatDate(party.createdAt)} />
            <DetailRow label="Last updated" value={formatDate(party.updatedAt)} />
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5">
          <h2 className="text-base font-semibold text-heading">Contact and tax</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <DetailRow label="Email" value={party.email} />
            <DetailRow label="Phone" value={party.phone} />
            <DetailRow label="PAN" value={party.pan} />
          </dl>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardContent className="p-5">
          <h2 className="text-base font-semibold text-heading">Notes</h2>
          <p className="mt-2 whitespace-pre-wrap text-sm text-foreground">
            {party.notes || 'No notes have been added.'}
          </p>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardContent className="space-y-1 p-5">
          <h2 className="text-base font-semibold text-heading">Role and address coverage</h2>
          <p className="text-sm text-muted-foreground">
            Customer/supplier assignments, addresses and tax registrations are accepted when a party
            is created, but the current party API does not return them on this page. They are not
            inferred or fabricated here.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export function PartyDetailPage() {
  const { partyId } = useParams<{ partyId: string }>();
  const { user } = useAuth();
  const setup = useWorkspaceSetup(user?.id);
  const tenantId = setup.workspace?.id ?? null;
  const companyId = setup.company?.id ?? null;
  const query = useParty(tenantId, companyId, partyId ?? null);
  const party = query.data ?? null;
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const archive = useArchiveParty(tenantId ?? '', companyId ?? '', partyId ?? '');
  const reactivate = useReactivateParty(tenantId ?? '', companyId ?? '', partyId ?? '');

  useDocumentTitle(party?.displayName ?? 'Party');

  if (!tenantId || !companyId || !partyId) {
    return (
      <PageContainer>
        <LoadingState message="Loading party…" />
      </PageContainer>
    );
  }

  if (query.isPending) {
    return (
      <PageContainer className="space-y-6">
        <LoadingState variant="skeleton" message="Loading party…" />
      </PageContainer>
    );
  }

  if (query.isError) {
    if (isApiError(query.error) && query.error.status === 404) {
      return (
        <PageContainer className="space-y-6">
          <EmptyState
            icon={Users}
            title="Party not found"
            description="This party does not exist, or it is not available in the current workspace."
            action={
              <Link to={PATHS.appParties} className={buttonVariants({ variant: 'outline' })}>
                Back to parties
              </Link>
            }
          />
        </PageContainer>
      );
    }
    if (isApiError(query.error) && query.error.status === 403) {
      return (
        <PageContainer className="space-y-6">
          <AccessDeniedState description="You don’t have permission to view this party." />
        </PageContainer>
      );
    }
    return (
      <PageContainer className="space-y-6">
        <ErrorState
          title="We couldn’t load this party"
          description={
            isApiError(query.error) ? query.error.message : 'Check your connection and try again.'
          }
          onRetry={() => void query.refetch()}
        />
      </PageContainer>
    );
  }

  if (!party) {
    return (
      <PageContainer>
        <EmptyState icon={Users} title="Party not found" />
      </PageContainer>
    );
  }

  const handleArchive = async () => {
    setActionError(null);
    try {
      await archive.mutateAsync(party.rowVersion);
      toast.success(`${party.displayName} was archived.`);
      setArchiveOpen(false);
    } catch (error) {
      setActionError(getFormErrorMessage(error));
    }
  };

  const handleReactivate = async () => {
    setActionError(null);
    try {
      await reactivate.mutateAsync(party.rowVersion);
      toast.success(`${party.displayName} was restored.`);
    } catch (error) {
      setActionError(getFormErrorMessage(error));
    }
  };

  return (
    <PageContainer className="space-y-6">
      <Link
        to={PATHS.appParties}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground no-underline hover:text-foreground sm:hidden"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to parties
      </Link>

      <PageHeader
        title={party.displayName}
        description={PARTY_KIND_LABELS[party.kind]}
        breadcrumbs={[{ label: 'Parties', to: PATHS.appParties }, { label: party.displayName }]}
        secondaryActions={<PartyStatusBadge status={party.status} />}
        actions={
          <>
            {party.status !== 'archived' ? (
              <>
                <Link
                  to={partyPaths.edit(party.id)}
                  className={buttonVariants({ variant: 'outline' })}
                >
                  Edit party
                </Link>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setActionError(null);
                    setArchiveOpen(true);
                  }}
                >
                  <Archive className="mr-2 size-4" aria-hidden="true" />
                  Archive
                </Button>
              </>
            ) : (
              <Button
                type="button"
                variant="outline"
                disabled={reactivate.isPending}
                onClick={() => void handleReactivate()}
              >
                {reactivate.isPending ? (
                  <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <RotateCcw className="mr-2 size-4" aria-hidden="true" />
                )}
                Restore party
              </Button>
            )}
          </>
        }
      />

      {actionError ? (
        <div
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive-muted px-3 py-2 text-sm text-destructive"
        >
          {actionError}
        </div>
      ) : null}

      <PageSection title="Party overview">
        <PartyOverview party={party} />
      </PageSection>

      <ArchivePartyDialog
        open={archiveOpen}
        onOpenChange={setArchiveOpen}
        partyName={party.displayName}
        pending={archive.isPending}
        error={actionError}
        onConfirm={() => void handleArchive()}
      />
    </PageContainer>
  );
}

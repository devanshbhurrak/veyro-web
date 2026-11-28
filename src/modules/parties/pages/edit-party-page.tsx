import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageContainer } from '@/components/shared/page-container/page-container';
import { PageHeader } from '@/components/shared/page-header/page-header';
import { LoadingState } from '@/components/shared/loading-state/loading-state';
import { ErrorState } from '@/components/shared/error-state/error-state';
import { AccessDeniedState } from '@/components/shared/access-denied-state/access-denied-state';
import { EmptyState } from '@/components/shared/empty-state/empty-state';
import { ConfirmDialog } from '@/components/shared/confirm-dialog/confirm-dialog';
import { Button, buttonVariants } from '@/components/ui/button';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { useZodForm } from '@/lib/use-zod-form';
import { PATHS, partyPaths } from '@/app/router/paths';
import { isApiError } from '@/services/api';
import { AuthAlert } from '@/modules/auth/components/auth-alert';
import { applyServerFieldErrors, getFormErrorMessage } from '@/modules/auth/lib/field-errors';
import { useAuth } from '@/modules/auth/hooks/use-auth';
import { useWorkspaceSetup } from '@/modules/workspaces/hooks/use-workspace-setup';
import { useParty, useUpdateParty } from '@/modules/parties/hooks/use-parties';
import { PartyFormFields } from '@/modules/parties/components/party-form-fields';
import {
  PARTY_FORM_DEFAULTS,
  partyFormSchema,
  type PartyFormData,
} from '@/modules/parties/schemas/party.schema';
import { buildUpdatePayload, partyToFormValues } from '@/modules/parties/lib/party-form';

const KNOWN_FIELDS: (keyof PartyFormData)[] = [
  'display_name',
  'legal_name',
  'party_kind',
  'party_code',
  'email',
  'phone_e164',
  'pan',
  'notes',
  'status',
  'customer',
  'supplier',
];

export function EditPartyPage() {
  const { partyId } = useParams<{ partyId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const setup = useWorkspaceSetup(user?.id);
  const tenantId = setup.workspace?.id ?? null;
  const companyId = setup.company?.id ?? null;
  const query = useParty(tenantId, companyId, partyId ?? null);
  const party = query.data ?? null;
  const update = useUpdateParty(tenantId ?? '', companyId ?? '', partyId ?? '');
  const [formError, setFormError] = useState<string | null>(null);
  const [discardOpen, setDiscardOpen] = useState(false);

  useDocumentTitle(party ? `Edit ${party.displayName}` : 'Edit party');
  const initializedPartyId = useRef<string | null>(null);
  const [baselineRowVersion, setBaselineRowVersion] = useState<number | null>(null);

  const form = useZodForm<PartyFormData>(partyFormSchema, {
    defaultValues: PARTY_FORM_DEFAULTS,
    mode: 'onBlur',
  });
  const {
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = form;

  useEffect(() => {
    if (!party || initializedPartyId.current === party.id) return;
    initializedPartyId.current = party.id;
    setBaselineRowVersion(party.rowVersion);
    reset(partyToFormValues(party));
  }, [party, reset]);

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
          <AccessDeniedState description="You don’t have permission to edit this party." />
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
        <EmptyState title="Party not found" />
      </PageContainer>
    );
  }

  if (party.status === 'archived') {
    return (
      <PageContainer className="space-y-6">
        <EmptyState
          title="This party is archived"
          description="Restore the party from its detail page before editing it."
          action={
            <Link
              to={partyPaths.detail(party.id)}
              className={buttonVariants({ variant: 'outline' })}
            >
              View archived party
            </Link>
          }
        />
      </PageContainer>
    );
  }

  const pending = isSubmitting || update.isPending;
  const currentParty = party;

  async function onSubmit(values: PartyFormData) {
    setFormError(null);
    if (!values.email?.trim() && currentParty.email) {
      const message = 'An existing email cannot be removed. Enter a replacement address.';
      setError('email', { type: 'validate', message });
      setFormError(message);
      return;
    }

    try {
      // Use the version captured when the form was loaded. If the record was
      // refreshed while the form was open, this produces a conflict instead of
      // overwriting values the user never saw.
      await update.mutateAsync(
        buildUpdatePayload(values, baselineRowVersion ?? currentParty.rowVersion)
      );
      toast.success(`${values.display_name.trim()} was updated.`);
      navigate(partyPaths.detail(currentParty.id), { replace: true });
    } catch (error) {
      const unmapped = applyServerFieldErrors(error, setError, KNOWN_FIELDS);
      setFormError(unmapped[0] ?? getFormErrorMessage(error));
    }
  }

  function requestCancel() {
    if (isDirty) setDiscardOpen(true);
    else navigate(partyPaths.detail(currentParty.id));
  }

  return (
    <PageContainer className="space-y-6">
      <Link
        to={partyPaths.detail(party.id)}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground no-underline hover:text-foreground sm:hidden"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to party
      </Link>

      <PageHeader
        title="Edit party"
        description={party.displayName}
        breadcrumbs={[
          { label: 'Parties', to: PATHS.appParties },
          { label: party.displayName, to: partyPaths.detail(party.id) },
          { label: 'Edit' },
        ]}
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
        {formError ? <AuthAlert>{formError}</AuthAlert> : null}
        {Object.keys(errors).length > 0 && !formError ? (
          <AuthAlert>Check the highlighted fields and try again.</AuthAlert>
        ) : null}

        <PartyFormFields form={form} mode="edit" />

        <div className="flex flex-col-reverse gap-2 border-t border-border pt-5 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={requestCancel} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" /> : null}
            Save changes
          </Button>
        </div>
        <p className="sr-only" role="status" aria-live="polite">
          {pending ? 'Saving party…' : ''}
        </p>
      </form>

      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title="Discard your changes?"
        description="Your edits have not been saved."
        confirmLabel="Discard"
        destructive
        onConfirm={() => navigate(partyPaths.detail(party.id))}
      />
    </PageContainer>
  );
}

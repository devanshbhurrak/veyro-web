import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageContainer } from '@/components/shared/page-container/page-container';
import { PageHeader } from '@/components/shared/page-header/page-header';
import { LoadingState } from '@/components/shared/loading-state/loading-state';
import { ConfirmDialog } from '@/components/shared/confirm-dialog/confirm-dialog';
import { Button } from '@/components/ui/button';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { useZodForm } from '@/lib/use-zod-form';
import { PATHS, partyPaths } from '@/app/router/paths';
import { AuthAlert } from '@/modules/auth/components/auth-alert';
import { applyServerFieldErrors, getFormErrorMessage } from '@/modules/auth/lib/field-errors';
import { useAuth } from '@/modules/auth/hooks/use-auth';
import { useWorkspaceSetup } from '@/modules/workspaces/hooks/use-workspace-setup';
import { useCreateParty } from '@/modules/parties/hooks/use-parties';
import { PartyFormFields } from '@/modules/parties/components/party-form-fields';
import {
  PARTY_FORM_DEFAULTS,
  hasPartyRole,
  partyFormSchema,
  type PartyFormData,
} from '@/modules/parties/schemas/party.schema';
import { buildCreatePayload } from '@/modules/parties/lib/party-form';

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

export function CreatePartyPage() {
  useDocumentTitle('Add party');
  const navigate = useNavigate();
  const { user } = useAuth();
  const setup = useWorkspaceSetup(user?.id);
  const tenantId = setup.workspace?.id ?? null;
  const companyId = setup.company?.id ?? null;
  const create = useCreateParty(tenantId ?? '', companyId ?? '');
  const [formError, setFormError] = useState<string | null>(null);
  const [discardOpen, setDiscardOpen] = useState(false);

  const form = useZodForm<PartyFormData>(partyFormSchema, {
    defaultValues: PARTY_FORM_DEFAULTS,
    mode: 'onBlur',
  });
  const {
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = form;

  if (!tenantId || !companyId) {
    return (
      <PageContainer>
        <LoadingState message="Loading company context…" />
      </PageContainer>
    );
  }

  const pending = isSubmitting || create.isPending;

  async function onSubmit(values: PartyFormData) {
    setFormError(null);
    if (!hasPartyRole(values)) {
      setError('customer', {
        type: 'validate',
        message: 'Select at least one role: customer, supplier, or both.',
      });
      return;
    }

    try {
      const party = await create.mutateAsync(buildCreatePayload(values));
      toast.success(`${party.displayName} was added.`);
      navigate(partyPaths.detail(party.id), { replace: true });
    } catch (error) {
      const unmapped = applyServerFieldErrors(error, setError, KNOWN_FIELDS);
      setFormError(unmapped[0] ?? getFormErrorMessage(error));
    }
  }

  function requestCancel() {
    if (isDirty) setDiscardOpen(true);
    else navigate(PATHS.appParties);
  }

  return (
    <PageContainer className="space-y-6">
      <PageHeader
        title="Add party"
        description="Create one customer, supplier, or a party that acts as both."
        breadcrumbs={[{ label: 'Parties', to: PATHS.appParties }, { label: 'Add party' }]}
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
        {formError ? <AuthAlert>{formError}</AuthAlert> : null}
        {Object.keys(errors).length > 0 && !formError ? (
          <AuthAlert>Check the highlighted fields and try again.</AuthAlert>
        ) : null}

        <PartyFormFields form={form} mode="create" />

        <div className="flex flex-col-reverse gap-2 border-t border-border pt-5 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={requestCancel} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" /> : null}
            Add party
          </Button>
        </div>
        <p className="sr-only" role="status" aria-live="polite">
          {pending ? 'Adding party…' : ''}
        </p>
      </form>

      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title="Discard this party?"
        description="The details you entered have not been saved."
        confirmLabel="Discard"
        destructive
        onConfirm={() => navigate(PATHS.appParties)}
      />
    </PageContainer>
  );
}

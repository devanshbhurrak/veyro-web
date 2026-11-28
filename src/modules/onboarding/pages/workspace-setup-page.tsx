import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PATHS } from '@/app/router/paths';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { AuthAlert } from '@/modules/auth/components/auth-alert';
import { TextField } from '@/modules/auth/components/text-field';
import { useAuth } from '@/modules/auth/hooks/use-auth';
import { applyServerFieldErrors, getFormErrorMessage } from '@/modules/auth/lib/field-errors';
import { useCreateWorkspace } from '@/modules/onboarding/hooks/use-onboarding';
import { OnboardingLayout } from '@/modules/onboarding/components/onboarding-layout';
import { OnboardingNavigation } from '@/modules/onboarding/components/onboarding-navigation';
import {
  workspaceSchema,
  type WorkspaceFormData,
} from '@/modules/onboarding/schemas/workspace.schema';
import { useWorkspaceSetup } from '@/modules/workspaces/hooks/use-workspace-setup';
import { newIdempotencyKey } from '@/lib/idempotency';

export function WorkspaceSetupPage() {
  useDocumentTitle('Create your workspace');
  const navigate = useNavigate();
  const { user } = useAuth();
  const setup = useWorkspaceSetup(user?.id);
  const createWorkspace = useCreateWorkspace();
  const [formError, setFormError] = useState<string | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<WorkspaceFormData>({
    resolver: zodResolver(workspaceSchema),
    defaultValues: { name: '', slug: '' },
  });

  const isPending = isSubmitting || createWorkspace.isPending;

  async function onSubmit(values: WorkspaceFormData) {
    setFormError(null);
    const key = idempotencyKey ?? newIdempotencyKey();
    if (!idempotencyKey) setIdempotencyKey(key);
    try {
      await createWorkspace.mutateAsync({
        idempotencyKey: key,
        values: {
          name: values.name.trim(),
          ...(values.slug.trim() ? { slug: values.slug.trim() } : {}),
        },
      });
      setIdempotencyKey(null);
      navigate(PATHS.appOnboardingCompany, { replace: true });
    } catch (error) {
      const unmapped = applyServerFieldErrors(error, setError, ['name', 'slug']);
      setFormError(unmapped[0] ?? getFormErrorMessage(error));
      // A lost response may still have created the workspace. Re-read backend
      // state instead of silently repeating this non-idempotent operation.
      await setup.refetch();
    }
  }

  return (
    <OnboardingLayout
      currentStep={0}
      title="Create your workspace"
      description={
        user?.email
          ? `Signed in as ${user.email}. A workspace holds your company's data, team and settings.`
          : 'A workspace holds your company’s data, team and settings.'
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
        {formError ? <AuthAlert>{formError}</AuthAlert> : null}

        <div className="space-y-4">
          <TextField
            id="workspace-name"
            label="Workspace name"
            autoFocus
            placeholder="Asha Traders"
            description="Use your business name or the name your team recognises."
            error={errors.name?.message}
            {...register('name')}
          />
          <TextField
            id="workspace-slug"
            label="Workspace URL name (optional)"
            placeholder="asha-traders"
            description="Lowercase letters, digits and hyphens. Leave blank to generate one from the name."
            error={errors.slug?.message}
            {...register('slug')}
          />
        </div>

        <OnboardingNavigation
          submit
          continueLabel="Create workspace"
          isSubmitting={isPending}
          disabled={isPending}
        />
      </form>

      {isPending ? (
        <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground" role="status">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Creating your workspace…
        </p>
      ) : null}

      <div className="mt-6 border-t border-border pt-4">
        <Button
          type="button"
          variant="link"
          className="h-auto p-0 text-sm"
          onClick={() => void setup.refetch()}
          disabled={setup.isFetching}
        >
          Already created it? Check again
        </Button>
      </div>
    </OnboardingLayout>
  );
}

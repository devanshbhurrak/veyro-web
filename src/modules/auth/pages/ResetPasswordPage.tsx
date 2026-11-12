import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { AuthAlert } from '@/modules/auth/components/auth-alert';
import { AuthCard } from '@/modules/auth/components/auth-card';
import { PasswordField } from '@/modules/auth/components/password-field';
import { useResetPassword } from '@/modules/auth/hooks/use-auth';
import { applyServerFieldErrors, getFormErrorMessage } from '@/modules/auth/lib/field-errors';
import {
  PASSWORD_MIN_LENGTH,
  resetPasswordSchema,
  type ResetPasswordFormData,
} from '@/modules/auth/schemas/auth.schemas';
import { useDocumentTitle } from '@/hooks/use-document-title';

export function ResetPasswordPage() {
  useDocumentTitle('Choose a new password');
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const resetMutation = useResetPassword();
  const [formError, setFormError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    if (!token) return;
    setFormError(null);
    try {
      await resetMutation.mutateAsync({ token, password: values.password });
      setCompleted(true);
      toast.success('Password updated. Sign in with your new password.');
    } catch (error) {
      const unmapped = applyServerFieldErrors(error, setError, ['password']);
      setFormError(unmapped[0] ?? getFormErrorMessage(error));
    }
  });

  if (!token) {
    return (
      <AuthCard
        title="Invalid reset link"
        description="This password reset link is missing or incomplete."
        footer={
          <>
            Need a new link?{' '}
            <Link to="/forgot-password" className="font-medium">
              Request another
            </Link>
          </>
        }
      >
        <AuthAlert variant="info">
          Password reset links expire quickly. Request a new one to continue.
        </AuthAlert>
      </AuthCard>
    );
  }

  if (completed) {
    return (
      <AuthCard
        title="Password updated"
        description="All existing sessions have been signed out."
        footer={
          <Link to="/login" className="font-medium">
            Sign in with your new password
          </Link>
        }
      >
        <div className="space-y-4 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-success/10 text-success">
            <CheckCircle2 className="size-6" aria-hidden="true" />
          </div>
          <p className="text-sm text-muted-foreground">
            Your password has been changed successfully.
          </p>
          <Link to="/login" className={buttonVariants({ className: 'w-full no-underline' })}>
            Continue to sign in
          </Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Choose a new password"
      description="Use a strong password you haven’t used before."
      footer={
        <>
          Back to{' '}
          <Link to="/login" className="font-medium">
            sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {formError ? <AuthAlert>{formError}</AuthAlert> : null}

        <PasswordField
          id="password"
          label="New password"
          autoComplete="new-password"
          autoFocus
          description={`At least ${PASSWORD_MIN_LENGTH} characters, including a letter and a number.`}
          error={errors.password?.message}
          {...register('password')}
        />

        <PasswordField
          id="confirmPassword"
          label="Confirm new password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <Button
          type="submit"
          className="w-full"
          disabled={isSubmitting || resetMutation.isPending}
          aria-busy={isSubmitting || resetMutation.isPending}
        >
          {resetMutation.isPending ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
              Updating password…
            </>
          ) : (
            'Update password'
          )}
        </Button>
      </form>
    </AuthCard>
  );
}

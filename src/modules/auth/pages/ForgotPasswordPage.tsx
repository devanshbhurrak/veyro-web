import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { Loader2, MailCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AuthAlert } from '@/modules/auth/components/auth-alert';
import { AuthCard } from '@/modules/auth/components/auth-card';
import { TextField } from '@/modules/auth/components/text-field';
import { useForgotPassword } from '@/modules/auth/hooks/use-auth';
import { applyServerFieldErrors, getFormErrorMessage } from '@/modules/auth/lib/field-errors';
import {
  forgotPasswordSchema,
  type ForgotPasswordFormData,
} from '@/modules/auth/schemas/auth.schemas';
import { useDocumentTitle } from '@/hooks/use-document-title';

export function ForgotPasswordPage() {
  useDocumentTitle('Reset your password');
  const forgotMutation = useForgotPassword();
  const [formError, setFormError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await forgotMutation.mutateAsync(values);
      setSentTo(values.email);
    } catch (error) {
      const unmapped = applyServerFieldErrors(error, setError, ['email']);
      setFormError(unmapped[0] ?? getFormErrorMessage(error));
    }
  });

  if (sentTo) {
    return (
      <AuthCard
        title="Check your email"
        description="Password reset instructions are on their way."
        footer={
          <>
            Remembered it?{' '}
            <Link to="/login" className="font-medium">
              Back to sign in
            </Link>
          </>
        }
      >
        <div className="space-y-4 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
            <MailCheck className="size-6" aria-hidden="true" />
          </div>
          <p className="text-sm text-muted-foreground">
            If an account exists for <span className="font-medium text-foreground">{sentTo}</span>,
            we’ve sent a link to reset your password. The link expires shortly for your security.
          </p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Reset your password"
      description="Enter your email and we’ll send you a reset link."
      footer={
        <>
          Remembered it?{' '}
          <Link to="/login" className="font-medium">
            Back to sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {formError ? <AuthAlert>{formError}</AuthAlert> : null}

        <TextField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          autoFocus
          placeholder="you@company.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <Button
          type="submit"
          className="w-full"
          disabled={isSubmitting || forgotMutation.isPending}
          aria-busy={isSubmitting || forgotMutation.isPending}
        >
          {forgotMutation.isPending ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
              Sending…
            </>
          ) : (
            'Send reset link'
          )}
        </Button>
      </form>
    </AuthCard>
  );
}

import { useEffect, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Loader2, MailWarning } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AuthAlert } from '@/modules/auth/components/auth-alert';
import { AuthCard } from '@/modules/auth/components/auth-card';
import { TextField } from '@/modules/auth/components/text-field';
import { useResendVerification, useVerifyEmail } from '@/modules/auth/hooks/use-auth';
import { applyServerFieldErrors, getFormErrorMessage } from '@/modules/auth/lib/field-errors';
import {
  resendVerificationSchema,
  type ResendVerificationFormData,
} from '@/modules/auth/schemas/auth.schemas';
import { useDocumentTitle } from '@/hooks/use-document-title';

export function VerifyEmailPage() {
  useDocumentTitle('Verify your email');
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const emailParam = searchParams.get('email') ?? '';
  const verifyMutation = useVerifyEmail();
  const resendMutation = useResendVerification();
  const started = useRef(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [resendError, setResendError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResendVerificationFormData>({
    resolver: zodResolver(resendVerificationSchema),
    defaultValues: { email: emailParam },
  });

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;
    verifyMutation.mutate(token);
  }, [token, verifyMutation]);

  const onResend = handleSubmit(async (values) => {
    setResendError(null);
    setResendMessage(null);
    try {
      const result = await resendMutation.mutateAsync(values);
      setResendMessage(
        result?.message ??
          'If the account exists and requires verification, an email has been sent.'
      );
    } catch (error) {
      const unmapped = applyServerFieldErrors(error, setError, ['email']);
      setResendError(unmapped[0] ?? getFormErrorMessage(error));
    }
  });

  const isVerifying = Boolean(token) && !verifyMutation.isSuccess && !verifyMutation.isError;

  function renderVerificationState() {
    if (!token) return null;

    if (isVerifying) {
      return (
        <div className="flex flex-col items-center gap-3 py-2 text-center" role="status">
          <Loader2 className="size-6 animate-spin text-brand-600" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">Verifying your email address…</p>
        </div>
      );
    }

    if (verifyMutation.isSuccess) {
      return (
        <div className="space-y-4 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-success/10 text-success">
            <CheckCircle2 className="size-6" aria-hidden="true" />
          </div>
          <p className="text-sm text-muted-foreground">
            Your email address is verified. You can now sign in.
          </p>
          <Link to="/login" className="inline-block font-medium">
            Continue to sign in
          </Link>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-destructive-muted text-destructive">
            <MailWarning className="size-6" aria-hidden="true" />
          </div>
          <p className="text-sm text-muted-foreground">
            {getFormErrorMessage(verifyMutation.error)}
          </p>
        </div>
        <p className="text-center text-sm text-muted-foreground">
          Request a new link below, or sign in if you have already verified your address.
        </p>
      </div>
    );
  }

  return (
    <AuthCard
      title="Verify your email"
      description="Confirm your email address to activate your account."
      footer={
        <>
          Already verified?{' '}
          <Link to="/login" className="font-medium">
            Sign in
          </Link>
        </>
      }
    >
      <div className="space-y-5">
        {renderVerificationState()}

        {token && verifyMutation.isSuccess ? null : (
          <form onSubmit={onResend} className="space-y-4" noValidate>
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-foreground">Resend verification email</h2>
              <p className="text-xs text-muted-foreground">
                We only send a new link when the account still needs verification.
              </p>
            </div>

            {resendMessage ? <AuthAlert variant="success">{resendMessage}</AuthAlert> : null}
            {resendError ? <AuthAlert>{resendError}</AuthAlert> : null}

            <TextField
              id="email"
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              error={errors.email?.message}
              {...register('email')}
            />

            <Button
              type="submit"
              variant="outline"
              className="w-full"
              disabled={isSubmitting || resendMutation.isPending}
              aria-busy={isSubmitting || resendMutation.isPending}
            >
              {resendMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
                  Sending…
                </>
              ) : (
                'Send verification email'
              )}
            </Button>
          </form>
        )}
      </div>
    </AuthCard>
  );
}

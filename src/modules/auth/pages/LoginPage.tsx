import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AuthAlert } from '@/modules/auth/components/auth-alert';
import { AuthCard } from '@/modules/auth/components/auth-card';
import { PasswordField } from '@/modules/auth/components/password-field';
import { TextField } from '@/modules/auth/components/text-field';
import { useLogin } from '@/modules/auth/hooks/use-auth';
import { applyServerFieldErrors, getFormErrorMessage } from '@/modules/auth/lib/field-errors';
import { resolvePostLoginPath } from '@/modules/auth/lib/redirect';
import { loginSchema, type LoginFormData } from '@/modules/auth/schemas/auth.schemas';
import { isApiError } from '@/services/api';
import { useAppStore } from '@/stores/app.store';
import { useDocumentTitle } from '@/hooks/use-document-title';

export function LoginPage() {
  useDocumentTitle('Sign in');
  const navigate = useNavigate();
  const location = useLocation();
  const loginMutation = useLogin();
  const sessionExpired = useAppStore((state) => state.sessionExpired);
  const [formError, setFormError] = useState<string | null>(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(values: LoginFormData) {
    setFormError(null);
    setUnverifiedEmail(null);
    try {
      await loginMutation.mutateAsync(values);
      toast.success('Signed in successfully.');
      navigate(resolvePostLoginPath(location.search), { replace: true });
    } catch (error) {
      const unmapped = applyServerFieldErrors(error, setError, ['email', 'password']);
      if (isApiError(error) && error.code === 'email_not_verified') {
        setUnverifiedEmail(values.email);
        return;
      }
      setFormError(unmapped[0] ?? getFormErrorMessage(error));
    }
  }

  const isPending = isSubmitting || loginMutation.isPending;

  return (
    <AuthCard
      title="Sign in"
      description="Enter your credentials to access your workspace."
      footer={
        <>
          New to Veyro?{' '}
          <Link to="/register" className="font-medium">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {sessionExpired ? (
          <AuthAlert variant="info">
            Your session expired or was revoked. Sign in again to continue.
          </AuthAlert>
        ) : null}

        {formError ? <AuthAlert>{formError}</AuthAlert> : null}

        {unverifiedEmail ? (
          <AuthAlert variant="info">
            <p>Your email address is not verified yet.</p>
            <Link
              to={`/verify-email?email=${encodeURIComponent(unverifiedEmail)}`}
              className="font-medium"
            >
              Resend the verification email
            </Link>
          </AuthAlert>
        ) : null}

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

        <div className="space-y-2">
          <PasswordField
            id="password"
            label="Password"
            autoComplete="current-password"
            placeholder="Your password"
            error={errors.password?.message}
            {...register('password')}
          />
          <div className="text-right">
            <Link to="/forgot-password" className="text-sm font-medium">
              Forgot password?
            </Link>
          </div>
        </div>

        <Button type="submit" className="w-full" disabled={isPending} aria-busy={isPending}>
          {isPending ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
              Signing in…
            </>
          ) : (
            'Sign in'
          )}
        </Button>
      </form>
    </AuthCard>
  );
}

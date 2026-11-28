import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { Loader2, MailCheck } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { AuthAlert } from '@/modules/auth/components/auth-alert';
import { AuthCard } from '@/modules/auth/components/auth-card';
import { PasswordField } from '@/modules/auth/components/password-field';
import { TextField } from '@/modules/auth/components/text-field';
import { useRegister } from '@/modules/auth/hooks/use-auth';
import { applyServerFieldErrors, getFormErrorMessage } from '@/modules/auth/lib/field-errors';
import {
  PASSWORD_MIN_LENGTH,
  registerSchema,
  type RegisterFormData,
} from '@/modules/auth/schemas/auth.schemas';
import { isApiError } from '@/services/api';
import { useDocumentTitle } from '@/hooks/use-document-title';

const PASSWORD_HINT = `At least ${PASSWORD_MIN_LENGTH} characters, including a letter and a number.`;

export function RegisterPage() {
  useDocumentTitle('Create your account');
  const registerMutation = useRegister();
  const [formError, setFormError] = useState<string | null>(null);
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: '', email: '', password: '', confirmPassword: '' },
  });

  async function onSubmit(values: RegisterFormData) {
    setFormError(null);
    try {
      await registerMutation.mutateAsync({
        full_name: values.fullName,
        email: values.email,
        password: values.password,
      });
      setRegisteredEmail(values.email);
    } catch (error) {
      const unmapped = applyServerFieldErrors(error, setError, ['fullName', 'email', 'password']);
      if (isApiError(error) && error.code === 'registration_conflict') {
        setError('email', { type: 'server', message: error.message });
        return;
      }
      setFormError(unmapped[0] ?? getFormErrorMessage(error));
    }
  }

  if (registeredEmail) {
    return (
      <AuthCard
        title="Check your email"
        description="One last step to activate your account."
        footer={
          <>
            Already verified?{' '}
            <Link to="/login" className="font-medium">
              Sign in
            </Link>
          </>
        }
      >
        <div className="space-y-4 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
            <MailCheck className="size-6" aria-hidden="true" />
          </div>
          <p className="text-sm text-muted-foreground">
            We sent a verification link to{' '}
            <span className="font-medium text-foreground">{registeredEmail}</span>. Open it to
            verify your address, then sign in.
          </p>
          <Link
            to={`/verify-email?email=${encodeURIComponent(registeredEmail)}`}
            className={buttonVariants({ variant: 'outline', className: 'w-full no-underline' })}
          >
            Didn’t get the email? Resend
          </Link>
        </div>
      </AuthCard>
    );
  }

  const isPending = isSubmitting || registerMutation.isPending;

  return (
    <AuthCard
      title="Create your account"
      description="Start managing your business with Veyro."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {formError ? <AuthAlert>{formError}</AuthAlert> : null}

        <TextField
          id="fullName"
          label="Full name"
          autoComplete="name"
          autoFocus
          placeholder="Your name"
          error={errors.fullName?.message}
          {...register('fullName')}
        />

        <TextField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <PasswordField
          id="password"
          label="Password"
          autoComplete="new-password"
          description={PASSWORD_HINT}
          error={errors.password?.message}
          {...register('password')}
        />

        <PasswordField
          id="confirmPassword"
          label="Confirm password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <Button type="submit" className="w-full" disabled={isPending} aria-busy={isPending}>
          {isPending ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
              Creating account…
            </>
          ) : (
            'Create account'
          )}
        </Button>

        <p className="text-center text-xs text-muted-foreground">
          By creating an account you agree to Veyro’s terms of service and privacy policy.
        </p>
      </form>
    </AuthCard>
  );
}

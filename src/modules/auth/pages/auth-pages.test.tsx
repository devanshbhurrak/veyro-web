import { Route, Routes } from 'react-router-dom';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LoginPage } from '@/modules/auth/pages/LoginPage';
import { RegisterPage } from '@/modules/auth/pages/RegisterPage';
import { ForgotPasswordPage } from '@/modules/auth/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/modules/auth/pages/ResetPasswordPage';
import { VerifyEmailPage } from '@/modules/auth/pages/VerifyEmailPage';
import * as authApi from '@/modules/auth/api/auth.api';
import { ApiErrorClass } from '@/services/api/api-error';
import { normalizeApiError } from '@/services/api/errors';
import { useAppStore } from '@/stores/app.store';
import { renderWithProviders } from '@/test/render';

vi.mock('@/modules/auth/api/auth.api', () => ({
  login: vi.fn(),
  logout: vi.fn(),
  logoutAllSessions: vi.fn(),
  refreshSession: vi.fn(),
  registerAccount: vi.fn(),
  requestPasswordReset: vi.fn(),
  resendVerificationEmail: vi.fn(),
  resetPassword: vi.fn(),
  verifyEmail: vi.fn(),
}));

const authResult = {
  access_token: 'access-token',
  refresh_token: 'refresh-token',
  token_type: 'Bearer',
  expires_in: 900,
  refresh_expires_in: 2_592_000,
  session_id: 'session-id',
  user: {
    id: 'user-id',
    full_name: 'Asha Rao',
    email: 'asha@veyro.test',
    email_verified: true,
  },
};

function apiError(status: number, code: string, message: string, details?: Record<string, string>) {
  return new ApiErrorClass(normalizeApiError(status, { error: { code, message, details } }));
}

beforeEach(() => {
  vi.clearAllMocks();
  useAppStore.setState({ sessionExpired: false });
  vi.mocked(authApi.refreshSession).mockRejectedValue(
    apiError(401, 'invalid_token', 'The refresh token is invalid.')
  );
});

async function fillLogin(email = 'asha@veyro.test', password = 'veyro12345') {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Email'), email);
  await user.type(screen.getByLabelText('Password'), password);
  return user;
}

function renderLogin(route = '/login') {
  return renderWithProviders(
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/app/dashboard" element={<div>Dashboard page</div>} />
      <Route path="/app/sales" element={<div>Sales page</div>} />
    </Routes>,
    { route }
  );
}

describe('LoginPage', () => {
  it('shows accessible validation messages for empty fields', async () => {
    renderLogin();
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Enter your email address.')).toBeInTheDocument();
    expect(await screen.findByText('Enter your password.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
    expect(authApi.login).not.toHaveBeenCalled();
  });

  it('shows credential errors and keeps the typed email', async () => {
    vi.mocked(authApi.login).mockRejectedValue(
      apiError(401, 'invalid_credentials', 'Invalid email or password.')
    );
    renderLogin();
    const user = await fillLogin();
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.');
    expect(screen.getByLabelText('Email')).toHaveValue('asha@veyro.test');
  });

  it('offers a resend link when the email is not verified', async () => {
    vi.mocked(authApi.login).mockRejectedValue(
      apiError(403, 'email_not_verified', 'Please verify your email address before signing in.')
    );
    renderLogin();
    const user = await fillLogin();
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Your email address is not verified yet.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Resend the verification email' })).toHaveAttribute(
      'href',
      '/verify-email?email=asha%40veyro.test'
    );
  });

  it('explains an expired or revoked session on the sign-in page', () => {
    useAppStore.getState().markSessionExpired();
    renderLogin();

    expect(
      screen.getByText('Your session expired or was revoked. Sign in again to continue.')
    ).toBeInTheDocument();
  });

  it('toggles password visibility', async () => {
    renderLogin();
    const user = userEvent.setup();
    const password = screen.getByLabelText('Password');
    expect(password).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(password).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: 'Hide password' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  it('disables the submit button while the request is in flight', async () => {
    let resolveLogin: (value: typeof authResult) => void = () => {};
    vi.mocked(authApi.login).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveLogin = resolve;
        })
    );
    renderLogin();
    const user = await fillLogin();
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    const pendingButton = await screen.findByRole('button', { name: /Signing in/ });
    expect(pendingButton).toBeDisabled();
    expect(pendingButton).toHaveAttribute('aria-busy', 'true');

    resolveLogin(authResult);
    await waitFor(() => expect(screen.getByText('Dashboard page')).toBeInTheDocument());
  });

  it('honours a safe return destination after login', async () => {
    vi.mocked(authApi.login).mockResolvedValue(authResult);
    renderLogin('/login?next=%2Fapp%2Fsales');
    const user = await fillLogin();
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Sales page')).toBeInTheDocument();
  });

  it('ignores an unsafe return destination', async () => {
    vi.mocked(authApi.login).mockResolvedValue(authResult);
    renderLogin('/login?next=https%3A%2F%2Fevil.example');
    const user = await fillLogin();
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Dashboard page')).toBeInTheDocument();
  });
});

describe('RegisterPage', () => {
  function renderRegister() {
    return renderWithProviders(
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
      </Routes>,
      { route: '/register' }
    );
  }

  async function fillRegistration(password = 'veyro12345', confirmation = 'veyro12345') {
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Full name'), 'Asha Rao');
    await user.type(screen.getByLabelText('Email'), 'asha@veyro.test');
    await user.type(screen.getByLabelText('Password'), password);
    await user.type(screen.getByLabelText('Confirm password'), confirmation);
    return user;
  }

  it('validates the backend password policy and confirmation', async () => {
    renderRegister();
    const user = await fillRegistration('short', 'different');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByText('Use at least 10 characters.')).toBeInTheDocument();
    expect(await screen.findByText('Passwords do not match.')).toBeInTheDocument();
    expect(authApi.registerAccount).not.toHaveBeenCalled();
  });

  it('submits backend field names and shows the verification step', async () => {
    vi.mocked(authApi.registerAccount).mockResolvedValue({
      message: 'Registration successful. Check your email to verify your address.',
    });
    renderRegister();
    const user = await fillRegistration();
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByText('Check your email')).toBeInTheDocument();
    expect(authApi.registerAccount).toHaveBeenCalledWith({
      full_name: 'Asha Rao',
      email: 'asha@veyro.test',
      password: 'veyro12345',
    });
    expect(localStorage.length).toBe(0);
  });

  it('maps a duplicate account conflict to the email field', async () => {
    vi.mocked(authApi.registerAccount).mockRejectedValue(
      apiError(409, 'registration_conflict', 'An account with these details already exists.')
    );
    renderRegister();
    const user = await fillRegistration();
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'An account with these details already exists.'
    );
  });
});

describe('ForgotPasswordPage', () => {
  function renderForgot() {
    return renderWithProviders(
      <Routes>
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Routes>,
      { route: '/forgot-password' }
    );
  }

  it('shows a generic confirmation after the request is accepted', async () => {
    vi.mocked(authApi.requestPasswordReset).mockResolvedValue({
      message: 'If the account exists, a password reset email has been sent.',
    });
    renderForgot();

    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Email'), 'asha@veyro.test');
    await user.click(screen.getByRole('button', { name: 'Send reset link' }));

    expect(await screen.findByText('Check your email')).toBeInTheDocument();
    expect(screen.getByText('asha@veyro.test')).toBeInTheDocument();
  });

  it('surfaces network failures without clearing the email', async () => {
    vi.mocked(authApi.requestPasswordReset).mockRejectedValue(
      apiError(
        0,
        'network_error',
        'Unable to reach the server. Check your connection and try again.'
      )
    );
    renderForgot();

    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Email'), 'asha@veyro.test');
    await user.click(screen.getByRole('button', { name: 'Send reset link' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to reach the server.');
    expect(screen.getByLabelText('Email')).toHaveValue('asha@veyro.test');
  });
});

describe('ResetPasswordPage', () => {
  function renderReset(route: string) {
    return renderWithProviders(
      <Routes>
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Routes>,
      { route }
    );
  }

  it('rejects a missing token without showing the form', () => {
    renderReset('/reset-password');
    expect(screen.getByText('Invalid reset link')).toBeInTheDocument();
    expect(screen.queryByLabelText('New password')).not.toBeInTheDocument();
  });

  it('resets the password with the token from the URL', async () => {
    vi.mocked(authApi.resetPassword).mockResolvedValue(undefined);
    renderReset('/reset-password?token=reset-token');
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('New password'), 'veyro12345');
    await user.type(screen.getByLabelText('Confirm new password'), 'veyro12345');
    await user.click(screen.getByRole('button', { name: 'Update password' }));

    expect(await screen.findByText('Password updated')).toBeInTheDocument();
    expect(authApi.resetPassword).toHaveBeenCalledWith('reset-token', 'veyro12345');
  });

  it('shows an invalid-token error from the backend', async () => {
    vi.mocked(authApi.resetPassword).mockRejectedValue(
      apiError(400, 'validation_failed', 'The token is invalid or has expired.')
    );
    renderReset('/reset-password?token=expired-token');
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('New password'), 'veyro12345');
    await user.type(screen.getByLabelText('Confirm new password'), 'veyro12345');
    await user.click(screen.getByRole('button', { name: 'Update password' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The token is invalid or has expired.'
    );
  });
});

describe('VerifyEmailPage', () => {
  function renderVerify(route: string) {
    return renderWithProviders(
      <Routes>
        <Route path="/verify-email" element={<VerifyEmailPage />} />
      </Routes>,
      { route }
    );
  }

  it('verifies the token and offers sign in on success', async () => {
    vi.mocked(authApi.verifyEmail).mockResolvedValue({ message: 'Email verified successfully.' });
    renderVerify('/verify-email?token=verify-token');

    expect(
      await screen.findByText('Your email address is verified. You can now sign in.')
    ).toBeInTheDocument();
    expect(authApi.verifyEmail).toHaveBeenCalledWith('verify-token');
    expect(screen.getByRole('link', { name: 'Continue to sign in' })).toHaveAttribute(
      'href',
      '/login'
    );
  });

  it('shows an error and the resend form when the token is invalid', async () => {
    vi.mocked(authApi.verifyEmail).mockRejectedValue(
      apiError(400, 'validation_failed', 'The verification link is invalid or has expired.')
    );
    renderVerify('/verify-email?token=expired-token');

    expect(
      await screen.findByText('The verification link is invalid or has expired.')
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send verification email' })).toBeInTheDocument();
  });

  it('resends the verification email', async () => {
    vi.mocked(authApi.resendVerificationEmail).mockResolvedValue({
      message: 'If the account exists and requires verification, an email has been sent.',
    });
    renderVerify('/verify-email?email=asha%40veyro.test');

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Send verification email' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      'If the account exists and requires verification, an email has been sent.'
    );
    expect(authApi.resendVerificationEmail).toHaveBeenCalledWith('asha@veyro.test');
  });
});

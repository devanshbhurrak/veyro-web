import { lazy } from 'react';
import { Navigate, type RouteObject } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { RedirectIfAuthenticated, RequireAuth } from '@/app/router/route-guards';
import { RouteErrorPage } from '@/app/pages/RouteErrorPage';
import { PlaceholderPage } from '@/app/pages/PlaceholderPage';

const AuthLayout = lazy(() =>
  import('@/app/layouts/AuthLayout').then((mod) => ({ default: mod.AuthLayout }))
);
const AppLayout = lazy(() =>
  import('@/app/layouts/AppLayout').then((mod) => ({ default: mod.AppLayout }))
);
const NotFoundPage = lazy(() =>
  import('@/app/pages/NotFoundPage').then((mod) => ({ default: mod.NotFoundPage }))
);
const LoginPage = lazy(() =>
  import('@/modules/auth/pages/LoginPage').then((mod) => ({ default: mod.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('@/modules/auth/pages/RegisterPage').then((mod) => ({ default: mod.RegisterPage }))
);
const VerifyEmailPage = lazy(() =>
  import('@/modules/auth/pages/VerifyEmailPage').then((mod) => ({
    default: mod.VerifyEmailPage,
  }))
);
const ForgotPasswordPage = lazy(() =>
  import('@/modules/auth/pages/ForgotPasswordPage').then((mod) => ({
    default: mod.ForgotPasswordPage,
  }))
);
const ResetPasswordPage = lazy(() =>
  import('@/modules/auth/pages/ResetPasswordPage').then((mod) => ({
    default: mod.ResetPasswordPage,
  }))
);
const DashboardPage = lazy(() =>
  import('@/modules/dashboard/pages/DashboardPage').then((mod) => ({
    default: mod.DashboardPage,
  }))
);

export const routes: RouteObject[] = [
  {
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <Navigate to={PATHS.appDashboard} replace /> },
      {
        element: <AuthLayout />,
        children: [
          {
            element: <RedirectIfAuthenticated />,
            children: [
              { path: PATHS.login, element: <LoginPage /> },
              { path: PATHS.register, element: <RegisterPage /> },
              { path: PATHS.verifyEmail, element: <VerifyEmailPage /> },
              { path: PATHS.forgotPassword, element: <ForgotPasswordPage /> },
              { path: PATHS.resetPassword, element: <ResetPasswordPage /> },
            ],
          },
        ],
      },
      {
        path: PATHS.app,
        element: <RequireAuth />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { index: true, element: <Navigate to={PATHS.appDashboard} replace /> },
              { path: 'dashboard', element: <DashboardPage /> },
              { path: 'sales', element: <PlaceholderPage label="Sales" /> },
              { path: 'purchases', element: <PlaceholderPage label="Purchases" /> },
              { path: 'inventory', element: <PlaceholderPage label="Inventory" /> },
              { path: 'parties', element: <PlaceholderPage label="Parties" /> },
              { path: 'payments', element: <PlaceholderPage label="Payments" /> },
              { path: 'accounting', element: <PlaceholderPage label="Accounting" /> },
              { path: 'banking', element: <PlaceholderPage label="Banking" /> },
              { path: 'expenses', element: <PlaceholderPage label="Expenses" /> },
              { path: 'reports', element: <PlaceholderPage label="Reports" /> },
              { path: 'settings', element: <PlaceholderPage label="Settings" /> },
            ],
          },
        ],
      },
      { path: PATHS.notFound, element: <NotFoundPage /> },
    ],
  },
];

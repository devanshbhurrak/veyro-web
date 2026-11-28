import { lazy } from 'react';
import { Navigate, type RouteObject } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import {
  CompanySetupGate,
  OnboardingCompleteGate,
  OnboardingEntryGate,
  RedirectIfAuthenticated,
  RequireAuth,
  RequireReady,
  RequireWorkspace,
  WorkspaceSetupGate,
} from '@/app/router/route-guards';
import { RouteErrorPage } from '@/app/pages/RouteErrorPage';
import { UnavailableModulePage } from '@/app/pages/UnavailableModulePage';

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
const WorkspaceSetupPage = lazy(() =>
  import('@/modules/onboarding/pages/workspace-setup-page').then((mod) => ({
    default: mod.WorkspaceSetupPage,
  }))
);
const CompanyProfilePage = lazy(() =>
  import('@/modules/onboarding/pages/company-profile-page').then((mod) => ({
    default: mod.CompanyProfilePage,
  }))
);
const OnboardingCompletePage = lazy(() =>
  import('@/modules/onboarding/pages/onboarding-complete-page').then((mod) => ({
    default: mod.OnboardingCompletePage,
  }))
);
const DashboardPage = lazy(() =>
  import('@/modules/dashboard/pages/DashboardPage').then((mod) => ({
    default: mod.DashboardPage,
  }))
);
const PartiesListPage = lazy(() =>
  import('@/modules/parties/pages/parties-list-page').then((mod) => ({
    default: mod.PartiesListPage,
  }))
);
const CreatePartyPage = lazy(() =>
  import('@/modules/parties/pages/create-party-page').then((mod) => ({
    default: mod.CreatePartyPage,
  }))
);
const PartyDetailPage = lazy(() =>
  import('@/modules/parties/pages/party-detail-page').then((mod) => ({
    default: mod.PartyDetailPage,
  }))
);
const EditPartyPage = lazy(() =>
  import('@/modules/parties/pages/edit-party-page').then((mod) => ({
    default: mod.EditPartyPage,
  }))
);
const CatalogueItemsListPage = lazy(() =>
  import('@/modules/catalogue/pages/catalogue-items-list-page').then((mod) => ({
    default: mod.CatalogueItemsListPage,
  }))
);
const CatalogueItemDetailPage = lazy(() =>
  import('@/modules/catalogue/pages/catalogue-item-detail-page').then((mod) => ({
    default: mod.CatalogueItemDetailPage,
  }))
);
const CatalogueItemFormPage = lazy(() =>
  import('@/modules/catalogue/pages/catalogue-item-form-page').then((mod) => ({
    default: mod.CatalogueItemFormPage,
  }))
);
const CatalogueReferenceDataPage = lazy(() =>
  import('@/modules/catalogue/pages/catalogue-reference-data-page').then((mod) => ({
    default: mod.CatalogueReferenceDataPage,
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
            element: <RequireWorkspace />,
            children: [
              { index: true, element: <Navigate to={PATHS.appDashboard} replace /> },
              { path: 'onboarding', element: <OnboardingEntryGate /> },
              {
                path: 'onboarding/workspace',
                element: <WorkspaceSetupGate />,
                children: [{ index: true, element: <WorkspaceSetupPage /> }],
              },
              {
                path: 'onboarding/company',
                element: <CompanySetupGate />,
                children: [{ index: true, element: <CompanyProfilePage /> }],
              },
              {
                path: 'onboarding/complete',
                element: <OnboardingCompleteGate />,
                children: [{ index: true, element: <OnboardingCompletePage /> }],
              },
              {
                element: <RequireReady />,
                children: [
                  {
                    element: <AppLayout />,
                    children: [
                      { path: 'dashboard', element: <DashboardPage /> },
                      { path: 'sales', element: <UnavailableModulePage /> },
                      { path: 'purchases', element: <UnavailableModulePage /> },
                      { path: 'payments', element: <UnavailableModulePage /> },
                      { path: 'expenses', element: <UnavailableModulePage /> },
                      {
                        path: 'parties',
                        children: [
                          { index: true, element: <PartiesListPage /> },
                          { path: 'new', element: <CreatePartyPage /> },
                          { path: ':partyId', element: <PartyDetailPage /> },
                          { path: ':partyId/edit', element: <EditPartyPage /> },
                        ],
                      },
                      {
                        path: 'items',
                        children: [
                          { index: true, element: <CatalogueItemsListPage /> },
                          {
                            path: 'new',
                            element: <CatalogueItemFormPage mode="create" />,
                          },
                          { path: 'settings', element: <CatalogueReferenceDataPage /> },
                          { path: ':itemId', element: <CatalogueItemDetailPage /> },
                          {
                            path: ':itemId/edit',
                            element: <CatalogueItemFormPage mode="edit" />,
                          },
                        ],
                      },
                      { path: 'inventory', element: <UnavailableModulePage /> },
                      { path: 'cash-bank', element: <UnavailableModulePage /> },
                      { path: 'accounting', element: <UnavailableModulePage /> },
                      { path: 'gst', element: <UnavailableModulePage /> },
                      { path: 'reports', element: <UnavailableModulePage /> },
                      { path: 'settings', element: <UnavailableModulePage /> },
                      { path: 'help', element: <UnavailableModulePage /> },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
      { path: PATHS.notFound, element: <NotFoundPage /> },
    ],
  },
];

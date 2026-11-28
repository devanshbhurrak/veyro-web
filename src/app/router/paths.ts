export const PATHS = {
  root: '/',
  login: '/login',
  register: '/register',
  verifyEmail: '/verify-email',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  app: '/app',
  appOnboarding: '/app/onboarding',
  appOnboardingWorkspace: '/app/onboarding/workspace',
  appOnboardingCompany: '/app/onboarding/company',
  appOnboardingComplete: '/app/onboarding/complete',
  appDashboard: '/app/dashboard',
  appSales: '/app/sales',
  appPurchases: '/app/purchases',
  appPayments: '/app/payments',
  appExpenses: '/app/expenses',
  appParties: '/app/parties',
  appPartyNew: '/app/parties/new',
  appItems: '/app/items',
  appItemNew: '/app/items/new',
  appItemSettings: '/app/items/settings',
  appInventory: '/app/inventory',
  appCashBank: '/app/cash-bank',
  appAccounting: '/app/accounting',
  appGst: '/app/gst',
  appReports: '/app/reports',
  appSettings: '/app/settings',
  appHelp: '/app/help',
  notFound: '*',
} as const;

export type Path = (typeof PATHS)[keyof typeof PATHS];

export const partyPaths = {
  detail: (partyId: string) => `${PATHS.appParties}/${encodeURIComponent(partyId)}`,
  edit: (partyId: string) => `${PATHS.appParties}/${encodeURIComponent(partyId)}/edit`,
};

export const catalogueItemPaths = {
  detail: (itemId: string) => `${PATHS.appItems}/${encodeURIComponent(itemId)}`,
  edit: (itemId: string) => `${PATHS.appItems}/${encodeURIComponent(itemId)}/edit`,
};

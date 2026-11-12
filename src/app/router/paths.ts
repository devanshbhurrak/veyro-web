export const PATHS = {
  root: '/',
  login: '/login',
  register: '/register',
  verifyEmail: '/verify-email',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  app: '/app',
  appDashboard: '/app/dashboard',
  appSales: '/app/sales',
  appPurchases: '/app/purchases',
  appInventory: '/app/inventory',
  appParties: '/app/parties',
  appPayments: '/app/payments',
  appAccounting: '/app/accounting',
  appBanking: '/app/banking',
  appExpenses: '/app/expenses',
  appReports: '/app/reports',
  appSettings: '/app/settings',
  notFound: '*',
} as const;

export type Path = (typeof PATHS)[keyof typeof PATHS];

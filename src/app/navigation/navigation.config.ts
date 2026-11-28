import {
  BarChart3,
  BookOpen,
  Boxes,
  CircleDollarSign,
  Landmark,
  LayoutDashboard,
  LifeBuoy,
  Package,
  Percent,
  Receipt,
  Settings,
  ShoppingCart,
  Users,
  Wallet,
} from 'lucide-react';
import { PATHS } from '@/app/router/paths';
import type { NavigationGroup, NavigationItem } from '@/app/navigation/navigation.types';

/**
 * Single source of truth for application navigation. Business destinations are
 * retained for future milestones but are marked planned until their workflows
 * exist; planned items are never rendered as links.
 */
export const NAVIGATION_GROUPS: readonly NavigationGroup[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        to: PATHS.appDashboard,
        icon: LayoutDashboard,
        groupId: 'overview',
        availability: 'available',
        description: 'Your Veyro home',
      },
    ],
  },
  {
    id: 'transactions',
    label: 'Transactions',
    items: [
      {
        id: 'sales',
        label: 'Sales',
        to: PATHS.appSales,
        icon: Receipt,
        groupId: 'transactions',
        availability: 'planned',
        description: 'Invoices, quotations and returns',
      },
      {
        id: 'purchases',
        label: 'Purchases',
        to: PATHS.appPurchases,
        icon: ShoppingCart,
        groupId: 'transactions',
        availability: 'planned',
        description: 'Purchase bills and returns',
      },
      {
        id: 'payments',
        label: 'Payments',
        to: PATHS.appPayments,
        icon: Wallet,
        groupId: 'transactions',
        availability: 'planned',
        description: 'Payment in, payment out and allocations',
      },
      {
        id: 'expenses',
        label: 'Expenses & Other Income',
        to: PATHS.appExpenses,
        icon: CircleDollarSign,
        groupId: 'transactions',
        availability: 'planned',
        description: 'Expenses, other income and categories',
      },
    ],
  },
  {
    id: 'business',
    label: 'Business Management',
    items: [
      {
        id: 'parties',
        label: 'Parties',
        to: PATHS.appParties,
        icon: Users,
        groupId: 'business',
        availability: 'available',
        description: 'Customers and suppliers',
      },
      {
        id: 'items',
        label: 'Items & Services',
        to: PATHS.appItems,
        icon: Package,
        groupId: 'business',
        availability: 'available',
        description: 'Products, services, categories and units',
      },
      {
        id: 'inventory',
        label: 'Inventory',
        to: PATHS.appInventory,
        icon: Boxes,
        groupId: 'business',
        availability: 'planned',
        description: 'Stock overview, ledger and adjustments',
      },
    ],
  },
  {
    id: 'finance',
    label: 'Finance & Reports',
    items: [
      {
        id: 'cash-bank',
        label: 'Cash & Bank',
        to: PATHS.appCashBank,
        icon: Landmark,
        groupId: 'finance',
        availability: 'planned',
        description: 'Accounts, books and transfers',
      },
      {
        id: 'accounting',
        label: 'Accounting',
        to: PATHS.appAccounting,
        icon: BookOpen,
        groupId: 'finance',
        availability: 'planned',
        description: 'Chart of accounts, journals and statements',
      },
      {
        id: 'gst',
        label: 'GST & Tax',
        to: PATHS.appGst,
        icon: Percent,
        groupId: 'finance',
        availability: 'planned',
        description: 'Configuration, registers and summaries',
      },
      {
        id: 'reports',
        label: 'Reports',
        to: PATHS.appReports,
        icon: BarChart3,
        groupId: 'finance',
        availability: 'planned',
        description: 'Cross-module reports and exports',
      },
    ],
  },
  {
    id: 'application',
    label: 'Application',
    items: [
      {
        id: 'settings',
        label: 'Settings',
        to: PATHS.appSettings,
        icon: Settings,
        groupId: 'application',
        availability: 'planned',
        description: 'Business, tax and document settings',
      },
      {
        id: 'help',
        label: 'Help & Support',
        to: PATHS.appHelp,
        icon: LifeBuoy,
        groupId: 'application',
        availability: 'planned',
        description: 'Guides and support',
      },
    ],
  },
];

export const NAVIGATION_ITEMS: readonly NavigationItem[] = NAVIGATION_GROUPS.flatMap(
  (group) => group.items
);

import { Package, Receipt, ShoppingCart, Users, Wallet, type LucideIcon } from 'lucide-react';
import type { NavigationAvailability } from '@/app/navigation/navigation.types';
import { PATHS } from '@/app/router/paths';

export interface QuickCreateAction {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
  availability: NavigationAvailability;
  to?: string;
}

/**
 * Centralized Quick Create actions. Keep every entry disabled until the
 * corresponding workflow and route exist.
 */
export const QUICK_CREATE_ACTIONS: readonly QuickCreateAction[] = [
  {
    id: 'sales-invoice',
    label: 'Sales invoice',
    description: 'Bill a customer for goods or services',
    icon: Receipt,
    availability: 'planned',
  },
  {
    id: 'purchase-bill',
    label: 'Purchase bill',
    description: 'Record a supplier bill',
    icon: ShoppingCart,
    availability: 'planned',
  },
  {
    id: 'payment',
    label: 'Payment',
    description: 'Record money received or paid',
    icon: Wallet,
    availability: 'planned',
  },
  {
    id: 'party',
    label: 'Party',
    description: 'Add a customer or supplier',
    icon: Users,
    availability: 'available',
    to: PATHS.appPartyNew,
  },
  {
    id: 'item',
    label: 'Item or service',
    description: 'Add something you sell or buy',
    icon: Package,
    availability: 'available',
    to: PATHS.appItemNew,
  },
];

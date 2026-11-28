import type { LucideIcon } from 'lucide-react';

export type NavigationAvailability = 'available' | 'planned';

export interface NavigationItem {
  /** Stable identifier used for active state and analytics-free rendering. */
  id: string;
  label: string;
  to: string;
  icon: LucideIcon;
  groupId: string;
  availability: NavigationAvailability;
  description: string;
}

export interface NavigationGroup {
  id: string;
  label: string;
  items: readonly NavigationItem[];
}

export interface BreadcrumbItem {
  label: string;
  /** Omitted for the current page and for non-navigable group labels. */
  to?: string;
}

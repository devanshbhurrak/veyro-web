import { NAVIGATION_GROUPS, NAVIGATION_ITEMS } from '@/app/navigation/navigation.config';
import type {
  BreadcrumbItem,
  NavigationGroup,
  NavigationItem,
} from '@/app/navigation/navigation.types';

/** Query strings, hashes and trailing slashes do not affect active matching. */
function normalizePathname(pathname: string): string {
  const withoutQuery = pathname.split(/[?#]/, 1)[0] || '/';
  if (withoutQuery === '/') return withoutQuery;
  return withoutQuery.replace(/\/+$/, '');
}

export function isNavigationItemActive(pathname: string, to: string): boolean {
  const current = normalizePathname(pathname);
  const target = normalizePathname(to);
  return current === target || (target !== '/' && current.startsWith(`${target}/`));
}

/**
 * Chooses the most specific matching destination so nested future routes keep
 * the correct parent highlighted.
 */
export function getActiveNavigationItem(pathname: string): NavigationItem | null {
  return (
    [...NAVIGATION_ITEMS]
      .filter((item) => isNavigationItemActive(pathname, item.to))
      .sort((left, right) => right.to.length - left.to.length)[0] ?? null
  );
}

export function getNavigationGroup(groupId: string): NavigationGroup | null {
  return NAVIGATION_GROUPS.find((group) => group.id === groupId) ?? null;
}

/** Breadcrumb labels come from centralized navigation metadata, not pages. */
export function getBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const item = getActiveNavigationItem(pathname);
  if (!item) return [];
  const group = getNavigationGroup(item.groupId);
  if (!group || group.id === 'overview') return [{ label: item.label }];
  return [{ label: group.label }, { label: item.label, to: item.to }];
}

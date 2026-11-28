import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { NAVIGATION_GROUPS } from '@/app/navigation/navigation.config';
import { getActiveNavigationItem } from '@/app/navigation/navigation.utils';
import { PATHS } from '@/app/router/paths';
import { NavigationGroup } from '@/components/navigation/navigation-group';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { useUiStore } from '@/stores/ui.store';

export interface SidebarIdentity {
  workspaceName: string | null;
  companyName: string | null;
  ready: boolean;
}

function initials(name: string | null): string {
  if (!name) return 'V';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

interface SidebarContentProps {
  identity: SidebarIdentity;
  collapsed?: boolean;
  showCollapseToggle?: boolean;
  onNavigate?: () => void;
}

export function SidebarContent({
  identity,
  collapsed = false,
  showCollapseToggle = false,
  onNavigate,
}: SidebarContentProps) {
  const location = useLocation();
  const activeItem = getActiveNavigationItem(location.pathname);
  const collapsedGroups = useUiStore((state) => state.collapsedGroups);
  const toggleNavigationGroup = useUiStore((state) => state.toggleNavigationGroup);
  const expandNavigationGroup = useUiStore((state) => state.expandNavigationGroup);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);

  // Direct navigation or browser back/forward reveals the active group.
  useEffect(() => {
    if (activeItem) expandNavigationGroup(activeItem.groupId);
  }, [activeItem, expandNavigationGroup]);

  const displayName = identity.companyName ?? identity.workspaceName ?? 'Veyro workspace';
  const avatarText = initials(displayName);

  const identityBlock = (
    <div
      className={cn(
        'flex items-center gap-3 rounded-lg border border-border-muted bg-muted/40 p-2.5',
        collapsed && 'justify-center border-0 bg-transparent p-0'
      )}
      aria-label="Active business"
    >
      <span
        className="flex size-9 shrink-0 items-center justify-center rounded-md bg-brand-600 text-xs font-semibold text-white"
        aria-hidden="true"
      >
        {avatarText}
      </span>
      {!collapsed && (
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-heading">{displayName}</p>
          <p className="truncate text-xs text-muted-foreground">
            {identity.workspaceName ?? 'Workspace'}
          </p>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex h-full min-h-0 flex-col bg-surface">
      <div
        className={cn(
          'flex h-16 shrink-0 items-center border-b border-border px-4',
          collapsed && 'justify-center px-2'
        )}
      >
        <Link
          to={PATHS.appDashboard}
          onClick={onNavigate}
          className="flex items-center gap-2.5 no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Veyro dashboard"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-brand-600 text-sm font-bold text-white">
            V
          </span>
          {!collapsed && <span className="text-lg font-semibold text-heading">Veyro</span>}
        </Link>
      </div>

      <div className={cn('shrink-0 px-3 py-3', collapsed && 'px-2')}>
        {collapsed ? (
          <Tooltip>
            <TooltipTrigger asChild>{identityBlock}</TooltipTrigger>
            <TooltipContent side="right">{displayName}</TooltipContent>
          </Tooltip>
        ) : (
          identityBlock
        )}
      </div>

      <nav
        aria-label="Application"
        className="min-h-0 flex-1 overflow-y-auto px-2 pb-4"
        data-testid="app-navigation"
      >
        <div className={cn('space-y-1', collapsed && 'divide-y divide-border')}>
          {NAVIGATION_GROUPS.map((group) => (
            <NavigationGroup
              key={group.id}
              group={group}
              collapsed={collapsed}
              open={!collapsedGroups.includes(group.id)}
              onToggle={() => toggleNavigationGroup(group.id)}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </nav>

      <div
        className={cn(
          'flex shrink-0 items-center gap-2 border-t border-border px-3 py-3',
          collapsed && 'justify-center px-2'
        )}
      >
        {!collapsed && identity.ready && (
          <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
            <CheckCircle2 className="size-3.5 text-success" aria-hidden="true" />
            <span className="truncate">Setup complete</span>
          </span>
        )}
        {showCollapseToggle && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={toggleSidebar}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className={cn(
                  'flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  !collapsed && 'ml-auto'
                )}
              >
                {collapsed ? (
                  <PanelLeftOpen className="size-4" aria-hidden="true" />
                ) : (
                  <PanelLeftClose className="size-4" aria-hidden="true" />
                )}
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">
              {collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            </TooltipContent>
          </Tooltip>
        )}
      </div>
    </div>
  );
}

export function AppSidebar({ identity }: { identity: SidebarIdentity }) {
  const sidebarOpen = useUiStore((state) => state.sidebarOpen);
  const collapsed = !sidebarOpen;

  return (
    <aside
      data-sidebar="desktop"
      data-collapsed={collapsed}
      className={cn(
        'sticky top-0 hidden h-dvh shrink-0 border-r border-border transition-[width] duration-200 lg:block',
        collapsed ? 'w-[4.5rem]' : 'w-64'
      )}
    >
      <SidebarContent identity={identity} collapsed={collapsed} showCollapseToggle />
    </aside>
  );
}

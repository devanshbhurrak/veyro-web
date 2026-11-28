import { NavLink } from 'react-router-dom';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import type { NavigationItem as NavigationItemConfig } from '@/app/navigation/navigation.types';

interface NavigationItemProps {
  item: NavigationItemConfig;
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function NavigationItem({ item, collapsed = false, onNavigate }: NavigationItemProps) {
  const Icon = item.icon;

  if (item.availability === 'planned') {
    const unavailable = (
      <div
        aria-disabled="true"
        aria-label={collapsed ? `${item.label} (unavailable)` : undefined}
        className={cn(
          'flex h-10 items-center gap-3 rounded-md px-3 text-sm text-muted-foreground/70',
          collapsed && 'mx-auto size-10 justify-center px-0'
        )}
      >
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        {collapsed ? (
          <span className="sr-only">{item.label}</span>
        ) : (
          <>
            <span className="truncate">{item.label}</span>
            <span className="ml-auto rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide">
              Soon
            </span>
          </>
        )}
      </div>
    );

    return (
      <li>
        {collapsed ? (
          <Tooltip>
            <TooltipTrigger asChild>{unavailable}</TooltipTrigger>
            <TooltipContent side="right">
              {item.label} — available in a future milestone
            </TooltipContent>
          </Tooltip>
        ) : (
          unavailable
        )}
      </li>
    );
  }

  const link = (
    <NavLink
      to={item.to}
      onClick={onNavigate}
      end={item.id === 'dashboard'}
      className={({ isActive }) =>
        cn(
          'flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors',
          'hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          isActive && 'bg-brand-50 text-brand-700 hover:bg-brand-50 hover:text-brand-700',
          collapsed && 'mx-auto size-10 justify-center px-0'
        )
      }
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      <span className={cn('truncate', collapsed && 'sr-only')}>{item.label}</span>
    </NavLink>
  );

  return (
    <li>
      {collapsed ? (
        <Tooltip>
          <TooltipTrigger asChild>{link}</TooltipTrigger>
          <TooltipContent side="right">{item.label}</TooltipContent>
        </Tooltip>
      ) : (
        link
      )}
    </li>
  );
}

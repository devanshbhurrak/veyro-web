import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { NavigationItem } from '@/components/navigation/navigation-item';
import type { NavigationGroup as NavigationGroupConfig } from '@/app/navigation/navigation.types';

interface NavigationGroupProps {
  group: NavigationGroupConfig;
  collapsed?: boolean;
  open: boolean;
  onToggle: () => void;
  onNavigate?: () => void;
}

export function NavigationGroup({
  group,
  collapsed = false,
  open,
  onToggle,
  onNavigate,
}: NavigationGroupProps) {
  const listId = `navigation-group-${group.id}`;

  if (collapsed) {
    return (
      <div className="py-2" role="presentation">
        <span className="sr-only">{group.label}</span>
        <ul className="space-y-1" aria-label={group.label}>
          {group.items.map((item) => (
            <NavigationItem key={item.id} item={item} collapsed onNavigate={onNavigate} />
          ))}
        </ul>
      </div>
    );
  }

  return (
    <section className="space-y-1" aria-labelledby={`${listId}-label`}>
      <button
        type="button"
        id={`${listId}-label`}
        aria-expanded={open}
        aria-controls={listId}
        onClick={onToggle}
        className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span>{group.label}</span>
        <ChevronDown
          className={cn('ml-auto size-3.5 transition-transform', !open && '-rotate-90')}
          aria-hidden="true"
        />
      </button>
      <ul id={listId} hidden={!open} className="space-y-1">
        {group.items.map((item) => (
          <NavigationItem key={item.id} item={item} onNavigate={onNavigate} />
        ))}
      </ul>
    </section>
  );
}

import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { QUICK_CREATE_ACTIONS } from '@/app/quick-create/quick-create.config';

export function QuickCreateMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          size="sm"
          className="h-9 gap-1.5 px-2.5 sm:px-3"
          aria-label="Quick Create"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Create</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Quick Create
        </DropdownMenuLabel>
        {QUICK_CREATE_ACTIONS.map((action) => {
          const Icon = action.icon;
          const content = (
            <>
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="truncate font-medium">{action.label}</span>
                  {action.availability !== 'available' && (
                    <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                      Soon
                    </span>
                  )}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {action.description}
                </span>
              </span>
            </>
          );

          return (
            <DropdownMenuItem
              key={action.id}
              disabled={action.availability !== 'available'}
              className="gap-3 py-2"
              asChild={Boolean(action.to)}
            >
              {action.to ? (
                <Link to={action.to} className="no-underline">
                  {content}
                </Link>
              ) : (
                content
              )}
            </DropdownMenuItem>
          );
        })}
        <DropdownMenuSeparator />
        <p className="px-2 py-1.5 text-xs text-muted-foreground">
          Parties and Items & Services are available now. More business workflows arrive in future
          milestones.
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

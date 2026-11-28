import { ShieldX } from 'lucide-react';
import { cn } from '@/lib/utils';

export function AccessDeniedState({
  title = 'Access denied',
  description = 'You don’t have permission to view this resource. Contact your workspace owner if you think this is a mistake.',
  className,
}: {
  title?: string;
  description?: string;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center rounded-xl border border-border bg-surface px-6 py-12 text-center',
        className
      )}
    >
      <span className="mb-4 flex size-11 items-center justify-center rounded-full bg-muted">
        <ShieldX className="size-5 text-muted-foreground" aria-hidden="true" />
      </span>
      <h2 className="text-base font-semibold text-heading">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

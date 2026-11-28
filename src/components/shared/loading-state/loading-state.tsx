import { Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface LoadingStateProps {
  message?: string;
  /** Render skeleton rows instead of a single spinner. */
  variant?: 'spinner' | 'skeleton';
  className?: string;
}

export function LoadingState({
  message = 'Loading…',
  variant = 'spinner',
  className,
}: LoadingStateProps) {
  if (variant === 'skeleton') {
    return (
      <div className={cn('space-y-3', className)} role="status" aria-label={message}>
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={message}
      className={cn('flex flex-col items-center justify-center gap-3 py-12 text-center', className)}
    >
      <Loader2 className="size-5 animate-spin text-brand-600" aria-hidden="true" />
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}

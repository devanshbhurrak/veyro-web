import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function SessionLoadingScreen({ message = 'Checking your session…' }: { message?: string }) {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center gap-3 bg-surface p-6 text-center"
      role="status"
      aria-live="polite"
    >
      <Loader2 className="size-6 animate-spin text-brand-600" aria-hidden="true" />
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}

export function SessionErrorScreen({
  onRetry,
  detail,
  title = 'We couldn’t check your session',
}: {
  onRetry: () => void;
  detail?: string;
  title?: string;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-surface p-6 text-center">
      <div className="space-y-2">
        <h1 className="text-xl font-semibold">{title}</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          {detail ?? 'The Veyro server could not be reached. Check your connection and try again.'}
        </p>
      </div>
      <Button type="button" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

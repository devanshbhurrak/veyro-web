import { CheckCircle2, CircleDashed, Loader2, RefreshCw } from 'lucide-react';
import type { OnboardingStatus } from '@/services/api/generated';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface InitializationStatusProps {
  readiness: OnboardingStatus | null;
  isFetching: boolean;
  onRetry: () => void;
  onContinue: () => void;
}

export function InitializationStatus({
  readiness,
  isFetching,
  onRetry,
  onContinue,
}: InitializationStatusProps) {
  const ready = readiness?.ready === true;
  const items = readiness?.checklist ?? [];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">
          Your business profile has been saved. Veyro is preparing the default accounting
          configuration for this workspace.
        </p>
        {ready ? (
          <p className="flex items-center gap-2 text-sm font-medium text-success" role="status">
            <CheckCircle2 className="size-4" aria-hidden="true" />
            Your workspace is ready.
          </p>
        ) : (
          <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
            {isFetching ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <CircleDashed className="size-4" aria-hidden="true" />
            )}
            {isFetching ? 'Checking setup status…' : 'Some setup steps still need attention.'}
          </p>
        )}
      </div>

      {readiness ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <h2 className="font-medium">Setup checklist</h2>
            <span className="text-muted-foreground">
              {readiness.completed ?? 0} of {readiness.mandatory ?? items.length} complete
            </span>
          </div>
          <ul className="space-y-2">
            {items.map((item) => (
              <li
                key={item.key}
                className="flex items-start gap-2 rounded-md border border-border px-3 py-2"
              >
                {item.complete ? (
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0 text-success"
                    aria-hidden="true"
                  />
                ) : (
                  <CircleDashed
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                )}
                <div className="space-y-0.5">
                  <p className={cn('text-sm', item.complete ? 'font-medium' : 'text-foreground')}>
                    {item.label}
                  </p>
                  {!item.complete && item.message ? (
                    <p className="text-xs text-muted-foreground">{item.message}</p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="flex flex-col gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={onRetry}
          disabled={isFetching}
          aria-busy={isFetching}
        >
          {isFetching ? (
            <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
          ) : (
            <RefreshCw className="mr-2 size-4" aria-hidden="true" />
          )}
          Check again
        </Button>
        <Button type="button" onClick={onContinue} disabled={!ready}>
          Go to dashboard
        </Button>
      </div>
    </div>
  );
}

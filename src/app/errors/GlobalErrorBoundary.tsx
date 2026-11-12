import { type ReactNode } from 'react';
import { ErrorBoundary as RZErrorBoundary } from 'react-error-boundary';

interface GlobalErrorBoundaryProps {
  children: ReactNode;
}

export function GlobalErrorBoundary({ children }: GlobalErrorBoundaryProps) {
  return (
    <RZErrorBoundary
      FallbackComponent={GlobalErrorFallback}
      onReset={() => {
        window.location.reload();
      }}
    >
      {children}
    </RZErrorBoundary>
  );
}

function GlobalErrorFallback({
  error,
  resetErrorBoundary,
}: {
  error: unknown;
  resetErrorBoundary: () => void;
}) {
  const message = error instanceof Error ? error.message : 'An unexpected error occurred.';
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted p-6 text-center sm:p-12">
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold text-destructive">Something went wrong</h1>
        <p className="max-w-sm text-muted-foreground">{message}</p>
        <button
          onClick={resetErrorBoundary}
          className="inline-flex items-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:opacity-50"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

interface RouteErrorBoundaryProps {
  children?: ReactNode;
  component?: { error: unknown };
}

export function RouteErrorBoundary({ component, children }: RouteErrorBoundaryProps) {
  return (
    <RZErrorBoundary FallbackComponent={() => <RouteErrorFallback component={component} />}>
      {children}
    </RZErrorBoundary>
  );
}

function RouteErrorFallback({ component }: { component?: { error: unknown } }) {
  const message =
    component?.error instanceof Error
      ? component.error.message
      : 'An unexpected error occurred while rendering this route.';
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted p-6 text-center sm:p-12">
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold text-destructive">Route error</h1>
        <p className="max-w-sm text-muted-foreground">{message}</p>
        <button
          onClick={() => window.location.reload()}
          className="inline-flex items-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:opacity-50"
        >
          Refresh
        </button>
      </div>
    </div>
  );
}

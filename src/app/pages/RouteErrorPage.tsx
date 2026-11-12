import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom';
import { Button, buttonVariants } from '@/components/ui/button';
import { PATHS } from '@/app/router/paths';

export function RouteErrorPage() {
  const error = useRouteError();

  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'An unexpected error occurred while loading this page.';

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-surface p-6 text-center">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">Something went wrong</h1>
        <p className="max-w-md text-sm text-muted-foreground">{message}</p>
      </div>
      <div className="flex gap-2">
        <Button type="button" onClick={() => window.location.reload()}>
          Reload page
        </Button>
        <Link to={PATHS.root} className={buttonVariants({ variant: 'outline' })}>
          Go home
        </Link>
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { buttonVariants } from '@/components/ui/button';
import { PATHS } from '@/app/router/paths';
import { useDocumentTitle } from '@/hooks/use-document-title';

export function NotFoundPage() {
  useDocumentTitle('Page not found');

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface p-6 text-center sm:p-12">
      <div className="space-y-4">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">404</p>
        <h1 className="text-2xl font-semibold">Page not found</h1>
        <p className="max-w-sm text-muted-foreground">
          The page you are looking for doesn’t exist or may have moved.
        </p>
        <Link to={PATHS.root} className={buttonVariants()}>
          Back to Veyro
        </Link>
      </div>
    </div>
  );
}

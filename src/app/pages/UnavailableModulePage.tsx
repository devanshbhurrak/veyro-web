import { Link, useLocation } from 'react-router-dom';
import { Construction } from 'lucide-react';
import { getBreadcrumbs, getActiveNavigationItem } from '@/app/navigation/navigation.utils';
import { PATHS } from '@/app/router/paths';
import { PageContainer } from '@/components/shared/page-container/page-container';
import { PageHeader } from '@/components/shared/page-header/page-header';
import { EmptyState } from '@/components/shared/empty-state/empty-state';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';

/**
 * Honest destination for routes whose navigation entry is planned. It is not a
 * functional module and never presents placeholder forms or sample data.
 */
export function UnavailableModulePage() {
  const location = useLocation();
  const item = getActiveNavigationItem(location.pathname);
  const label = item?.label ?? 'This module';
  const breadcrumbs = getBreadcrumbs(location.pathname);

  return (
    <PageContainer className="space-y-6">
      <PageHeader
        title={label}
        breadcrumbs={breadcrumbs}
        secondaryActions={
          <Badge variant="secondary" className="uppercase tracking-wide">
            Planned
          </Badge>
        }
        description={item?.description}
      />

      <EmptyState
        icon={Construction}
        title={`${label} isn’t available yet`}
        description="This module is planned for a future milestone. No forms, records or sample data are available here yet."
        action={
          <Link to={PATHS.appDashboard} className={buttonVariants({ variant: 'outline' })}>
            Back to dashboard
          </Link>
        }
      />
    </PageContainer>
  );
}

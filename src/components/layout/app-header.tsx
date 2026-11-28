import { useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { getBreadcrumbs } from '@/app/navigation/navigation.utils';
import { Breadcrumbs } from '@/components/navigation/breadcrumbs';
import { GlobalSearch } from '@/components/global/global-search';
import { QuickCreateMenu } from '@/components/global/quick-create-menu';
import { Button } from '@/components/ui/button';
import { UserMenu } from '@/components/layout/user-menu';
import { useUiStore } from '@/stores/ui.store';

export function AppHeader() {
  const location = useLocation();
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen);
  const breadcrumbs = getBreadcrumbs(location.pathname);
  const currentLabel = breadcrumbs.at(-1)?.label;

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-border bg-surface/95 px-3 backdrop-blur sm:px-4 lg:px-6">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-9 lg:hidden"
        aria-label="Open navigation"
        onClick={() => setMobileNavOpen(true)}
      >
        <Menu className="size-5" aria-hidden="true" />
      </Button>

      <div className="flex min-w-0 flex-1 items-center">
        <span className="truncate text-sm font-medium text-heading md:hidden">
          {currentLabel ?? 'Veyro'}
        </span>
        <Breadcrumbs items={breadcrumbs} className="hidden md:block" />
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <GlobalSearch />
        <QuickCreateMenu />
        <UserMenu />
      </div>
    </header>
  );
}

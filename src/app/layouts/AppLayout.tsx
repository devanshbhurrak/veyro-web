import { Outlet } from 'react-router-dom';
import { AppHeader } from '@/components/layout/app-header';
import { AppSidebar, type SidebarIdentity } from '@/components/layout/app-sidebar';
import { MobileNavigationDrawer } from '@/components/layout/mobile-navigation-drawer';
import { useAuth } from '@/modules/auth/hooks/use-auth';
import { useWorkspaceSetup } from '@/modules/workspaces/hooks/use-workspace-setup';

export function AppLayout() {
  const { user } = useAuth();
  const setup = useWorkspaceSetup(user?.id);

  const identity: SidebarIdentity = {
    workspaceName: setup.workspace?.name ?? null,
    companyName: setup.company?.trade_name ?? setup.company?.legal_name ?? null,
    ready: setup.status === 'ready',
  };

  return (
    <div className="flex min-h-dvh bg-background">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white focus:not-sr-only focus:absolute focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <AppSidebar identity={identity} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader />
        <main id="main-content" tabIndex={-1} className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
      <MobileNavigationDrawer identity={identity} />
    </div>
  );
}

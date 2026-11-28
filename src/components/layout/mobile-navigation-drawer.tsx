import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { SidebarContent, type SidebarIdentity } from '@/components/layout/app-sidebar';
import { useUiStore } from '@/stores/ui.store';

export function MobileNavigationDrawer({ identity }: { identity: SidebarIdentity }) {
  const open = useUiStore((state) => state.mobileNavOpen);
  const setOpen = useUiStore((state) => state.setMobileNavOpen);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent className="inset-y-0 left-0 h-dvh w-72 max-w-[85vw] border-y-0 border-l-0 border-r p-0">
        <SheetTitle className="sr-only">Application navigation</SheetTitle>
        <SheetDescription className="sr-only">
          Browse Veyro modules. Some destinations are planned for future milestones.
        </SheetDescription>
        <SidebarContent identity={identity} onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}

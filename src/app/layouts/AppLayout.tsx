import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { LogOut, ShieldOff, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { PATHS } from '@/app/router/paths';
import { useAuth, useLogout, useLogoutAll } from '@/modules/auth/hooks/use-auth';
import { getFormErrorMessage } from '@/modules/auth/lib/field-errors';

export function AppLayout() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const logoutMutation = useLogout();
  const logoutAllMutation = useLogoutAll();

  const isSigningOut = logoutMutation.isPending || logoutAllMutation.isPending;

  async function signOut(allSessions: boolean) {
    try {
      if (allSessions) {
        await logoutAllMutation.mutateAsync();
      } else {
        await logoutMutation.mutateAsync();
      }
      toast.success(allSessions ? 'Signed out of all devices.' : 'Signed out.');
      navigate(PATHS.login, { replace: true });
    } catch (error) {
      toast.error(getFormErrorMessage(error));
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <header className="flex h-16 items-center justify-between border-b border-border px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link to={PATHS.appDashboard} className="text-lg font-semibold text-heading no-underline">
            Veyro
          </Link>
          <nav aria-label="Main" className="hidden sm:block">
            <NavLink
              to={PATHS.appDashboard}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm font-medium no-underline ${
                  isActive
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`
              }
            >
              Dashboard
            </NavLink>
          </nav>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="gap-2" aria-label="Account menu">
              <span className="flex size-8 items-center justify-center rounded-full bg-muted">
                <UserRound className="size-4" aria-hidden="true" />
              </span>
              <span className="hidden max-w-48 truncate text-sm sm:inline">
                {user?.full_name ?? user?.email ?? 'Account'}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="font-normal">
              <p className="truncate text-sm font-medium">{user?.full_name}</p>
              <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              disabled={isSigningOut}
              onSelect={() => void signOut(false)}
              className="gap-2"
            >
              <LogOut className="size-4" aria-hidden="true" />
              Sign out
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={isSigningOut}
              onSelect={() => void signOut(true)}
              className="gap-2"
            >
              <ShieldOff className="size-4" aria-hidden="true" />
              Sign out of all devices
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}

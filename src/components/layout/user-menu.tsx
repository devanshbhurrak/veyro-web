import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { LogOut, ShieldOff } from 'lucide-react';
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

function initials(name: string | null | undefined, email: string | null | undefined): string {
  const source = name?.trim() || email?.split('@')[0] || 'Account';
  return source
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function UserMenu() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const logoutMutation = useLogout();
  const logoutAllMutation = useLogoutAll();

  const isSigningOut = logoutMutation.isPending || logoutAllMutation.isPending;
  const displayName = user?.full_name?.trim() || user?.email || 'Account';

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
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="gap-2 px-1.5 sm:px-2"
          aria-label="Account menu"
          disabled={isSigningOut}
        >
          <span
            className="flex size-8 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700"
            aria-hidden="true"
          >
            {initials(user?.full_name, user?.email)}
          </span>
          <span className="hidden max-w-40 truncate text-sm md:inline">{displayName}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="font-normal">
          <p className="truncate text-sm font-medium text-heading">
            {user?.full_name?.trim() || 'Account'}
          </p>
          {user?.email && <p className="truncate text-xs text-muted-foreground">{user.email}</p>}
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
  );
}

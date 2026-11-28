import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import type { Workspace } from '@/services/api/generated';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PATHS } from '@/app/router/paths';
import { useLogout } from '@/modules/auth/hooks/use-auth';
import { getFormErrorMessage } from '@/modules/auth/lib/field-errors';
import { OnboardingProgress } from '@/modules/onboarding/components/onboarding-progress';

interface OnboardingLayoutProps {
  title: string;
  description?: ReactNode;
  currentStep: number;
  children: ReactNode;
  workspaces?: Workspace[];
  activeWorkspaceId?: string | null;
  onSelectWorkspace?: (workspaceId: string) => void;
}

export function OnboardingLayout({
  title,
  description,
  currentStep,
  children,
  workspaces = [],
  activeWorkspaceId,
  onSelectWorkspace,
}: OnboardingLayoutProps) {
  const navigate = useNavigate();
  const logoutMutation = useLogout();
  const selectableWorkspaces = workspaces.filter(
    (workspace): workspace is Workspace & { id: string } => Boolean(workspace.id)
  );
  const canSwitchWorkspace = selectableWorkspaces.length > 1 && Boolean(onSelectWorkspace);

  async function signOut() {
    try {
      await logoutMutation.mutateAsync();
      navigate(PATHS.login, { replace: true });
    } catch (error) {
      toast.error(getFormErrorMessage(error));
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-muted/40">
      <a
        href="#onboarding-main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-foreground"
      >
        Skip to content
      </a>
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-4">
            <span className="flex size-9 items-center justify-center rounded-lg bg-brand-600 text-base font-semibold text-white">
              V
            </span>
            <span className="text-lg font-semibold tracking-tight text-heading">Veyro</span>
            <OnboardingProgress current={currentStep} />
          </div>
          <div className="flex items-center gap-2">
            {canSwitchWorkspace ? (
              <div className="flex items-center gap-2">
                <label htmlFor="workspace-switcher" className="sr-only">
                  Active workspace
                </label>
                <Select
                  value={activeWorkspaceId ?? ''}
                  onValueChange={(value) => onSelectWorkspace?.(value)}
                >
                  <SelectTrigger id="workspace-switcher" className="h-9 w-48">
                    <SelectValue placeholder="Choose workspace" />
                  </SelectTrigger>
                  <SelectContent>
                    {selectableWorkspaces.map((workspace) => (
                      <SelectItem key={workspace.id} value={workspace.id}>
                        {workspace.name ?? workspace.slug}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : null}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => void signOut()}
              disabled={logoutMutation.isPending}
              aria-busy={logoutMutation.isPending}
            >
              {logoutMutation.isPending ? (
                <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogOut className="mr-2 size-4" aria-hidden="true" />
              )}
              Sign out
            </Button>
          </div>
        </div>
      </header>

      <main id="onboarding-main" className="flex flex-1 justify-center px-4 py-8 sm:px-6 sm:py-12">
        <Card className="h-fit w-full max-w-3xl border-border/80 shadow-lg">
          <CardHeader className="space-y-2">
            <CardTitle className="text-2xl">{title}</CardTitle>
            {description ? <CardDescription>{description}</CardDescription> : null}
          </CardHeader>
          <CardContent>{children}</CardContent>
        </Card>
      </main>
      <footer className="px-4 py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Veyro
      </footer>
    </div>
  );
}

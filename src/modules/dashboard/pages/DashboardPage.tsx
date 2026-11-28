import { CheckCircle2, Circle } from 'lucide-react';
import { PageContainer } from '@/components/shared/page-container/page-container';
import { PageHeader } from '@/components/shared/page-header/page-header';
import { PageSection } from '@/components/shared/page-section/page-section';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/modules/auth/hooks/use-auth';
import { useWorkspaceSetup } from '@/modules/workspaces/hooks/use-workspace-setup';

function ContextSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2" aria-label="Loading business context">
      <Skeleton className="h-36 w-full" />
      <Skeleton className="h-36 w-full" />
    </div>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const setup = useWorkspaceSetup(user?.id);
  const companyName = setup.company?.trade_name ?? setup.company?.legal_name ?? null;
  const location = [setup.company?.city, setup.company?.state_code].filter(Boolean).join(', ');

  return (
    <PageContainer className="space-y-8">
      <PageHeader
        title="Dashboard"
        description={
          companyName ? (
            <>
              Welcome to {companyName}. This is the starting point for your Veyro workspace;
              business summaries will appear here as modules become available.
            </>
          ) : (
            <>Welcome to Veyro. Business summaries will appear here as modules become available.</>
          )
        }
      />

      <PageSection
        title="Current context"
        description="The business and workspace Veyro has loaded for this session."
      >
        {setup.status === 'loading' ? (
          <ContextSkeleton />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader className="p-5 pb-2">
                <CardTitle className="text-base">Business</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1 p-5 pt-2">
                <p className="text-lg font-semibold text-heading">
                  {companyName ?? 'Business details unavailable'}
                </p>
                {setup.company?.legal_name && setup.company.legal_name !== companyName && (
                  <p className="text-sm text-muted-foreground">{setup.company.legal_name}</p>
                )}
                {location && <p className="text-sm text-muted-foreground">{location}</p>}
                <p className="pt-2 text-xs text-muted-foreground">
                  Primary company for this workspace
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="p-5 pb-2">
                <CardTitle className="text-base">Workspace</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1 p-5 pt-2">
                <p className="text-lg font-semibold text-heading">
                  {setup.workspace?.name ?? 'Workspace details unavailable'}
                </p>
                {setup.workspace?.roles && setup.workspace.roles.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {setup.workspace.roles.map((role) => (
                      <Badge key={role} variant="secondary">
                        {role}
                      </Badge>
                    ))}
                  </div>
                )}
                <p className="pt-2 text-xs text-muted-foreground">Your active Veyro workspace</p>
              </CardContent>
            </Card>
          </div>
        )}
      </PageSection>

      {setup.status === 'ready' && setup.readiness?.checklist?.length ? (
        <PageSection
          title="Workspace readiness"
          description={
            setup.readiness.completed != null && setup.readiness.mandatory != null
              ? `${setup.readiness.completed} of ${setup.readiness.mandatory} required setup steps complete.`
              : 'The setup steps reported by Veyro.'
          }
        >
          <Card>
            <CardContent className="divide-y divide-border p-0">
              {setup.readiness.checklist.map((item, index) => (
                <div key={item.key ?? index} className="flex items-start gap-3 px-5 py-3.5 text-sm">
                  {item.complete ? (
                    <CheckCircle2
                      className="mt-0.5 size-4 shrink-0 text-success"
                      aria-hidden="true"
                    />
                  ) : (
                    <Circle
                      className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="font-medium text-heading">{item.label}</p>
                    {item.message && (
                      <p className="text-xs text-muted-foreground">{item.message}</p>
                    )}
                  </div>
                  <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                    {item.complete ? 'Complete' : item.mandatory ? 'Required' : 'Optional'}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </PageSection>
      ) : null}

      <PageSection title="Explore Veyro">
        <Card>
          <CardContent className="space-y-2 p-5">
            <p className="text-sm text-foreground">
              Your workspace is ready. Use the sidebar to navigate Veyro.
            </p>
            <p className="text-sm text-muted-foreground">
              Parties are available now. Sales, purchases, payments, inventory and reports are
              planned for future milestones and are shown as unavailable until their workflows
              exist.
            </p>
          </CardContent>
        </Card>
      </PageSection>
    </PageContainer>
  );
}

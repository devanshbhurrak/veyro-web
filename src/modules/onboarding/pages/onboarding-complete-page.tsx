import { useNavigate } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { useAuth } from '@/modules/auth/hooks/use-auth';
import { SessionLoadingScreen } from '@/modules/auth/components/session-status';
import { InitializationStatus } from '@/modules/onboarding/components/initialization-status';
import { OnboardingLayout } from '@/modules/onboarding/components/onboarding-layout';
import { useWorkspaceSetup } from '@/modules/workspaces/hooks/use-workspace-setup';

export function OnboardingCompletePage() {
  useDocumentTitle('Finishing setup');
  const navigate = useNavigate();
  const { user } = useAuth();
  const setup = useWorkspaceSetup(user?.id);

  if (!setup.workspace) {
    return <SessionLoadingScreen message="Loading your workspace…" />;
  }

  return (
    <OnboardingLayout
      currentStep={2}
      title="Setting up your workspace"
      description={`Preparing ${setup.workspace.name ?? 'your workspace'} with its default accounting configuration.`}
      workspaces={setup.workspaces}
      activeWorkspaceId={setup.workspace.id}
      onSelectWorkspace={setup.setActiveWorkspace}
    >
      <InitializationStatus
        readiness={setup.readiness}
        isFetching={setup.isFetching}
        onRetry={() => void setup.refetch()}
        onContinue={() => navigate(PATHS.appDashboard, { replace: true })}
      />
    </OnboardingLayout>
  );
}

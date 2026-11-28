import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PageContainer } from '@/components/shared/page-container/page-container';
import { PageHeader } from '@/components/shared/page-header/page-header';
import { PageSection } from '@/components/shared/page-section/page-section';
import { EmptyState } from '@/components/shared/empty-state/empty-state';
import { LoadingState } from '@/components/shared/loading-state/loading-state';
import { ErrorState } from '@/components/shared/error-state/error-state';
import { AccessDeniedState } from '@/components/shared/access-denied-state/access-denied-state';
import { ConfirmDialog } from '@/components/shared/confirm-dialog/confirm-dialog';
import { Button } from '@/components/ui/button';
import { renderWithProviders } from '@/test/render';

describe('page framework', () => {
  it('renders PageContainer content with the selected width', () => {
    const { container } = renderWithProviders(
      <PageContainer width="narrow">
        <p>Page body</p>
      </PageContainer>
    );

    expect(screen.getByText('Page body')).toBeInTheDocument();
    expect(container.firstElementChild).toHaveClass('max-w-3xl');
  });

  it('renders PageHeader title, description, breadcrumbs and actions', () => {
    renderWithProviders(
      <PageHeader
        title="Parties"
        description="Customers and suppliers"
        breadcrumbs={[{ label: 'Business Management' }, { label: 'Parties', to: '/app/parties' }]}
        actions={<Button>Add party</Button>}
      />
    );

    expect(screen.getByRole('heading', { name: 'Parties', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('Customers and suppliers')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add party' })).toBeInTheDocument();
  });

  it('renders PageSection with an accessible heading and optional actions', () => {
    renderWithProviders(
      <PageSection title="Recent activity" actions={<Button>View all</Button>}>
        <p>Section content</p>
      </PageSection>
    );

    expect(screen.getByRole('heading', { name: 'Recent activity' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'View all' })).toBeInTheDocument();
    expect(screen.getByText('Section content')).toBeInTheDocument();
  });
});

describe('shared states', () => {
  it('renders an empty state with an action slot', () => {
    renderWithProviders(
      <EmptyState
        title="No parties yet"
        description="Add your first customer or supplier."
        action={<Button>Add party</Button>}
      />
    );

    expect(screen.getByRole('heading', { name: 'No parties yet' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add party' })).toBeInTheDocument();
  });

  it('renders loading indicators with status semantics', () => {
    const { unmount } = renderWithProviders(<LoadingState />);
    expect(screen.getByRole('status')).toHaveAccessibleName('Loading…');
    unmount();

    renderWithProviders(<LoadingState message="Loading parties…" variant="skeleton" />);
    expect(screen.getByRole('status')).toHaveAccessibleName('Loading parties…');
  });

  it('renders a retryable error state without backend details', async () => {
    const onRetry = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<ErrorState onRetry={onRetry} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('renders an access denied state', () => {
    renderWithProviders(<AccessDeniedState />);
    expect(screen.getByRole('alert')).toHaveTextContent('Access denied');
    expect(screen.getByRole('alert')).not.toHaveTextContent(/sql|stack/i);
  });
});

describe('ConfirmDialog', () => {
  it('cancels without invoking the confirmation', async () => {
    const onConfirm = vi.fn();
    const onOpenChange = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(
      <ConfirmDialog
        open
        onOpenChange={onOpenChange}
        title="Delete party?"
        description="This cannot be undone."
        onConfirm={onConfirm}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('confirms asynchronously and closes', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    const onOpenChange = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(
      <ConfirmDialog open onOpenChange={onOpenChange} title="Continue?" onConfirm={onConfirm} />
    );

    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
  });

  it('keeps the dialog open and explains a failed confirmation', async () => {
    const onConfirm = vi.fn().mockRejectedValue(new Error('backend detail'));
    const onOpenChange = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(
      <ConfirmDialog
        open
        onOpenChange={onOpenChange}
        title="Delete party?"
        destructive
        onConfirm={onConfirm}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'We couldn’t complete this action. Please try again.'
    );
    expect(screen.getByRole('alert')).not.toHaveTextContent('backend detail');
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
  });
});

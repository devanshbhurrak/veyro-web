import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { InitializationStatus } from '@/modules/onboarding/components/initialization-status';
import { renderWithProviders } from '@/test/render';

describe('InitializationStatus', () => {
  it('shows the real checklist and disables continuation while setup is incomplete', async () => {
    const onRetry = vi.fn();
    const onContinue = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(
      <InitializationStatus
        isFetching={false}
        onRetry={onRetry}
        onContinue={onContinue}
        readiness={{
          ready: false,
          completed: 10,
          mandatory: 12,
          checklist: [
            {
              key: 'number_series',
              label: 'Document number series',
              complete: false,
              message: 'Create the required document number series.',
            },
            { key: 'company_settings', label: 'Company settings', complete: true },
          ],
        }}
      />
    );

    expect(screen.getByText('10 of 12 complete')).toBeInTheDocument();
    expect(screen.getByText('Create the required document number series.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Go to dashboard' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Check again' }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('allows continuation only after the backend reports readiness', async () => {
    const onContinue = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(
      <InitializationStatus
        isFetching={false}
        onRetry={vi.fn()}
        onContinue={onContinue}
        readiness={{ ready: true, completed: 12, mandatory: 12, checklist: [] }}
      />
    );

    expect(screen.getByText('Your workspace is ready.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Go to dashboard' }));
    expect(onContinue).toHaveBeenCalled();
  });
});

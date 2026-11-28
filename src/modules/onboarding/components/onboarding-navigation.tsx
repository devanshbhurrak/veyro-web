import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface OnboardingNavigationProps {
  onBack?: () => void;
  onContinue?: () => void;
  backLabel?: string;
  continueLabel?: string;
  isSubmitting?: boolean;
  submit?: boolean;
  disabled?: boolean;
}

export function OnboardingNavigation({
  onBack,
  onContinue,
  backLabel = 'Back',
  continueLabel = 'Continue',
  isSubmitting = false,
  submit = false,
  disabled = false,
}: OnboardingNavigationProps) {
  return (
    <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-between">
      {onBack ? (
        <Button type="button" variant="outline" onClick={onBack} disabled={isSubmitting}>
          {backLabel}
        </Button>
      ) : (
        <span />
      )}
      <Button
        type={submit ? 'submit' : 'button'}
        onClick={
          submit
            ? undefined
            : (event) => {
                // The parent swaps this button for a submit button on the
                // review step. Cancelling the default action keeps this same
                // click from submitting the form once that re-render lands.
                event.preventDefault();
                onContinue?.();
              }
        }
        disabled={disabled || isSubmitting}
        aria-busy={isSubmitting}
        className="sm:min-w-32"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
            Saving…
          </>
        ) : (
          continueLabel
        )}
      </Button>
    </div>
  );
}

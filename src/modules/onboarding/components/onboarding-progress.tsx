import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const ONBOARDING_STEPS = ['Workspace', 'Business profile', 'Ready'];

interface OnboardingProgressProps {
  /** Zero-based index of the current onboarding phase. */
  current: number;
}

export function OnboardingProgress({ current }: OnboardingProgressProps) {
  return (
    <ol
      className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs"
      aria-label="Onboarding steps"
    >
      {ONBOARDING_STEPS.map((label, index) => {
        const complete = index < current;
        const active = index === current;
        return (
          <li key={label} className="flex items-center gap-2">
            <span
              className={cn(
                'flex size-5 items-center justify-center rounded-full border text-[10px] font-semibold',
                complete && 'border-brand-600 bg-brand-600 text-white',
                active && 'border-brand-600 text-brand-700',
                !complete && !active && 'border-border text-muted-foreground'
              )}
              aria-hidden="true"
            >
              {complete ? <Check className="size-3" /> : index + 1}
            </span>
            <span
              className={cn(
                active ? 'font-medium text-foreground' : 'text-muted-foreground',
                'whitespace-nowrap'
              )}
              aria-current={active ? 'step' : undefined}
            >
              {label}
            </span>
            {index < ONBOARDING_STEPS.length - 1 ? (
              <span className="mx-1 h-px w-4 bg-border sm:w-8" aria-hidden="true" />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

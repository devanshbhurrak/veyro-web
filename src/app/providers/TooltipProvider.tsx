import type { ReactNode } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider as RadixTooltipProvider } from '@/components/ui/tooltip';

export function TooltipProvider({ children }: { children: ReactNode }) {
  return (
    <RadixTooltipProvider delayDuration={200} skipDelayDuration={300}>
      <Toaster position="top-right" richColors />
      {children}
    </RadixTooltipProvider>
  );
}

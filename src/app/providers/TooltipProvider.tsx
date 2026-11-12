import { Toaster } from '@/components/ui/sonner';

export function TooltipProvider({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Toaster position="top-right" richColors />
      {children}
    </>
  );
}

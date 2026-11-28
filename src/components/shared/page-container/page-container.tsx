import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type PageWidth = 'default' | 'narrow' | 'wide' | 'full';

const widthClasses: Record<PageWidth, string> = {
  default: 'max-w-7xl',
  narrow: 'max-w-3xl',
  wide: 'max-w-[90rem]',
  full: 'max-w-none',
};

export function PageContainer({
  children,
  className,
  width = 'default',
}: {
  children: ReactNode;
  className?: string;
  width?: PageWidth;
}) {
  return (
    <div
      className={cn(
        'mx-auto w-full px-4 py-6 sm:px-6 lg:px-8 lg:py-8',
        widthClasses[width],
        className
      )}
    >
      {children}
    </div>
  );
}

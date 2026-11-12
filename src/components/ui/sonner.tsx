'use client';

import { Toaster as SonnerToaster, type ToasterProps } from 'sonner';

export const Toaster = ({
  position,
  className,
  richColors,
  expand,
  closeButton,
  theme,
}: {
  position?: ToasterProps['position'];
  className?: string;
  richColors?: boolean;
  expand?: boolean;
  closeButton?: boolean;
  theme?: 'light' | 'dark' | 'system';
}) => {
  return (
    <SonnerToaster
      position={position}
      className={className}
      richColors={richColors}
      expand={expand}
      closeButton={closeButton}
      theme={theme}
    />
  );
};

export type ToastProps = ToasterProps;

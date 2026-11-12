import { Suspense } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { routes } from '@/app/router';
import { GlobalErrorBoundary } from '@/app/errors/GlobalErrorBoundary';
import { QueryProvider } from '@/app/providers/QueryProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { TooltipProvider } from '@/app/providers/TooltipProvider';
import { SessionLoadingScreen } from '@/modules/auth/components/session-status';

const router = createBrowserRouter(routes);

export function App() {
  return (
    <GlobalErrorBoundary>
      <ThemeProvider>
        <QueryProvider>
          <TooltipProvider>
            <Suspense fallback={<SessionLoadingScreen />}>
              <RouterProvider router={router} />
            </Suspense>
          </TooltipProvider>
        </QueryProvider>
      </ThemeProvider>
    </GlobalErrorBoundary>
  );
}

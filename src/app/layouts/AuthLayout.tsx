import { Link, Outlet } from 'react-router-dom';

export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-muted/40">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-foreground"
      >
        Skip to content
      </a>
      <header className="flex items-center justify-between px-4 py-5 sm:px-8">
        <Link
          to="/"
          className="text-lg font-semibold tracking-tight text-heading no-underline hover:text-brand-700"
        >
          Veyro
        </Link>
        <span className="text-xs text-muted-foreground">Business management, simplified</span>
      </header>
      <main
        id="main-content"
        className="flex flex-1 items-center justify-center px-4 pb-10 pt-2 sm:px-6"
      >
        <Outlet />
      </main>
      <footer className="px-4 py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Veyro
      </footer>
    </div>
  );
}

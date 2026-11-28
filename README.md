# Veyro Web Frontend

Frontend for the Veyro business management and accounting application.

## Stack

- React 19 + TypeScript (strict)
- Vite (dev server & production build)
- React Router 7 (routing)
- TanStack Query (server state / session)
- Zustand (lightweight client UI state only)
- React Hook Form + Zod (forms & validation)
- Tailwind CSS v4 + Radix UI primitives (design system)
- Sonner (toasts)
- Vitest + React Testing Library (unit tests)
- Playwright (E2E smoke tests)

## Directory layout

```
frontend/
  src/
    app/            App shell, router, providers, error boundaries, pages
    components/     UI primitives (shadcn-style) + shared components
    lib/            env config, formatters, zod-form helper
    modules/        business modules (auth, dashboard, ...)
    services/api/   API client, error normalisation, generated types
    stores/         Zustand stores (UI state only, no server cache)
    styles/         Tailwind theme, globals, fonts
    test/           Vitest setup, mocks, factories, utils
  e2e/              Playwright smoke and auth tests
  .github/workflows CI
```

## Getting started

```bash
# Install dependencies
pnpm install

# Start the dev server (http://localhost:5173)
pnpm dev

# Run unit tests
pnpm test:run

# Run E2E smoke tests (starts the dev server)
pnpm test:e2e

# Production build
pnpm build

# Lint, format check, typecheck, tests, and build
pnpm check
```

## Environment variables

Create a `.env` from `.env.example`:

| Variable            | Default       | Description                     |
| ------------------- | ------------- | ------------------------------- |
| `VITE_API_BASE_URL` | `/api/v1`     | Base URL for the Go backend API |
| `VITE_APP_NAME`     | `Veyro`       | Application name                |
| `VITE_APP_ENV`      | `development` | Deployment environment          |
| `VITE_APP_VERSION`  | `0.1.0`       | Application version             |

## Authentication

Sessions are owned by the Go backend. The refresh token lives in an `HttpOnly`, `Secure`, `SameSite` cookie; the short-lived access token is kept in memory only. No token is written to `localStorage`, `sessionStorage`, IndexedDB or Zustand. CSRF uses a double-submit cookie header for cookie-based refresh.

See [AUTHENTICATION.md](./AUTHENTICATION.md), [AUTH_API_CONTRACT.md](./AUTH_API_CONTRACT.md), [SECURITY.md](./SECURITY.md), [TESTING.md](./TESTING.md) and the [Milestone 2 report](./MILESTONE_2_IMPLEMENTATION_REPORT.md).

## Scripts

- `pnpm dev` — start Vite dev server
- `pnpm build` — typecheck + production build
- `pnpm preview` — preview production build
- `pnpm test:run` — run Vitest unit tests once
- `pnpm test:e2e` — run Playwright E2E smoke tests
- `pnpm lint` — run ESLint
- `pnpm lint:fix` — run ESLint with auto-fix
- `pnpm format` — format with Prettier
- `pnpm format:check` — check Prettier formatting
- `pnpm typecheck` — run TypeScript
- `pnpm check` — run format, lint, typecheck, tests, and build
- `pnpm api:generate` — generate API types from `backend/api/openapi.yaml`

## CI

GitHub Actions runs lint, typecheck, unit tests, E2E tests, and the production build on push and pull requests to `main` and `develop`.

## Documentation

- [AUTHENTICATION.md](./AUTHENTICATION.md) — auth/session architecture and flows
- [AUTH_API_CONTRACT.md](./AUTH_API_CONTRACT.md) — verified backend contract and gaps
- [SECURITY.md](./SECURITY.md) — token handling, CSRF and residual risks
- [TESTING.md](./TESTING.md) — test coverage, commands and limitations
- [MILESTONE_2_IMPLEMENTATION_REPORT.md](./MILESTONE_2_IMPLEMENTATION_REPORT.md) — delivery report

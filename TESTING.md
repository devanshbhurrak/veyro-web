# Testing Authentication

## Commands

Run from `frontend/`:

```bash
pnpm format:check     # Prettier
pnpm lint             # ESLint
pnpm typecheck        # tsc -b
pnpm test:run         # Vitest unit/component tests (83)
pnpm test:e2e         # Playwright, starts Vite on :5180 (32 tests)
pnpm build            # tsc -b && vite build
pnpm check            # all of the above except E2E
```

E2E is split across desktop Chrome and Pixel 5 mobile emulation. The dev server uses
port **5180** because 5173 may be occupied; `playwright.config.ts` starts it
automatically and reuses an existing server outside CI.

## Unit and component coverage (Vitest + RTL)

| File                                                                                                   | Covers                                                                                                                                                                                          |
| ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/modules/auth/api/auth.api.test.ts`                                                                | Endpoint paths, payload shapes, CSRF header on refresh, `credentials: include`, skip-auth calls                                                                                                 |
| `src/modules/auth/hooks/use-auth.test.tsx`                                                             | Bootstrap 401 vs 403, refresh retry policy, login token hygiene (no refresh token in mutation result, no browser storage), cache reset, expiry cleanup + notice, logout clearing state          |
| `src/modules/auth/pages/auth-pages.test.tsx`                                                           | Login (fields, unverified email, invalid credentials, expiry notice, password visibility, safe redirect), registration validation/conflict/verification, forgot/reset success and invalid token |
| `src/modules/auth/schemas/auth.schemas.test.ts`                                                        | Password policy, email/name validation, confirmation mismatch                                                                                                                                   |
| `src/app/router/route-guards.test.tsx`                                                                 | Loading/redirect/error states, safe `?next=`, authenticated redirects, workspace loading/error/onboarding/ready routing                                                                         |     | `src/modules/workspaces/hooks/use-workspace-setup.test.tsx` | No workspace (`null` or `[]`) → onboarding, missing company (404) → onboarding, company present → ready, API failure → error, no call without a user |
| `src/services/api/errors.test.ts`                                                                      | Error envelope normalisation                                                                                                                                                                    |
| `src/stores/ui.store.test.ts`, `src/lib/formatters/index.test.ts`, `src/components/ui/button.test.tsx` | Milestone 1 support code                                                                                                                                                                        |

Tests use `src/test/render.tsx` (fresh QueryClient, router, providers) and
`src/test/setup.ts` (jest-dom, RTL cleanup, CSRF cookie cleanup). Auth API modules are
mocked with `vi.mock`; assertions target user-visible behaviour, not hook internals.

## E2E coverage (Playwright)

`e2e/auth/auth.spec.ts` (12 scenarios × 2 projects):

1. Sign in, land on dashboard, assert no access/refresh token in localStorage or
   sessionStorage.
2. Invalid credentials show the backend message and preserve the email.
3. Guard redirect to login preserves `?next=` and returns to the requested page.
4. Registration validates locally before any API call.
5. Registration shows the email-verification step.
6. Email verification with a token.
7. Forgot-password neutral confirmation.
8. Password reset with a token.
9. Restore a session from refresh (mocked), then sign out from the account menu.
10. Keyboard-only sign in.
11. Signed-in user with no workspace is routed to `/app/onboarding`.
12. Failed renewal clears the session and shows the expiry notice on login.

`e2e/smoke/smoke.spec.ts` covers public page load, unauthenticated redirect, 404 and the
mobile app shell.

### What E2E mocks, and why

All `/api/v1/auth/*`, `/api/v1/workspaces` and `/api/v1/workspaces/{id}/company` calls are
intercepted with `page.route`. The browser never receives real `Set-Cookie` headers
through `route.fulfill`, so cookies, CSRF and refresh rotation are not exercised by E2E.
These tests verify frontend routing, rendering, request payloads and state transitions
against the documented backend contract — **not** live backend integration.

## Live backend verification (13 November 2026)

With PostgreSQL 15, the Go API and outbox worker running locally, these checks passed
against the real backend:

- `GET /health` and `GET /ready` → `200`.
- Registration `201`; verification email written by the log provider; verification `200`.
- Login `200` with `veyro_refresh` (HttpOnly, `Path=/api/v1/auth`, `SameSite=Lax`) and
  `veyro_csrf`; `GET /auth/me` `200`.
- Empty workspace list returns `{"workspaces":null}`. This exposed and fixed a null
  dereference in the workspace resolver; a regression test now covers it.
- Workspace create `201`, company lookup before onboarding `404 company_not_found`,
  company create `201`, company lookup after onboarding `200`.
- Refresh without `X-CSRF-Token` → `403 csrf_failed`; with it → `200`.
- Browser (Chromium, real API): login → `/app/dashboard`, workspace/company requests
  `200`, no tokens in localStorage/sessionStorage; sign-out → `204`, cookies cleared.
- Browser reload with an existing session → `403 csrf_failed` and the session error
  screen showing “A valid CSRF token is required.” This confirms the cookie-scope defect;
  it is not a frontend storage bug.

### Remaining limitations

- **Real session restoration after reload is blocked** by the backend CSRF cookie scope
  (`Path=/api/v1/auth`), so app JavaScript cannot read the cookie. See
  `AUTH_API_CONTRACT.md` for the recommended backend fix.
- Email delivery was the development log provider; no SMTP provider was exercised.
- Browser checks covered Chromium. No visual regression, screen-reader audit, or
  rate-limit/lockout testing was performed.
- The backend API binary built and served the live checks, but the full Go suite currently
  fails in the unrelated, concurrently modified `internal/modules/catalogue` package.

Do not report the mocked Playwright suite as proof of live authentication; the live
results above come from separate manual/browser checks.

## Running against a real backend (manual)

1. Start PostgreSQL and the backend using the backend's documented Docker Compose and
   migration commands. Confirm readiness, e.g.
   `curl -i http://localhost:8080/health` and `/ready`.
2. Point the backend at the frontend origin for email links:
   `APP_BASE_URL=http://localhost:5173`, and keep the frontend origin in
   `HTTP_ALLOWED_ORIGINS`.
3. Start the frontend with `pnpm dev` (Vite proxies `/api` to `localhost:8080`).
4. Register, then obtain the verification token through the backend's normal email
   delivery/development mechanism (do not bypass verification in application code).
5. Sign in and verify the workspace routing. A new user normally has no workspace and is
   routed to `/app/onboarding`; creating a workspace and primary company currently
   requires the backend APIs (there is no onboarding UI in this milestone).
6. To test reload restoration, first apply the CSRF cookie-path fix described in
   `AUTH_API_CONTRACT.md`; without it, expect `403 csrf_failed`.

## Test-writing rules for this module

- Test observable behaviour (rendered text, URL, storage, request headers) rather than
  implementation details.
- Never weaken an assertion or skip a test to make a check pass.
- Clear the access token, Zustand state and QueryClient between tests to avoid session
  leakage.
- Mock the network at the API-module level in Vitest and at `page.route` in Playwright.
- Keep E2E mocks aligned with the real backend contract; when the contract changes,
  update `AUTH_API_CONTRACT.md` and the mocks together.

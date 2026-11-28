# Authentication & Session Management

Milestone 2 implementation for the Veyro web frontend. The Go backend is the only
authentication authority; this document describes how the SPA consumes it.

## Architecture

```
src/modules/auth/
  api/auth.api.ts          Typed calls to /api/v1/auth/*
  hooks/use-auth.ts        TanStack Query session + all auth mutations
  schemas/                 Zod validation shared by forms
  pages/                   Login, Register, VerifyEmail, Forgot, Reset
  components/              AuthCard, AuthAlert, fields, session status screens
  lib/redirect.ts          Same-origin `next` sanitisation
  lib/field-errors.ts      Maps `error.details` / codes to form fields
src/modules/workspaces/
  api/workspace.api.ts     Workspace list + primary company lookup
  hooks/use-workspace-setup.ts
                           Backend-driven onboarding/ready state
src/services/api/
  client.ts                Fetch wrapper, bearer header, 401 single-flight retry
  session-bridge.ts        Refresh handler + expiry notifications
  access-token.ts          In-memory access token
src/app/router/
  route-guards.tsx         RequireAuth, RequireWorkspace, RedirectIfAuthenticated
src/stores/app.store.ts    UI state only (company context, expiry notice)
```

State ownership:

| State             | Location                             | Persistence                 |
| ----------------- | ------------------------------------ | --------------------------- |
| Access token      | Module variable in `access-token.ts` | Memory only, lost on reload |
| Refresh token     | HttpOnly `veyro_refresh` cookie      | Backend-managed             |
| CSRF token        | Readable `veyro_csrf` cookie         | Backend-managed             |
| Safe user profile | TanStack Query `['auth','session']`  | Memory only                 |
| Company context   | Zustand `app.store`                  | Memory only                 |
| Company data      | TanStack Query (future modules)      | Memory only                 |

Nothing sensitive is written to localStorage, sessionStorage, IndexedDB, cookies set by
the SPA, or Zustand persistence.

## Session bootstrap

`useSession()` runs `POST /auth/refresh` once with `credentials: 'include'` and the
`X-CSRF-Token` header when the cookie is readable.

- `200`: access token is placed in memory, user profile in the query cache → `authenticated`.
- `401`: no usable session → `unauthenticated` (access token cleared, no error screen).
- `403` / `5xx` / network error: `error`, with a retry screen. A CSRF or backend failure
  is **not** treated as a logout.
- Retries: up to 2 for network and `5xx`; never for `401`/`403`.

On reload the access token is gone, so the refresh cookie is the only continuity
mechanism. See [Known limitation](#known-limitation-csrf-cookie-scope).

## Flows

### Registration and verification

1. `/register` validates name, email, password policy and confirmation with Zod.
2. `POST /auth/register` → `201 { message }`; the page switches to “Check your email”.
   `409 registration_conflict` is mapped to the email field.
3. The email link points to `/verify-email?token=…`; `POST /auth/verify-email` runs once
   on mount. Invalid, expired or already-used tokens show the backend message with a
   link to request a new email.
4. `VerifyEmailPage` also supports resending: `POST /auth/verify-email/resend`. It always
   shows the same neutral confirmation to avoid account enumeration.

### Login

1. RHF + Zod validate input; server field details are mapped via `error.details`.
2. `POST /auth/login` returns `AuthResult`; only `user` is returned from the mutation so
   tokens never enter the mutation cache. `access_token` goes to memory.
3. `email_not_verified` renders a resend link prefilled with the email; other errors use
   the backend message (e.g. `invalid_credentials`, `account_disabled`).
4. Redirect uses `?next=` only when it is a safe same-origin path, otherwise
   `/app/dashboard`. Auth pages are rejected as destinations to prevent loops.
5. `RedirectIfAuthenticated` sends already signed-in users away from `/login`,
   `/register`, `/forgot-password`, `/reset-password`, `/verify-email`.

### Access-token expiry during use

The API client attaches the in-memory bearer token. On a `401` for a normal request it
invokes one shared refresh promise (single-flight), retries the original request once,
and only emits session expiry if renewal fails with `401`.

### Session expiry / revocation

When renewal fails with `401`, `session-bridge` emits an expiry event. The listener in
`useSession`:

1. clears the access token,
2. removes all non-auth TanStack queries (workspace, company and future business data),
3. resets the session cache to `null`,
4. clears company context in Zustand,
5. sets `sessionExpired`.

Guards then redirect to `/login`, which shows “Your session expired or was revoked.
Sign in again to continue.” Plain authorization failures (`403`) and network errors do
not trigger logout.

### Logout

`POST /auth/logout` revokes the current session and clears cookies. The mutation clears
the access token, every non-auth query, session cache, company context and the expiry
notice. An already-invalid session (`401`) is treated as successfully signed out; other
failures surface as an error and keep the current state. `logout-all` follows the same
cleanup path.

### Password reset

- `/forgot-password` → `POST /auth/password/forgot` → neutral “Check your email”.
- `/reset-password?token=…` → validates the new password → `POST /auth/password/reset`
  (expects `204`). Success links back to `/login`.
- Missing/invalid token shows a dedicated state with a link to request a new email.
- The backend revokes all sessions on reset, so the user signs in again.

## Route protection and post-login routing

```
/                       public
/login /register        public, redirect if authenticated
/forgot-password        public
/reset-password         public
/verify-email           public
/app/onboarding         RequireAuth + RequireWorkspace
/app/*                  RequireAuth + RequireWorkspace + AppLayout
```

`RequireWorkspace` calls `GET /workspaces`; if a workspace exists it calls
`GET /workspaces/{id}/company`. The API serializes an empty workspace list as `null`,
which is handled the same as an empty list:

| Backend state             | Destination                          |
| ------------------------- | ------------------------------------ |
| No workspaces             | `/app/onboarding`                    |
| `company_not_found` (404) | `/app/onboarding`                    |
| Company found             | business route (`/app/dashboard`, …) |
| Load failure              | retry screen (not a logout)          |

`/app/onboarding` is a deliberate placeholder for the next milestone: it confirms the
authenticated account and offers sign-out. It does not implement company setup. Users
with a ready workspace are redirected away from it to `/app/dashboard`.

Guards are UX only. They do not replace backend authorization, and a compromised client
can bypass them; every request is still authorized by the backend.

## UX states

- **Loading:** full-page “Checking your session…” during bootstrap; “Loading your
  workspace…” while resolving onboarding state.
- **Errors:** session-load and workspace-load failures use retry screens showing the
  backend message; 403 is explicitly not a logout.
- **Forms:** disabled submit with spinner (`aria-busy`), inline field errors, form-level
  alert, preserved email on failed login.
- **Empty/neutral:** resend and forgot-password always show the same confirmation.
- **Expired session:** informational alert on the login page after automatic sign-out.

## Configuration

| Variable                          | Purpose                                                                                     |
| --------------------------------- | ------------------------------------------------------------------------------------------- |
| `VITE_API_BASE_URL`               | API base, default `/api/v1` (Vite proxies `/api` to `localhost:8080`)                       |
| `APP_BASE_URL` (backend)          | Origin used in verification/reset email links; set to `http://localhost:5173` for local dev |
| `AUTH_COOKIE_SECURE` (backend)    | Must be `true` outside local HTTP                                                           |
| `AUTH_COOKIE_SAME_SITE` (backend) | Default `lax`; use `none` + Secure only for cross-site deployments                          |
| `HTTP_ALLOWED_ORIGINS` (backend)  | Must include the frontend origin for cross-origin use                                       |

## Known limitation: CSRF cookie scope

`veyro_csrf` is set with `Path=/api/v1/auth`. Browser JavaScript on `/login` or `/app/...`
cannot read it, so the SPA cannot attach `X-CSRF-Token` to the bootstrap refresh. With an
existing refresh cookie the backend returns `403 csrf_failed`, and the user sees a retry
screen instead of being restored.

The frontend intentionally does not work around this by storing the refresh token in
browser storage. The correct fix is backend-side (CSRF cookie path `/`, or returning the
CSRF value in the auth response). This blocks claiming live reload/session restoration
works end-to-end; mocked E2E covers the flow, not the cookie-scope defect.

## Related documents

- [AUTH_API_CONTRACT.md](./AUTH_API_CONTRACT.md) — endpoints, payloads, errors, drift.
- [SECURITY.md](./SECURITY.md) — threat model and token handling rules.
- [TESTING.md](./TESTING.md) — commands, coverage and limitations.
- [MILESTONE_2_IMPLEMENTATION_REPORT.md](./MILESTONE_2_IMPLEMENTATION_REPORT.md) — status.

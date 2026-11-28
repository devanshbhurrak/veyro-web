# Frontend Security: Authentication & Sessions

Scope: the Veyro web SPA (Milestone 2). The Go backend performs authentication,
authorization, session revocation and CSRF validation. This document records the
frontend's trust boundaries, storage rules and known residual risks.

## Trust boundary

- All browser input is untrusted and validated client-side for UX only. The backend
  repeats validation and enforces authorization on every request.
- Route guards (`RequireAuth`, `RequireWorkspace`, `RedirectIfAuthenticated`) are UX
  aids, not a security boundary. They can be bypassed by modifying the client.
- The frontend never asserts a user's permissions, tenant membership or email
  verification state to the backend; it renders whatever the backend returns.
- Workspace/company identifiers come from backend responses, not from user-supplied
  values. Future modules must still scope every request on the backend.

## Token and credential storage

| Item            | Storage                                                     | Rules                                                           |
| --------------- | ----------------------------------------------------------- | --------------------------------------------------------------- |
| Access token    | Module-scoped variable (`src/services/api/access-token.ts`) | Never persisted; cleared on logout, expiry and 401 bootstrap    |
| Refresh token   | HttpOnly `veyro_refresh` cookie, `Path=/api/v1/auth`        | Not readable by JS; `Secure` in production; rotated on refresh  |
| CSRF token      | Non-HttpOnly `veyro_csrf` cookie                            | Sent only as `X-CSRF-Token`; never persisted elsewhere          |
| User profile    | TanStack Query memory cache                                 | Safe fields only (`id`, `email`, `full_name`, `email_verified`) |
| Company context | Zustand memory store                                        | Cleared with the session; no persistence middleware             |

No authentication token, session identifier or password is written to localStorage,
sessionStorage, IndexedDB, a client-set cookie or a persisted Zustand store. The only
localStorage use is the non-sensitive theme preference (`veyro-theme`).

`AuthResult.refresh_token` is deliberately discarded; the cookie is authoritative. The
login mutation returns only the safe user object so tokens never enter TanStack's
mutation cache (which could otherwise outlive the screen).

## CSRF

- Refresh uses cookie-based authentication and therefore requires the double-submit
  header. `credentials: 'include'` is set for API requests.
- The CSRF cookie is read at request time and sent as `X-CSRF-Token`; it is never cached.
- Login, registration, verification, resend and password-reset calls are unauthenticated
  and do not rely on ambient cookies for authorization.
- Logout/logout-all use the bearer token, which a cross-site attacker cannot set.

**Known defect:** the backend sets `veyro_csrf` with `Path=/api/v1/auth`, so JavaScript
running on app pages cannot read it. This prevents the SPA from refreshing a cookie-based
session after reload (backend answers `403 csrf_failed`). The frontend surfaces this as a
retryable error and does not downgrade to storing the refresh token in JS-readable
storage. Fix belongs in the backend: set the CSRF cookie path to `/`, or return the CSRF
value in the auth response.

## Session lifecycle and cache hygiene

- Bootstrap treats only `401` as “signed out”. `403`, `5xx` and network failures show a
  retry screen and never fabricate a logout.
- A mid-session refresh failure emits one expiry event. The handler clears the access
  token, all non-auth query data (workspace, company, future business data), the session
  cache and company context, then shows an expiry notice on the login page.
- Logout and logout-all perform the same purge, including the expiry notice.
- Login resets user-scoped caches before seeding the new profile, preventing one user's
  data leaking into another session on a shared device.
- Ordinary `403` authorization failures do **not** log the user out; they are shown as
  errors to avoid discarding a valid session on a permission problem.

## Redirect handling

`resolvePostLoginPath` / `sanitizeRedirect`:

- accept only paths starting with a single `/`;
- reject `//host`, backslashes, non-relative values and values over 2048 characters;
- reject auth pages (`/login`, `/register`, `/forgot-password`, `/reset-password`,
  `/verify-email`) to prevent redirect loops;
- fall back to `/app/dashboard`.

This prevents open redirects via `?next=` while preserving the requested destination.

## Error and data exposure

- API errors are normalised; users see backend messages and field details, never stack
  traces, SQL, internal paths or raw response bodies.
- No tokens or passwords are logged or placed in toasts. Forms preserve only the email
  after a failed login.
- Registration, resend and forgot-password use the backend's generic responses to avoid
  account enumeration.
- Auth pages do not render server-provided HTML. React escapes interpolated values; the
  auth code uses no `dangerouslySetInnerHTML`.

## Transport and cookies (production requirements)

- Serve the SPA and API over HTTPS. Set backend `AUTH_COOKIE_SECURE=true`;
  `SameSite=Lax` is appropriate for same-site deployment. Use `SameSite=None; Secure`
  only when the API is genuinely cross-site.
- Configure `HTTP_ALLOWED_ORIGINS` to the exact frontend origin; do not use `*` with
  credentialed requests.
- Keep the refresh cookie path narrow (`/api/v1/auth`). If the CSRF cookie is widened to
  `/`, keep it non-HttpOnly but still `Secure` and SameSite-protected; it is not a
  credential on its own.
- Add a restrictive Content-Security-Policy and standard security headers at the hosting
  layer. This repository does not yet define them; do not assume they exist.
- Set `APP_BASE_URL` to the deployed frontend origin so email links point to the right
  host. The default `http://localhost:3000` does not match the Vite dev server (5173).

## Residual risks

1. **XSS can read the in-memory access token and make authenticated requests.** In-memory
   storage limits persistence, not XSS impact. CSP, dependency hygiene and output
   escaping remain required.
2. **CSRF cookie-scope defect** blocks real reload restoration until fixed in the backend.
3. **Refresh token appears in the login/refresh JSON body.** The SPA ignores it, but any
   script reading the response could capture it; omitting it from the body is preferable.
4. **No client-side rate limiting.** Login throttling is backend-owned (`429` is surfaced).
5. **Email link origin mismatch** in local defaults can send users to the wrong port.

## Secrets

No secrets belong in this repository or in Vite env vars (`VITE_*` values are public).
Never commit `.env` files; use `.env.example` placeholders. If a secret is found, report
its location and rotate it rather than copying it into code, docs or logs.

# Authentication API Contract

Status: verified against `backend/api/openapi.yaml`, `internal/modules/identity/handler.go`,
`internal/modules/identity/service.go`, `internal/server/router.go` and
`internal/platform/config/config.go`, then exercised against a live local API on
13 November 2026 (registration, verification, login, refresh/CSRF, workspace, company).

The Go backend is the sole authentication authority. The frontend does not create,
extend or interpret sessions beyond the operations below.

## Conventions

- Base path: `/api/v1` (Vite dev proxy forwards `/api` to `http://localhost:8080`).
- JSON request/response bodies, except `204 No Content`.
- Authenticated requests: `Authorization: Bearer <opaque access token>`.
- Error envelope: `{ "error": { "code", "message", "details"?, "request_id"? } }`.
  `details` is a `map[string]string` of field errors.
- Access token lifetime default: 15 minutes. Refresh token lifetime default: 30 days.
- Cookie names are configurable: `AUTH_REFRESH_COOKIE_NAME` (default `veyro_refresh`).
  The CSRF cookie name `veyro_csrf` is currently hard-coded.

## Operations

| Method | Path                         | Auth                                                                       | Request                          | Success                            | Notes                                                                                                                                                                                                                          |
| ------ | ---------------------------- | -------------------------------------------------------------------------- | -------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| POST   | `/auth/register`             | none                                                                       | `{ full_name, email, password }` | `201 { message }`                  | Creates user + verification token. Duplicate: `409 registration_conflict`.                                                                                                                                                     |
| POST   | `/auth/verify-email`         | none                                                                       | `{ token }`                      | `200 { message }`                  | Single-use token. Invalid/expired/used → `400 validation_failed`.                                                                                                                                                              |
| POST   | `/auth/verify-email/resend`  | none                                                                       | `{ email }`                      | `202 { message }`                  | Generic response; does not reveal account existence.                                                                                                                                                                           |
| POST   | `/auth/login`                | none                                                                       | `{ email, password }`            | `200 AuthResult` + cookies         | `401 invalid_credentials`; `403 email_not_verified` / `account_disabled`; `429 too_many_requests`.                                                                                                                             |
| POST   | `/auth/refresh`              | refresh cookie (+ CSRF when cookie-sourced) or `{ refresh_token }` in body | optional `{ refresh_token }`     | `200 AuthResult` + rotated cookies | Rotates the token family. Reuse revokes the family. `401 invalid_token` / `expired_token`; `403 csrf_failed` when cookie-sourced without a matching header. `refresh_token` is omitted from the body when the cookie was used. |
| POST   | `/auth/logout`               | bearer                                                                     | none                             | `204`                              | Revokes current session; clears refresh + CSRF cookies. No CSRF header required.                                                                                                                                               |
| POST   | `/auth/logout-all`           | bearer                                                                     | none                             | `204`                              | Revokes every session for the user; clears cookies.                                                                                                                                                                            |
| GET    | `/auth/me`                   | bearer                                                                     | none                             | `200 { user }`                     | Safe profile. Not used for bootstrap because refresh already returns the user.                                                                                                                                                 |
| GET    | `/auth/sessions`             | bearer                                                                     | none                             | `200 { sessions[] }`               | Safe session metadata, marks the current session.                                                                                                                                                                              |
| DELETE | `/auth/sessions/{sessionID}` | bearer                                                                     | none                             | `204`                              | Revokes one session. `404 not_found`.                                                                                                                                                                                          |
| POST   | `/auth/password/forgot`      | none                                                                       | `{ email }`                      | `202 { message }`                  | Generic response; no account enumeration.                                                                                                                                                                                      |
| POST   | `/auth/password/reset`       | none                                                                       | `{ token, new_password }`        | `204` (OpenAPI says `200`)         | Consumes token, changes password, revokes all sessions.                                                                                                                                                                        |

`AuthResult` body:

```json
{
  "access_token": "opaque",
  "refresh_token": "opaque (non-browser clients only)",
  "token_type": "Bearer",
  "expires_in": 900,
  "refresh_expires_in": 2592000,
  "session_id": "uuid",
  "user": { "id": "uuid", "email": "...", "full_name": "...", "email_verified": true }
}
```

The frontend keeps `access_token` in memory only and never reads `refresh_token` from the
body: the refresh token is also set as an HttpOnly cookie, which is the authoritative
transport. Browser requests (`Origin` or `Sec-Fetch-Site` present) are not sent
`refresh_token` in the JSON body at all, and cookie-based refreshes never return it.
Non-browser API clients still receive it so they can persist it. No token is written to
localStorage, sessionStorage, IndexedDB or Zustand.

## Cookie contract

| Cookie          | HttpOnly | Readable by JS | Path           | Purpose                                            |
| --------------- | -------- | -------------- | -------------- | -------------------------------------------------- |
| `veyro_refresh` | yes      | no             | `/api/v1/auth` | Refresh token; only sent to auth endpoints.        |
| `veyro_csrf`    | no       | yes            | `/`            | Double-submit CSRF value for cookie-based refresh. |

Both cookies use `Secure` from `AUTH_COOKIE_SECURE` (must be true in production),
`SameSite` from `AUTH_COOKIE_SAME_SITE` (default `lax`), and optional domain.

The `veyro_csrf` cookie is issued with `Path=/` so `document.cookie` exposes it on any
SPA route, while `veyro_refresh` stays scoped to `/api/v1/auth`. The SPA can therefore
send `X-CSRF-Token` for the initial `POST /auth/refresh` after a full page reload. The
frontend still surfaces `403 csrf_failed` as a session-load error rather than silently
signing the user out, and it never persists the refresh token in browser storage.

## Workspace state used for post-login routing

After authentication, the frontend determines the next destination from backend state:

| Method | Path | Auth | Response |
| ------ | -------------------------------- | ------ | -------------------------------------------------------- || GET | `/workspaces` | bearer | `{ workspaces: Workspace[] }` (always an array; empty is `[]`) |
| GET | `/workspaces/{tenantID}/company` | bearer | `{ company }`; `404 company_not_found` before onboarding |

Rules used by the UI:

1. No workspace (`null` or empty list) → `/app/onboarding` (placeholder destination for the next milestone).
2. Workspace exists but primary company returns `404` → `/app/onboarding`.
3. Workspace and company exist → `/app/dashboard`.

These are routing decisions only. Backend authorization remains authoritative.

## Error codes handled by the frontend

`invalid_credentials`, `email_not_verified`, `account_disabled`, `too_many_requests`,
`validation_failed`, `registration_conflict`, `invalid_token`, `expired_token`,
`token_already_used`, `csrf_failed`, `company_not_found`, `unauthenticated`, `forbidden`,
`internal_error`, plus transport `network_error` (status `0`) and timeout (status `408`).

## Resolved specification drift

1. `Error` schema now documents `error.details`.
2. `POST /auth/login` now documents `403` for `email_not_verified` / `account_disabled`.
3. `POST /auth/password/reset` now documents `204`.
4. The CSRF cookie is issued with `Path=/`, restoring the documented double-submit flow.
5. `APP_BASE_URL` and `HTTP_ALLOWED_ORIGINS` default to `http://localhost:5173`, matching
   the frontend dev server.

## Resolved recommendation

1. The login/refresh JSON no longer includes `refresh_token` for browser or
   cookie-based flows. Non-browser clients that send the token in the request body
   continue to receive it for backward compatibility. This stops XSS from persisting
   a long-lived refresh token.

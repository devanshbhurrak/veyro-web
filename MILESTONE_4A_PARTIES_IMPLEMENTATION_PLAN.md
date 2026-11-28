# Veyro Frontend — Milestone 4A: Parties Management

**Status:** Implementation plan  
**Milestone:** 4A  
**Product area:** Master Data Management  
**Implementation boundary:** Frontend vertical slice, integrated with existing backend contracts  
**Suggested location in repository:** `docs/frontend/MILESTONE_4A_PARTIES_IMPLEMENTATION_PLAN.md`

---

## 1. Objective

Implement a complete, production-quality Parties Management experience in Veyro. A party represents a business or person that the company deals with, such as a customer, supplier, or an entity that is both a customer and supplier.

The milestone must deliver a coherent workflow from the authenticated application shell through listing, searching, viewing, creating, editing, and managing the active state of parties—using the actual APIs, schemas, validation rules, permissions, and company-scoping behavior already supported by the backend.

The result must be a usable master-data module, not just a set of screens. All user actions must be connected to real API operations, with correct loading, success, empty, error, validation, permission, and conflict handling.

### Primary outcome

A user with the required permissions can manage their company’s parties from the Veyro application, and cannot see or modify parties outside the active company or authorization scope.

### Non-goals

This milestone must not implement:

- Items, products, services, item categories, units, or unit conversions. These belong to Milestone 4B.
- Inventory, stock, opening stock, or stock adjustments.
- Sales invoices, quotations, purchase bills, payments, receipts, expenses, accounting, GST workflows, or reports.
- Transaction history or outstanding balances unless suitable, real backend endpoints already exist and the information is explicitly part of the approved Parties scope. Do not create mock transaction data or calculate balances in the browser.
- Backend endpoint or database redesign as a way to make the frontend easier to implement.
- New notification, global-search, import/export, or bulk-operation systems unless already supported and explicitly included in the verified contract.
- Multi-company switching or multi-branch workflows beyond the context and behavior already implemented in the application.

Do not expand the milestone into a general master-data redesign.

---

## 2. Governing rules and source of truth

Before coding, inspect the current repository and use the following sources in this order:

1. Actual backend handlers, service logic, authorization checks, and database behavior.
2. Current backend OpenAPI specification and generated API types.
3. Authoritative database design and migrations for data constraints and ownership semantics.
4. Product PRD and the existing Veyro UX specification for approved product behavior.
5. Existing frontend architecture, route conventions, components, state/query patterns, and completed Milestones 1–3.

The UX specification is a design reference, not permission to invent a field or endpoint. The backend contract is authoritative for what can actually be performed.

### Non-negotiable implementation rules

- Preserve the existing Go backend as the sole business backend. This is a frontend milestone; do not change Go handlers, services, database schema, or migrations.
- Do not invent endpoint paths, HTTP methods, request fields, response fields, enum values, filters, permissions, or lifecycle transitions.
- Do not hand-edit generated OpenAPI client types. Change the OpenAPI source only if an explicitly approved backend change is separately authorized; that is outside this milestone.
- Do not derive tenant or company identity from user-editable form input. Use the existing authenticated workspace/company context and let the backend enforce ownership and access.
- Do not trust frontend route guards or hidden buttons as authorization. The backend remains authoritative.
- Do not use browser storage for access tokens, refresh tokens, or other authentication secrets. Preserve the existing Milestone 1 authentication model.
- Do not introduce fake data, hard-coded business records, fabricated counts, or client-side financial calculations.
- Use TanStack Query for API/server state. Use Zustand only for genuinely global UI state. Keep form state local to the form.
- Use existing project conventions and shared UI components before adding new abstractions.
- Preserve existing uncommitted work. Inspect `git status` and the diff before changes; do not reset, discard, overwrite, commit, or push unrelated work.

---

## 3. Phase 0 — Repository and integration preflight

### 3.1 Inspect the current project

Review at minimum:

- `AGENTS.md` and any applicable frontend-specific agent instructions.
- The frontend package scripts and toolchain.
- `frontend/implementation_plan.md` and the relevant sections of the product UX specification.
- `docs/frontend/MILESTONE_1_*`, `MILESTONE_2_*`, and `MILESTONE_3_*` implementation, audit, capability, and integration reports.
- Current router, route/path definitions, authenticated app layout, workspace/company context, readiness guards, and authorization utilities (if present).
- Existing API client, generated OpenAPI types, query-client setup, query-key conventions, error normalization, form patterns, and test providers.
- Existing shared components: page container/header/section, table, buttons, inputs, selects, dialogs, drawers/sheets, dropdowns, badges, alerts, skeletons, empty states, and confirmation patterns.
- Existing test conventions, fixtures, Playwright configuration, and E2E authentication/onboarding helpers.

Record the working tree state and identify any existing changes touching the files likely to be used. Do not overwrite them.

### 3.2 Trace the backend implementation

Inspect the real backend implementation for parties. Follow the path from the API route through handler, service/use-case, repository/query, and database model/constraints. Inspect relevant authorization and company/tenant scoping at each layer.

Search for all party-related operations, not just list and create. Include customer/supplier classification, party groups, addresses, contacts, status, and any duplicate checks where present.

### 3.3 Produce an API capability matrix before building screens

Create:

`docs/frontend/MILESTONE_4A_API_CAPABILITY_MATRIX.md`

For each capability, record:

| Capability                  | Backend support                      | Endpoint and method  | Request/response contract | Constraints and notes       | Frontend decision |
| --------------------------- | ------------------------------------ | -------------------- | ------------------------- | --------------------------- | ----------------- |
| List parties                | Present / Partial / Absent / Unknown | Exact verified route | Exact fields              | Scope, defaults, pagination | Implement / Defer |
| Get party by ID             | ...                                  | ...                  | ...                       | ...                         | ...               |
| Create party                | ...                                  | ...                  | ...                       | ...                         | ...               |
| Update party                | ...                                  | ...                  | ...                       | ...                         | ...               |
| Archive/deactivate          | ...                                  | ...                  | ...                       | ...                         | ...               |
| Restore/reactivate          | ...                                  | ...                  | ...                       | ...                         | ...               |
| Customer/supplier/both type | ...                                  | ...                  | ...                       | ...                         | ...               |
| Party group/category        | ...                                  | ...                  | ...                       | ...                         | ...               |
| Contact details             | ...                                  | ...                  | ...                       | ...                         | ...               |
| Addresses                   | ...                                  | ...                  | ...                       | ...                         | ...               |
| Search                      | ...                                  | ...                  | ...                       | ...                         | ...               |
| Type/status/group filters   | ...                                  | ...                  | ...                       | ...                         | ...               |
| Sorting                     | ...                                  | ...                  | ...                       | ...                         | ...               |
| Pagination                  | ...                                  | ...                  | ...                       | ...                         | ...               |
| Duplicate validation        | ...                                  | ...                  | ...                       | ...                         | ...               |
| Permission behavior         | ...                                  | ...                  | ...                       | ...                         | ...               |

Use exact contract names and enum values. Do not use a generic “supported” label if the implementation is only partial.

Also inspect and document:

- Whether parties are tenant-owned, company-owned, or scoped another way. Confirm the actual ownership model from backend and database constraints.
- Whether a party can have both customer and supplier roles, and how the backend represents that state.
- Whether a party has one address, multiple addresses, or typed addresses.
- Whether contact name, phone, email, GSTIN/tax identifier, billing address, shipping address, notes, or opening balance fields actually exist.
- Whether party groups are global, tenant-scoped, or company-scoped, and whether the user can manage them.
- Whether records are deleted, archived, deactivated, or soft-deleted, and whether restoration is supported.
- Which properties are unique, and the scope of uniqueness (for example, company-level or tenant-level).
- Whether search is server-side and which fields it searches.
- Whether filters and sort keys are explicitly accepted by the API.
- Pagination format, page-size limits, total-count availability, and stable ordering guarantees.
- Which HTTP errors and structured validation details are returned for conflicts, duplicate records, not-found records, and forbidden operations.
- Whether API calls require a company context header, path parameter, or another existing mechanism. Reuse the current API client behavior; do not invent a new mechanism.

### 3.4 Audit gate

Do not begin feature UI implementation until the matrix is complete enough to identify the supported vertical slice.

For any absent or ambiguous capability:

1. Mark it clearly as `Absent` or `Unknown`.
2. Identify whether it is essential to a usable Parties module or optional.
3. Do not fabricate an endpoint or silently emulate server behavior in the browser.
4. Keep optional capabilities out of the milestone.
5. If an essential capability is missing, stop that specific workflow and document the backend dependency. Do not modify backend code under this frontend milestone.

Deliver a short audit summary stating what can be implemented without backend changes.

---

## 4. Phase 1 — Define the supported product behavior

Use the API capability matrix to finalize the actual field set, actions, and routes. Do not treat the following as guaranteed backend fields; they are areas to verify.

### 4.1 Party roles

The intended user-facing concept is:

- Customer: a party the company sells to.
- Supplier: a party the company purchases from.
- Both: a party that acts in both capacities.

Use this model only if it matches the backend representation. If the backend uses flags, role arrays, or a different enum, map the UI accurately and preserve the exact API contract. Avoid storing duplicate customer and supplier records when the backend supports one combined party.

### 4.2 Party lifecycle

Confirm the supported lifecycle before exposing actions:

- Active/inactive, enabled/disabled, archived, or another actual state.
- Whether an archived party can be restored.
- Whether a party with linked records can be archived.
- Whether archive is reversible and whether the action is soft-delete only.

Expose only supported transitions. Never show a Delete action when the backend only supports archive/deactivate. Never imply permanent deletion when the operation is reversible.

### 4.3 Field configuration

Build forms from verified fields and business rules. For every field, record:

- API property and type.
- Label and help text.
- Required/optional status.
- Length, format, and enum constraints.
- Conditional visibility rules.
- Whether it is editable after creation.
- Backend validation behavior.

Only show role-specific fields when the backend model or approved product rules require them. Do not invent customer-only or supplier-only fields.

### 4.4 Address and contact behavior

Use the actual address/contact model. Avoid assuming multiple addresses, contact persons, billing/shipping address types, or country/state lookup APIs exist. If only a basic address is supported, provide a simple form for that exact structure. If the backend supports multiple typed addresses, implement the supported add/edit/remove behavior without losing existing values.

Do not hard-code state, city, GST, or tax lookup datasets as authoritative sources unless they already exist in the project and are the approved source.

---

## 5. Phase 2 — Routes and navigation integration

Follow existing router and path conventions. Proposed route intents (adapt names to the existing route structure after inspection):

- Parties list: `/app/parties`
- Create party: `/app/parties/new`
- Party details: `/app/parties/:partyId`
- Edit party: `/app/parties/:partyId/edit`

### Requirements

- Add routes using the existing authenticated and ready-company route guards.
- Ensure the Parties navigation item points to the real list page rather than the generic unavailable-module route.
- Preserve existing route behavior for sign-in, onboarding, session expiration, 404, and other planned modules.
- Validate unknown or malformed party IDs safely; let the backend determine whether a syntactically valid ID exists.
- Preserve safe back-navigation where appropriate. Do not trust arbitrary external `next` URLs.
- Ensure direct navigation, browser refresh, and opening a detail URL in a new tab behave correctly.
- Do not add a second layout or duplicate sidebar/header.

### Route access

If the current backend/API exposes permissions, use the existing permission model to hide or disable unsupported actions as appropriate. The backend must still reject unauthorized calls. If a capability is not exposed by backend permissions, do not invent permission names or infer access from user email/role labels.

---

## 6. Phase 3 — Parties list page

### 6.1 Page structure

Use the shared page framework introduced in Milestone 3:

- `PageContainer`
- `PageHeader`
- `PageSection`
- Existing shared loading, empty, error, and confirmation components

Suggested layout:

1. Page title: Parties.
2. A short description only if consistent with existing product copy.
3. Primary action: Add Party, if the current user is authorized and create is supported.
4. Search input, if server-side search exists.
5. Filters only for supported API fields (for example type, active status, or group if present).
6. Results table on desktop and a responsive compact card/list treatment on narrow screens.
7. Pagination using backend pagination metadata.

Do not add statistic cards unless the backend provides accurate, scoped values and the product requirement explicitly calls for them. A list count is not a substitute for business metrics.

### 6.2 Table/card fields

Choose columns based on actual response properties. Candidate fields to verify include:

- Party/business name.
- Party code or display identifier.
- Party role/type.
- Primary contact name.
- Phone.
- Email.
- City/state or concise address summary.
- Tax identifier (only if present and suitable for the list).
- Active/inactive state.
- Updated/created date, if useful and returned.

Do not overload the table. Prefer a small set of high-value columns, with additional details on the detail page. Keep horizontal overflow controlled on desktop and use readable, compact cards on mobile. Do not display fields with fabricated fallback content.

### 6.3 Search, filtering, sorting, pagination

- Use server-side search if the API supports it. Do not fetch all parties and filter locally as a substitute.
- Debounce text search using an existing project utility/pattern. Avoid a timer implementation if the project already has a standard search hook.
- Reset pagination when search or filter values change.
- Use only filter keys that the backend accepts.
- Use only supported sort keys and direction values.
- Keep list query state in URL parameters if this is already the application convention; otherwise follow the established pattern. Ensure browser refresh/back navigation is predictable.
- Respect backend page-size maximums and pagination semantics.
- Do not display a total count unless the API returns one. Do not estimate the total from the current page.
- Ensure stable query keys include the active company/workspace context so one company’s list cannot remain visible after context changes.
- Invalidate or refresh the correct list query after create, edit, archive, or restore.

### 6.4 List states

Implement and test:

- Initial loading with the existing skeleton/loading pattern.
- First-use empty state: no parties exist; provide an Add Party action only if supported and authorized.
- No-results state: filters/search returned zero results; provide a clear reset action.
- Error state with retry where safe.
- Permission-denied state.
- Stale data/refetch behavior that does not flash unrelated company data.
- Background refetch without unnecessarily clearing the current page.
- Server-side validation or query errors displayed through the shared error system.

Do not conflate “no records” with API failure or “no permission.”

---

## 7. Phase 4 — Create party workflow

### 7.1 Create page or drawer

Use a dedicated route/page if the form is substantial. A dialog or drawer is acceptable only if the current design system and form complexity support it. Follow existing application patterns and keep the URL/share/back behavior coherent.

The form should be divided into understandable sections based on verified fields, such as:

- Basic details.
- Party type/roles.
- Contact information.
- Address information.
- Tax/business information, only if supported.
- Additional details, only if supported.

Do not add sections simply to make the form look comprehensive.

### 7.2 Validation

- Use React Hook Form and the project’s existing Zod conventions.
- Generate or reuse types based on the OpenAPI contract where available.
- Mirror straightforward backend constraints for early feedback, but treat the backend as authoritative.
- Map structured backend validation errors to the corresponding fields.
- Display a useful general error when the backend error cannot be mapped to one field.
- Do not swallow or replace request IDs or error codes needed for diagnostics.
- Trim text only where doing so preserves intended data and matches backend behavior.
- Do not normalize phone numbers, emails, identifiers, or names in a way that changes business meaning unless the backend rules explicitly define it.

### 7.3 Submission behavior

- Disable duplicate submission while the request is in flight.
- Prevent accidental double-submit through the form’s submit state and existing mutation conventions.
- Use the actual create endpoint and request payload.
- Do not send tenant/company identity as a trusted form field unless the existing API contract explicitly requires it; when required, derive it from established application context and remember that the backend must validate it.
- On success, use the response returned by the server as the source of truth.
- Invalidate relevant list/detail queries.
- Navigate to the created party’s detail page if a stable ID is returned and this matches app conventions; otherwise follow the existing success flow.
- Show an accessible success confirmation without fabricating a record.
- Preserve entered values after validation or recoverable server errors.
- Do not silently retry a non-idempotent create request after an ambiguous network failure. Explain the uncertainty and allow a deliberate retry after checking whether the record was created, unless the API supports idempotency.

### 7.4 Duplicate handling

Inspect backend uniqueness and duplicate-detection behavior. The UI must:

- Display backend conflict/duplicate messages clearly.
- Map field-specific conflicts to the relevant input when possible.
- Avoid claiming that a record is unique based only on a browser-side check.
- Avoid introducing fuzzy matching as a blocking rule unless it is an approved and supported business rule.
- Avoid making a separate “check duplicate” request unless a real endpoint exists.

---

## 8. Phase 5 — Party detail page

### 8.1 Detail layout

Use the shared page framework and actual party response. Suggested structure:

- Breadcrumb/back link.
- Party name and role/type.
- Active/inactive/archive state.
- Contextual actions supported by the API: Edit, Archive/Deactivate, Restore/Reactivate, if permitted.
- Overview sections for the verified basic, contact, address, and tax/business fields.

Use tabs only when multiple meaningful sections exist. Do not create empty tabs for transactions, statements, activity, or accounting impact if the required endpoints/data are unavailable.

### 8.2 Data loading and errors

- Fetch by the real party ID using the existing API client and TanStack Query.
- Render loading, not-found, forbidden, server-error, and retry states distinctly.
- Do not keep displaying a previously selected party when the route ID changes.
- Do not expose information from another company while the active context changes.
- Handle deleted/archived records according to actual API behavior.

### 8.3 Edit navigation

Provide Edit only if the update endpoint exists and the current user has the required access. The edit action must load the latest party data, not stale list-row values.

---

## 9. Phase 6 — Edit party workflow

- Reuse the create form components where their semantics are genuinely shared; avoid one overly generic form abstraction.
- Load the current party from the detail endpoint or the project’s established data-loading pattern.
- Initialize form state only after the correct party record is available.
- Clearly distinguish immutable/read-only fields from editable fields based on backend behavior.
- Do not submit fields the API does not accept.
- Preserve fields that are not shown in the UI if the update contract requires a full replacement payload. Confirm whether the endpoint is PATCH-like or PUT-like before implementation.
- Prevent accidental overwriting when the record changes while the form is open, if the backend exposes a version/updated-at conflict mechanism.
- Map validation and conflict responses exactly as in create.
- On success, invalidate the detail query and all relevant list queries, then navigate or show confirmation according to the established UX pattern.
- On cancel, warn about unsaved changes using the existing confirmation pattern if one exists.

---

## 10. Phase 7 — Archive, deactivate, and restore

Implement only the lifecycle operations verified in the capability matrix.

### Archive/deactivate

- Use explicit action wording matching backend semantics: Archive, Deactivate, or Disable.
- Show a confirmation dialog explaining the consequence based on verified behavior.
- Do not claim linked transactions are deleted or preserved unless that behavior is confirmed.
- Prevent duplicate mutations while the request is pending.
- Handle forbidden, conflict, validation, and dependency errors.
- On success, refresh the party detail and list queries.
- If the current list filters exclude inactive/archived records, navigate or update the list predictably.

### Restore/reactivate

- Expose only if the endpoint and permission exist.
- Confirm only when restoration has meaningful consequences; avoid unnecessary confirmation for a reversible, low-risk state change if the UX convention says otherwise.
- Refresh affected queries after success.

### Permanent deletion

Do not implement permanent deletion unless the backend explicitly supports it and the PRD authorizes it. It is not assumed in this plan.

---

## 11. Phase 8 — API integration and frontend architecture

### 11.1 API client

- Use the existing typed API client, base URL, credential/cookie behavior, CSRF handling, error normalization, and refresh logic.
- Do not create a second fetch/axios client.
- Ensure cookie credentials and CSRF headers follow the current authentication implementation.
- Preserve session-expired handling and request IDs.
- Do not log access tokens, cookies, full personal data, or sensitive request bodies.

### 11.2 Generated types

- Run the project’s API type-generation script before relying on new/changed OpenAPI definitions.
- Treat generated files as generated artifacts; never manually edit generated type definitions.
- Keep request and response types aligned with exact backend contract names.
- If the current contract cannot type a required capability, document that gap rather than using broad `any` types or unsafe casts.

### 11.3 TanStack Query

Establish or reuse a coherent query-key hierarchy, for example conceptually:

- parties collection + active company + normalized list parameters
- party detail + active company + party ID
- party groups, only if supported

Use the repository’s exact query-key conventions rather than blindly copying these names.

Mutation success must invalidate all affected data. Avoid globally clearing unrelated caches for ordinary party edits. Company/workspace context changes must not allow cached data from the previous company to leak into the new context.

### 11.4 Query/mutation behavior

- Avoid duplicate network requests caused by unstable query keys or component effects.
- Do not place API calls inside render paths.
- Do not maintain a second manually synchronized copy of server state in Zustand.
- Use cancellation only where it fits the existing query patterns and prevents stale search results.
- Handle 401/403/404/409/422/5xx according to the actual error contract; do not assume every endpoint returns every status.

---

## 12. Phase 9 — Responsive design and accessibility

### Desktop

- Use the existing authenticated shell and content width conventions.
- Keep the list readable and scannable, with aligned actions and restrained use of badges.
- Avoid excessive summary cards or decorative metrics.
- Keep the primary action visually clear.

### Mobile

- Ensure the list remains usable without forcing a wide table. Use a compact responsive card/list presentation or the established responsive table pattern.
- Put filters in the existing mobile drawer/sheet pattern if that is how other screens handle them.
- Keep primary actions accessible and avoid overly tall forms.
- Ensure detail and edit pages fit narrow screens without horizontal overflow.
- Keep dialogs/drawers scrollable and their action buttons reachable with the on-screen keyboard.

### Accessibility

- Use semantic headings and landmarks.
- Associate labels and validation messages with form controls.
- Ensure keyboard navigation and visible focus states.
- Support Escape and focus return for dialogs/drawers.
- Use accessible names for icon-only actions.
- Announce mutation outcomes and important asynchronous errors appropriately.
- Ensure status is not communicated by color alone.
- Respect reduced-motion preferences where relevant.

---

## 13. Phase 10 — Automated testing

Tests must verify behavior, not just render snapshots. Use the existing Vitest, React Testing Library, and Playwright setup.

### 13.1 Unit/component tests

Cover at least:

- Party type/role display mapping from every backend-supported value.
- Correct rendering of optional/missing fields.
- Form defaults and create/edit mode differences.
- Required and format validation based on the API contract.
- Conditional fields only when backed by verified rules.
- Server field-error mapping and general error fallback.
- Submit disabled/pending behavior and duplicate-click prevention.
- Empty, no-results, loading, error, forbidden, and not-found states.
- Archive/deactivate confirmation wording and mutation result behavior.
- Restore behavior if supported.
- Pagination/filter/search state behavior.
- Correct query invalidation after mutations.
- No stale party data when route ID or company context changes.

### 13.2 API/query tests

Mock the existing typed API boundary using the repository’s standard test approach. Verify:

- Correct endpoint, method, parameters, and payload for every implemented operation.
- Server-side search/filter/sort/pagination parameters are passed exactly.
- Correct handling of every relevant backend response envelope.
- Error handling for validation, conflict, forbidden, not-found, session expiry, and server failures where applicable.
- No request includes unsupported or invented fields.
- No client-side filter or fake pagination replaces a server capability.

### 13.3 Playwright end-to-end tests

Add a dedicated suite, for example `e2e/parties/parties.spec.ts`, following the existing fixture and naming conventions.

Cover the supported workflows:

1. An authenticated, ready user can open Parties.
2. A user with create permission can open and submit the create form.
3. Successful create shows the server-created party and its details.
4. Required/invalid fields show appropriate errors.
5. Backend duplicate/conflict response is displayed correctly.
6. Search and each supported filter work and reset pagination correctly.
7. Pagination and sorting work when supported.
8. Opening a party displays the correct record.
9. Editing a party updates the details and list.
10. Archive/deactivate requires the expected confirmation and updates the UI.
11. Restore/reactivate works if supported.
12. Forbidden and not-found states are handled.
13. A change in active company context cannot show data cached from the previous company.
14. Responsive behavior works on desktop and mobile projects.
15. Existing authentication, onboarding, and shell tests continue to pass.

Use deterministic mocked API fixtures for ordinary CI E2E tests. Do not describe mocked tests as live backend verification.

### 13.4 Live integration verification

If a safe local backend and test database are available, add or run a separate integration pass against the real Go API. Do not point test mutations at staging or production without explicit authorization.

Verify:

- Real cookie/CSRF/session behavior inherited from the existing API client.
- Real company-scoped listing and detail access.
- Cross-company access denial, using separate test companies/tenants where possible.
- Real create/update/archive constraints and validation.
- Actual pagination/search/filter behavior.
- Permission-denied behavior.
- Data persistence after reload.

Record exactly which tests used mocks and which used a live backend/database.

---

## 14. Phase 11 — Security, isolation, and data integrity review

Before marking the milestone complete, verify:

- No party request can accidentally be made under a stale company context.
- Query keys and cache invalidation are company-aware.
- The frontend does not treat a company ID from a form or URL as proof of authorization.
- Party IDs are encoded safely in route paths and API requests.
- Unauthorized actions are not presented as available, while recognizing that only backend enforcement is security-critical.
- No sensitive personal/business information is written to console logs or error telemetry.
- No secrets or server-only values are added to Vite-exposed environment variables.
- No unsafe HTML rendering is introduced for party names, addresses, or notes.
- Error messages do not expose database internals or stack traces.
- Create/edit flows do not silently discard values on recoverable errors.
- No stale or previous-company data flashes while a new company’s data is loading.

The frontend cannot prove tenant isolation by itself. Confirm backend enforcement through code inspection and, where possible, live integration tests; document any unverified area.

---

## 15. Phase 12 — Documentation and deliverables

Produce or update the following:

1. `docs/frontend/MILESTONE_4A_API_CAPABILITY_MATRIX.md` — exact backend capabilities and gaps.
2. `docs/frontend/MILESTONE_4A_PARTIES_IMPLEMENTATION_REPORT.md` — completed features, routes, files changed, API integration, tests, and known limitations.
3. `docs/frontend/MILESTONE_4A_AUDIT.md` — final scope/quality audit, including security, accessibility, and data-isolation findings.
4. Any concise user-facing or developer documentation required by the existing repository conventions.

The completion report must distinguish:

- Implemented and tested features.
- Backend-supported capabilities intentionally not exposed in the UI.
- Backend gaps that block a workflow.
- Tests run with mocks.
- Tests run against a live backend/database.
- Tests not run and why.
- Warnings that remain.

Do not claim production readiness solely because unit tests and mocked Playwright tests pass.

---

## 16. Suggested implementation sequence

Execute in this order. Keep each step small, testable, and reviewable.

| Step | Work                                                             | Exit condition                                             |
| ---- | ---------------------------------------------------------------- | ---------------------------------------------------------- |
| 0    | Inspect instructions, repo state, architecture, prior milestones | Existing patterns and uncommitted changes documented       |
| 1    | Trace backend parties implementation and contracts               | Capability matrix complete                                 |
| 2    | Resolve supported scope and blocked capabilities                 | No invented fields/endpoints; scope approved from evidence |
| 3    | Add typed API operations/hooks and query keys                    | Contract-aligned integration tests pass                    |
| 4    | Add Parties routes and navigation wiring                         | Direct route, refresh, guards, and 404 work                |
| 5    | Implement list page and server-driven query behavior             | Loading/empty/error/search/filter/pagination work          |
| 6    | Implement create workflow                                        | Valid create and backend validation work                   |
| 7    | Implement detail page                                            | Correct record and error states work                       |
| 8    | Implement edit workflow                                          | Updates preserve supported fields and refresh cache        |
| 9    | Implement archive/deactivate and restore if supported            | Confirmed lifecycle transitions work                       |
| 10   | Complete responsive/accessibility work                           | Desktop/mobile and keyboard checks pass                    |
| 11   | Add component, API/query, and Playwright coverage                | Required test scenarios pass                               |
| 12   | Security/isolation and regression review                         | No known cross-company cache or route regression           |
| 13   | Run full checks and document results                             | Report and audit are accurate and complete                 |

Do not start Milestone 4B as part of this work.

---

## 17. Definition of Done

Milestone 4A is complete only when all applicable items below are true:

### Scope and contracts

- [ ] Backend capability matrix is complete and evidence-based.
- [ ] Every implemented field, endpoint, filter, enum, and lifecycle action matches the real contract.
- [ ] Unsupported capabilities are omitted or documented; none are simulated as if real.
- [ ] No backend schema or API changes were made under this frontend milestone.

### User workflows

- [ ] Parties is reachable from the authenticated application shell.
- [ ] List page uses real, company-scoped API data.
- [ ] Search, filtering, sorting, and pagination work to the extent supported by the backend.
- [ ] Create workflow works to the extent supported by the backend.
- [ ] Detail and edit workflows work to the extent supported by the backend.
- [ ] Archive/deactivate and restore actions match actual backend behavior.
- [ ] All required loading, empty, no-results, error, forbidden, and not-found states are implemented.
- [ ] Desktop and mobile layouts are usable and consistent with Milestone 3.

### Engineering quality

- [ ] Generated API types are up to date and not hand-edited.
- [ ] TanStack Query manages server state; no duplicate Zustand server cache exists.
- [ ] Query keys and cache invalidation are scoped to active company context.
- [ ] Backend validation errors are mapped and actionable.
- [ ] No `any` or unsafe casts were added to bypass missing contract types without documented justification.
- [ ] No secrets or sensitive data are logged or stored in browser storage.
- [ ] Accessibility and keyboard interactions are checked.

### Verification

- [ ] New unit/component and API/query tests pass.
- [ ] Parties Playwright suite passes on applicable desktop and mobile projects.
- [ ] Existing Milestones 1–3 tests still pass.
- [ ] `pnpm check` passes.
- [ ] `pnpm exec playwright test` passes, with any skips explained.
- [ ] `git diff --check` passes.
- [ ] Production build passes.
- [ ] Live-backend verification is either completed or explicitly listed as outstanding; mocked tests are not misrepresented.
- [ ] Completion report and final audit are updated.

---

## 18. Risks and handling

| Risk                                              | Required handling                                                                     |
| ------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Backend does not expose a required operation      | Document the gap; do not invent an endpoint or change backend under this milestone    |
| UX specification and backend schema differ        | Follow backend behavior for implementation; document discrepancy for product decision |
| Party can be both customer and supplier           | Confirm representation and ensure one record is displayed/managed correctly           |
| Update endpoint replaces rather than patches data | Inspect semantics and preserve required fields; test omitted-field behavior           |
| Duplicate rules differ by company/tenant          | Use backend result and exact uniqueness scope; do not impose a browser-only rule      |
| Archive is blocked by linked records              | Display the backend conflict clearly and preserve the record                          |
| Company context changes while queries are cached  | Include company context in query keys and prevent stale data from rendering           |
| Search API does not support all desired filters   | Expose only supported filters; document unavailable filters                           |
| E2E uses mocked API                               | Label it as mocked and keep live integration verification distinct                    |
| Existing uncommitted work overlaps                | Preserve it; make narrowly scoped changes and review the diff                         |

---

## 19. Execution instructions for the coding agent

Implement this milestone incrementally and do not skip the audit gate.

1. Read `AGENTS.md`, the frontend implementation plan, the product PRD/UX specification, and the Milestone 1–3 reports.
2. Inspect `git status` and the existing diff. Preserve all existing uncommitted work.
3. Complete the backend audit and capability matrix before implementing UI.
4. Implement only the backend-supported Parties workflows described by the matrix.
5. Reuse the current application shell, API client, design system, query patterns, form patterns, and test infrastructure.
6. Do not modify backend services, handlers, migrations, or database schema.
7. Do not implement Items & Services or any later business module.
8. Run checks incrementally, then run the full verification suite.
9. Review the final diff for unrelated changes and generated artifacts.
10. Update the implementation report and audit with exact evidence. Never claim a test or live integration check passed unless it was actually run.
11. Do not commit, push, deploy, or alter cloud/staging/production resources.

### Final agent response format

When finished, report:

- Scope implemented.
- Backend capability matrix summary, including unsupported capabilities.
- Routes and user workflows implemented.
- API endpoints actually used.
- Important files added/modified.
- Tests and commands actually run, with exact results.
- Mocked versus live-backend test coverage.
- Security/company-isolation findings.
- Known bugs, limitations, or deferred work.
- Confirmation that no unrelated changes, commits, pushes, or deployments were made.

**Completion standard:** A small, correct, fully integrated Parties module is preferable to a broad UI that assumes backend behavior. Finish this vertical slice cleanly before beginning Milestone 4B.

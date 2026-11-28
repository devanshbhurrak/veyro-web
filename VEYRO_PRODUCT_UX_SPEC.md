# VEYRO_PRODUCT_UX_SPEC.md

**Product:** Veyro\
**Version:** 1.0\
**Status:** Planning baseline --- open scope decisions require sign-off\
**Date:** 12 November 2026

## 1. Purpose

This document defines the client-facing Veyro web application's
navigation, end-to-end journeys, module screens, interaction patterns,
cross-module behavior, responsive requirements, acceptance criteria and
implementation sequence. It translates the existing PRD, database design
and frontend setup plan into a shared UX reference. It does not replace
the PRD, database design, backend API contract, accounting policy or
security architecture.

### Product goal

Veyro should be a simple business operating system for Indian
owner-operated retail, wholesale/trading, distribution and service
businesses. Owners should be able to create invoices, manage customers
and suppliers, record purchases and payments, track stock, monitor
cash/bank balances and understand business performance without needing
to understand the underlying ledger engine.

**Core principle: simple user experience; rigorous backend
correctness.**

### Product principles

1.  Simple business language for everyday work; advanced accounting
    detail available when needed.
2.  One connected transaction system across sales, purchases, payments,
    inventory, tax and accounting.
3.  Saving a draft is distinct from posting/issuing a document.
4.  Posted financial substance is not silently edited or deleted;
    corrections use supported returns, credit/debit notes, reversals or
    adjustments.
5.  Go backend and PostgreSQL remain the only business source of truth.
6.  Dashboard and reports drill down to source records.
7.  Loading, empty, error, validation, conflict and permission states
    are part of each feature.
8.  Responsive web experience; desktop is the primary workspace, but
    core flows remain usable on tablet/mobile browsers.
9.  Implement complete vertical slices; do not build disconnected CRUD
    screens.
10. Do not introduce speculative ERP features or infrastructure.

## 2. Scope and release boundaries

### 2.1 Initial client application scope

- Authentication, verification and account recovery.
- Workspace and primary business onboarding.
- Business profile, GST mode, financial year, INR, timezone and
  invoice preferences.
- Dashboard and global application shell.
- Parties.
- Products, services, categories and units.
- Sales invoices, quotations/estimates and sales returns/credit notes.
- Purchase bills and purchase returns/debit notes.
- Inventory overview, stock ledger, opening stock and adjustments.
- Payment In, Payment Out, allocations and advances.
- Cash/bank accounts, books and transfers.
- Expenses and other income.
- Accounting, core ledgers and financial statements.
- GST configuration, supported summaries/registers/preparation
  reports.
- Business reports.
- Settings, supported import/export and controlled backup/recovery
  entry points.

### 2.2 Initial operating assumptions

---

Area Initial decision

---

Platform Responsive web application

Frontend React SPA, Vite, strict TypeScript

Backend Go REST API; sole business backend

Persistence PostgreSQL through backend APIs

Tenant Authenticated workspace boundary

Company One primary company exposed per
tenant

Branch One default branch

Warehouse One default warehouse

Currency INR only

Tax India-first GST and non-GST modes

Inventory Stock items and non-stock services

Valuation Perpetual moving weighted average,
subject to approved accounting
policy

State TanStack Query for server state;
Zustand for lightweight UI state
only
-----------------------------------------------------------------------

The data model may support future multi-company, branch and warehouse
features. Do not expose incomplete switching or workflows in the initial
UI.

### 2.3 Deferred capabilities

Unless separately approved, defer: native mobile/desktop apps;
offline-first synchronization; sales/purchase orders; delivery challans
and goods receipt; multi-branch/warehouse and stock transfers;
POS/barcode hardware; variants, batch/lot, serial and expiry tracking;
manufacturing and specialist vertical workflows; recurring
invoices/expenses; scheduled reminders; WhatsApp/SMS integrations; live
bank feeds; e-invoice/e-way bill and direct GST filing; multi-currency;
SaaS subscription billing; advanced approvals/custom fields/saved report
builder; CRM, loyalty, ecommerce, payroll and HR; internal
platform-admin application.

### 2.4 Scope discrepancy requiring explicit sign-off

The PRD lists staff invitations, roles, permissions and internal
platform operations as P0. The planning direction for this client UX
proposes a simpler first release with one owner account and no
client-facing role-management interface, while keeping platform
administration outside this application.

This is a **release-scope change**, not an interpretation of the PRD.
Confirm one option before implementation:

- **A --- Retain PRD P0:** include staff invitations, role assignment,
  permission-aware UI and user administration.
- **B --- Approve reduced client scope:** launch with owner account
  only; defer staff management; keep platform administration in a
  separate internal tool.

In either case, backend authorization, tenant isolation, secure sessions
and auditability remain mandatory. Hiding UI controls is never security
enforcement.

## 3. Personas and language

---

Persona Primary goals

---

Business owner Invoice, collect payments, review
outstanding, monitor cash and stock

Salesperson/cashier Find customer, add items, create
invoice, record receipt and print

Purchase operator Record supplier bills, purchases
and supplier payments

Inventory operator Review stock, opening stock,
adjustments and movements

Accountant/bookkeeper Review ledgers, journals, GST,
trial balance, financial statements
and periods
-----------------------------------------------------------------------

Personas describe user needs; separate accounts and permissions depend
on §2.4.

Prefer familiar labels: Sales Invoice, Purchase Bill, Payment In,
Payment Out, Customer Outstanding, Supplier Outstanding, Stock on Hand,
Cash in Hand. Explain advanced accounting terms briefly. Do not rename a
statutory document into a different legal classification.

## 4. Information architecture

### 4.1 Primary navigation

---

Group Item Main screens

---

Overview Dashboard Business overview,
alerts, recent activity

Transactions Sales Invoices,
quotations/estimates,
returns/credit notes

Transactions Purchases Purchase bills,
returns/debit notes

Transactions Payments Payment In/Out,
history, allocations,
advances

Transactions Expenses & Other Income Expenses, other income,
categories

Business Management Parties Customers, suppliers,
detail, statements,
outstanding

Business Management Items & Services Products, services,
categories, units

Business Management Inventory Stock overview, ledger,
low stock, opening
stock, adjustments

Finance & Reports Cash & Bank Accounts, account
ledger, cash book, bank
book, transfers,
reconciliation

Finance & Reports Accounting Chart of Accounts,
journals, ledgers,
trial balance,
statements

Finance & Reports GST & Tax Configuration,
summaries, registers,
HSN/SAC reports

Finance & Reports Reports Cross-module reports
and exports

Application Settings Business, financial,
tax, document and
accounting settings

Application Help & Support Guides and support
entry point
-----------------------------------------------------------------------

Desktop uses a consistent collapsible sidebar. Narrow screens use
compact navigation/drawer. Do not show empty future destinations.

### 4.2 Global header

- Business identity (logo/name).
- Global search.
- Quick Create.
- Notifications/alerts only when supported by real backend data.
- Help.
- User/account menu and logout.

The initial UI exposes one primary business. Do not show a multi-company
switcher until the backend and cache isolation support it.

### 4.3 Global search

Search invoices, quotations, bills, parties, items/services, payments,
expenses and other income. Results are grouped by type and show
identifying details. Selecting a result opens its detail page. Search is
backend-scoped to the authenticated tenant/company. Provide keyboard
navigation, loading, empty, error and no-result states. Never leak
records across tenants.

### 4.4 Quick Create

Available globally and on the dashboard:

- Sales Invoice
- Quotation/Estimate
- Purchase Bill
- Payment In
- Payment Out
- Expense
- Other Income
- New Party
- New Item
- Stock Adjustment (only where authorized)

Opening a form is not posting. Each action follows its own
draft/review/post lifecycle.

### 4.5 Route map

Route names are proposed targets; align with centralized route
definitions. Do not create empty pages simply to match this map.

```text
/
├── /login
├── /register
├── /verify-email
├── /forgot-password
├── /reset-password
└── /app
    ├── /onboarding
    ├── /dashboard
    ├── /sales/invoices
    ├── /sales/invoices/new
    ├── /sales/invoices/:invoiceId
    ├── /sales/quotations
    ├── /sales/quotations/new
    ├── /sales/quotations/:quotationId
    ├── /sales/returns
    ├── /purchases/bills
    ├── /purchases/bills/new
    ├── /purchases/bills/:billId
    ├── /purchases/returns
    ├── /parties
    ├── /parties/new
    ├── /parties/:partyId
    ├── /items
    ├── /items/new
    ├── /items/:itemId
    ├── /inventory/overview
    ├── /inventory/ledger
    ├── /inventory/low-stock
    ├── /inventory/opening-stock
    ├── /inventory/adjustments
    ├── /payments/in
    ├── /payments/out
    ├── /payments/history
    ├── /payments/allocations
    ├── /payments/advances
    ├── /cash-bank/accounts
    ├── /cash-bank/accounts/:accountId
    ├── /cash-bank/transfers
    ├── /cash-bank/cash-book
    ├── /cash-bank/bank-book
    ├── /cash-bank/reconciliation
    ├── /expenses
    ├── /other-income
    ├── /accounting/chart-of-accounts
    ├── /accounting/journals
    ├── /accounting/ledger
    ├── /accounting/trial-balance
    ├── /accounting/profit-and-loss
    ├── /accounting/balance-sheet
    ├── /accounting/cash-flow
    ├── /accounting/periods
    ├── /gst/overview
    ├── /gst/configuration
    ├── /gst/sales-register
    ├── /gst/purchase-register
    ├── /gst/tax-summary
    ├── /gst/hsn-summary
    ├── /reports
    └── /settings/*
```

## 5. End-to-end journeys

### 5.1 Authentication

1.  Register and submit required account details.
2.  Verify email using backend-supported flow.
3.  Log in.
4.  Restore session using current-user/session API.
5.  Route based on workspace/business setup state.

Screens: Register, Login, Verify Email/result, Resend Verification,
Forgot Password, Reset Password, Session Expired/Revoked.

Go owns session creation, validation, renewal and invalidation. Prefer
secure HttpOnly cookies with agreed SameSite/CSRF strategy. Do not store
long-lived credentials in localStorage, sessionStorage or IndexedDB.
Route guards are UX only. Do not invent endpoints or authentication
behavior; use actual OpenAPI/backend contract.

### 5.2 Business onboarding

1.  Create workspace.
2.  Create primary business.
3.  Enter legal/trade name, address, contact and state.
4.  Select GST registration mode; enter GSTIN when applicable.
5.  Confirm financial year, INR, timezone and date format.
6.  Review invoice numbering, defaults and template.
7.  Backend atomically initializes default branch, warehouse, cash
    account, starter chart of accounts, mappings, periods, units,
    approved tax setup and document series.
8.  Show readiness checklist and allow initial data entry/import.

The client must not initialize accounting defaults through unrelated
partial API calls. If setup fails, show a recoverable error and retrieve
actual setup state before retrying.

### 5.3 Readiness checklist

**Required before relevant posting:** business profile; financial
year/periods; valid GST/tax configuration; default accounting
mappings/cash account; document numbering/template.

**Recommended data preparation:** customers/suppliers;
products/services; opening stock; opening receivables/payables.

Checklist state comes from backend readiness APIs. Optional tasks may be
skipped. A frontend checkbox cannot establish that required
tax/accounting configuration is valid.

### 5.4 Daily journey

Open dashboard → review business status and alerts → create transaction
via Quick Create or module → save draft or explicitly post →
print/download posted document → record/review payment → drill into
party, stock, ledger or report.

## 6. Dashboard

### 6.1 Purpose and sections

The dashboard answers: what did we sell, what did we purchase, what must
we collect/pay, what is our cash/bank/stock position, and what needs
attention?

Sections:

1.  Period selector: supported presets and custom range.
2.  Sales summary: posted sales value and invoice count.
3.  Purchase summary: posted purchase value and bill count.
4.  Receivables: total customer outstanding and overdue.
5.  Payables: supplier outstanding and overdue.
6.  Cash and bank balances.
7.  Inventory stock value and low-stock count.
8.  Expense summary.
9.  Recent transactions.
10. Needs Attention: overdue documents, low stock, drafts requiring
    action and supported exceptions.
11. Quick actions: invoice, purchase, payment, party and item.

### 6.2 Dashboard rules

- Values come from backend projections/reports, not frontend
  aggregation of partial pages.
- Posted financial data is distinguished from drafts.
- Outstanding comes from valid open items and allocations.
- Cash/bank reconciles to accounting accounts.
- Stock value comes from approved valuation source.
- Every metric has a defined date basis and drill-down destination.
- Distinguish period flows from current balances.
- Show unavailable/empty state rather than fabricated zero.
- Date filters apply only to metrics whose semantics support that
  period.

## 7. Shared UI patterns

### 7.1 List pages

Standard structure: page title/description; primary action; search;
filters; sort; data table on desktop/responsive list on mobile;
pagination; supported export.

Requirements: - Server-side pagination, filtering and sorting. -
Preserve URL/list state where appropriate. - Preserve search/filter/page
when opening a detail and returning. - Useful empty state with
create/import action. - Skeleton loading and retryable errors. - Never
load all business records into the browser.

### 7.2 Detail pages

Show record title/number, lifecycle status, party/document summary,
totals and settlement summary, permitted actions, relevant
tabs/sections, linked source/related records and backend audit/activity
where available. Tabs are record-specific; never show empty generic
tabs.

### 7.3 Create/edit forms

Use predictable sequence: document identity/dates → party →
lines/details → tax/discount/charges → payment terms/settlement →
notes/attachments → totals/review → Save Draft or explicit Post/Issue.

Use dedicated routes for long transactions. Inline party/item creation
may be supported if it preserves form state and obeys backend
validation.

### 7.4 Form behavior

- React Hook Form + Zod for client-side input structure and immediate
  feedback.
- Backend validation remains authoritative.
- Show field-level and form-level API errors.
- Preserve entered data after recoverable validation/network failures.
- Identify required, optional and conditional fields.
- Avoid redundant confirmations for routine draft saves.
- Confirm irreversible/high-impact actions.
- Keyboard-friendly controls and logical tab order.

### 7.5 Filters

Desktop: compact toolbar/popovers. Mobile: bottom drawer. Applied
filters are visible/removable. Search/filter state is preserved where
practical.

### 7.6 Required states

Every feature handles initial loading, background refresh where
appropriate, empty, no search results, validation failure, forbidden,
not found, network retry, server failure, conflict/stale data, duplicate
submission, success and disabled actions with explanation.

### 7.7 High-impact actions

For posting, reversal, cancellation, stock adjustment, opening balance,
period lock/reopen: explain action, affected records, reversibility and
required reason; require explicit confirmation. Server revalidates
authorization and state at execution time.

## 8. Module specifications

### 8.1 Sales

**Screens:** Invoice List, New Invoice, Invoice Detail, Edit Draft,
Quotations/Estimates, Quotation Detail, Sales Returns/Credit Notes,
Return Detail.

**Invoice list fields:** invoice number, date, customer/Walk-in, total,
paid, balance, due date, document status and settlement status. Filters:
date, customer, document state, settlement state and supported amount
range.

**New invoice flow:** 1. Select named customer or approved anonymous
walk-in/cash-sale flow. 2. Load customer address/tax context for review. 3. Add products/services using searchable selection. 4. Enter quantity,
unit, free quantity where supported, rate, discount and tax mode. 5. Add
header discount and additional charges where supported. 6. Review
subtotal, discount, tax components, charges, round-off, grand total,
payment terms and due date. 7. Optionally capture immediate/partial
payment through linked receipt workflow. 8. Save draft or explicitly
post/issue. 9. Open posted invoice detail; print/download from immutable
snapshot. 10. Later record payment or create linked return/credit
note/correction.

Rules: - Draft creates no GL, stock, allocation or statutory summary
effect. - Posting is explicit and backend validated. - Immediate payment
creates linked receipt/payment and allocation; never just set paid
amount. - Anonymous cash sale stays anonymous; do not silently assign a
real customer. - Communication failure never reverses invoice. -
Settlement state is derived from allocations and due date.

**Quotation:** draft → review → supported share/print →
accept/reject/expire → convert all/part to invoice. Quotation is
non-posting; no GL, stock, GST liability or receivable. Preserve source
relationship and converted quantities/value; prevent over-conversion
unless an authorized audited override exists.

**Sales return:** select original invoice → inspect previous/remaining
returnable quantity/value → select lines → capture reason and stock
disposition → calculate credit/tax → review → post → refund or
retain/apply customer credit. Prevent over-return including concurrent
attempts. Restock only sellable goods.

### 8.2 Purchases

**Screens:** Purchase Bills, New Bill, Bill Detail, Edit Draft, Purchase
Returns/Debit Notes, Return Detail.

Flow: select supplier → enter supplier invoice reference/date/due date →
add items/services, unit, free quantity where applicable, cost,
discounts, freight/charges and tax → review → save draft or post →
record payment now/later.

Posting: - Validate supplier and duplicate supplier invoice reference
policy. - Stock goods create stock receipt and valuation effects. -
Services/non-stock lines do not create stock movements. - Record
eligible input tax and accounting effects. - Create supplier payable
unless settled through supported linked payment. - Required synchronous
effects are atomic.

Purchase return: select original bill → inspect returnable balance →
choose lines/quantity → reason/disposition → review debit note/tax →
post → apply supplier credit or record refund.

### 8.3 Parties

A party may be customer, supplier or both; do not require duplicate
records.

**Screens:** All Parties, Customers/Suppliers filters, Create/Edit
Party, Party Detail, Statement, Outstanding.

List fields: name, code, role, phone/email, GSTIN where applicable,
receivable, payable, active/archived state.

Detail sections: overview/contact, transactions, statement,
outstanding/ageing, addresses/tax, activity where available.

Rules: - Search by name, phone, GSTIN and code. - Archive rather than
hard-delete when history exists. - Archived parties remain in historical
documents but cannot be selected for new transactions unless
reactivated. - Prevent cross-tenant/company references. - Opening
balance uses controlled opening workflow, not arbitrary balance edit. -
Statement shows opening balance, posted documents, receipts/payments,
credit/debit applications and closing balance; rows link to source
documents.

### 8.4 Items & Services

**Screens:** All Items, Products/Stock Items, Services, Create/Edit
Item, Item Detail, Categories, Units/Conversions.

Fields as applicable: name, SKU/code, description, type, category, base
unit, conversions, sales/purchase price, HSN/SAC, GST
applicability/classification, reorder threshold for stock items, managed
image.

Detail: overview, sales history, purchase history, stock position/ledger
for stock items, activity.

Rules: - Item type determines stock behavior. - Services never create
stock movements. - Unit conversion is consistent and snapshotted on
posted lines. - Current tax defaults never overwrite historical
snapshots. - Archived items remain in historical documents but cannot be
newly selected. - Opening stock uses auditable opening process. - Import
validates duplicates/invalid rows before commit and returns row-level
errors.

### 8.5 Inventory

**Screens:** Stock Overview, Stock Ledger, Low Stock, Opening Stock,
Stock Adjustment, Item Stock Detail.

Overview fields: item/SKU, default warehouse, on-hand quantity, unit,
stock value, reorder threshold/status.

Adjustment flow: select item → show current quantity/value → choose
increase/decrease → enter quantity/valuation inputs → select reason
(count correction, damage, loss, opening correction or configured
reason) → note/attachment → review resulting position and accounting
impact → post with required authorization.

Rules: - No direct editable on-hand quantity. - Every movement
references source document or authorized adjustment. - Balance
reconciles to movements by item/warehouse. - Negative stock blocked by
default. - Concurrent stock consumption cannot over-allocate. -
Backdated events affecting valuation are recomputed or blocked/routed
through controlled handling. - Valuation/precision follow approved
backend/accounting policy. - Do not label on-hand as available-to-sell
unless reservations are implemented.

### 8.6 Payments

**Screens:** Payment In, Payment Out, History, Detail, Allocations,
Unallocated Advances, Refunds/Reversals where supported.

Payment In: select customer or supported anonymous case → enter
date/amount/mode/receiving account/reference → show open invoices and
credits → allocate full/partial across invoices → retain remainder as
advance → review → save draft/post.

Payment Out: select supplier → enter date/amount/mode/paying
account/reference → show open bills/advances → allocate → retain
remainder as supplier advance → review → post.

Rules: - One payment may settle multiple documents; one document may
have multiple payments. - Allocations cannot exceed payment/document
balances except documented credit/advance workflow. - Unallocated value
is explicit advance. - Reallocation requires explicit
reversal/reallocation records and audit. - Payment reversal reverses
accounting/allocation effects and preserves original. - Settlement
status is derived, never manually edited.

### 8.7 Cash & Bank

**Screens:** Account Overview, Account Detail, Account Ledger, Cash
Book, Bank Book, Transfers, Reconciliation.

Show account type, opening/current book balance and transaction history
traceable to posted accounting entries.

Transfer flow: source account → destination account →
date/amount/reference → review → post. Transfers are not income/expense.

Initial cash/bank books are business book statements derived from GL; do
not imply live bank connection. Advanced feeds/reconciliation remain
deferred unless approved.

### 8.8 Expenses & Other Income

Expense flow: date → category → payee/vendor → amount → applicable tax →
cash/bank or payable treatment → attachment/notes → review → save/post.

Other income: date → income category → amount → cash/bank or receivable
treatment → reference/notes → review → save/post.

Categories map to approved accounting accounts. Routine expense/income
entry must not require manual journal composition. Credit treatment must
be explicit. Attachments are managed files. Posted entries use supported
correction workflows.

### 8.9 Accounting

Two presentation levels:

- **Business-friendly:** financial overview, Day Book, P&L, Balance
  Sheet, Cash Flow and understandable account balances.
- **Advanced:** Chart of Accounts, Account Ledger, Journal Register,
  Manual Journal, Trial Balance and period controls.

Screens: Accounting Overview, Chart of Accounts, Account Ledger, Journal
Register, Manual Journal Create/Detail, Day Book, Trial Balance, P&L,
Balance Sheet, Cash Flow, Financial Periods.

Rules: - Operational documents generate accounting effects from
configured mappings. - Posted journal batches balance. - AR/AP control
accounts reconcile to party open items. - Cash/bank balances reconcile
to mapped GL balances. - Posted ledger rows are not
deleted/overwritten. - Manual journal is advanced and
permission-controlled. - Posting validates period state. - Statements
derive from posted entries and controlled closing logic. - Period lock
prevents unauthorized posting; reopening requires controlled
authorization/reason.

### 8.10 GST & Tax

Screens: GST Overview, Tax Configuration, Sales Register, Purchase
Register, Tax Summary, Rate-wise Summary, HSN/SAC Summary, supported
Return Preparation/Export.

Rules: - GST and non-GST modes. - GST-only fields only when relevant. -
Tax depends on registration, supply context, place of supply and
approved effective-dated rules. - Do not infer intra/inter-state solely
from a state label. - Composition/non-GST documents must not show
regular GST components as charged. - Posted documents preserve party
GSTIN/state/place of supply/HSN-SAC/rate/components/exemption/category
snapshots. - Changing current tax master does not recalculate historic
documents. - Distinguish prepared/exported from
submitted/acknowledged. - Do not promise filing without approved
integration and current legal/provider validation.

### 8.11 Reports

---

Group Reports

---

Business Sales/purchase summary, expense,
margin/profit indicator, cash,
bank, receivables, payables, stock
value, low stock

Sales Sales register, invoices,
item/party-wise sales, discount and
return

Purchases Purchase register,
supplier/item-wise purchases,
purchase returns

Parties Customer/supplier statements,
outstanding, ageing, transaction
history

Inventory Stock summary, movement ledger,
opening/closing, valuation, low
stock, adjustments

Payments Receipt/payment register,
allocations, cash/bank books,
reconciliation, advances

Accounting General ledger, journal register,
trial balance, P&L, balance sheet,
cash flow, Day Book

GST Tax summary, sales/purchase
registers, rate-wise and HSN/SAC

Expenses Category-wise expense and other
income

Document pipeline Open quotations and other supported
open/due documents
-----------------------------------------------------------------------

Rules: show company, period, filters, currency and date basis; financial
reports use posted ledgers; operational reports label drafts/open
documents; outstanding uses allocations/due dates; inventory labels
on-hand/reserved/available accurately; drill-down to source; export
matches filters/permissions; large exports may be queued if backend
supports.

### 8.12 Settings

---

Section Settings

---

Business Profile Legal/trade name, address, contact,
logo

Financial Setup Financial year, periods, timezone,
date format, INR

GST & Tax Registration, tax mode, tax
defaults/classifications

Invoice & Documents Number series, labels, templates,
logo, signature, footer, terms,
visible columns

Payments Default mode and cash/bank account

Catalogue Categories, units, conversion
defaults

Accounting Chart of accounts and system
mappings with safeguards

Opening Balances Controlled opening stock, party and
accounting balances

Import/Export Party/item imports, supported
exports and controlled
backup/recovery
-----------------------------------------------------------------------

Do not confuse user-facing document labels with statutory
classifications. Version templates. Changes to current defaults do not
alter historical posted documents. Sensitive settings require backend
authorization and audit. Do not expose unsupported options just because
schema fields exist.

## 9. Cross-module behavior and single transaction truth

The UI must make effects visible, but the frontend never implements the
accounting engine.

### Sales invoice posting

Domain Expected effect

---

Sales Invoice posted
Accounting Revenue, output tax and receivable/direct settlement
Inventory Stock issue for tracked goods
Parties Customer open item where applicable
Payments Linked receipt/allocation if paid in invoice flow
GST Posted tax snapshot
Reports Sales and related projections
Audit Actor, time and source event

### Purchase bill posting

---

Domain Expected effect

---

Purchases Bill posted

Inventory Stock receipt for tracked goods

Accounting Inventory/expense, eligible input
tax, payable/settlement

Parties Supplier open item where applicable

GST Purchase tax snapshot

Reports Purchase/stock/financial
projections

Audit Actor and source event
-----------------------------------------------------------------------

### Payment posting

Payment document → cash/bank movement → accounting effect →
allocation/advance → party outstanding and invoice/bill settlement
recalculation → reports → audit.

### Core invariants

- Invoice balance derives from open items and allocations.
- Stock quantity derives from stock movements/balance projection.
- Cash/bank balance derives from posted accounting data.
- GST reports use posted tax snapshots.
- Dashboard/reports read backend projections.
- Required synchronous effects of a posting are atomic.
- Idempotency prevents duplicate effects on retry.
- Frontend caches are not new sources of truth.

## 10. Document lifecycle and statuses

Do not combine document lifecycle and settlement into one status.

### 10.1 Document lifecycle

---

State Meaning

---

Draft Editable; no posting effects

Posted Explicitly posted; financial
substance immutable

Reversed Original posting reversed through
authorized traceable workflow
-----------------------------------------------------------------------

Use additional states only when the document type/backend supports them.

### 10.2 Settlement

- Unpaid: no valid settlement allocation.
- Partially Paid: some amount allocated; balance remains.
- Paid: outstanding fully settled.
- Overdue: due date passed and valid outstanding remains.

Derived from allocations, applicable advances/credits and due date;
never manually editable.

### 10.3 Return and allocation

Return: Not Returned, Partially Returned, Fully Returned --- derived
from linked valid returns.

Allocation: Unallocated, Partially Allocated, Fully Allocated ---
unallocated remainder remains visible as advance.

### 10.4 Quotation

Possible states: Draft, Sent (only if sending action exists), Accepted,
Rejected, Expired, Converted. Actual lifecycle is backend-authoritative.
Quotation is non-posting.

### 10.5 Status presentation

Show document and settlement status separately. Use text as well as
color. Do not label a posted unpaid invoice simply "Pending". Filters
must match actual or documented derived backend states. Do not invent
statuses.

## 11. Opening data and imports

### 11.1 Import center

Initial supported imports: parties and items, subject to actual backend
capability.

Flow: select import type → download template → upload CSV/Excel → map
columns if supported → validate → preview/duplicate warnings → confirm →
result summary with imported/skipped/failed counts and downloadable
row-level error report.

Never silently drop invalid rows or claim complete success when rows
failed.

### 11.2 Opening stock

Dedicated workflow: select item, quantity, default warehouse and
approved valuation inputs → preview resulting stock → post auditable
opening movement. No direct stock balance editing.

### 11.3 Opening receivables/payables

Prefer bill-wise balances. Preserve party, original reference, date, due
date and amount where supported. Reconcile subledger to control
accounts. Avoid double-counting by importing both historical
transactions and their opening balances. Use controlled balanced opening
entries with documented offset accounts.

### 11.4 Failure behavior

Validate before commit; use idempotent commit where supported; make
partial commit explicit; retain result report/reference. Do not blindly
retry uncertain commits---retrieve import status first.

## 12. Notifications, activity and document output

Expose notifications only when real backend capability exists. Possible
notifications: low stock, overdue documents, import/export
completion/failure and accounting-period warnings. Do not build a
decorative center with fake events.

PDF/print/download uses posted snapshot and selected template version.
Show loading/failure states. Rendering failure does not change the
posted document. Email/WhatsApp sharing is deferred unless provider
integration exists; send failure never reverses posting.

Activity display uses backend audit data where available. Do not present
a frontend-only event list as authoritative audit history.

## 13. Responsive and visual design

---

Area Desktop Tablet/mobile

---

Navigation Collapsible sidebar Drawer/compact
navigation

Header Full header Compact header

Lists Data tables Responsive cards or
managed horizontal
scrolling

Filters Toolbar/popovers Bottom drawer

Forms Grouped sections Single column

Totals Side summary/sticky Visible summary and
panel sticky bottom actions

Details Tabs/side information Stacked sections

Dashboard KPI cards/charts Responsive
two-column/stacked
-----------------------------------------------------------------------

Visual direction: light theme primary; neutral backgrounds; clear
typography; subtle borders/shadows; consistent spacing; restrained
status colors; readable data density; minimal charts; consistent Lucide
icons. Reuse an existing repository brand system if one exists.

Accessibility: keyboard navigation, visible focus, semantic labels,
accessible errors, dialog focus management, sufficient contrast, status
not color-only, screen-reader labels for icon-only controls and
meaningful table headers.

## 14. Frontend architecture constraints

Follow `frontend_setup.md`:

- React SPA + Vite + strict TypeScript.
- React Router.
- TanStack Query for server state.
- Zustand for lightweight UI state only.
- React Hook Form + Zod.
- Tailwind and project-owned shadcn/ui.
- TanStack Table, Recharts where appropriate, Lucide.
- Vitest, React Testing Library, Playwright.
- Go REST API is the only business backend.
- OpenAPI-generated types are not manually edited.

API/data rules: - Central API client; no ad hoc fetch in feature
components. - Use actual OpenAPI contract; do not invent endpoints,
fields, statuses or errors. - Feature-specific API functions and
query/mutation hooks. - Consistent query keys and invalidation. - No
unsafe optimistic updates to money/stock. - Cancel stale requests as
appropriate. - Clear/invalidate tenant/company cache on logout/context
changes. - Backend validates all scope and authorization. - No secrets
in Vite environment variables.

Financial presentation: - Backend is authoritative for money, tax,
discounts, totals, rounding, valuation and settlement. - Do not use JS
floating-point arithmetic for authoritative financial calculations. -
Display backend-calculated totals and tax breakdown. - Any local preview
must use agreed decimal-safe rules and reconcile with backend before
posting. - Posted details use stored snapshots, not current master
defaults.

State ownership: - TanStack Query: server data/cache/mutations. -
Zustand: ephemeral UI state only. - URL: shareable
filters/search/sort/pagination where appropriate. - Form library:
unsaved form state. - Do not duplicate server records in Zustand.

Do not introduce Next.js as a second backend, GraphQL, Redux,
microfrontends or a frontend business-rules engine.

## 15. Security and isolation

1.  Backend authorization for every API operation.
2.  Tenant derived from authenticated membership; client tenant ID is
    not proof of access.
3.  Backend validates company context.
4.  Frontend route guards and hidden buttons are UX only.
5.  No cross-tenant/company data in search, lists, detail, exports or
    caches.
6.  Logout/session revocation clears sensitive query state.
7.  Secure cookie, CSRF, CORS and renewal follow backend contract.
8.  No secrets in frontend bundles.
9.  Sensitive operations are backend-audited.
10. Import/export enforce same scope and authorization as ordinary
    records.
11. Errors do not leak sensitive internals.
12. Handle 401/403/404/409 and validation responses consistently with
    actual backend contract.

## 16. Acceptance criteria

### Application foundation

- [ ] Auth routes and session restoration work against actual backend
      contract.
- [ ] Protected routes wait for session resolution.
- [ ] Workspace/business setup routing is correct.
- [ ] Responsive shell and centralized navigation work.
- [ ] Central API client and reproducible OpenAPI workflow are used.
- [ ] No frontend business backend/source of truth exists.

### Master data

- [ ] Party supports customer, supplier or both without duplicate
      identity.
- [ ] Party search/detail/statement/outstanding are connected.
- [ ] Items distinguish stock goods and services.
- [ ] Units/conversions are consistent.
- [ ] Archived records remain visible in history.
- [ ] Imports validate duplicate/invalid rows.

### Sales and purchases

- [ ] Drafts have no posting effects.
- [ ] Posting is explicit and backend validated.
- [ ] Totals/tax are visible before posting.
- [ ] Posted documents render from immutable snapshots.
- [ ] Quotation conversion preserves source/remaining quantities.
- [ ] Returns cannot exceed remaining quantity/value.
- [ ] Posting effects are atomic.

### Payments and cash/bank

- [ ] Partial and multiple allocations work.
- [ ] Unallocated value is visible as advance.
- [ ] Reallocation/reversal preserves history.
- [ ] Settlement is derived.
- [ ] Transfers do not affect income/expense.
- [ ] Cash/bank reconciles to accounting.

### Inventory

- [ ] No direct stock quantity editing.
- [ ] Opening/adjustment creates auditable movements.
- [ ] Services create no stock movements.
- [ ] Negative stock policy is respected.
- [ ] Summary reconciles to movement and valuation projections.
- [ ] Low-stock logic is clear.

### Accounting and tax

- [ ] Routine transactions generate expected accounting effects.
- [ ] Manual journals are distinct/controlled.
- [ ] Statements use posted accounting data.
- [ ] Period lock is respected.
- [ ] Historical tax snapshots are preserved.
- [ ] Prepared GST data is not represented as filed without
      acknowledgement.

### Dashboard, reports and quality

- [ ] Dashboard values come from backend.
- [ ] Every KPI has defined basis/drill-down.
- [ ] Period flows and current balances are distinguished.
- [ ] Reports show period, filters, currency and basis.
- [ ] Financial reports exclude drafts.
- [ ] Exports match filters and permissions.
- [ ] All screens have loading/empty/error/success states.
- [ ] Accessibility/responsive checks pass.
- [ ] No tenant/company cache leakage.
- [ ] Critical flows have unit/component/integration/E2E tests.
- [ ] Typecheck, lint, tests and production build pass.
- [ ] No deferred feature is presented as operational.

## 17. End-to-end QA scenarios

### A. First-time setup

Register/verify → login → create workspace/business → configure
profile/GST/FY/invoice preferences → verify atomic defaults → complete
readiness → dashboard. No partial initialization; relevant posting
blocked until required configuration is valid.

### B. Purchase to stock

Create supplier and stock item → post purchase bill → verify
stock/valuation, supplier outstanding, accounting/input tax → pay
supplier → verify allocation, cash/bank and GL.

### C. Sale to collection

Create customer/item/service → post invoice → verify stock issue for
goods only, outstanding and tax/accounting → record partial payment →
verify allocation/balance → settle → verify party statement, cash/bank,
dashboard and reports.

### D. Quotation conversion

Create quotation → verify no posting effects → accept → convert part/all
→ verify source and remaining balance → attempt over-conversion and
confirm backend rejection.

### E. Sales return

Select posted invoice → create valid return → choose stock disposition →
post credit note → verify tax/accounting/customer credit/stock → attempt
over-return and confirm rejection.

### F. Stock adjustment

Create adjustment with reason → verify movement, valuation/accounting
and audit → verify no direct quantity update path.

### G. Tenant isolation

Authenticate tenant A → attempt tenant B IDs through direct
route/API/search → verify no disclosure/mutation → logout/revoke →
verify cache cleared.

### H. Failure and retry

Interrupt/retry posting → verify idempotency prevents duplicate
document/journal/stock/allocation → verify failed atomic operation
leaves no partial effects → retrieve operation result safely.

## 18. Implementation roadmap

---

Phase Scope Exit condition

---

0 Contract and scope PRD scope decision recorded; auth/OpenAPI reviewed
verification

1 Authentication Register/login/verification/recovery/session/logout
tested

2 Workspace/onboarding Business creation and readiness work end-to-end

3 App shell Navigation/header/search foundation/Quick
Create/responsive layout

4 Master data Parties, items, services, categories, units

5 Inventory foundation Opening stock, overview, ledger, adjustments

6 Purchases Bills, supplier balances, returns

7 Sales Quotations, invoices, returns

8 Payments Payment In/Out, allocations, advances, reversals

9 Cash/bank and expenses Accounts, transfers, expenses, other income

10 Accounting and GST Ledgers, journals, statements, tax summaries, period
controls

11 Dashboard and reports Backend-driven metrics, reports and exports

12 Production hardening Responsive/accessibility/security/performance/E2E
acceptance
-----------------------------------------------------------------------------------------------------

Dependencies: - Auth requires stable identity/session APIs. - Onboarding
requires tested company initialization. - Master data requires company
context and backend validation. - Inventory requires
item/unit/opening/movement APIs. - Sales/purchases require master data,
tax, numbering and posting APIs. - Payments require open items, payment
and allocation APIs. - Dashboard/reports require authoritative backend
projections. - Mocks are allowed for isolated component design only,
clearly labeled; never invent integrated API behavior.

## 19. Feature definition of done

A feature is complete only when it has: 1. Agreed screen inventory and
route. 2. Approved API contract. 3. Correct backend authorization and
tenant/company scope. 4. Relevant list/detail/create/edit experience. 5.
Loading, empty, validation, error and conflict states. 6. Server-side
pagination/filtering where applicable. 7. Correct lifecycle/status
presentation. 8. Cross-module effects and source links. 9. Appropriate
unit/component/integration/E2E tests. 10. Responsive and accessible
behavior. 11. No duplicated financial/business facts in frontend state. 12. Documentation and review evidence. 13. Typecheck, lint, tests and
production build passing. 14. Final diff review; no unrelated changes or
unfinished placeholders.

## 20. Source-of-truth references and precedence

This specification is based on:

1.  `Vyapar_Like_Business_Management_PRD.docx` --- product vision,
    P0/P1/P2 scope, personas, requirements, workflows, invariants,
    lifecycle and reports.
2.  `DATABASE_DESIGN.md` / Veyro Database Architecture v2.3 --- logical
    domain model, screen-to-data alignment, posting behavior,
    accounting/inventory/payment/tax projections.
3.  `schema.sql` --- initial P0 DDL baseline only; not proof of complete
    production migrations or constraints.
4.  `AGENTS.md` --- repository/agent rules, safety constraints and
    implementation discipline.
5.  `frontend_setup.md` --- React/Vite architecture, routes, API
    integration, session security, state, forms, tables, testing and
    deployment.

Precedence: - Product scope: PRD plus explicitly approved scope
changes. - Domain and transaction invariants: database design and
approved backend implementation. - Physical schema/migration status:
actual migrations and tested DB behavior; `schema.sql` alone is not
proof of completeness. - Frontend architecture: `frontend_setup.md` and
repository implementation. - API behavior: actual Go OpenAPI contract
and backend tests. - This UX spec: navigation, screen organization,
interaction patterns and acceptance presentation.

Document discrepancies and resolve explicitly. Do not silently alter
accounting rules, schema semantics, API contracts or release scope for
UI convenience.

## 21. Open decisions register

---

ID Decision Default Required before
recommendation

---

UX-001 Staff Choose PRD P0 or Auth/onboarding
accounts/roles in approve owner-only  
initial client scope  
release

UX-002 Anonymous/walk-in Support only per Sales
cash sale approved  
backend/accounting  
model

UX-003 Immediate payment Linked Sales
in invoice form receipt/allocation  
atomically

UX-004 Exact GST behavior Approved current tax Onboarding/sales/purchases
config and  
accountant  
validation

UX-005 Opening-balance Prefer bill-wise Imports
import party balances and  
controlled opening  
entries

UX-006 Template Approved template Onboarding/settings
customization depth options and  
versioning

UX-007 Notification center Only App shell
backend-supported  
events

UX-008 Export execution Synchronous small Reports
exports; queued  
large exports if  
supported

UX-009 Manual journals Advanced, controlled Accounting
accountant workflow

UX-010 Period reopen Controlled backend Accounting
policy workflow with  
reason/audit
---------------------------------------------------------------------------------------

## 22. Final product direction

Veyro is not a collection of independent CRUD modules.

**Set up the business once → maintain parties and items → record
purchases and stock → create sales → collect and pay money → monitor
cash, inventory and outstanding → review accounting, GST and reports.**

The UI makes this journey intuitive. The backend preserves one
consistent, auditable financial and inventory history behind it. Build
one complete vertical slice at a time, verify its business effects, and
only then expand to the next module.

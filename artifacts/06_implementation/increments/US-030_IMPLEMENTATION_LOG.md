# US-030 Implementation Log

## 8.1 Metadata and Traceability

| Field | Value |
|---|---|
| Phase / prompt | P06 — Implementation / `prompts/06_implementation/P06.3_US_implementation.md` v1.0 |
| Log version | 1.0 |
| Execution date | 2026-11-30 |
| HU | US-030 — Update the status of an order |
| Epic | EPIC-008 |
| Backlog | `artifacts/03_planning/product_backlog_priori_v4.json` (`items[29]`; v4.x), detail in `artifacts/02_requirements/REQUIREMENTS_V5.md` §US-030 |
| Requirements | FR-035 |
| Acceptance criteria | AC-092, AC-093, AC-094, AC-095 |
| Business rules | BR-023 |
| Edge cases | EDGE-023, EDGE-024, EDGE-026 |
| Dependencies | DEP-001, DEP-009 |
| Priority / sprint / owner | P2 / SPRINT-003 / RELEASE-003; assigned to Casanova; backlog status `PLANNED`, `iteration_3_status: COMMITTED` |
| Planning | `artifacts/03_planning/PRIORITIZATION_V4.md` |
| Architecture / API | `artifacts/05_architecture/ARCHITECTURE_V3.md` (COMP-012, IF-031, CR-022, ADR-017), `ARCHITECTURE_V5.md` (ordering built per V3; US-030 → IF-031); `artifacts/05_architecture/API_SPEC_V2.yaml` (`advanceOrderStatus`, `AdvanceOrderRequest`, `ProviderOrder`) |
| Data model | `migrations/001_initial_schema.sql` (`product_order.status`, `status_changed_at`) — no change |
| UX | `artifacts/04_ux/UX_SPEC_V2.md` (SCR-UX-017, COMP-UX-020 provider variant, FLOW-UX-017), `UX_SPEC_V5.md` (ordering reuses the V2 design) |
| Foundation status | `FOUNDATION_VALIDATION.md`: PASS_WITH_WARNINGS |
| Implementation status | **READY_WITH_LIMITATIONS** |

**Input-version note (FACT).** The P06.3 prompt lists iteration-1 inputs (`PRIORITIZATION_V2`, `product_backlog_priori_v2.json`, `REQUIREMENTS_v3`, `ARCHITECTURE_V2`, `UX_SPEC_V2`). The user named `product_backlog_priori_v4.json` as the backlog, and the repository holds newer approved versions; the newest applicable artifacts were used (repository state wins, SYSTEM_PROMPT §3). The ordering design itself is still the one in `ARCHITECTURE_V3` / `API_SPEC_V2` / `UX_SPEC_V2`, which V5 adopts unchanged.

## 8.2 Story Summary and Scope

As a provider, I want to move an order forward when I dispatch it and when it is delivered, so that the owner knows where their order is (FR-035). Statuses (BR-023): *Confirmado* (`confirmed`) → *En camino* (`in_delivery`) → *Entregado* (`closed`); only the provider changes them, one step forward at a time, never back. Criteria text: backlog `items[29].acceptance_criteria` (AC-092 to AC-095), not restated here.

**In scope:**

- IF-031 `PUT /api/provider/orders/{orderId}/status` (feature switch `order_status`), with the provider-only, own-order, one-step-forward rules and the CR-022 conditional update.
- The CTR-009 `ProviderOrder` serializer the endpoint returns (owner's name only, NFR-002); exported so US-028's list (IF-030) can reuse it.
- The status action of the provider order card (COMP-UX-020 provider variant): *"Marcar como despachado"* / *"Marcar como entregado"*, accessible name with the product, loading state, toast texts, status-changed message — as an embeddable client component plus a pure step module.
- Automated tests (fake-DB API, PostgreSQL, client module) and the API / limitations docs.

**Explicitly excluded (other stories):**

- SCR-UX-017 *Pedidos* (the provider's order list, IF-030, tab *"Pedidos"*) — **US-028** (Fonseca, P0). The action component is not rendered anywhere until that screen exists.
- *"Cancelar pedido"* on the provider card (IF-032 provider) — US-032.
- Owner-side screens: the owner already sees the status on *"Mis pedidos"* (US-029); nothing changed there.
- Turning `order_status` on in any environment (Compose, Production) — release decision at P08 (PRIOR-013, ADR-017). `src/shared/config.js` already refuses ordering switches in production.

## 8.3 Readiness Assessment

| Check | Result |
|---|---|
| Foundation | PASS_WITH_WARNINGS; no outstanding condition affects ordering. |
| HU in authoritative backlog | Yes, `product_backlog_priori_v4.json` `items[29]`, P2, SPRINT-003, Casanova. |
| DEP-001 (signed-in user of the right type) | Satisfied: session + `guard({ role: 'provider' })`. |
| DEP-009 (placing orders, US-027) | Implemented (`b4632af`); its validation is FAIL only for provider visibility (US-028). The `product_order` table, `POST /api/owner/orders` and the owner list (US-029, PASS_WITH_WARNINGS) exist, so orders can be placed and their status observed by the owner. |
| SCR-UX-017 (US-028) | **Not implemented** on any branch (`origin/*` checked 2026-11-30). |
| Open product decisions | None for US-030 (`open_question_ids: []`; A-P02Q-003, P02-ASM-015 confirmed). |

**Decision to proceed (DECISION, with evidence).** `PRIORITIZATION_V4.md` (assignment table and §"In parallel, now") states US-030 "can be coded at once; tested end to end after US-027", and `ARCHITECTURE_V5.md` assigns Casanova "US-030 (IF-031)" and Fonseca "US-028 (IF-030, SCR-UX-017)". The backend rule and the card action are therefore implementable now; building SCR-UX-017 would implement another member's P0 story and is out of scope. Implementation proceeded; the missing screen is recorded as a dependency gap (§8.11, L-01) rather than worked around.

## 8.4 Technical Implementation Plan

Initial plan → actual outcome:

1. COMP-012: add IF-031 to `src/modules/ordering/ordering.js` (validation, row lock, expected-status check, conditional update, `status_changed_at` from the clock) → **done**.
2. Return CTR-009 `ProviderOrder` (owner name from `account.name`, no provider object, no email/phone) → **done** (`providerOrder`).
3. Client: next-step logic and an action button for the provider card, matching UX_SPEC_V2 texts → **done** (`client/src/orders/`), **not mounted** (no SCR-UX-017).
4. Tests: fake-DB API tests, PostgreSQL tests (including concurrency), client module tests → **done**.
5. Docs: `docs/API.md`, `docs/KNOWN_LIMITATIONS.md`, `README.md` → **done**.
6. No migration (table and `status` check constraint already exist since migration 001) → confirmed.

## 8.5 Implemented Changes

| File | Change | Purpose / traceability |
|---|---|---|
| `src/modules/ordering/ordering.js` | `ORDER_STATUS_STEPS` (`in_delivery ← confirmed`, `closed ← in_delivery`); `validateAdvanceOrder` (body must be exactly `{status}` with `in_delivery` or `closed`; unknown keys `NOT_ALLOWED`, other values `INVALID_FORMAT`, missing `REQUIRED`); `providerOrder(row)`; route `PUT /provider/orders/:orderId/status` guarded by `role: 'provider'`, `feature: 'order_status'`. In one transaction: `SELECT … FOR UPDATE OF po` scoped by `po.provider_id = session`; missing → `NOT_FOUND`; current ≠ expected → `ORDER_STATUS_CHANGED`; `UPDATE … WHERE id AND provider_id AND status = expected` setting `status_changed_at = clock.now()`; zero rows → `ORDER_STATUS_CHANGED`. | FR-035, BR-023; AC-092 to AC-095; EDGE-023, -024, -026; IF-031; CR-022; NFR-002. Each target is reachable from exactly one status, so moving back or skipping cannot be expressed. |
| `client/src/orders/orderStatus.js` (new) | `nextOrderStep(status)` (only the next forward step, `null` for closed/cancelled), status labels, toast and alert texts from UX_SPEC_V2, `advanceOrderStatus()` calling IF-031 through COMP-001 `apiFetch`. | SCR-UX-017 C table; AC-094 in the UI; COMP-UX-020 states. |
| `client/src/orders/ProviderOrderStatusAction.jsx` (new) | Primary button per card: label *"Marcar como despachado"* / *"Marcar como entregado"*, accessible name `"<label>: <producto>"`, *"Actualizando…"* while busy, no confirmation (P04-ASM-019); calls back `onAdvanced(updated, toast)`, `onStatusChanged(message)` on `ORDER_STATUS_CHANGED`, `onError(message)` otherwise. Hidden when `order_status` is off or no step exists. | COMP-UX-020 provider variant; to be mounted by SCR-UX-017 (US-028), which owns the toast, the alert and the reload. |
| `docs/API.md`, `docs/KNOWN_LIMITATIONS.md`, `README.md` | Route row and status of US-030 (API exists; button waits for US-028; switch off in the demo). | SYSTEM_PROMPT §23. |

Shared-functionality note: `providerOrder` is the CTR-009 shape that IF-030 (US-028) also needs; it is exported, not wired into any list.

## 8.6 Acceptance Criteria Coverage

| AC | State | Files | Verification | Evidence / gap |
|---|---|---|---|---|
| AC-092 (Confirmed → Dispatched/In delivery; owner sees it) | PARTIALLY_IMPLEMENTED | `ordering.js` IF-031; `ProviderOrderStatusAction.jsx`; owner view unchanged (`OwnerOrders.jsx`, US-029) | `ordering-status.test.js` AC-092; `ordering-status.database.test.js` test 1 (status `in_delivery`, `status_changed_at` = clock, owner's `GET /api/owner/orders` returns `in_delivery`) | API and owner view work; **the provider has no screen to trigger it** (SCR-UX-017 / US-028 missing). |
| AC-093 (Dispatched → Closed) | PARTIALLY_IMPLEMENTED | same | fake-DB AC-093; PostgreSQL test 1 (`closed`, owner sees `closed`) | Same UI gap as AC-092. |
| AC-094 (no moving back, no skipping) | IMPLEMENTED | `ordering.js`; `orderStatus.js` | fake-DB matrix of all 8 (current, target) pairs: the 6 disallowed ones → 409 and no update; targets `confirmed`/`cancelled` → 422; PostgreSQL test 2 (skip, repeat, back, after closed); client `nextOrderStep` offers only the next step | — |
| AC-095 (owner cannot change the status) | IMPLEMENTED | `ordering.js` guard `role: 'provider'`; no owner status route exists | fake-DB AC-095 (owner session → 404, status unchanged); PostgreSQL test 4 | The owner UI (`OwnerOrders.jsx`) offers no status control. |

## 8.7 Business Rules, Edge Cases, and Dependencies

| ID | Treatment | Evidence |
|---|---|---|
| BR-023 | Statuses and one-step-forward rule enforced server-side; only the provider can change status; labels *Confirmado / En camino / Entregado / Cancelado* in the client module. | Tests above; client test of labels. |
| EDGE-023 (back or skip) | `ORDER_STATUS_CHANGED` (409) for a valid target from the wrong status; `VALIDATION_FAILED` (422) for a target that is not a forward status. | fake-DB matrix; PostgreSQL test 2. |
| EDGE-024 (owner tries) | `NOT_FOUND` (role guard, ADR: wrong account type indistinguishable from a missing route). | fake-DB, PostgreSQL test 4. |
| EDGE-026 (cancelled order) | `ORDER_STATUS_CHANGED`; status stays `cancelled`. | fake-DB matrix; PostgreSQL test 3 (real owner cancellation via US-031). |
| DEP-001 | Session + provider role required; 401 without session; 403 without the app Origin. | fake-DB switch/session test. |
| DEP-009 | Orders placed through the real US-027 endpoint in the PostgreSQL test. | PostgreSQL tests 1–6. |
| Concurrency (CR-022) | Row lock + conditional update: of three simultaneous dispatches exactly one succeeds; dispatch racing an owner cancellation — exactly one wins and the final status matches it. | PostgreSQL tests 5, 6; fake-DB concurrent-change test. |

## 8.8 Tests and Verification Results

Tests added: `tests/ordering-status.test.js` (10 tests, fake DB), `tests/ordering-status.database.test.js` (6 tests, PostgreSQL), `tests/order-status-client.test.js` (4 tests).

| Check | Command / procedure | Result | Evidence / limitations |
|---|---|---|---|
| New + existing ordering unit tests | `node --test tests/ordering-status.test.js tests/order-status-client.test.js tests/ordering.test.js` | PASSED | 24/24. |
| US-030 PostgreSQL tests | `node --env-file-if-exists=.env --test tests/ordering-status.database.test.js` (Docker `vetcare-postgres`, PostgreSQL 16, throwaway schema dropped after) | PASSED | 6/6, 0 skipped. |
| Full suite | `npm test` | PASSED | 361/361, 0 skipped (database tests ran). |
| Client build (`npm run build`) | as written | FAILED (pre-existing, unrelated) | `@huggingface/transformers` (US-044, declared in `client/package.json` and the lockfile) is not installed in this checkout's `node_modules`; Rolldown cannot resolve it from `client/src/photo/recognizer.js`. Not installed by this run (no package download without approval). |
| Client build with the new component as an extra entry | temporary `client/vite.us030-temp.config.js` (spreads `vite.config.js`; `@huggingface/transformers` external; extra input `src/orders/ProviderOrderStatusAction.jsx`; output to the scratchpad), deleted afterwards | PASSED | 58 modules transformed; the component compiles. |
| Browser check | — | NOT_RUN | No screen renders the component (SCR-UX-017 missing). Left to P06.4 / US-028. |

## 8.9 Repository Changes

- Created: `client/src/orders/orderStatus.js`, `client/src/orders/ProviderOrderStatusAction.jsx`, `tests/ordering-status.test.js`, `tests/ordering-status.database.test.js`, `tests/order-status-client.test.js`, this log.
- Modified: `src/modules/ordering/ordering.js`, `docs/API.md`, `docs/KNOWN_LIMITATIONS.md`, `README.md`, `artifacts/06_implementation/IMPLEMENTATION_INDEX.md`.
- Deleted: none. Migrations: none. Configuration: none (`order_status` stays off in Compose and is refused in production).
- Commit: none (uncommitted; base `9779bb9` on `dev-casanova`).

## 8.10 Architecture Conformance and Deviations

Conforms to COMP-012 / IF-031 / CR-022 / ADR-017 and to `API_SPEC_V2.yaml` `advanceOrderStatus` (PUT, `AdvanceOrderRequest`, 200 `ProviderOrder`, 401/403/404/409/422). Implementation details (not deviations): the row is locked with `FOR UPDATE` before the conditional update, as US-031 does; the response omits a `provider` object because `ProviderOrder` has `unevaluatedProperties: false`. The client component lives in a feature folder (`client/src/orders/`) like `photo/` and `voice/`. No formal architecture review needed.

## 8.11 Assumptions, Risks, and Outstanding Work

| ID | Type | Description | Impact | Next action |
|---|---|---|---|---|
| L-01 | Dependency gap (FACT) | SCR-UX-017 (US-028) does not exist, so no provider can mark an order in the application; AC-092/AC-093 work only through the API. | AC-092/093 not satisfied end to end for a real user. | US-028 renders `<ProviderOrderStatusAction order features onAdvanced onStatusChanged onError />` on each card and owns the toast/alert/reload; re-validate US-030 afterwards. |
| L-02 | Environment (FACT) | `npm run build` fails here because US-044's `@huggingface/transformers` is not installed locally. | Production build not verified in this checkout. | Run `npm install` (lockfile already lists it) and rebuild. |
| L-03 | Release (FACT) | `order_status` is off in Compose and refused in production until P08. | Feature invisible in the demo even after US-028. | Team decides at P08 (PRIOR-013). |
| A-01 | Technical assumption | A body target that is not a forward status (`confirmed`, `cancelled`) answers `VALIDATION_FAILED` (schema enum), while a valid target from the wrong current status answers `ORDER_STATUS_CHANGED` (API_SPEC description). | Both mean "not allowed" (AC-094). | None. |
| R-01 | Unverified | Real keyboard / screen-reader / visual pass of the button. | Accessibility of the action not observed. | P07, once mounted. |

## 8.12 Final Implementation Status

**READY_WITH_LIMITATIONS.** The status rule (IF-031) and the card action exist and are tested, including against PostgreSQL; AC-094 and AC-095 are implemented. AC-092 and AC-093 are partially implemented: the provider-facing trigger cannot be reached until US-028 delivers SCR-UX-017 (L-01). No known defect in the delivered code.

## 8.13 Handoff to P06.4

- HU: US-030, `artifacts/03_planning/product_backlog_priori_v4.json` `items[29]`.
- Criteria: AC-094, AC-095 implemented; AC-092, AC-093 partially (API + component, no screen).
- Files: `src/modules/ordering/ordering.js` (IF-031, `providerOrder`, `validateAdvanceOrder`, `ORDER_STATUS_STEPS`), `client/src/orders/*`, the three new test files.
- Commands: `npm test` (361/361 with `TEST_DATABASE_URL`); `node --env-file-if-exists=.env --test tests/ordering-status.database.test.js` (6/6).
- To verify independently: every (current, target) pair; owner and foreign-provider isolation; feature switch and Origin/session checks; concurrency against PostgreSQL; that the owner view shows the new status; that the component calls IF-031 and reports the three outcomes correctly (it has no automated render test); whether the missing SCR-UX-017 makes AC-092/093 FAIL or BLOCKED under the project's precedent; mutation-test the new tests.

## Addendum — changes made during P06.4 (2026-11-30)

Validation (`US-030_IMPLEMENTATION_VALIDATION.md`, **FAIL** on F-01: no SCR-UX-017 yet) changed the increment; the sections above are kept as written.

- `client/src/orders/orderStatus.js`: added `providerOrderAction(order, features)` (switch + next step) and `advanceFailure(error)` (status-changed alert vs network message); the component now calls them (F-02b).
- `client/src/orders/ProviderOrderStatusAction.jsx`: uses those helpers; `onAdvanced` runs after the request, outside the `try`, so an error in the screen's callback is no longer reported as a network failure (F-02c).
- `tests/order-status-client.test.js`: +2 tests (now 6). `tests/ordering-status.database.test.js`: +1 test, malformed/unknown id → 404 on PostgreSQL (now 7) (F-02a).
- Results after the changes: `npm test` 364/364, 0 skipped; mutants 21/22 killed (survivor: JSX wiring, covered by the browser check); client build with the component as an entry passes; `npm run build` still fails on US-044's uninstalled `@huggingface/transformers` (L-02 / F-03).

## Addendum 2 — re-validation with SCR-UX-017 (2026-11-30)

- US-028 was implemented in this session at the user's request (`US-028_IMPLEMENTATION_LOG.md`); `client/src/pages/ProviderOrders.jsx` now renders `ProviderOrderStatusAction` on each card. L-01 is resolved.
- F-08 (found by the V2 browser check): keyboard focus fell to `<body>` after an action because the button was `disabled` while busy. `ProviderOrderStatusAction.jsx` now sets `aria-disabled` and guards repeat presses with a `useRef`; `client/src/design-system/identity.css` dims `.provider-order-actions .primary-button[aria-disabled="true"]`.
- `npm test` 369/369; validation V2: `US-030_IMPLEMENTATION_VALIDATION_V2.md` **PASS_WITH_WARNINGS**.

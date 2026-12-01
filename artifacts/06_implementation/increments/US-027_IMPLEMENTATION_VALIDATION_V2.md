# US-027 Implementation Validation — V2

## 8.1 Metadata

| Field | Value |
|---|---|
| Phase / prompt | P06 — Implementation / `prompts/06_implementation/P06.4_US_validation.md` v1.0 |
| Report version | 2.0 (re-validation). V1: `US-027_IMPLEMENTATION_VALIDATION.md`, **FAIL** (F-01: the provider could not see the order), kept unchanged |
| Validation date | 2026-11-30 |
| HU | US-027 — Order a product to my address (owner: David) |
| Backlog | `artifacts/03_planning/product_backlog_priori_v4.json` (US-027) |
| Implementation log | `artifacts/06_implementation/increments/US-027_IMPLEMENTATION_LOG.md` (+ addendum of this run) |
| Requirements / criteria | FR-032; AC-069, AC-070, AC-071, AC-089, AC-110 |
| Rules / edges / dependencies | BR-019 to BR-023, BR-027, BR-028, BR-030; EDGE-018, EDGE-021, EDGE-029; DEP-001, DEP-004, DEP-010; screen dependency US-028 |
| Foundation validation | PASS_WITH_WARNINGS |
| Status reported by P06.3 | IMPLEMENTED_WITH_LIMITATIONS |
| **Final validation status** | **PASS_WITH_WARNINGS** |

## 8.2 Executive Summary

V1 failed only on the AC-069 clause "both the owner and the provider can see it", because the provider order view (US-028) did not exist. US-028 is now implemented and validated (`US-028_IMPLEMENTATION_VALIDATION.md`, PASS_WITH_WARNINGS). This run re-checked **all five criteria**, not just the open clause. It added what V1 lacked: PostgreSQL tests (V1 used a mocked transaction) and a real-browser pass. **All five criteria pass; V1 F-01 is closed.**

Two defects against the approved UX of SCR-UX-015 were found and fixed during this validation:
- After a successful order the owner was sent to «Buscar» with no confirmation (F-02).
- The total showed a number for an invalid quantity (F-03).

Smaller copy and layout differences remain as warnings.

## 8.3 Validation Scope and Limitations

HU-level validation, not P07. Executed:
- New `tests/ordering-place.database.test.js` (6 tests, PostgreSQL 16).
- Existing `tests/ordering.test.js`, and the full suite.
- Mutation testing of the order-placing code.
- Client build (transformers external).
- Browser check on an isolated stack (API 3300 + Vite 5180, throwaway schema `vetcare_browser027`, switch `orders`): search → «Pedir producto» → form → «Mis pedidos», then the provider's «Pedidos» as the product's provider and as another provider.

Limitations:
- The browser pane was hidden, so the page was driven through the DOM; inputs were set with the native value setter plus an `input` event; sign-in went through the API.
- No screen-reader pass.
- No hosted environment.
- `npm run build` itself still fails here because US-044's `@huggingface/transformers` is not installed. A temporary Vite config aliased it to a stub so the app could load; the stub and config were deleted.

All temporary data, schemas and processes were removed afterwards, with processes stopped by verified PID (see the process note in §8.9, F-07).

## 8.4 Acceptance Criteria Validation Matrix

| Criterion | Expected behavior | Implementation evidence | Verification method | Result | Evidence | Findings |
|---|---|---|---|---|---|---|
| AC-069 | Order registered directly as Confirmed, no request/reservation/payment step, total shown before ordering, owner **and provider** can see it | `ordering.js` IF-027/IF-028; `OrderProduct.jsx`; IF-029 (US-029); IF-030 + «Pedidos» (US-028) | PostgreSQL test 1; browser | **PASS** | DB row `confirmed`, unit price 23,500 captured (a later price change does not alter the order), total 70,500. Form shows *"Total: $ 23.500"* at quantity 1 and *"$ 70.500"* at 3 before submitting. Owner: «Mis pedidos» card «Confirmado». **Provider A's «Pedidos» shows the order** with product, quantity, total, owner name and address; provider B's list is empty. | V1 F-01 closed |
| AC-070 | No address → not placed, address indicated as required | validator; form check | PostgreSQL test 2; browser | **PASS** | Missing, empty and blank address → 422 `deliveryAddress REQUIRED`, no row; form alert *"La dirección de entrega es obligatoria."*, no order created. | W-01 (field not marked) |
| AC-071 | Owner with no registered pets can order | no pet in the order path | PostgreSQL test 4 | **PASS** | Owner whose only pet was removed (`removed_at`) places an order → 201. The form has no pet field. | — |
| AC-089 | Not-available or removed product → not allowed | availability check under `FOR SHARE` | PostgreSQL tests 5, 6; browser | **PASS** | Not available, removed, unknown → 409 `PRODUCT_UNAVAILABLE`, no row. An order racing an uncommitted "not available" change waits for the lock and is refused. Browser: the not-available product's form shows *"Este producto no está disponible para pedidos."* and all inputs and the button are disabled. | W-02 (link still offered) |
| AC-110 | Quantity < 1 or > 99 → not placed, quantity indicated as invalid | validator; form check | PostgreSQL test 3; browser | **PASS** | 0, 100, −1 → `OUT_OF_RANGE`; 1.5, "2" → `INVALID_FORMAT`; 1 and 99 accepted. Form: *"Ingresa una cantidad entre 1 y 99."*, total «—» (after F-03). | F-03 fixed |

## 8.5 Business Rules, Edge Cases, and Dependencies

| ID | Result | Evidence |
|---|---|---|
| BR-019 (direct order) / BR-028 (delivery outside) | PASS | One step; status `confirmed`; no payment, reservation or logistics. |
| BR-020 (address per order), BR-022 (total), BR-027 (COP) | PASS | Address required, empty each time; price × quantity; `$` COP format. |
| BR-021 (no pet needed) | PASS | AC-071. |
| BR-023 (both parties see orders) | PASS | Owner «Mis pedidos», provider «Pedidos». |
| BR-030 (unavailable/removed not orderable) | PASS | AC-089, including the concurrent case. |
| EDGE-018, EDGE-021, EDGE-029 | PASS | AC-070, AC-089, AC-110. |
| DEP-001, DEP-004 | PASS | Owner session; published products. |
| DEP-010 (stock indication) | PASS | `available = false` refused, including under concurrency. |

## 8.6 Test and Verification Results

| Check | Procedure | Result | Evidence |
|---|---|---|---|
| US-027 PostgreSQL tests (new) | `node --env-file=.env --test tests/ordering-place.database.test.js` | PASSED | 6/6 |
| Existing US-027 HTTP tests | `tests/ordering.test.js` (inside `npm test`) | PASSED | — |
| Full suite | `npm test` | PASSED | 375/375, 0 skipped |
| Mutation | scratchpad `us027-mutate.mjs`, 6 mutants (unavailable orderable, removed orderable, price not captured, quantity 0 accepted, blank address accepted, no share lock) | PASSED | 6/6 killed. The first version of the concurrency test let "no share lock" survive; it was replaced by a deterministic test where a provider transaction holds the row. |
| Client build | temporary config, transformers external | PASSED | 59 modules |
| `npm run build` | as written | FAILED (pre-existing, environment) | W-04 |
| Browser flow | §8.3 | PASSED | §8.4; toast does not reappear on reload |

## 8.7 Architecture, UX, and Integration Conformance

- **Architecture:** conforms to COMP-012, IF-027/IF-028, ADR-017 (`orders` switch; refused in production). Price captured under a share lock as ARCHITECTURE_V3 requires.
- **UX (SCR-UX-015, FLOW-UX-015, P04-ASM-025):** after F-02 and F-03 the flow matches: the total updates with the quantity, «—» when the quantity is invalid, success leads to «Mis pedidos» with the toast *"Pedido realizado. El proveedor lo entregará en la dirección indicada."*, and the provider sees the order in SCR-UX-017. Remaining differences are listed as W-01 to W-03.
- **Integration:** US-029 (owner list), US-028 (provider list), US-033 (availability) and US-030 (status) all work with orders created through IF-028.

## 8.8 Security, Data Integrity, and Regression Findings

No security or integrity defect. Price captured server-side; client values for price are never used. The concurrent unavailable change is handled by the row lock (now tested). Owner-only, session, Origin and switch guards unchanged. Regression: 375/375.

## 8.9 Findings Register

**Closed / fixed**

| ID | Title | Severity | Status / change |
|---|---|---|---|
| V1 F-01 | Provider cannot see the order (AC-069, BR-023) | HIGH | **CLOSED** by US-028; verified in PostgreSQL and in the browser. |
| F-02 | After ordering, the owner lands on «Buscar» with no confirmation (`orderPlaced` state was never read), contrary to SCR-UX-015 C.3 / FLOW-UX-015 step 5 / P04-ASM-025 (APPROVED) | MEDIUM | **FIXED**: `OrderProduct.jsx` navigates to `/owner/orders`; `OwnerOrders.jsx` shows the specified toast once and clears the navigation state. Browser-verified (shown after ordering, not after reload). |
| F-03 | Total showed a number for invalid quantities ($ 0, $ 2.350.000 for 100, $ 35.250 for 1.5), contrary to SCR-UX-015 B ("—") | LOW | **FIXED** in `OrderProduct.jsx`: total only for whole numbers 1–99. Browser-verified for 0, 100, 1.5, −2, empty. |

**Warnings (not fixed; for the story owner)**

| ID | Title | Severity | Note |
|---|---|---|---|
| W-01 | Errors appear in one form alert, not under the field, and the field is not marked invalid (MSG-REQ/MSG-QTY "under the field"); with both fields wrong, only the quantity error shows | LOW | Criteria are met ("indicated"); spec layout differs. |
| W-02 | «Pedir producto» is offered on not-available products in search (spec: only available ones); the form then blocks ordering | LOW | AC-089 holds. |
| W-03 | Copy/layout differences: button *"Confirmar pedido"* (spec *"Hacer pedido"*); payment note *"El pago se coordina directamente con el proveedor."* (spec MSG-PAY-OUTSIDE); no *"Precio unitario"* row, no *"Tu pedido"* / *"Entrega"* sections, no address placeholder; back link always to «Buscar» | LOW | Cosmetic. |
| W-04 | `npm run build` fails in this checkout (US-044 dependency not installed) | LOW, environment | `npm install`. |
| W-05 | No screen-reader pass | LOW | P07. |
| F-07 | Process note: in earlier checks of this session (US-030 V1, US-028), two temporary Vite servers outlived their stopped tasks; one restarted on **port 5173** after its temporary config was replaced, from about 20:08 to 20:33 on 2026-11-30, proxying to the temporary API. The port check used then (`netstat … grep "LISTENING.*:PORT"`) could not match Windows output, so the earlier "ports free" statements were wrong. Both processes were identified by command line and stopped; this run used PID-verified checks. | INFO | No product impact; recorded for honesty. Addenda added to the US-030 V1 and US-028 reports. |

## 8.10 Implementation Log Consistency

The V1-era log describes the delivered API, form and switch guard correctly and records the provider-visibility limitation. This run changed `OrderProduct.jsx` and `OwnerOrders.jsx` (F-02, F-03) and added a PostgreSQL test file; an addendum was appended to the log.

## 8.11 Readiness Decision

US-027 is validated with warnings. Conditions: W-04 before a release build; W-05 in P07. W-01 to W-03 are optional polish for the story owner. `orders` stays off in production until P08.

## 8.12 Final Status

**PASS_WITH_WARNINGS**

## 8.13 Corrective Actions and Retest Guidance

No mandatory correction. Optional: W-01 to W-03 (re-check SCR-UX-015 in the browser afterwards). W-04: `npm install` then `npm run build`.

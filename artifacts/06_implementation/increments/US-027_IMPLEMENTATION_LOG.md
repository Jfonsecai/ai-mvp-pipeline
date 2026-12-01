# US-027 — Implementation log

## 1. Metadata

| Field | Value |
|---|---|
| Phase / prompt | P06 — Implementation / P06.3 v1.0 |
| Date | 2026-11-30 |
| Canonical HU | US-027 — Order a product to my address |
| Backlog | `artifacts/02_requirements/product_backlog_requirements_v5.json` |
| Requirements | FR-032; AC-069, AC-070, AC-071, AC-089, AC-110; BR-019 to BR-023, BR-027, BR-028, BR-030; EDGE-018, EDGE-021, EDGE-029; DEP-001, DEP-004, DEP-010 |
| Planning | P0 / SPRINT-003; `artifacts/03_planning/PRIORITIZATION_V4.md` |
| Foundation | PASS_WITH_WARNINGS (`artifacts/06_implementation/FOUNDATION_VALIDATION.md`) |
| Implementation status | IMPLEMENTED_WITH_LIMITATIONS; handed to P06.4 |

## 2. Scope and implementation

Added the first ordering slice (COMP-012): `GET /api/products/{productId}/order-context` and `POST /api/owner/orders`, both guarded by the `orders` feature switch and owner authorization. The transaction locks and reads the active product, rejects removed/unavailable products, captures the current unit price, and inserts one confirmed order with quantity and delivery address. No pet, payment, reservation, or delivery workflow is introduced.

Added the owner order form from SCR-UX-015 with quantity/address validation, live total, availability messaging, and a product action shown only when the session includes `orders`. Production configuration now refuses ordering switches until the P08 decision. No production setting was enabled.

## 3. Changed files

- `src/modules/ordering/ordering.js` — IF-027/IF-028, request validation and transactional persistence.
- `src/modules/index.js` — registers COMP-012.
- `src/shared/config.js` — prevents order-related switches in production before P08.
- `client/src/pages/OrderProduct.jsx`, `client/src/pages/OwnerSearch.jsx`, `client/src/App.jsx` — owner order form and feature-gated entry.
- `tests/ordering.test.js` — validator, successful placement, unavailable/removed product, disabled switch.

## 4. Verification

| Check | Result | Evidence |
|---|---|---|
| `npm run build` | PASSED | Vite production build completed. |
| `node --test tests/ordering.test.js` | PASSED | 5/5 tests. Requires loopback permission in this environment. |
| `npm test` | PASSED | 326/326 tests, 0 failures, 0 skipped. Requires loopback permission in this environment. |
| Production-switch probe | PASSED | `loadConfig({NODE_ENV:'production', FEATURES:'orders', ...})` rejects startup with the P08 guard. |

## 5. Limitations and handoff

AC-069's provider-visibility clause remains outside this story increment and is assigned to the planned US-028 provider order view. The order is persisted and returned to its owner in the 201 response; there is not yet a provider list endpoint. US-029 owner order history is also a separate planned story. The P06.4 report records the resulting acceptance-criterion decision. Database-backed tests against PostgreSQL were not run; HTTP tests use a transaction-aware test double.

## 6. Independent review

Reviewed by another team member (independent review agent) on 2026-11-30. The review caught invalid provider-profile column references in the initial draft (`p.account_id`/`p.id`); both queries now use `provider_profile.provider_id`, and the context test asserts the SQL join. The reviewer also confirmed that provider visibility must be reported as pending under US-028, not claimed as complete in US-027.

## Addendum — P06.4 re-validation (2026-11-30)

Re-validation V2 (`US-027_IMPLEMENTATION_VALIDATION_V2.md`, **PASS_WITH_WARNINGS**) after US-028 delivered the provider order view (V1 F-01 closed). Changes made during that validation; the sections above are kept as written:

- `client/src/pages/OrderProduct.jsx`: after a successful order, go to `/owner/orders` instead of `/owner/home` (SCR-UX-015 C.3, P04-ASM-025) (F-02); the total shows «—» unless the quantity is a whole number from 1 to 99 (SCR-UX-015 B) (F-03).
- `client/src/pages/OwnerOrders.jsx` (US-029 screen): shows the toast *"Pedido realizado. El proveedor lo entregará en la dirección indicada."* once when arriving with `orderPlaced`, then clears the navigation state.
- `tests/ordering-place.database.test.js` (new, 6 PostgreSQL tests): AC-069 including the provider's view, AC-070, AC-071, AC-089, AC-110, and the row lock against a concurrent "not available" change.
- Results: `npm test` 375/375; 6/6 mutants killed; browser flow verified on an isolated stack.

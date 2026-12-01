# US-028 Implementation Log

## 8.1 Metadata and Traceability

| Field | Value |
|---|---|
| Phase / prompt | P06 — Implementation / `prompts/06_implementation/P06.3_US_implementation.md` v1.0 |
| Log version | 1.0 |
| Execution date | 2026-11-30 |
| HU | US-028 — See the product orders placed with me |
| Epic | EPIC-008 |
| Backlog | `artifacts/03_planning/product_backlog_priori_v4.json` (`items[27]`), detail in `artifacts/02_requirements/REQUIREMENTS_V5.md` §US-028 |
| Requirements | FR-033, NFR-002 |
| Acceptance criteria | AC-072, AC-073 |
| Business rules | BR-023, BR-028 |
| Edge cases | none listed for US-028 (AC-072 cites EDGE-019 and P02-ASM-012: orders of products removed later) |
| Dependencies | DEP-001, DEP-009 |
| Priority / sprint / owner | P0 / SPRINT-003 / RELEASE-003; backlog assigns **Fonseca**; implemented here at the user's request on 2026-11-30 (see §8.3) |
| Planning | `artifacts/03_planning/PRIORITIZATION_V4.md` |
| Architecture / API | `ARCHITECTURE_V3.md` (COMP-012, IF-030, ADR-016/017), `ARCHITECTURE_V5.md`; `API_SPEC_V2.yaml` `listProviderOrders` (CTR-009 `ProviderOrder`) |
| UX | `UX_SPEC_V2.md` SCR-UX-017, COMP-UX-020 provider variant, COMP-UX-014, FLOW-UX-017; `UX_SPEC_V5.md` §6.2 navigation, §8.6 (V4 visual layer) |
| Foundation status | PASS_WITH_WARNINGS |
| Implementation status | **READY_FOR_VALIDATION** |

## 8.2 Story Summary and Scope

As a provider, I want to see the orders owners place for my products, so that I know what to deliver and where (FR-033). Criteria: backlog `items[27].acceptance_criteria` (AC-072 as amended by CR-P06-001: includes orders of products removed after ordering; AC-073: other providers' orders not shown).

**In scope:** IF-030 `GET /api/provider/orders` (switch `orders`); SCR-UX-017 *Pedidos* page (title, subtitle, groups *"En curso"* / *"Finalizados"*, order cards with product, date, quantity, total, owner's name, address and status, loading / empty / group-empty / error states); the *"Pedidos"* tab after *"Citas"* when `orders` is on; mounting the existing US-030 card action (`ProviderOrderStatusAction`), which renders only with `order_status`.

**Excluded:** *"Cancelar pedido"* on the provider card (US-032); turning switches on anywhere (P08); re-validating US-027 (its F-01 depends on this story; separate run).

## 8.3 Readiness Assessment

- Foundation PASS_WITH_WARNINGS; HU present in the backlog; no open questions.
- DEP-001 satisfied; DEP-009 (US-027) implemented — orders can be placed.
- US-030 code (IF-031 + card component) exists uncommitted on this branch from the same session.
- **Assignment (FACT/DECISION):** the backlog assigns US-028 to Fonseca and no branch had it (`origin/*` checked 2026-11-30). After US-030's validation failed on the missing screen, the user asked for it to be built here ("Yes, build it here"). The team should know so Fonseca does not duplicate it.

## 8.4 Technical Implementation Plan

1. IF-030 in `ordering.js` reusing `providerOrder` (CTR-009) → done.
2. `ProviderOrders.jsx` following `OwnerOrders.jsx` (same V4 card classes) → done.
3. Route `/provider/orders` and tab in `App.jsx`, both gated on `orders` (ADR-017) → done.
4. Tests (fake DB + PostgreSQL) and docs → done. No migration.

## 8.5 Implemented Changes

| File | Change | Traceability |
|---|---|---|
| `src/modules/ordering/ordering.js` | `GET /provider/orders`, `guard({ role: 'provider', feature: 'orders' })`; joins `offering` (kind product, no `removed_at` filter) and `account` (owner name only); `WHERE po.provider_id = session`; `ORDER BY placed_at DESC, id DESC`; maps rows with `providerOrder`. | FR-033, AC-072, AC-073, NFR-002, IF-030, CR-P06-001 |
| `client/src/pages/ProviderOrders.jsx` (new) | SCR-UX-017: *"Pedidos"*, subtitle *"Entrega los productos por tu cuenta y actualiza el estado aquí."*; groups; cards (*"Pedido del …"*, *"Cantidad"*, *"Total"*, *"Dueño"*, *"Dirección de entrega"*, status badge); empty state *"Aún no tienes pedidos"* / *"Cuando un dueño de mascota pida uno de tus productos, aparecerá aquí."* / *"Ir al catálogo"*; group-empty texts; MSG-NET error with *"Reintentar"*. Hosts `ProviderOrderStatusAction` (US-030): toast, status-changed alert + reload, error alert. | AC-072; UX_SPEC_V2 SCR-UX-017 A–D; COMP-UX-020 |
| `client/src/App.jsx` | Import; tab *"Pedidos"* (bag icon shared with *"Mis pedidos"*) after *"Citas"* when `orders` is on; route `/provider/orders` (provider role; redirects to `/provider/appointments` when `orders` is off). | UX_SPEC_V5 §6.2; ADR-017 |
| `client/src/design-system/identity.css` | `.provider-order-actions .primary-button` sizing inside the card. | V4 visual layer |
| `docs/API.md`, `docs/FRONTEND.md`, `docs/KNOWN_LIMITATIONS.md`, `README.md` | Route, screen, tab and current limitations. | SYSTEM_PROMPT §23 |

## 8.6 Acceptance Criteria Coverage

| AC | State | Verification (P06.3) |
|---|---|---|
| AC-072 | IMPLEMENTED | `tests/ordering-provider.test.js` (shape, no `removed_at`/status filter, no email/phone); `tests/ordering-provider.database.test.js` (removed product and cancelled order listed with owner name, address, quantity, status, most recent first). Screen not yet seen in a browser (P06.4). |
| AC-073 | IMPLEMENTED | Fake-DB scoping test; PostgreSQL: two providers each see only their own orders; owner → 404. |

## 8.7 Business Rules, Edge Cases, and Dependencies

- BR-023: statuses shown with the BR-023 labels; changes are US-030.
- BR-028: the screen has no delivery logistics; the subtitle tells the provider to deliver by themselves.
- EDGE-019 / P02-ASM-012 (via AC-072): orders of removed products listed (PostgreSQL test).
- DEP-001: provider session required (401 / 404 for owners). DEP-009: orders created through US-027 in the PostgreSQL test.

## 8.8 Tests and Verification Results

| Check | Command | Result |
|---|---|---|
| US-028 tests | `node --env-file=.env --test tests/ordering-provider.test.js tests/ordering-provider.database.test.js` | PASSED 5/5 (3 fake DB + 2 PostgreSQL) |
| Full suite | `npm test` | PASSED 369/369, 0 skipped |
| Client build | temporary config with `@huggingface/transformers` external (it is not installed in this checkout, see US-030 F-03) | PASSED, 59 modules; `npm run build` itself still fails for that reason |
| Browser | — | NOT_RUN in P06.3 (left to P06.4) |

## 8.9 Repository Changes

Created: `client/src/pages/ProviderOrders.jsx`, `tests/ordering-provider.test.js`, `tests/ordering-provider.database.test.js`, this log. Modified: `src/modules/ordering/ordering.js`, `client/src/App.jsx`, `client/src/design-system/identity.css`, `docs/API.md`, `docs/FRONTEND.md`, `docs/KNOWN_LIMITATIONS.md`, `README.md`, `IMPLEMENTATION_INDEX.md`. No migration, no configuration change. Uncommitted (with the US-030 changes) on `dev-casanova`.

## 8.10 Architecture Conformance and Deviations

Conforms to IF-030 / CTR-009 / ADR-017 (one `orders` switch covers IF-027 to IF-030). The card reuses the owner card's V4 classes (`owner-order-*`) instead of new ones: implementation detail, no deviation.

## 8.11 Assumptions, Risks, and Outstanding Work

| ID | Type | Item | Next action |
|---|---|---|---|
| A-01 | UX assumption | Tab label *"Pedidos"* on mobile too (already short; P04-ASM-042 shortens only long labels). | Check at 375 px in P06.4. |
| A-02 | UX assumption | *"Cancelado"* orders go to *"Finalizados"* (P04-ASM-023 groups, as on the owner screen). | — |
| R-01 | Process | US-028 was assigned to Fonseca. | Tell the team. |
| O-01 | Follow-up | US-027 F-01 (provider visibility) can now be re-validated. | Separate P06.4 run for US-027. |
| O-02 | Follow-up | US-032 provider cancel button. | US-032. |

## 8.12 Final Implementation Status

**READY_FOR_VALIDATION.**

## 8.13 Handoff to P06.4

Validate AC-072 and AC-073 through the API and the real screen (tab, groups, card fields, removed product, cancelled order, empty state, error state, switch off → no tab and redirect, 375 px navigation with five tabs); then re-validate US-030's AC-092/AC-093 from this screen with `order_status` on.

# US-028 Implementation Validation

## 8.1 Metadata

| Field | Value |
|---|---|
| Phase / prompt | P06 — Implementation / `prompts/06_implementation/P06.4_US_validation.md` v1.0 |
| Report version | 1.0 (first validation of US-028) |
| Validation date | 2026-11-30 |
| HU | US-028 — See the product orders placed with me |
| Backlog | `artifacts/03_planning/product_backlog_priori_v4.json` `items[27]` |
| Implementation log | `artifacts/06_implementation/increments/US-028_IMPLEMENTATION_LOG.md` |
| Requirements | FR-033, NFR-002 |
| Acceptance criteria | AC-072 (as amended by CR-P06-001), AC-073 |
| Business rules / dependencies | BR-023, BR-028; DEP-001, DEP-009 |
| Foundation validation | PASS_WITH_WARNINGS |
| Status reported by P06.3 | READY_FOR_VALIDATION |
| **Final validation status** | **PASS_WITH_WARNINGS** |

## 8.2 Executive Summary

Validated IF-030 `GET /api/provider/orders`, the SCR-UX-017 *Pedidos* screen, its tab and route, and their switch gating. Both criteria pass with evidence from PostgreSQL tests, a random probe against an oracle (2,560 checks, 0 differences), mutation testing (7/7 killed), and a real-browser pass on an isolated stack.

Warnings, none blocking: the standard `npm run build` cannot run in this checkout because US-044's dependency is not installed (W-01). There was no screen-reader pass (W-02). The story was assigned to Fonseca and was built here at the user's request (W-03).

## 8.3 Validation Scope and Limitations

HU-level validation, not P07. Executed: diff review, targeted and full tests (PostgreSQL 16, Docker `vetcare-postgres`), probe, mutants, client build (transformers external), browser checks on API 3300 + Vite 5180 against a throwaway schema with three providers and two owners, at desktop width and 375 px, under three switch settings (`orders,order_status,order_cancel_owner`; `orders`; none). The temporary Vite config aliased `@huggingface/transformers` to a stub so the app could load (photo search is not under test). Not done: screen-reader pass; hosted environment. The built-in browser pane was hidden, so the page was driven through the DOM, plus one real Enter key press and screenshots via tab emulation. Sign-in used the API because the form ignored programmatic input (the form is not under test). All temporary files, schemas, accounts and servers were removed; the user's dev database and ports 3000/5173 were not touched.

## 8.4 Acceptance Criteria Validation Matrix

| Criterion | Expected behavior | Implementation evidence | Verification method | Result | Evidence | Findings |
|---|---|---|---|---|---|---|
| AC-072 | A provider with orders opens their orders and sees each order with product, quantity, owner's name, delivery address and status, including orders for products removed after ordering | `ordering.js` IF-030; `ProviderOrders.jsx`; `App.jsx` tab and route | `ordering-provider.test.js`; `ordering-provider.database.test.js`; probe (random places, cancels, advances, removals); browser | **PASS** | Browser: tab «Pedidos» after «Citas»; cards show *Pedido del …*, *Cantidad*, *Total*, *Dueño*, *Dirección de entrega* and status; the order of the later-removed «Collar antipulgas» and an owner-cancelled order are listed; newest first; «En curso» / «Finalizados» groups. API body has `ownerName` and no email. | — |
| AC-073 | Orders placed with other providers are not shown | `WHERE po.provider_id = session` | fake DB; PostgreSQL (two providers); probe (3 providers per seed); browser (provider B's order absent from A's screen) | **PASS** | Each provider's list equals the oracle for that provider only; owners get 404 / `/not-found`. | — |

## 8.5 Business Rules, Edge Cases, and Dependencies

| ID | Expected | Evidence | Result |
|---|---|---|---|
| BR-023 | Statuses shown with BR-023 labels | Browser: «Confirmado», «En camino», «Entregado», «Cancelado» | PASS |
| BR-028 | Delivery outside the platform | Subtitle *"Entrega los productos por tu cuenta y actualiza el estado aquí."*; no logistics UI | PASS |
| EDGE-019 / P02-ASM-012 (in AC-072) | Orders of removed products stay visible | PostgreSQL test; probe; browser | PASS |
| NFR-002 | No owner email or phone | Query selects `a.name` only; tests assert no email; probe checks no `@` in any order | PASS |
| DEP-001 | Provider session | 401 without session; 404 for owners | PASS |
| DEP-009 | Orders via US-027 | All data created through `POST /api/owner/orders` | PASS |
| ADR-017 | `orders` switch gates IF-030, tab and route | Switch off: tab absent, `/provider/orders` → `/provider/appointments`, API 404 | PASS |

## 8.6 Test and Verification Results

| Check | Command / procedure | Result | Evidence / limitations |
|---|---|---|---|
| US-028 tests | `node --env-file=.env --test tests/ordering-provider.test.js tests/ordering-provider.database.test.js` | PASSED | 5/5 |
| Full suite | `npm test` | PASSED | 369/369, 0 skipped (after the US-030 component fix made during this run) |
| Probe | scratchpad `us028-probe.mjs`, 8 seeds × 40 steps, 3 providers / 2 owners per seed, every provider's list compared with the oracle after each step | PASSED | 2,560 checks, 0 differences; schema dropped |
| Mutation | scratchpad `us028-mutate.mjs`: unscoped list, hide removed, hide cancelled, oldest first, no role, no switch, first order only | PASSED | 7/7 killed; source restored (verified) |
| Client build | temporary config, transformers external | PASSED | 59 modules |
| `npm run build` | as written | FAILED (pre-existing) | W-01 |
| Browser: content, groups, isolation | provider A, desktop | PASSED | see §8.4 |
| Browser: empty state | provider C | PASSED | *"Aún no tienes pedidos"*, *"Cuando un dueño de mascota pida uno de tus productos, aparecerá aquí."*, *"Ir al catálogo"* → `/provider/catalog` |
| Browser: error state | list request forced to fail inside the SPA, then *"Reintentar"* | PASSED | *"No pudimos cargar los pedidos. Revisa tu conexión e inténtalo de nuevo."*; retry loads the list |
| Browser: group empty | after all in-progress orders closed or cancelled | PASSED | *"No tienes pedidos en curso."* |
| Browser: 375 px | `resize_window` mobile | PASSED | Bottom bar fixed, 5 tabs of 71 px, 14 px labels, no label overflow, no horizontal scroll; screenshot reviewed |
| Browser: switches | API restarted with `orders` only, then none | PASSED | `orders` only: tab and list, no status buttons; none: no tab, redirect, 404 |
| Screen reader | — | NOT_RUN | W-02 |

## 8.7 Architecture, UX, and Integration Conformance

Conforms to IF-030 / CTR-009 (`ProviderOrder`, `unevaluatedProperties: false` respected), ADR-016/017, and UX_SPEC_V2 SCR-UX-017 A–D, adapted to the V4 visual layer (UX_SPEC_V5 §8.6). Its navigation matches UX_SPEC_V5 §6.2 («Pedidos» after «Citas»). It reuses the owner card classes and has no duplicate CSS. It integrates with US-027 (placing), US-031 (owner cancel shown as «Cancelado») and US-030 (status action). *"Cancelar pedido"* on this screen is US-032 and is correctly absent.

## 8.8 Security, Data Integrity, and Regression Findings

No defect found. Read-only endpoint, scoped by session, role and switch; owner data limited to the name. Regression: 369/369.

## 8.9 Findings Register

No mandatory findings.

| ID | Title | Severity | Note / follow-up |
|---|---|---|---|
| W-01 | `npm run build` fails in this checkout | LOW (environment, pre-existing) | `@huggingface/transformers` (US-044) is in the lockfile but not installed; `npm install`, then rebuild. |
| W-02 | No screen-reader pass | LOW | P07. Keyboard activation of the card action was checked (US-030 V2). |
| W-03 | Implemented outside the assignment | INFO | Backlog assigns Fonseca; built here at the user's request on 2026-11-30. Tell the team so it is not duplicated. |
| W-04 | US-027 F-01 can now be closed | INFO | US-027's FAIL was "provider visibility awaits US-028". Re-run P06.4 for US-027. |
| W-05 | Demo shows the list but no status buttons | INFO | Compose has `orders,stock`; `order_status` is a P08 decision. |

## 8.10 Implementation Log Consistency

The log matches the repository. The only later changes in shared files are the US-030 component's focus fix and its `aria-disabled` CSS rule in `identity.css`, both recorded in the US-030 log addendum. The status READY_FOR_VALIDATION is consistent.

## 8.11 Readiness Decision

US-028 is validated with warnings. Follow-ups: W-01 (environment), W-02 (P07), W-03 (team communication), W-04 (re-validate US-027).

## 8.12 Final Status

**PASS_WITH_WARNINGS**

## 8.13 Corrective Actions and Retest Guidance

None mandatory. W-01: `npm install`, then `npm run build`. W-04: P06.4 for US-027 with `FEATURES=orders`: an owner places an order and the provider sees it on «Pedidos».

## Addendum (2026-11-30)

- **Process correction (2026-11-30, found during the US-027 re-validation):** the statements above that ports 3300/5180 were free and that ports 3000/5173 were not touched were based on `netstat -ano | grep -E "LISTENING.*:(PORT)"`, which cannot match Windows output (`LISTENING` comes after the address), so they were not verified. In fact two temporary Vite servers outlived their stopped background tasks (stopping the `npx` wrapper left the `node` child running). One of them, after its temporary config file was replaced by a build-only config, reloaded with the default port and listened on **5173** from about 20:08 to 20:33, proxying `/api` to the temporary API. Both processes were identified by command line (`vite.us030-temp.config.js`, `vite.us028-temp.config.js`) and stopped; later checks use `Get-NetTCPConnection` with PID verification. The user's own dev servers were not running then. No effect on the validation results.

# US-030 Implementation Validation

## 8.1 Metadata

| Field | Value |
|---|---|
| Phase / prompt | P06 — Implementation / `prompts/06_implementation/P06.4_US_validation.md` v1.0 |
| Report version | 1.0 (first validation of US-030) |
| Validation date | 2026-11-30 |
| HU | US-030 — Update the status of an order |
| Backlog | `artifacts/03_planning/product_backlog_priori_v4.json` `items[29]` |
| Implementation log | `artifacts/06_implementation/increments/US-030_IMPLEMENTATION_LOG.md` |
| Requirements | FR-035 |
| Acceptance criteria | AC-092, AC-093, AC-094, AC-095 |
| Business rules / edge cases | BR-023; EDGE-023, EDGE-024, EDGE-026 |
| Dependencies | DEP-001, DEP-009 (and, through UX_SPEC_V2 SCR-UX-017, US-028) |
| Foundation validation | PASS_WITH_WARNINGS |
| Status reported by P06.3 | READY_WITH_LIMITATIONS |
| **Final validation status** | **FAIL** |

## 8.2 Executive Summary

Validated: IF-031 `PUT /api/provider/orders/{orderId}/status`, the `ProviderOrder` response, the client step module and the card action component, their tests, and the owner's view of the result.

The **status rule is correct and well protected**: against PostgreSQL, every allowed and disallowed transition, owner and foreign-provider isolation, cancelled orders, malformed ids, the feature switch, and concurrent requests behave as specified (7 database tests, a 14-seed random probe with 3,551 checks and 0 differences against an independent model, 21 of 22 mutants killed). In a real browser the component advanced an order Confirmado → En camino → Entregado with the specified labels, accessible names, toasts, busy state and alerts, and the owner's real «Mis pedidos» screen showed the new statuses with no status control. AC-094 and AC-095 **pass**.

**AC-092 and AC-093 fail** as user-facing criteria: no provider can mark an order in the application, because the only screen that renders the action, SCR-UX-017 *Pedidos* (US-028), does not exist on any branch (F-01, HIGH). This is a missing dependency, not a defect in the US-030 code. It follows the project precedent for criteria whose user path needs a screen that does not exist (US-010, US-013, US-019; US-027 F-01 for the same missing screen). It is not downgraded to a warning.

Validation also strengthened the tests and simplified the component (F-02, fixed). Condition to close: US-028 mounts `ProviderOrderStatusAction` on SCR-UX-017, then AC-092/AC-093 are re-validated in the browser.

## 8.3 Validation Scope and Limitations

- HU-level validation only; not P07 product testing.
- Executed: code review of the diff; targeted and full test runs (PostgreSQL 16 in Docker `vetcare-postgres`); adversarial random probe vs an oracle; mutation testing; client build with the component as an entry; browser check on an isolated stack (API 3300 + Vite 5180 on a throwaway schema, a **temporary harness page** mounting the component the way SCR-UX-017 will, and the real `/owner/orders` screen).
- Not verifiable: AC-092/AC-093 through a provider screen (does not exist); the real production build (`npm run build` fails in this checkout on US-044's uninstalled `@huggingface/transformers`, F-03); keyboard, screen-reader and visual pass (the browser pane reported a 0×0 viewport, so the page was driven through the DOM; F-04).
- Temporary stack details: the Vite config aliased `@huggingface/transformers` to a stub so the app could load (photo search is not part of US-030). Harness, stub, temp configs, test accounts and schema were deleted afterwards; ports 3300/5180 free; no `vetcare_*` test schema left. The user's dev database and ports 3000/5173 were not touched.

## 8.4 Acceptance Criteria Validation Matrix

| Criterion | Expected behavior | Implementation evidence | Verification method | Result | Evidence | Findings |
|---|---|---|---|---|---|---|
| AC-092 | Confirmed order; the provider marks it as dispatched → status Dispatched/In delivery, and the owner sees it | `ordering.js` IF-031; `client/src/orders/ProviderOrderStatusAction.jsx`; owner view `OwnerOrders.jsx` (US-029) | PostgreSQL test 1; probe; browser harness + real `/owner/orders` | **FAIL** | Rule verified: 200, `in_delivery`, `status_changed_at` set, owner list and owner screen show «En camino». But the provider cannot mark it in the app: no screen renders the action (SCR-UX-017 missing). | F-01 |
| AC-093 | Dispatched order; the provider marks it as delivered → Closed | same | PostgreSQL test 1; probe; browser harness | **FAIL** | Rule verified: 200, `closed`; owner screen shows «Entregado» under «Finalizados»; harness button disappears. Same missing provider screen. | F-01 |
| AC-094 | Moving back or skipping a status is not allowed | `ORDER_STATUS_STEPS`, expected-status check, conditional update; `nextOrderStep` | fake-DB matrix (all 8 current×target pairs); PostgreSQL test 2; probe (random sequences incl. repeats and post-final moves) | **PASS** | Disallowed forward targets → 409 `ORDER_STATUS_CHANGED`, backward targets → 422, status unchanged; the UI offers only the next step. | — |
| AC-095 | A signed-in owner cannot change an order's status | provider-only guard; no owner status route; owner screen has no status control | fake-DB; PostgreSQL test 4; probe; browser (owner `PUT` → 404; no «Marcar…» control on `/owner/orders`) | **PASS** | 404 `NOT_FOUND`, status unchanged. | — |

## 8.5 Business Rules, Edge Cases, and Dependencies

| ID | Expected | Evidence | Result | Notes |
|---|---|---|---|---|
| BR-023 | Confirmed → En camino → Entregado, provider only, one step forward | all of the above | PASS (rule) | The user-facing trigger is F-01. |
| EDGE-023 | Back or skip not allowed | AC-094 evidence | PASS | — |
| EDGE-024 | Owner change not allowed | AC-095 evidence | PASS | — |
| EDGE-026 | A cancelled order cannot be advanced | PostgreSQL test 3 (real owner cancellation); probe; browser stale-card case shows «Este pedido cambió de estado. Actualizamos la información.» | PASS | — |
| DEP-001 | Signed-in user of the right type | 401 without session, 403 with a foreign Origin, 404 for owners | PASS | — |
| DEP-009 | Orders exist through US-027 | Orders created through `POST /api/owner/orders` in tests, probe and browser | PASS | US-027 has its own FAIL (provider visibility, also US-028). |
| US-028 / SCR-UX-017 | Screen that renders the action (UX_SPEC_V2: "the status and cancel actions need US-030 and US-032"; FLOW-UX-017) | `git branch -r` and `client/src` searched; not present | **NOT AVAILABLE** | F-01 |
| Concurrency (CR-022) | Exactly one of competing changes wins | PostgreSQL tests 5, 6 (3 parallel dispatches; dispatch vs owner cancel) | PASS | — |

## 8.6 Test and Verification Results

| Check | Command / procedure | Result | Evidence / limitations |
|---|---|---|---|
| Diff review | `git diff`; read the new files | PASSED | Matches API_SPEC_V2 `advanceOrderStatus` / `ProviderOrder`; no secrets; no unrelated changes. One robustness issue found and fixed (F-02c). |
| US-030 tests | `node --env-file=.env --test tests/ordering-status.test.js tests/ordering-status.database.test.js tests/order-status-client.test.js` | PASSED | 10 + 7 + 6 = 23 tests (after the validation additions). |
| Full suite | `npm test` | PASSED | 364/364, 0 skipped (P06.3 had 361; +3 tests added here). |
| Adversarial probe | scratchpad `us030-probe.mjs`: 14 seeds × 60 random actions (place, advance by right/wrong provider with valid/invalid targets, owner cancel, owner PUT, product removal, malformed bodies) vs an oracle; DB and owner list checked after each action | PASSED | 3,551 checks, 0 differences. The first run had differences in the **oracle** (it expected 404 before body validation; the API validates the body first, which reveals nothing about the order). Oracle corrected, not the code. |
| Mutation testing | scratchpad `us030-mutate.mjs`, 22 mutants on `ordering.js`, `orderStatus.js`, the component; sources restored and checked by SHA-1 | PASSED (21/22 killed) | First run: 3 survivors (no UUID check; component switch check; component status-changed routing) → F-02 fixes → second run kills all but the JSX wiring of the component (no render-test setup in the repo); that wiring was checked in the browser. |
| Client build | `npm run build` | FAILED (pre-existing) | F-03: `@huggingface/transformers` (US-044) not installed in `node_modules`. |
| Client build, component as entry | temporary config: transformers external, extra input `src/orders/ProviderOrderStatusAction.jsx`, output in scratchpad | PASSED | 58 modules; config deleted. |
| Browser: provider action | harness on the isolated stack, provider signed in, `order_status` on | PASSED | «Marcar como despachado: Arena aglomerante» → «En camino», toast «Pedido marcado como despachado.» → «Marcar como entregado: …» → «Entregado», toast «Pedido marcado como entregado.», no button. With `fetch` delayed: «Actualizando…», disabled. Stale card (owner had cancelled): status-changed alert. `fetch` failing: «No pudimos actualizar el pedido. Revisa tu conexión e inténtalo de nuevo.». Switch off: no button. |
| Browser: owner view | real `/owner/orders` as the test owner | PASSED | «En curso»: «En camino»; «Finalizados»: «Cancelado», «Entregado»; no status control; owner `PUT` → 404. DB: `closed`, `cancelled`, `in_delivery`. |
| Keyboard / screen reader / visual | — | NOT_RUN | F-04. |

## 8.7 Architecture, UX, and Integration Conformance

- **Architecture:** conforms to COMP-012, IF-031, CR-022 (conditional update; row lock added like US-031), ADR-017 (`order_status` switch, refused in production by `config.js`), NFR-002 (owner name only). No migration needed. `providerOrder` is exported for IF-030 reuse. No deviation.
- **UX:** labels, accessible names, toasts, the status-changed alert and "no confirmation" match SCR-UX-017 C / COMP-UX-020 provider variant. The texts for the network error (*"No pudimos actualizar el pedido…"*) follow the MSG-NET pattern used by the owner cancellation; UX_SPEC_V2 names only "MSG-NET alert", so this is consistent but not quoted verbatim (INFO). The screen, the *"Pedidos"* tab, the in-place card move to «Finalizados» and the reload belong to SCR-UX-017 (US-028) and could not be checked in the product (F-01).
- **Integration:** with US-027 (placing), US-029 (owner view) and US-031 (owner cancel; races resolved correctly). Not integrated with any provider screen (F-01).

## 8.8 Security, Data Integrity, and Regression Findings

- Authorization: provider-only, own orders only (foreign provider and owner → 404 without revealing existence); Origin check enforced (403); feature switch hides the route (404).
- Input: body strictly `{status}`; prototype keys (`toString`, `__proto__`) rejected; malformed JSON → 4xx; malformed id → 404, never a database error (now tested on PostgreSQL).
- Integrity: one step per request, conditional on the expected status; `status_changed_at` set from the clock; no lost update under concurrency.
- Regression: full suite 364/364; existing ordering tests unchanged and passing. No observed defect.

## 8.9 Findings Register

**Mandatory**

| ID | Title | Severity | Criteria | Evidence | Impact | Corrective action | Closure |
|---|---|---|---|---|---|---|---|
| F-01 | No provider screen renders the status action | HIGH | AC-092, AC-093 | SCR-UX-017 / US-028 absent from `client/src` and every `origin/*` branch (2026-11-30); `ProviderOrderStatusAction` is imported nowhere | A provider cannot dispatch or deliver an order in the app; the owner never sees «En camino»/«Entregado» unless the API is called directly | US-028 (Fonseca) builds SCR-UX-017 and renders `<ProviderOrderStatusAction order features onAdvanced onStatusChanged onError />` on each card (toast, alert and reload owned by the screen). No change to US-030's code expected. | Re-run P06.4 for US-030: browser check of SCR-UX-017 → owner «Mis pedidos» with `order_status` on. |

**Fixed during validation**

| ID | Title | Severity | Evidence | Change | Verification |
|---|---|---|---|---|---|
| F-02a | Malformed order id untested on PostgreSQL | LOW | Mutant "no UUID check" survived (fake DB returns 404 anyway; PostgreSQL would raise a 500) | Added PostgreSQL test "a malformed or unknown order id answers NOT_FOUND, never a database error" | Mutant killed |
| F-02b | Component decisions untested | LOW | Mutants on the switch check and the status-changed routing survived | Moved them to `orderStatus.js` (`providerOrderAction`, `advanceFailure`), the component calls them; 2 client tests added | 3 new mutants killed; behavior re-checked in the browser |
| F-02c | A failure inside the screen's `onAdvanced` callback would have been reported as a network error | LOW | Code review: `onAdvanced` was called inside the `try` | `onAdvanced` now runs after the request succeeds, outside the `try` | Browser check (success path unchanged) |

**Non-blocking / recommendations**

| ID | Title | Severity | Note |
|---|---|---|---|
| F-03 | `npm run build` fails in this checkout | LOW (environment, pre-existing) | `@huggingface/transformers` 4.3.2 is in `client/package.json` and the lockfile but not installed; run `npm install` and rebuild. Not caused by US-030. |
| F-04 | No keyboard / screen-reader / visual pass | LOW | Do it in P07 once SCR-UX-017 exists. |
| F-05 | Component JSX wiring has no automated render test | INFO | Repo has no component-test setup; covered by the browser check. |
| F-06 | `order_status` off in Compose and refused in production | INFO | Release decision at P08 (PRIOR-013). |
| F-07 | `docs/API.md` does not list US-031's `POST /api/owner/orders/:orderId/cancel` | INFO | Outside US-030; tell the US-031 owner. |

## 8.10 Implementation Log Consistency

- HU, criteria, rules, edge cases and dependencies match the backlog.
- Changes listed match the repository, except that validation changed `orderStatus.js`, `ProviderOrderStatusAction.jsx` and two test files (F-02). Counts in the log (10/6/4 tests; 361 total) are now 10/7/6 and 364. An addendum was appended to the log; its original text is kept.
- The log's status READY_WITH_LIMITATIONS and its L-01 (missing SCR-UX-017) are consistent with the evidence; the log left the FAIL/BLOCKED question to P06.4, and this report decides FAIL by precedent.

## 8.11 Readiness Decision

US-030 is **not validated**. The US-030 code needs no correction. What is missing is the provider screen from US-028. The backend and component can be merged as they are (the switch keeps them invisible). The story is complete only when SCR-UX-017 renders the action and AC-092/AC-093 pass in the browser. This decision says nothing about release readiness.

## 8.12 Final Status

**FAIL** — AC-092 and AC-093 are materially unsatisfied for the user (F-01, HIGH); AC-094 and AC-095 pass; no defect remains in the delivered code.

## 8.13 Corrective Actions and Retest Guidance

| Finding | Correction | Criteria | Verification | Closure evidence |
|---|---|---|---|---|
| F-01 | US-028 implements SCR-UX-017 and mounts `ProviderOrderStatusAction` per card, showing the toast, the status-changed alert with reload, and moving delivered orders to «Finalizados» | AC-092, AC-093 | With `FEATURES=orders,order_status`: provider dispatches and delivers an order from «Pedidos»; owner sees «En camino» then «Entregado» on «Mis pedidos»; a stale card shows the alert and reloads | Browser evidence and an updated V2 validation report |
| F-03 | `npm install`, then `npm run build` | — | Build passes | Build output |
| F-04 | Keyboard and screen-reader pass of the action | AC-092, AC-093 (UX) | P07 | P07 report |

## Addendum (2026-11-30)

- **Process correction (2026-11-30, found during the US-027 re-validation):** the statements above that ports 3300/5180 were free and that ports 3000/5173 were not touched were based on `netstat -ano | grep -E "LISTENING.*:(PORT)"`, which cannot match Windows output (`LISTENING` comes after the address), so they were not verified. In fact two temporary Vite servers outlived their stopped background tasks (stopping the `npx` wrapper left the `node` child running). One of them, after its temporary config file was replaced by a build-only config, reloaded with the default port and listened on **5173** from about 20:08 to 20:33, proxying `/api` to the temporary API. Both processes were identified by command line (`vite.us030-temp.config.js`, `vite.us028-temp.config.js`) and stopped; later checks use `Get-NetTCPConnection` with PID verification. The user's own dev servers were not running then. No effect on the validation results.

# US-031 — Implementation validation (P06.4)

## 1. Metadata

| Field | Value |
|---|---|
| Phase / prompt | P06 — Implementation, P06.4 (independent validation of one story) |
| Version | 1.0 |
| Validation date | 2026-12-01 |
| HU | US-031 — Cancel my order |
| Backlog source | `artifacts/03_planning/product_backlog_priori_v4.json` |
| Implementation log | `artifacts/06_implementation/increments/US-031_IMPLEMENTATION_LOG.md` |
| Criteria / rules | AC-096, AC-097; BR-029; EDGE-022; FR-036; DEP-001, DEP-009; P02-ASM-011 |
| Foundation validation | PASS_WITH_WARNINGS |
| Implementation status (P06.3) | READY_WITH_LIMITATIONS |
| **Final validation status** | **PASS_WITH_WARNINGS** |

## 2. Executive summary

Validated the owner's cancellation of an order (IF-032 `POST /api/owner/orders/{orderId}/cancel`, screen «Mis pedidos», confirmation dialog) against the PostgreSQL test database, with mutation testing of the route and in a real browser on an isolated stack. **Both criteria pass.** The status rule is correct and well protected: only the owner's own «confirmed» orders become «cancelled»; dispatched, closed and already-cancelled orders answer 409 and stay untouched; concurrent cancellations and a cancellation racing a provider's dispatch have exactly one winner; the provider sees the order as cancelled.

One real defect was found and **fixed during this validation** (F-01, MEDIUM): COMP-UX-022 requires focus to return to the button that opened the dialog, and it did not (it fell to the page body after Escape, «No, volver», a successful cancel and the stale-status alert). A second gap (F-02, LOW) was closed too: the implementation had only fake-database tests, so nine PostgreSQL tests were added. Open warnings are minor: no screen-reader pass (P07), the switch stays off in production until P08, and the owner card differs in wording from COMP-UX-020 (a US-029 matter).

## 3. Scope and limitations

This is **HU-level validation, not product-wide testing (P07)**. Examined: the route, the owner screen, the shared dialog, the owner/provider visibility of the result, the switch, the tests. Executed: full suite, focused suites, new database tests, 15-mutant mutation run, client build, browser checks (desktop and 375 px, switch on and off). Not done: screen-reader pass, a real keyboard session beyond one real Escape key press, a hosted environment, and a client render test (the repo has no component-test setup, so the focus fix is checked in the browser only). The built-in browser pane was driven partly through the DOM (sign-in was done with `fetch`; clicks used element references; one real Escape key press).

## 4. Acceptance criteria matrix

| Criterion | Expected behavior | Implementation evidence | Verification method | Result | Evidence | Findings |
|---|---|---|---|---|---|---|
| AC-096 | A confirmed order cancelled by its owner is cancelled and shown as cancelled to the owner and the provider (P02-ASM-011) | `ordering.js` owner route; `OwnerOrders.jsx`; `ConfirmCancelOrderDialog.jsx` | PostgreSQL test 1; API tests; browser; provider list via API | **PASS** | Response is the full `OwnerOrder` with `status: 'cancelled'`; row stored with `status_changed_at` = the clock; owner list and `/api/provider/orders` both show `cancelled` (owner name present, no email). Browser: «Cancelar pedido» → dialog «¿Cancelar este pedido?» → busy state «Cancelando…» (both buttons disabled) → card «Cancelado» under «Finalizados», toast «Pedido cancelado.»; provider view lists «Alimento adulto: cancelled». | F-01 (fixed), F-02 (closed) |
| AC-097 | An order that is dispatched/in delivery or closed cannot be cancelled | same + conditional UPDATE | PostgreSQL test 2 (in_delivery, closed, cancelled); API tests; mutants M03/M04; browser | **PASS** | 409 `ORDER_STATUS_CHANGED`, row and timestamp unchanged. Browser: no «Cancelar pedido» on «En camino» or «Entregado» cards; with the dialog open and the provider dispatching meanwhile, confirming shows «Este pedido cambió de estado. Actualizamos la información.», the card reloads as «En camino» without the action. | — |

## 5. Business rules, edge cases, dependencies

| ID | Expected | Evidence | Result |
|---|---|---|---|
| BR-029 | Cancellation only while Confirmed | route pre-check + conditional `UPDATE … AND status='confirmed'`; tests; mutants | PASS |
| EDGE-022 | Dispatched/closed cancellation not allowed | server 409, UI hides the action | PASS |
| P02-ASM-011 | Shown as cancelled to both | owner screen, provider API | PASS |
| DEP-001 | Right account type required | provider → 404 and anonymous → 401 (database test 3); switch off → 404 | PASS |
| DEP-009 | Depends on placed orders; removed product later | database test 8 (product soft-deleted after ordering: cancel 200 and order still listed) | PASS |
| BR-023 (labels) | «Confirmado», «En camino», «Entregado», «Cancelado» | browser | PASS |

## 6. Tests and verification results

| Check | Command / procedure | Result | Evidence / limits |
|---|---|---|---|
| Full suite, before | `npm test` (PostgreSQL 16, Docker `vetcare-postgres`) | PASSED | 405/405, 0 skipped. |
| Full suite, after fixes | `npm test` | PASSED | 414/414, 0 skipped (405 + 9 new). |
| New database tests | `node --env-file=.env --test tests/ordering-cancel-owner.database.test.js` | PASSED | 9/9, listed in the log §8. |
| Neighbor suites with DB | included in `npm test` (`ordering-status.database`, `ordering-provider.database`, `ordering-place.database`) | PASSED | no regression. |
| Mutation testing | scratchpad script, 15 mutants of the owner route in `ordering.js`; source restored, SHA-1 checked equal | PASSED (13/15 killed) | Killed: owner scope of the lookup (M01), both status guards removed (M03), conditional UPDATE removed (M04), wrong target status (M05), timestamp not written (M06), row lock removed (M07), wrong switch (M08), wrong role (M09), UUID check removed (M10), NOT_FOUND mapped to 409 (M11), removed products filtered out (M12), response keeps the old status (M13), clock ignored (M14). Survived: **M02** (pre-check removed) and **M15** (owner scope removed from the UPDATE only): both are equivalent mutants because the conditional UPDATE and the owner-scoped locked SELECT already enforce the same rules (defense in depth). |
| Client build | `vite build` to the scratchpad (repo `public/` untouched), before and after the fix | PASSED | Existing chunk-size warning for the lazy Transformers.js chunk. |
| Browser, desktop, switches `orders,order_status,order_cancel_owner,order_cancel_provider` | isolated API 3300 + Vite 5180, throwaway schema, one provider, two owners, six orders in three statuses | PASSED | Cancel flow, busy state, failure (`fetch` rejected → dialog stays with «No pudimos cancelar el pedido. Revisa tu conexión e inténtalo de nuevo.» and buttons enabled), «No, volver» (order stays «Confirmado»), stale status (above). |
| Browser, 375 px | `resize_window` mobile, screenshot | PASSED | Dialog fits, two stacked buttons, primary in the danger color. |
| Browser, switch off | API restarted with `FEATURES=orders` | PASSED | Owner list loads; no «Cancelar pedido» on the confirmed card; `POST …/cancel` → 404 `NOT_FOUND`. |
| Focus after closing the dialog (after the F-01 fix) | DOM probes + one real Escape key press | PASSED | «No, volver» → trigger button; Escape (real key) → trigger button; `cancel` event (backdrop/Escape path) → trigger button; success → title of the cancelled card (the button no longer exists), now in «Finalizados»; stale status → title of the card after the reload. |
| Cleanup | processes matched by command line before stopping; schemas dropped; temp Vite config and build deleted | PASSED | Ports 3000/5173 were free and untouched; the user's dev database was not used. |

Passing tests do not by themselves prove every behavior: client rendering has no automated test (limitation L-01).

## 7. Architecture, UX and integration conformance

- **Architecture:** conforms (COMP-012, CTR-009, ADR-017 switch, transaction + row lock + conditional update). No deviation.
- **UX:** SCR-UX-016 and COMP-UX-022 texts match verbatim (title, body, «No, volver», «Sí, cancelar pedido», toast «Pedido cancelado.», stale alert). Action only on «Confirmado». Focus: initial focus on «No, volver» (native `showModal`), trapped while open; **return of focus was missing → F-01, fixed**. Not verified: screen-reader announcements.
- **Integration:** the provider list (US-028) and the provider cancel/advance routes (US-030/US-032) see the same persisted status; the dispatch-vs-cancel race resolves with one winner.

## 8. Security, data integrity, regression

No observed defect. Owner isolation (another owner → 404, provider → 404), no email or phone exposed in the provider view, malformed/unknown ids never reach the database as errors (404), no state change on rejected requests, no secrets added. Regression: full suite green (414/414), build green.

## 9. Findings register

| ID | Title | Severity | Criterion | Evidence | Why it matters | Corrective action | Closure | State |
|---|---|---|---|---|---|---|---|---|
| F-01 | Focus is not returned to the triggering button when the cancel dialog closes | MEDIUM | AC-096 flow; UX COMP-UX-022 (Accessibility) | Browser: after Escape, `document.activeElement` was the page body; the same after «No, volver», a successful cancel and the status-changed alert (where the list reload also removed the element that had been focused) | Keyboard and screen-reader users lose their place after every dialog; the spec states the return explicitly | `OwnerOrders.jsx`: remember which order opened the dialog; on close focus its «Cancelar pedido» button, or the order title when the button is gone (`tabIndex={-1}` on the title); after the stale-status reload the focus waits until the list is back | Re-checked in the browser on all four paths (see §6); build and 414/414 | **CLOSED** (mandatory, fixed here) |
| F-02 | Owner cancellation had no PostgreSQL-level tests | LOW | AC-096, AC-097 | Only fake-database tests existed for IF-032 owner route (persistence, locking and races were unverified) | A fake cannot show that the conditional UPDATE and the lock hold | `tests/ordering-cancel-owner.database.test.js` (9 tests) | 9/9 pass; mutation run kills 13/15 (2 equivalent) | **CLOSED** |
| W-01 | Owner order card wording/content differs from COMP-UX-020 | LOW | not a US-031 criterion (card belongs to US-029) | Card shows «Pedido del [fecha]» (spec: «Pedido el [fecha]»), no provider-type badge, rows rendered as a definition list | cosmetic consistency | Optional, in US-029's file; not changed here | — | OPEN (recommendation) |
| W-02 | No screen-reader / real-keyboard pass; no client render test | LOW | COMP-UX-022 | not run | residual a11y risk | Cover in P07 | P07 evidence | OPEN |
| W-03 | `order_cancel_owner` is off in production until P08 | INFO | ADR-017 | `tests/ordering.test.js` forbids enabling ordering switches in production before P08; Compose demo enables it locally | the feature is not visible to real users yet | P08 switch decision (PRIOR-013) | P08 | OPEN (planned) |
| I-01 | Cosmetic: one mis-indented line in `tests/ordering.test.js`; the success toast timer is not cleared on unmount | INFO | — | code inspection | none functional | Optional | — | OPEN (optional) |

Mandatory corrections: none open. Optional recommendations: W-01, I-01.

## 10. Implementation log consistency

The log matches the repository: commit `20f03d6` content, the shared dialog moved by US-032, tests and counts (405 before; 414 after). It states that the code predates the run and lists the focus change as the only product-code change of the round. Its status READY_WITH_LIMITATIONS is consistent with the evidence. The backlog file still shows `PLANNED` for US-031; the index is the source of truth.

## 11. Readiness decision

US-031 is ready to be considered **validated with warnings**: AC-096 and AC-097 pass with database, mutation and browser evidence, and the one spec deviation found was fixed and re-verified. Required follow-up conditions: the screen-reader pass in P07 (W-02) and the production switch decision in P08 (W-03). This says nothing about the readiness of the whole release.

## 12. Final status

**PASS_WITH_WARNINGS**

## 13. Corrective actions and retest guidance

No failed or blocking finding is open. To re-verify F-01 after any change to `OwnerOrders.jsx`: open «Mis pedidos» with the switch on, open the dialog from a «Confirmado» card, then close it with Escape, with «No, volver», by confirming, and by confirming after the provider dispatched the order; in each case focus must land on the card's «Cancelar pedido» button or, when it no longer exists, on the card's title.

## 14. Addendum — files touched by this validation

`client/src/pages/OwnerOrders.jsx` (focus handling: `focusOrderId` state, `focusAfterReload` ref, `dismissDialog`, `data-cancel-order` attribute, `tabIndex={-1}` on the card title; +29/−4 lines); `tests/ordering-cancel-owner.database.test.js` (new). No other product file changed. Nothing committed.

## 15. Addendum — decisions on the warnings (2026-12-01, user)

The decisions below were given by the user in chat after this report was issued. The findings above are kept as written.

| Warning | Decision | Basis | State |
|---|---|---|---|
| W-02 No screen-reader / real-keyboard pass | **Considered passed** | The user states that the real tests were done. This validation did not run them and has no evidence file for them; the closure rests on that statement | CLOSED (user-reported) |
| W-03 `order_cancel_owner` off in production | Unchanged: planned P08 decision. Note: the lock is in code, not only in configuration (`src/shared/config.js` refuses to start with `NODE_ENV=production` and any ordering switch on; `tests/ordering.test.js` checks it), so P08 must change that guard as well as set `FEATURES` on Vercel | `config.js`, `compose.yaml` | OPEN (planned, P08) |
| W-01 Owner card wording differs from COMP-UX-020 | **Left as is** | The user decided not to change it | ACCEPTED (no change) |

Final status stays **PASS_WITH_WARNINGS**: the only open item is the planned P08 switch decision; W-01 is an accepted deviation, not a required correction.

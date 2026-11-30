# US-010 Implementation Validation — Attempt 2 (re-validation)

## 1. Metadata

| Field | Value |
|---|---|
| Phase / prompt | P06 — Implementation / `P06.4_US_validation.md` v1.0 |
| Validation date | 2026-11-29 |
| HU | US-010 — Publish a service |
| Backlog source | `artifacts/03_planning/product_backlog_priori_v3.json` (criteria unchanged since iteration 1) |
| Implementation log | `artifacts/06_implementation/increments/US-010_IMPLEMENTATION_LOG.md` |
| Previous report | `US-010_IMPLEMENTATION_VALIDATION.md` — **FAIL** (kept unchanged as history) |
| Requirements | FR-011 |
| Rules / edge cases | BR-006, BR-007, BR-025, BR-027, BR-032 · EDGE-017 |
| Dependencies | DEP-001; US-016 (search), US-018 (public profile) |
| Foundation validation | PASS_WITH_WARNINGS |
| Implementation status (P06.3) | READY_WITH_LIMITATIONS |
| Repository state | `dev` at `6e88d8b` plus uncommitted work of 2026-11-29; no change to this story's code |
| **Final validation status** | **PASS_WITH_WARNINGS** |

## 2. Executive Summary

V1 FAILED on AC-027 only (F-01, HIGH): the service did not appear on a public profile or in search because US-016 and US-018 did not exist yet. Those stories are now implemented and validated. This re-validation exercised the missing criteria end to end through the HTTP API on the real migrations, with every module mounted together, and they pass. The criteria that passed in V1 were not re-tested one by one; their tests still pass in the full suite. Closed: F-01. No code of this story changed. The status moves from **FAIL** to **PASS_WITH_WARNINGS**.

## 3. Validation Scope and Limitations

HU-level re-validation, not product-wide testing (P07). **Executed:** `tests/iteration1-revalidation.database.test.js` (new, 5 tests covering US-009, US-010, US-013, US-019 and US-020), the full suite and the client build, on a throwaway PostgreSQL 18 (ICU `es-CO`). **Not executed in this attempt:** a browser walk-through specific to these criteria (the screens that show them were validated with US-016, US-018, US-021 and US-024); the hosted Vercel/Neon runtime; a keyboard and screen-reader pass. The V1 warnings that were not about the missing screens are carried over unchanged.

## 4. Acceptance Criteria Validation Matrix

| Criterion | Expected behavior | Implementation evidence | Verification method | Result | Evidence | Findings |
|---|---|---|---|---|---|---|
| AC-027 | A clinic's published service appears in its catalog, on its profile and in search results | `POST /api/provider/services`; `GET /api/provider/offerings`; `GET /api/providers/:id`; `GET /api/search` | API test (tests/iteration1-revalidation.database.test.js) | PASS | Service «Vacunación revalidada» (dog, both, 70 000) → 201; present in the clinic's catalog, in `services` of its public profile and in the search results with kind, price, species, modality and provider. | F-01 closed |
| AC-028 | Not exactly one species → not published, species indicated | Validator, form | V1 evidence; regression suite | PASS | V1 PASS; tests still pass. | — |
| AC-029 | No modality → not published, modality indicated | Validator, form | V1 evidence; regression suite | PASS | V1 PASS; tests still pass. | — |
| AC-082 | No price → not published, price indicated | Validator, form | V1 evidence; regression suite | PASS | V1 PASS; tests still pass. | — |
| AC-107 | Independent veterinarian: home only | Validator | V1 evidence; regression suite | PASS | V1 PASS; tests still pass. | — |

## 5. Business Rules, Edge Cases, and Dependencies

The rules and edge cases were assessed in V1 and their tests still pass. The dependencies that caused the V1 result are now satisfied: US-016 (search), US-018 (public profile) are implemented and validated (see `IMPLEMENTATION_INDEX.md`).

## 6. Test and Verification Results

| Check | Command | Result | Evidence |
|---|---|---|---|
| Re-validation tests | `TEST_DATABASE_URL=… node --test tests/iteration1-revalidation.database.test.js` | PASSED | 5/5, own schema created from the migrations and dropped afterwards |
| Full suite | `npm test` | PASSED | 312/312, 0 skipped |
| Client build | `npm run build` | PASSED | — |
| Browser walk-through | — | NOT_RUN | See §3 |
| Hosted runtime | — | NOT_RUN | Outside this re-validation |

## 7. Architecture, UX, and Integration Conformance

The integration now works across modules as the architecture intends (catalog → search/profile; booking → appointment views; working hours → slots and automatic cancellation). No deviation found.

## 8. Security, Data Integrity, and Regression Findings

No new finding. The checks use separate owner and provider sessions; each sees only its own lists. No regression (312/312).

## 9. Findings Register

| ID | Status in this attempt |
|---|---|
| V1 blocking finding(s) (F-01) | **Closed** — evidence in §4. |
| Other V1 findings | Unchanged; they keep the status and follow-up given in V1. |

No new finding.

## 10. Implementation Log Consistency

The log still describes the code; nothing changed. Its limitations about the missing screens are resolved by the later stories.

## 11. Readiness Decision

US-010 can be considered validated with warnings: every acceptance criterion now has sufficient evidence. The remaining warnings are the non-blocking ones carried from V1 (manual accessibility pass, hosted runtime).

## 12. Final Status

**PASS_WITH_WARNINGS**

## 13. Corrective Actions and Retest Guidance

None required. Retest with `node --test tests/iteration1-revalidation.database.test.js` if the catalog, search, booking, working-hours or appointment-list code changes.

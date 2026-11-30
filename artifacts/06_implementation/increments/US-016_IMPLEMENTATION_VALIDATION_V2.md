# US-016 Implementation Validation — Attempt 2 (re-validation after CR-P06-002)

## 1. Metadata

| Field | Value |
|---|---|
| Phase / prompt | P06 — Implementation / `P06.4_US_validation.md` v1.0 |
| Validation date | 2026-11-29 |
| HU | US-016 — Search services and products |
| Backlog source | `artifacts/03_planning/product_backlog_priori_v3.json` v3.4 (AC-038 amended by CR-P06-002) |
| Change request | `artifacts/03_planning/CHANGE_REQUEST_CR-P06-002.md` (team decision 2026-11-29) |
| Implementation log | `artifacts/06_implementation/increments/US-016_IMPLEMENTATION_LOG.md` (§13 addendum) |
| Previous report | `US-016_IMPLEMENTATION_VALIDATION.md` — PASS_WITH_WARNINGS (kept unchanged as history) |
| Requirements | FR-017, FR-019; P02-ASM-013 (amended); BR-042 (shared matching) |
| Acceptance criteria | AC-038 (amended), AC-039, AC-040 |
| Repository state | `dev` at `6e88d8b` plus uncommitted work of 2026-11-29 |
| **Final validation status** | **PASS_WITH_WARNINGS** |

## 2. Executive Summary

Commit `ea8882d` (2026-11-19) made the typed search also match the provider's public name. No requirement or test covered it, and voice search and the assistant did not do the same, which broke BR-042. The team decided to keep the behavior as a requirement (CR-P06-002), so AC-038 now reads «whose name, or whose provider's public name, matches the text».

The code was changed so that the one shared search function always matches both names. The `includeProviderNames` flag is gone. The search screen now says that a provider name can be typed. A new database test file covers AC-038 as amended and BR-042 for a provider name. AC-039 and AC-040 did not change; their tests still pass. The status stays **PASS_WITH_WARNINGS**.

## 3. Validation Scope and Limitations

**Executed:**
- `tests/search-provider-name.database.test.js` (new, 7 tests): typed search, voice search and assistant, through the HTTP API with every module mounted, on the real migrations.
- The full suite and the client build, on a throwaway PostgreSQL 18 (ICU `es-CO`).
- A mutation check: with the previous `offerings.js` (flag on only for the typed search), the voice and assistant tests fail (2 of 7). With the change, all 7 pass.

**Not executed:**
- A browser walk-through of the new texts. The screen change is limited to three strings, checked by reading `OwnerSearch.jsx`.
- The hosted Vercel/Neon runtime.

## 4. Acceptance Criteria Validation Matrix

| Criterion | Expected behavior | Implementation evidence | Verification method | Result | Evidence | Findings |
|---|---|---|---|---|---|---|
| AC-038 (amended) | Results include offerings from all providers whose name, or whose provider's public name, matches the text, with no location filter | `searchOfferings` in `src/modules/search/offerings.js` | API tests | PASS | «clinica PATITAS» returns the two active services of «Clínica Patitas»; its removed service is not listed. «patitas» returns those two plus «Desparasitación Patitas Felices» of another provider, each once. «100%» matches «Vet 100% Norte» literally; «1_0» matches nothing. Earlier offering-name tests in `tests/search.database.test.js` still pass. | W-01 |
| AC-039 | Each result shows price, provider type and, for a service, modality | Unchanged | Regression suite | PASS | `tests/search.database.test.js` unchanged and passing. | — |
| AC-040 | No match → the owner is told there are no results | Unchanged | Regression suite | PASS | Same. | — |

## 5. Business Rules, Edge Cases, and Dependencies

| Item | Result | Evidence |
|---|---|---|
| BR-042 (voice = typed; assistant uses the same matching) | PASS | The voice phrase «busco clínica patitas» gives exactly the results of the typed «clínica patitas». The assistant question «¿Qué servicios ofrece Clínica Patitas?» returns an `offerings` answer with the clinic's two services. |
| AC-086 (text and species together) | PASS | «patitas» with species `dog` returns only «Vacunación» of Clínica Patitas. |
| CR-029 (removed offerings excluded) | PASS | Covered in the AC-038 test above. |
| BR-009, BR-027, EDGE-015 | PASS | Unchanged; regression suite. |

## 6. Test Results

| Command | Result |
|---|---|
| `node --test tests/search-provider-name.database.test.js` (throwaway PostgreSQL) | 7 of 7 pass |
| `npm test` with the throwaway PostgreSQL | 321 of 321 pass |
| `npm test` without a database | 211 pass, 110 skipped, 0 fail |
| `npm run build` | Passed |

## 7. Findings Register

| ID | Severity | Finding | Action |
|---|---|---|---|
| W-01 | LOW | The assistant removes periods from a question before searching. «¿Qué servicios ofrece Dr. Huesos?» searches «Dr Huesos», which does not match «Dr. Huesos». A typed «Dr Huesos» does not match either. This existed before CR-P06-002. A test records the current behavior. | Open. Not part of CR-P06-002; the team can decide whether to ignore periods in the matching. |
| W-02 | LOW | The new screen texts were not seen in a browser. | Check them in the next browser pass. |
| W-03 | MEDIUM | Hosted Vercel/Neon behavior not exercised (carried from V1, W-02). | P08 re-run. |

## 8. Readiness Decision and Final Status

AC-038 as amended, AC-039 and AC-040 pass. BR-042 holds again for provider names.

**PASS_WITH_WARNINGS**

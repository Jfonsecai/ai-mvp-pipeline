# P07.3 — Bug Fix Report (iteration 3)

**Stage:** P07.3 · **Date:** 2026-12-01 · **Input:** `TEST_ANALYSIS_REPORT_V3.md` round 1 (verdict `FAIL`) · **Previous reports:** `BUG_FIX_REPORT.md`, `BUG_FIX_REPORT_V2.md`, kept unchanged.

**Result:** DEF-201, DEF-202, DEF-203 and DEF-204 are `FIXED_AND_VERIFIED`. The two test problems (TEST-201, TEST-202) are corrected. All 813 tests pass. Nothing is committed.

## Summary

| ID | Severity | Status | Files changed |
|---|---|---|---|
| DEF-201 | MINOR | FIXED_AND_VERIFIED | `client/src/pages/OrderProduct.jsx` |
| DEF-202 | MINOR | FIXED_AND_VERIFIED | `client/src/pages/OrderProduct.jsx` |
| DEF-203 | MINOR | FIXED_AND_VERIFIED | `client/src/pages/OwnerSearch.jsx` |
| DEF-204 | MINOR | FIXED_AND_VERIFIED | `client/src/design-system/global.css` |
| TEST-201 (test) | — | CORRECTED | `artifacts/07_qa/test_suites/e2e/management.e2e.spec.js` (one line); the four new photo tests were written correctly after the first run |
| TEST-202 (test gap) | — | CORRECTED | `artifacts/07_qa/test_suites/unit/photo-recognition.unit.test.js` (4 tests added) |

No server code, migration, API contract or requirement changed.

## DEF-201 — The order form omits «VetCare no procesa pagos»

### Defect information
- **Observed:** under the total the form says «El pago se coordina directamente con el proveedor.»
- **Expected:** MSG-PAY-OUTSIDE, «El pago se acuerda directamente con el proveedor; VetCare no procesa pagos.» (UX_SPEC_V2 SCR-UX-015 B; BR-019).
- **Evidence:** TEST-E2E-302.

### Root cause (confirmed)
The paragraph was written with its own wording at P06 of US-027 and recorded as warning W-03 («cosmetic»). It never used the approved message.

### Correction
`OrderProduct.jsx`: the paragraph now has the text of MSG-PAY-OUTSIDE, the same string that «Mis pedidos» already shows as its subtitle.

## DEF-202 — Button and quantity message use other words

### Defect information
- **Observed:** button «Confirmar pedido»; quantity outside 1–99 → «Ingresa una cantidad entre 1 y 99.»
- **Expected:** button «Hacer pedido» (SCR-UX-015 C); MSG-QTY «Escribe una cantidad entre 1 y 99.» (AC-110).
- **Evidence:** TEST-E2E-306, TEST-E2E-307.

### Root cause (confirmed)
Same origin as DEF-201 (W-03). The strings were chosen at implementation and not aligned with the approved catalog.

### Correction
`OrderProduct.jsx`: the button label is «Hacer pedido» (the busy label «Registrando…» is unchanged) and the validation message is «Escribe una cantidad entre 1 y 99.». The message keeps its place (the form's alert), because the spec's «under the field» placement is a layout choice recorded in OBS-201, not part of this defect. No test, documentation or other file referred to the old strings (searched in `tests/`, `client/src` and the QA suites).

## DEF-203 — «Pedir producto» on a «No disponible» product

### Defect information
- **Observed:** the search result of an unavailable product shows the badge «No disponible» **and** the link «Pedir producto».
- **Expected:** «No disponible» and no action; the product stays visible (COMP-UX-007, AC-100, P02-ASM-016).
- **Evidence:** TEST-E2E-331. Not a data risk: the API answers 409 `PRODUCT_UNAVAILABLE` (TEST-OR-105) and the form disables itself (TEST-E2E-330).

### Root cause (confirmed)
`OwnerSearch.jsx` showed the link for every product when ordering is enabled and never read `result.available` (W-02 of the P06 validation).

### Correction
The link now requires `result.available`. The search API always returns `available` for products (`src/modules/search/offerings.js` line 52), so no product loses its link by mistake; TEST-E2E-330 checks that it comes back when the provider marks the product available again.

## DEF-204 — Sideways scroll on «Revisar una foto» at 375 px

### Defect information
- **Observed:** 341 px of horizontal overflow on `/owner/pets/photo-check` at 375 px; 0 px on the other owner pages.
- **Expected:** none.
- **Evidence:** TEST-E2E-367 and the probe described in `TEST_ANALYSIS_REPORT_V3.md` §5.

### Root cause (confirmed)
`.form-card input:not([type="radio"])` (specificity 0,2,1: width 100 %, padding, border) outranks `.visually-hidden` (0,1,0), so the hidden file input is 375 px wide. It is absolutely positioned and no ancestor is positioned, so it is placed against the page and widens it to 716 px.

### Correction
`global.css`, after `.visually-hidden`:
- `.photo-input { position: relative; }` makes the wrapper the positioning context;
- `.photo-input > input.visually-hidden[type="file"] { width: var(--border-width-default); min-height: 0; padding: 0; border: 0; }` restores the 1 px size (specificity 0,3,1, above the form rule).

The pet form (TEST-E2E-369) and the search (TEST-E2E-350) use the same component and still pass; the input remains focusable by the button's `click()` as before.

## Test corrections

- **TEST-201.** `getByLabel('Raza')` matched the field and the button «Sugerir la raza con una foto». The iteration-2 test `TEST-E2E-001` now uses `getByLabel('Raza', { exact: true })`. It failed once (21 / 22) after the photo button was added in iteration 3, and passes 22 / 22 after the change. The product is correct: the button's accessible name is right for a screen reader.
- **TEST-202.** The mutation check showed that moving the search, breed or visible-check threshold by 0.05, or turning `<` into `<=`, went unnoticed. `TEST-PH-150` fixes the three values of ARCHITECTURE_V5 as literals; `TEST-PH-151` to `TEST-PH-153` test each threshold at the value and just below it. With them, the four mutants are detected.

## Commands executed after the corrections and actual results

| # | Command | Result | Evidence |
|---|---|---|---|
| 1 | QA browser suite, iteration 3 | **41 / 41** (was 36 / 5) | `evidence/p07_iter3_final_browser_run.txt` |
| 2 | both node suites with coverage | **736 / 736** (322 QA + 414 project); `src/**` 99.22 % / 95.69 % / 98.01 % | `evidence/p07_iter3_final_coverage_combined.txt` |
| 3 | project browser suite | **14 / 14** (PNGs of US-023 restored afterwards) | `evidence/p07_iter3_after_fix_project_playwright.txt` |
| 4 | QA browser suite, iteration 2 | **22 / 22** (after TEST-201) | `evidence/p07_iter3_after_fix_qa_iteration2_browser.txt` |
| 5 | client build | exit 0 | `evidence/p07_iter3_after_fix_client_build.txt` |
| 6 | mutation checks, ordering and photo rules | 7 of 9 and 7 of 8 detected; the survivors are an equivalent pair and an unspecified tie | `evidence/p07_iter3_mutation_check.txt` |

**Regression tests.** The failing tests of round 1 are the regression tests: TEST-E2E-302, 306, 307, 331 and 367. They failed before the corrections with no test edited in between, and pass after.

## Not changed on purpose

- **OBS-201** (structure of SCR-UX-015: «Precio unitario» row, sections, placeholder, back link): not a defect against an acceptance criterion and not tested; left for the team.
- **OBS-202** (tie rule in the visible check): needs a requirement; left for the team.
- The production lock of the ordering switches: a P08 decision, with TEST-SEC-303.

## Handoff

- **P07.2 round 2:** re-checked in `TEST_ANALYSIS_REPORT_V3.md` §11 → `PASS_WITH_WARNINGS`.
- **Commit:** nothing is committed. Changed files: `client/src/pages/OrderProduct.jsx`, `client/src/pages/OwnerSearch.jsx`, `client/src/design-system/global.css`, `artifacts/07_qa/test_suites/e2e/management.e2e.spec.js`, plus the new files of P07 (`artifacts/07_qa/...`).

# P07.1 — Test Execution Report (iteration 3)

**Stage:** P07.1 Automated Test Suite Generation
**Date:** 2026-12-01
**Completion status:** `READY_WITH_LIMITATIONS` (tests created and executed; 5 browser tests failed at the first run and document suspected defects for P07.2; the real recognition model and real devices are outside what this run could test)
**Previous reports:** `TEST_EXECUTION_REPORT.md` (iteration 1) and `TEST_EXECUTION_REPORT_V2.md` (iteration 2), kept unchanged as history.

> **Snapshot note:** this report records the state at the end of P07.1, before P07.3. The analysis is in `TEST_ANALYSIS_REPORT_V3.md` and the corrections in `BUG_FIX_REPORT_V3.md`. The final state is in §7.

> This status describes completion of P07.1 only. It is **not** a quality-gate verdict; P07.2 decides that.

## 1. Inputs and how they were resolved

The prompt names unversioned artifacts. The latest version of each was used.

| Prompt input | File actually used |
|---|---|
| `REQUIREMENTS.md` | `artifacts/02_requirements/REQUIREMENTS_V5.md` (BR-055 to BR-060, P02-ASM-022/-023, AC-161 to AC-183) with `REQUIREMENTS_V3.md` for the ordering criteria (AC-069 to AC-073, AC-089 to AC-101, AC-110, AC-111) |
| `PRIORITIZATION.md` / `product_backlog.json` | `product_backlog_priori_v4.json` |
| `ARCHITECTURE.md` | `ARCHITECTURE_V5.md` (ADR-017 switches, ADR-023 photo recognition in the browser, §15 thresholds and production lock) |
| API contract | `artifacts/05_architecture/API_SPEC_V2.yaml` |
| `UX_SPEC.md` | `UX_SPEC_V2.md` (SCR-UX-015/-016/-017, COMP-UX-020/-022, MSG-QTY, MSG-UNAVAILABLE, MSG-PAY-OUTSIDE) and the later versions for the photo screens |
| `IMPLEMENTATION_INDEX.md` and P06 reports | `artifacts/06_implementation/...` (every iteration-3 story PASS_WITH_WARNINGS) |

## 2. Scope tested

**Iteration 3 (11 stories):** US-027, US-028, US-029, US-030, US-031, US-032, US-033 (ordering and stock) and US-043, US-044, US-045, US-046 (photo recognition).

**Also covered:** regression of the 35 earlier stories (the iteration 1 and 2 QA suites, the project's suite and the project's browser suite). The iteration-2 browser suite was re-run because the new screens touch the search and the pet form.

**Approach.**
- **Ordering, API level:** black-box over HTTP against the real composed application on a real PostgreSQL schema (`support/harness.js`), with every ordering switch on, and a second harness with every switch off.
- **Ordering, browser level (new):** Playwright drives the real client (Vite) and the real API on an isolated schema. Orders, products and accounts are created through the real API; nothing in the business path is mocked.
- **Photo recognition:** it runs only in the browser (ADR-023). The CLIP model (~154 MB) is **replaced by a scripted classifier** (`e2e/fake-transformers.js`, aliased by `e2e/vite.qa-iteration3.config.js`). The unit tests feed the decision functions the score lists a classifier would return. What is tested is the application's behavior **around** the model (rules, thresholds, texts, states, cancel, errors, privacy, layout), not the model's accuracy.
- **Where expected values come from:** REQUIREMENTS_V3/V5, API_SPEC_V2 and the UX texts (UX_SPEC_V2), not the implementation's output.

## 3. Test files created

All under `artifacts/07_qa/test_suites/`. No production code was changed in P07.1.

| File | Type | Tests | Stories |
|---|---|---:|---|
| `integration/ordering.integration.test.js` | integration | 26 | US-027 to US-033 |
| `security/iteration3-ordering-access.test.js` | security | 17 | all ordering operations, switches, production lock |
| `contract/api-contract-iteration3.test.js` | contract | 10 | all ordering operations vs `API_SPEC_V2.yaml`; no photo endpoint |
| `unit/photo-recognition.unit.test.js` | unit | 24 | US-043 to US-046 (`client/src/photo/labels.js`, input guards of `recognizer.js`) |
| **Node test runner, new** | | **77** | |
| `e2e/ordering.iteration3.spec.js` | browser | 20 | US-027 to US-033 |
| `e2e/photo.iteration3.spec.js` | browser | 21 | US-043 to US-046 |
| **Browser, new** | | **41** | |
| `e2e/playwright.qa-iteration3.config.js`, `vite.qa-iteration3.config.js`, `fake-transformers.js` | support | — | own ports 5182/3302, own schema, all five switches on, scripted classifier |

Test ids appear in every test title: `TEST-OR-1nn` (ordering), `TEST-SEC-3nn` (security), `TEST-CT-2nn` (contract), `TEST-PH-1nn` (photo rules), `TEST-E2E-3nn` (browser).

## 4. Commands executed and actual results (first run, before P07.3)

Environment: `evidence/p07_iter3_environment.txt` — Node 22.19.0, Windows 10, PostgreSQL in Docker (`vetcare-postgres`, port 5434, database `vetcare_test`), Playwright 1.65.0 Chromium. `TEST_DATABASE_URL` pointed to the test database for every command.

| # | Command | Result | Evidence |
|---|---|---|---|
| 1 | `node --test "artifacts/07_qa/test_suites/**/*.test.js"` | **318 / 318 pass** (241 earlier + 77 new) | `evidence/p07_iter3_qa_node_baseline.txt` |
| 2 | `npm test` (project suite) | **414 / 414 pass** | `evidence/p07_iter3_project_npm_test_baseline.txt` |
| 3 | `npx playwright test` (project browser suite) | **14 / 14 pass** | `evidence/p07_iter3_project_playwright_baseline.txt` |
| 4 | `npx playwright test --config …/playwright.qa-iteration3.config.js` | **41 tests: 36 pass, 5 fail** | `evidence/p07_iter3_browser_baseline.txt` |
| 5 | both node suites with `--experimental-test-coverage --test-coverage-include="src/**"` | 732 / 732 pass; `src/**` **99.22 % lines, 95.69 % branches, 98.01 % functions** | `evidence/p07_iter3_coverage_combined_baseline.txt` |
| 6 | client build (`vite build`, scratch directory) | exit 0 | `evidence/p07_iter3_client_build_baseline.txt` |
| 7 | iteration-2 browser suite (`playwright.qa.config.js`), run after P07.3 | 21 / 22 on the first run, **22 / 22** after one selector fix (§6) | `evidence/p07_iter3_after_fix_qa_iteration2_browser.txt` |

**Tests I corrected during authoring.** In each case the test was wrong, not the product:
- `GET /api/auth/session` does not exist; the session route is `GET /api/session` (TEST-SEC-304).
- A helper added a runner-up «a person» with score 1 − s, which beat the label under test at the threshold (TEST-PH-107, TEST-PH-123); an `alone()` helper was added.
- Playwright `getByLabel('Raza')` matched both the field and the button «Sugerir la raza con una foto» (4 photo tests; the iteration-2 pet test had the same ambiguity, see §6).
- The iteration-3 specs are named `*.iteration3.spec.js` so that the iteration-2 configuration (`*.e2e.spec.js`) never picks them up.

## 5. Failing tests: what P07.2 must analyse

| Test | Result | Observed | Expected (source) |
|---|---|---|---|
| `TEST-E2E-302` | FAIL | The order form says «El pago se coordina directamente con el proveedor.» | «El pago se acuerda directamente con el proveedor; VetCare no procesa pagos.» (UX_SPEC_V2 MSG-PAY-OUTSIDE, SCR-UX-015 B; BR-019) |
| `TEST-E2E-306` | FAIL | The primary button is «Confirmar pedido» | «Hacer pedido» (SCR-UX-015 A.4.5 and C) |
| `TEST-E2E-307` | FAIL | A quantity outside 1–99 shows «Ingresa una cantidad entre 1 y 99.» | «Escribe una cantidad entre 1 y 99.» (MSG-QTY; AC-110) |
| `TEST-E2E-331` | FAIL | A «No disponible» product still has the link «Pedir producto» in the search results | «No disponible» and **no action** (SCR-UX-004 COMP-UX-007, AC-100) |
| `TEST-E2E-367` | FAIL | On «Revisar una foto» at 375 px the page scrolls sideways by 341 px | No horizontal scrolling at 375 px (the project's mobile rule, as in TEST-E2E-341 and the project's view-coverage tests) |

Notes for the analysis (facts gathered, not conclusions):
- **E2E-302, 306, 307, 331** are already recorded as warnings W-02 and W-03 of `US-027_IMPLEMENTATION_VALIDATION_V2.md` (LOW, «cosmetic»). The order API refuses an unavailable product (TEST-OR-105) and the form disables itself, so no wrong order can result.
- **E2E-367.** A probe at 375 px measured the overflow per page: `/owner/pets` 0, `/owner/home` 0, `/owner/orders` 0, `/owner/pets/photo-check` 341. The only element wider than the viewport is the hidden file input (`input.visually-hidden`, right edge at 716 px, width 375). `.form-card input:not([type="radio"])` (specificity 0,2,1) sets `width: 100%` and outranks `.visually-hidden` (0,1,0); the input is absolutely positioned with no positioned ancestor. The photo field inside the pet form is not affected (TEST-E2E-369 passes).

## 6. Traceability: acceptance criteria to tests

`✔` = verified by a passing test (final state). `✘` = covered by a test that failed at the first run (section 5); fixed in P07.3.

| Story | Criteria | Verified by | Result |
|---|---|---|---|
| US-027 | AC-069 | OR-101, CT-201, E2E-301 | ✔ |
| | AC-070; EDGE-018 | OR-102, OR-106, E2E-303 | ✔ |
| | AC-071; BR-021 | OR-104, E2E-304 | ✔ |
| | AC-110; EDGE-029 | OR-103, E2E-303; message text E2E-307 | ✔ after fix (E2E-307 ✘ before) |
| | AC-089; BR-030; EDGE-021 | OR-105, E2E-308 | ✔ |
| | SCR-UX-015 texts (MSG-PAY-OUTSIDE, button) | E2E-302, E2E-306 | ✔ after fix (✘ before) |
| US-028 | AC-072; AC-073 | OR-110, E2E-310, E2E-311 | ✔ |
| | NFR-002; BR-028 | OR-113, SEC-336 | ✔ |
| US-029 | AC-090; AC-091 | OR-111, OR-112, SEC-320, E2E-301, E2E-311 | ✔ |
| | AC-085; EDGE-019 | OR-111, E2E-312 | ✔ |
| US-030 | AC-092; AC-093 | OR-120, CT-204, E2E-310 | ✔ |
| | AC-094; EDGE-023 | OR-121 | ✔ |
| | AC-095; EDGE-024 | OR-122, SEC-311 | ✔ |
| | EDGE-026 | OR-123, E2E-310 | ✔ |
| US-031 | AC-096 | OR-130, CT-205, E2E-320 | ✔ |
| | AC-097; EDGE-022 | OR-131, E2E-321 | ✔ |
| | COMP-UX-022 (dialog, Escape, focus return) | E2E-320, E2E-321 | ✔ |
| US-032 | AC-098 | OR-132, CT-205, E2E-322 | ✔ |
| | AC-099 | OR-133, E2E-323 | ✔ |
| | BR-029 | OR-134, OR-135 | ✔ |
| | race: cancel against dispatch | OR-136, E2E-313 | ✔ |
| US-033 | AC-111; BR-031 | OR-140, CT-206, E2E-330 | ✔ |
| | AC-100; P02-ASM-016 | OR-141, E2E-330; «no action» E2E-331 | ✔ after fix (E2E-331 ✘ before) |
| | AC-101 | OR-142, E2E-330 | ✔ |
| Cross-cutting | ADR-017 switches (all off → 404; each switch only its operations) | SEC-301, SEC-302, SEC-304, CT-220 | ✔ |
| | ARCHITECTURE_V5 §15.1 production lock | SEC-303 | ✔ |
| | Session required, other role, origin (CR-021), replay | SEC-310 to SEC-313 | ✔ |
| | IDOR, mass assignment, price from the product, address as text, malformed bodies and ids, bursts | SEC-320, SEC-321, SEC-330 to SEC-335 | ✔ |
| | CTR-001 / API_SPEC_V2 (responses, errors, statuses) | CT-201 to CT-211 | ✔ |
| | Navigation «Mis pedidos» / «Pedidos»; 375 px | E2E-340, E2E-341 | ✔ |
| US-043 | AC-161; BR-057 | PH-120 to PH-122, E2E-358 | ✔ |
| | AC-162 | E2E-358, E2E-361 | ✔ |
| | AC-163; FR-053 | PH-123, PH-124, PH-152, E2E-359 | ✔ |
| | AC-164 | PH-124, E2E-357 | ✔ |
| | AC-165; NFR-010 | PH-143, E2E-355 | ✔ |
| | AC-166; NFR-009 | E2E-356, E2E-361 (the saved pet carries only text fields) | ✔ |
| US-044 | AC-167; BR-055 | PH-101, PH-102, E2E-350, E2E-350b | ✔ |
| | AC-168 | E2E-350 | ✔ |
| | AC-169; FR-053 | PH-107, PH-151, E2E-351 | ✔ |
| | AC-170 | PH-143, E2E-354, E2E-355 | ✔ |
| | AC-171 | E2E-353 | ✔ |
| | AC-172; NFR-009 | E2E-356 | ✔ |
| US-045 | AC-173; AC-174 | PH-103, E2E-350b | ✔ |
| | AC-175 | PH-104, E2E-350b | ✔ |
| | AC-176; FR-052 | PH-105, PH-106, E2E-350b | ✔ |
| US-046 | AC-177; BR-058 | PH-130 to PH-133, E2E-362 | ✔ |
| | AC-178 | E2E-362 to E2E-364 | ✔ |
| | AC-179; BR-059 | PH-134, E2E-362 | ✔ |
| | AC-180 | E2E-363 | ✔ |
| | AC-181; FR-053 | PH-132, PH-153, E2E-364 | ✔ |
| | AC-182 | E2E-368 | ✔ |
| | AC-183; NFR-009 | E2E-362 (no request carries the photo) | ✔ |
| Cross-cutting | files: JPG, PNG, WebP, 1 byte to 10 MB; file errors | PH-140 to PH-142, E2E-352, E2E-360 | ✔ |
| | no photo endpoint (ADR-023) | CT-221 | ✔ |
| | model unavailable / cannot load | E2E-354, E2E-365, E2E-366 | ✔ |
| | 375 px: photo check, pet form | E2E-367, E2E-369 | ✔ after fix (E2E-367 ✘ before) |

**Not covered by an automated test:** the accuracy of the real model on real photos (TD-43, see §8), BR-060 (photo of a person or of a pet's owner is not stored) beyond the no-upload checks above, screen-reader and keyboard behavior of the photo screens.

## 7. Tests passed, failed, skipped, not executed — final state (after P07.3)

| Measure | Value | Source |
|---|---:|---|
| QA suite (node): total | 322 (143 iteration 1 + 98 iteration 2 + 81 iteration 3: 77 at P07.1, 4 added in P07.3) | `evidence/p07_iter3_final_coverage_combined.txt` |
| QA suite (node): passed / failed / skipped | 322 / 0 / 0 | same |
| Project suite (node) | 414 / 414 | same |
| QA browser suite, iteration 3 | 41 / 41 | `evidence/p07_iter3_final_browser_run.txt` |
| QA browser suite, iteration 2 | 22 / 22 | `evidence/p07_iter3_after_fix_qa_iteration2_browser.txt` |
| Project browser suite | 14 / 14 | `evidence/p07_iter3_after_fix_project_playwright.txt` |
| **Total** | **813 / 813** | |
| Coverage `src/**` (both node suites) | 99.22 % line, 95.69 % branch, 98.01 % function | `evidence/p07_iter3_final_coverage_combined.txt` |
| Client code coverage | not measured | §8 |
| Client build | exit 0 | `evidence/p07_iter3_after_fix_client_build.txt` |
| Mutation check | see `TEST_ANALYSIS_REPORT_V3.md` §8 | `evidence/p07_iter3_mutation_check.txt` |

## 8. Known gaps, limitations and risks

1. **The real model was not run.** The CLIP model (`Xenova/clip-vit-base-patch32`, q8, about 154 MB, from the Hugging Face Hub) was **not downloaded** because downloading needs the user's explicit permission, which was not requested in this run. All browser photo tests use a scripted classifier. The accuracy criteria that depend on the real model (the model trial of TD-43, success measures P01-SUCCESS-012 to -015) are **not verified**. They are pending, or team-reported if the team ran them.
2. **Thresholds are specification values, not measured.** 0.35, 0.25 and 0.40 are the values of ARCHITECTURE_V5 (marked tunable). Whether they give good results on real photos is part of the model trial.
3. **Browsers and devices.** Only Chromium, headless. Real cameras, the file chooser on a phone, Safari/Firefox WebAssembly behavior and low-memory devices were not tested.
4. **Accessibility.** Keyboard and focus are covered for the cancel dialog (TEST-E2E-320, 321). No screen-reader pass; the team reported one for US-031 on 2026-12-01 (see `US-031_IMPLEMENTATION_VALIDATION.md` addendum), recorded as team-reported.
5. **Hosted runtime.** Vercel and Neon were not exercised. The ordering switches are locked off in production by `src/shared/config.js` (TEST-SEC-303); lifting that lock is a P08 decision and that test must change with it.
6. **Non-functional.** Performance of the model load (first load of about 154 MB) and response times were not measured; no thresholds are defined. The client build contains a 26.9 MB WebAssembly runtime asset and a 544 kB `transformers` chunk loaded only on demand (a dynamic import); the main bundle is 433 kB.
7. **Clock.** API tests use a fixed clock; browser tests use the real clock.
8. **Side effect of the project's browser suite.** It rewrites the three PNGs in `artifacts/06_implementation/evidence/US-023/` on every run. They were restored with `git checkout` after each run.
9. **CI runs the QA node suite** (`.github/workflows/ci.yml`), so a failing test would fail CI. None remains failing.
10. **Independence.** P07.1, P07.2 and P07.3 ran in the same AI session; see `TEST_ANALYSIS_REPORT_V3.md` §1.

## 9. Defects and observations for P07.2

| Candidate | Type (suggested) | Evidence |
|---|---|---|
| Order form payment text differs from MSG-PAY-OUTSIDE | suspected implementation defect (copy) | TEST-E2E-302 |
| Order form button «Confirmar pedido» vs «Hacer pedido»; quantity message «Ingresa…» vs «Escribe…» | suspected implementation defect (copy) | TEST-E2E-306, TEST-E2E-307 |
| «Pedir producto» offered on a «No disponible» product | suspected implementation defect (UX rule) | TEST-E2E-331 |
| Sideways scroll on «Revisar una foto» at 375 px | suspected implementation defect (CSS) | TEST-E2E-367, §5 |
| Iteration-2 test `getByLabel('Raza')` ambiguous after US-043 | test maintenance | §4, §6 |
| SCR-UX-015 structure: no «Precio unitario» row, no sections «Tu pedido» / «Entrega», no address placeholder | observation (INFO), not tested | `US-027_IMPLEMENTATION_VALIDATION_V2.md` W-03 |
| A tie between the issue group and the healthy group in the visible check resolves to «nothing visible» | observation (INFO): the requirements do not say | `labels.js` `classifyVisibleCheckPredictions` |

## 10. How to re-run

From the repository root, with `TEST_DATABASE_URL` pointing to the test database:

```sh
node --test "artifacts/07_qa/test_suites/**/*.test.js"
npm test
npx playwright test --config artifacts/07_qa/test_suites/e2e/playwright.qa-iteration3.config.js
npx playwright test --config artifacts/07_qa/test_suites/e2e/playwright.qa.config.js        # iteration 2
npx playwright test                                                                          # project suite; restore artifacts/06_implementation/evidence/US-023 afterwards
```

## Addendum 2026-12-01 — team-reported tests

The team stated that it tested the real model on real photos (result «muy bueno») and devices and browsers («bien»), and accepted OBS-201 and OBS-202 as they are. This session did not execute or observe those tests and has no evidence for them; they are recorded as **team-reported** in `TEST_ANALYSIS_REPORT_V3.md` §12. Items 1 and 3 of §8 are read in that light. The automated results of §7 do not change.

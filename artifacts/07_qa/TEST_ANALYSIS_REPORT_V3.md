# P07.2 — Test Execution Analysis & Coverage Audit (iteration 3)

**Stage:** P07.2 · **Date:** 2026-12-01 · **Previous reports:** `TEST_ANALYSIS_REPORT.md` (iteration 1) and `TEST_ANALYSIS_REPORT_V2.md` (iteration 2, final verdict PASS_WITH_WARNINGS), kept unchanged as history.
**Machine-readable summary:** `test_execution_summary_v3.json`.

## 1. Executive summary and verdict

**Round 1 verdict: `FAIL`.** Round 2 (after P07.3) is in §11 and is the **final verdict: `PASS_WITH_WARNINGS`**.

The iteration-3 scope (7 ordering stories and 4 photo-recognition stories) was exercised through the API against the real application and PostgreSQL, and through the screens in a real browser. The CLIP model was replaced by a scripted classifier in the browser, so what was checked is the application's behavior around the model, not the model's accuracy.

Round 1 results:
- 318 / 318 QA node tests, 414 / 414 project node tests, 14 / 14 project browser tests: nothing from earlier iterations regressed.
- 36 of 41 new browser tests passed; **5 failed**. They show **four confirmed defects, all MINOR**, and no BLOCKER, CRITICAL or MAJOR:
  - **DEF-201** the order form omits «VetCare no procesa pagos» (MSG-PAY-OUTSIDE);
  - **DEF-202** the order form's button and quantity message use other words than the approved texts;
  - **DEF-203** «Pedir producto» is offered on a «No disponible» product;
  - **DEF-204** «Revisar una foto» scrolls sideways by 341 px at 375 px.
- Failing tests cannot stay in the repository: CI runs the QA node suite and the project's own browser suite is run before release. Round 1 is therefore `FAIL` until P07.3 corrects them.
- Two test-quality problems were found by independent checks: a stale iteration-2 selector made ambiguous by the new photo button (test maintenance), and thresholds that the unit tests did not pin down (four mutants survived). Both were corrected.

Handoff to P07.3: DEF-201 to DEF-204 and the two test corrections.

## 2. Scope reviewed and evidence sources

**Scope:** US-027 to US-033, US-043 to US-046; the acceptance criteria AC-069 to AC-073, AC-085, AC-089 to AC-101, AC-110, AC-111, AC-161 to AC-183; regression of the earlier 35 stories.

**Evidence sources** (all under `artifacts/07_qa/evidence/`, prefix `p07_iter3_`):
- `TEST_EXECUTION_REPORT_V3.md` and the test files listed in its §3.
- Runs before the fixes: `qa_node_baseline.txt`, `project_npm_test_baseline.txt`, `project_playwright_baseline.txt`, `browser_baseline.txt`, `coverage_combined_baseline.txt`, `client_build_baseline.txt`.
- Runs after the fixes: `final_browser_run.txt`, `after_fix_qa_iteration2_browser.txt`, `after_fix_project_playwright.txt`, `final_coverage_combined.txt`, `after_fix_client_build.txt`.
- `mutation_check.txt`, `environment.txt`.
- Artifacts read to decide expected values: REQUIREMENTS_V3/V5, ARCHITECTURE_V5, API_SPEC_V2.yaml, UX_SPEC_V2, `US-027_IMPLEMENTATION_VALIDATION_V2.md` and the other P06 reports of the iteration.

## 3. Test execution results

Round 1 (before P07.3):

| Suite | Total | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|
| QA suite (node), 241 earlier + 77 new | 318 | 318 | 0 | 0 |
| Project suite (node) | 414 | 414 | 0 | 0 |
| Project browser suite | 14 | 14 | 0 | 0 |
| QA browser suite, iteration 3 (new) | 41 | 36 | 5 | 0 |
| QA browser suite, iteration 2 (run after the fixes) | 22 | 21 first run | 1 (test maintenance, §6) | 0 |

Nothing was skipped. The database-backed tests ran against PostgreSQL; none was silently skipped (`TEST_DATABASE_URL` was set for every command).

## 4. Coverage results

Measured with Node's `--experimental-test-coverage`, restricted to `src/**`, both node suites together. No threshold applies: none is defined in an approved artifact.

| Run | Lines | Branches | Functions |
|---|---:|---:|---:|
| Round 1 (732 tests) | 99.22 % | 95.69 % | 98.01 % |
| Final (736 tests) | 99.22 % | 95.69 % | 98.01 % |

`src/modules/ordering/ordering.js`: 100 % lines, 99.03 % branches, 100 % functions. The client is not part of `src/**` and its coverage was not measured. The new tests therefore claim no code coverage for `client/src/photo/*` or the React screens; their value is shown by the mutation check (§5) and by the failing tests that found DEF-201 to DEF-204.

## 5. Independent validation of the P07.1 artifacts

P07.2 re-read the failures in the code and ran its own checks instead of trusting the P07.1 report.

1. **Each failing browser test was traced to the code and to the approved text.** The four copy and rule failures (E2E-302, 306, 307, 331) were read in `OrderProduct.jsx` and `OwnerSearch.jsx` and compared with UX_SPEC_V2 lines 274, 1469, 1472 and 1481, and with SCR-UX-004. The fifth (E2E-367) was reproduced with a probe that measured the overflow page by page and named the element (`INPUT.visually-hidden`, right edge 716 px, width 375 px). The probe was deleted afterwards.
2. **Before and after.** The same 41 tests fail 5 and then pass 41 with only the four code corrections in between; no test was edited between those two runs. This shows that the tests detect each defect.
3. **Mutation check on the ordering module** (`src/modules/ordering/ordering.js`, QA ordering integration, security and contract tests): 9 mutants, **7 detected**; 2 survived and are **equivalent**.
   - Detected: quantity upper bound 100, quantity lower bound 0, ordering an unavailable product, an owner list not scoped to the owner, skipping a status step, and both guards of the owner cancel and of the provider cancel removed together.
   - Equivalent survivors (M-4, M-5): each cancel has two redundant guards (a pre-check and a conditional `UPDATE … WHERE status = 'confirmed'` with a row-count check). Removing only one changes nothing observable outside a race. Removing both is detected (M-4b, M-5b).
4. **Mutation check on the photo rules** (`client/src/photo/labels.js`, unit tests): 7 mutants in round 1, an 8th added after the new tests.
   - Round 1: **3 detected, 4 survived** (search threshold 0.35→0.30, breed 0.25→0.20, visible-check 0.40→0.35, and «issue wins ties»). The earlier tests imported the threshold constants, so moving a constant went unnoticed. This is a **test gap**.
   - P07.3 added TEST-PH-150 to PH-153 with the literal values of ARCHITECTURE_V5 and boundary scores. All four threshold mutants (and a fifth, `<` → `<=`) are then detected. 7 of 8 are detected in total.
   - The one survivor (P5, a tie between the issue and healthy groups resolved to «issue») is **not a test gap**: the requirements do not say how a tie is resolved (OBS-202).
5. **Test defects found by the checks:** the iteration-2 pet test and four new photo tests used `getByLabel('Raza')`, which also matches the button «Sugerir la raza con una foto» (an accessible name containing «raza»). The product is correct; the selectors were made exact.

**Independence limitation:** P07.1, P07.2 and P07.3 ran in the same AI session. P07.2 re-read the failures in the code, reproduced the layout defect outside the test, and ran the mutation checks. It is not a separate human review.

## 6. Findings

| ID | Severity | Type | Title | Evidence | Where | Status |
|---|---|---|---|---|---|---|
| DEF-201 | MINOR | implementation defect | The order form says «El pago se coordina directamente con el proveedor.» and omits that VetCare does not process payments (MSG-PAY-OUTSIDE) | TEST-E2E-302 | `client/src/pages/OrderProduct.jsx`; SCR-UX-015 B; BR-019; warning W-03 of P06 | OPEN → P07.3 |
| DEF-202 | MINOR | implementation defect | The primary button reads «Confirmar pedido» (spec «Hacer pedido») and the quantity error «Ingresa una cantidad…» (MSG-QTY «Escribe una cantidad entre 1 y 99.») | TEST-E2E-306, TEST-E2E-307 | `OrderProduct.jsx`; SCR-UX-015 C; MSG-QTY; AC-110; warning W-03 | OPEN → P07.3 |
| DEF-203 | MINOR | implementation defect | «Pedir producto» is offered on a «No disponible» product in the search; the spec says no action | TEST-E2E-331 | `client/src/pages/OwnerSearch.jsx`; COMP-UX-007; AC-100; warning W-02 | OPEN → P07.3 |
| DEF-204 | MINOR | implementation defect | «Revisar una foto» scrolls sideways by 341 px at 375 px because the hidden file input is as wide as the card | TEST-E2E-367 | `client/src/design-system/global.css` (`.form-card input:not([type="radio"])` outranks `.visually-hidden`); US-046; project mobile rule | OPEN → P07.3 |
| TEST-201 | n/a | test defect (maintenance) | `getByLabel('Raza')` ambiguous with the photo button | iteration-2 TEST-E2E-001 and four photo tests | `e2e/management.e2e.spec.js`, `e2e/photo.iteration3.spec.js` | OPEN → P07.3 |
| TEST-202 | n/a | test gap | The photo thresholds were not pinned (4 mutants survived) | `mutation_check.txt` | `unit/photo-recognition.unit.test.js` | OPEN → P07.3 |
| OBS-201 | INFO | observation | SCR-UX-015 has no «Precio unitario» row, no sections «Tu pedido» / «Entrega», no address placeholder; the back link is always «Volver a buscar» | `US-027_IMPLEMENTATION_VALIDATION_V2.md` W-03; not tested | `OrderProduct.jsx` | not a defect for this gate; team may keep or change |
| OBS-202 | INFO | requirement gap | When the issue group and the healthy group have the same score, the visible check says «nothing visible»; the requirements do not define a tie | mutant P5 | `labels.js` `classifyVisibleCheckPredictions` | team decision if wanted (a tie is practically impossible with real scores) |

### DEF-201 to DEF-203: details

- **Source.** P06 of US-027 already recorded the three as LOW, «cosmetic» (W-02, W-03). P07 reports them as defects because each differs from an **approved** artifact (UX_SPEC_V2 was approved under TD-19) and each has a test that shows it.
- **Why MINOR.** The order API refuses an unavailable product (TEST-OR-105, 409) and the form disables itself, so no wrong order is possible. The words differ from the approved text, and MSG-PAY-OUTSIDE is the one place where the owner is told that VetCare handles no money (BR-019), which is why it is not left as INFO.
- **Not a regression of the P06 validation:** the differences were present and recorded at P06.

### DEF-204: details

- **Behavior.** The page `/owner/pets/photo-check` is 716 px wide in a 375 px window. The other owner pages measure 0 px of overflow. The photo field inside the pet form (TEST-E2E-369) is not affected.
- **Root cause (confirmed).** The hidden input of `PhotoInputButton` has the class `visually-hidden` (1 px). Inside a `.form-card`, the rule `.form-card input:not([type="radio"])` (specificity 0,2,1) sets `width: 100%`, padding and border and outranks `.visually-hidden` (0,1,0). The input is absolutely positioned and has no positioned ancestor, so it is placed against the page and widens it.
- **Why MINOR.** The screen works and every control is reachable, but the page can be dragged sideways on a phone, which is the device this screen is for. US-046 is the lowest-priority story of the iteration.

## 7. Traceability, untested criteria

All 44 acceptance criteria in scope have passing evidence after P07.3 (see `TEST_EXECUTION_REPORT_V3.md` §6): AC-069 to AC-073, AC-085, AC-089 to AC-101, AC-110, AC-111 (ordering, 21) and AC-161 to AC-183 (photo, 23), plus the cross-cutting checks of the iteration. «Passing evidence» for the photo criteria means that the **application's behavior around a scripted classifier** passes. The criteria that depend on the real model's behavior are marked in §8.

## 8. Limitations and risks

1. **The real model was not run (TD-43).** The download of about 154 MB needs the user's permission and was not asked for in this run. The trial of the real model on real photos is **not executed**. Until it is done, or the team reports it, these remain unverified: that the model recognizes the twelve product categories, that the breed suggestions are useful, that the visible check gives sensible indications, the load time on a real connection, and the memory use on a phone. P01-SUCCESS-012 to -015 depend on it.
2. **Thresholds** (0.35, 0.25, 0.40) are specification values marked tunable, not measured.
3. **Browsers and devices:** Chromium only; no real camera or phone; no Safari or Firefox.
4. **Accessibility:** keyboard and focus of the cancel dialog are tested; there is no screen-reader pass by this session. The team reported one for US-031; it is recorded as team-reported.
5. **Hosted runtime and the production lock.** The ordering switches cannot be enabled in production by design (`src/shared/config.js`, TEST-SEC-303). The switch decision is for P08. When the lock is lifted, TEST-SEC-303 must be changed with it, or CI will fail.
6. **Non-functional:** no measurement of the first model load (about 154 MB) or response times. The deployment carries a 26.9 MB WebAssembly asset that is loaded on demand; the host must serve it (P08).
7. **The suites fake only the model.** The classifier stand-in cannot hide a defect in VetCare's text or logic: DEF-204 and DEF-203 were found through it. It cannot show a defect in how the real library is loaded or configured.

## 9. Required next actions

1. **P07.3:** correct DEF-201 to DEF-204 with the tests already written as regression, fix the two test problems, re-run everything.
2. **Team (optional):** run or report the model trial (TD-43); decide OBS-202 if wanted.
3. **P08:** decide the production lock of the ordering switches (change `src/shared/config.js` and TEST-SEC-303 together) and check that the host serves the WebAssembly asset.

## 10. History

| Round | Date | Verdict | Findings |
|---|---|---|---|
| Iteration 3, round 1 | 2026-12-01 | **FAIL** | DEF-201, DEF-202, DEF-203, DEF-204 (all MINOR), TEST-201, TEST-202 |
| Iteration 3, round 2 | 2026-12-01 | **PASS_WITH_WARNINGS** | none open above INFO; limitations in §8 |

## 11. Round 2 — reassessment after P07.3

### What was re-checked (not taken from the patch report)

- The four code corrections were read in `git diff` (`OrderProduct.jsx`, `OwnerSearch.jsx`, `global.css`): they change only the texts, one condition (`result.available`) and two CSS rules. No other behavior changes.
- Every suite was re-run after the corrections, not only the failing tests.
- The mutation checks were run again after the new unit tests (§5).

### Results

| Suite | Total | Passed | Failed |
|---|---:|---:|---:|
| QA suite (node) | 322 | 322 | 0 |
| Project suite (node) | 414 | 414 | 0 |
| QA browser, iteration 3 | 41 | 41 | 0 |
| QA browser, iteration 2 | 22 | 22 | 0 |
| Project browser | 14 | 14 | 0 |
| **Total** | **813** | **813** | **0** |

Coverage `src/**`: 99.22 % lines, 95.69 % branches, 98.01 % functions. Client build: exit 0.

### Findings after round 2

| ID | Severity | Status |
|---|---|---|
| DEF-201 | MINOR | **RESOLVED** (P07.3, verified by TEST-E2E-302) |
| DEF-202 | MINOR | **RESOLVED** (P07.3, verified by TEST-E2E-306, TEST-E2E-307) |
| DEF-203 | MINOR | **RESOLVED** (P07.3, verified by TEST-E2E-331) |
| DEF-204 | MINOR | **RESOLVED** (P07.3, verified by TEST-E2E-367; TEST-E2E-369 still passes) |
| TEST-201 | test defect | **RESOLVED** |
| TEST-202 | test gap | **RESOLVED** (TEST-PH-150 to PH-153) |
| OBS-201, OBS-202 | INFO | open, no action required for the gate |

### Why `PASS_WITH_WARNINGS`

- No BLOCKER, CRITICAL, MAJOR or MINOR defect remains open, and every test passes.
- The essential requirements of both packages are verified at the level the suites can reach.
- It is not `PASS`, because the criteria that depend on the real model are not verified (§8.1), the browsers and devices are limited (§8.3), the hosted runtime and the production lock were not exercised (§8.5), and two INFO observations stay open.

### Handoff

- **P08:** production lock of the ordering switches and TEST-SEC-303; the WebAssembly asset and the model download from the Hugging Face Hub in the hosted build; the model trial if the team wants it before release.
- **Team:** nothing blocks P08.

## 12. Round 3 — team-reported tests and decisions (2026-12-01)

**Tests reported by the team.** After round 2 the team stated that it tested, and passed, the following:
- **The real model (TD-43):** the CLIP model was tried on real photos and the result was «muy bueno».
- **Devices and browsers:** tested «bien».

These tests were **not executed or observed by this session**. No logs, photos, device or browser versions, or build were provided. They are recorded as **team-reported (PASS)**, not as evidence of this suite. Consequences for §8:
- §8.1 (real model) and §8.3 (browsers and devices) are treated as covered by the team's report. The nine criteria that depend on the real model (AC-161, 163, 167, 169, 173, 174, 175, 177, 181) have passing automated evidence for the application's behavior and a team report for the model's recognition.
- §8.2 (thresholds 0.35 / 0.25 / 0.40): the team did not report changing them; they stay as in ARCHITECTURE_V5.
- Not covered by either source: the hosted runtime and the first model load over a real connection (§8.5, §8.6), which belong to P08.

**Decisions on the observations.**
- **OBS-201** (structure of SCR-UX-015) and **OBS-202** (tie in the visible check): the team accepted both as they are. They are closed as INFO, with no change to code or requirements.

### Verdict: `PASS_WITH_WARNINGS` (unchanged)

No defect is open and every automated test passes. It stays `PASS_WITH_WARNINGS` because the team-reported results come without evidence, the hosted runtime and the production lock of the ordering switches were not exercised (P08), and the suite was written, run and analysed in one AI session without a separate human review.

### History (continued)

| Round | Date | Verdict | Findings |
|---|---|---|---|
| Iteration 3, round 3 | 2026-12-01 | **PASS_WITH_WARNINGS** | none open; team-reported model and device tests; OBS-201 and OBS-202 closed by the team |

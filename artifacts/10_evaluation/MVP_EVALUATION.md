# MVP Final Evaluation

**Issue 5: iteration 3, re-run after the release, 2026-12-02 (live checks 2026-12-02T07:50Z).**
- Issue 4 (iteration 3 before the release, 2026-12-01, verdict `NEEDS_ITERATION`) is kept unchanged as `MVP_EVALUATION_V4.md` and `eval_metrics_v4.json`.
- Issue 3 (iteration 2) is `MVP_EVALUATION_V3.md` and `eval_metrics_v3.json`; issue 2 (iteration 1) is `MVP_EVALUATION_V2.md` and `eval_metrics_v2.json`. Issue 1 is on the `evaluation` branch.
- Finding IDs `EVAL-001` to `EVAL-020` are kept with their history; new findings start at `EVAL-021`.

## 1. Executive Summary

- **Overall verdict:** READY_FOR_NEXT_STAGE, with disclosed verification gaps. It is a statement about technical delivery of iteration 3. It is **not** a claim of production readiness for real users, of model quality, of adoption or of business value.
- **Current MVP maturity:** PARTIALLY_VERIFIED.
  - **Code verified in the repository:** `dev` `686d6b3`. Its code and configuration are identical to Production (`git diff` outside `artifacts/`, `docs/` and `README.md` is empty).
  - **Running in Production:** `4088139` (`main`, pull request #32, deployment `8218650280`, 2026-12-02T06:39Z), **with the five ordering switches on**. This evaluation observed it: `/api/session` lists the five switches, the ordering routes answer 401 without a session, the served client is the one a clean rebuild gives, and the post-deploy smoke test passes 11 of 11.
  - **What changed since issue 4:** the delivery gap (EVAL-018, HIGH) is closed by a verified release, and with it the code differences (EVAL-012) and the three dependency advisories (EVAL-013).

**Main demonstrated strengths:**
- **Scope.** The iteration-3 scope is complete in the repository and, for the code, in Production: photo search, breed suggestion, the visible-issue check, and product ordering with availability (US-027 to US-033, US-043 to US-046). 14 of the 16 current capabilities are verified; the other 2 (photo search, breed suggestion) are verified in behavior but depend on a real model whose quality is team-reported.
- **Tests, all re-run by this evaluation on 2026-12-02:** project 414/414, QA node 322/322, project browser 14/14, QA browser iteration 3 41/41, iteration 2 22/22. Total **813 of 813**, no failures, no skips. `src/**` line coverage is 99.22 % (P07 round 3). 44 of 44 in-scope acceptance criteria have passing evidence.
- **Defects.** DEF-201 to DEF-204 (MINOR) are resolved and now deployed. No BLOCKER or CRITICAL defect is open.
- **Delivery.** Production equals the verified code: the served main bundle `index-DW5yKpFY.js` has the sha256 of P08's clean rebuild, and this evaluation's own build produced the same file name. `npm audit --omit=dev` on the Production lockfile reports 0 vulnerabilities (run here on `4088139:package-lock.json`).
- **Privacy by construction.** A browser test asserts that no request carries a photo (AC-172, AC-183, NFR-009).

**Most important limitations and risks:**
- **No signed-in order was run on the hosted site, by anyone with a record.** Ordering on Production is verified at the level of switches and guards (401), identical code and passing tests, not by an order placed there (it would create an account and an order in the production database). The team reports manual use without a record (EVAL-014).
- **CI does not gate Production.** `main` has no required check. For `4088139` the deployment and its smoke test finished about two minutes before CI did. The team accepted this (EVAL-007).
- **Model quality and cost are unmeasured** (EVAL-019): no accuracy figure, no first-load time for a ~154 MB model. The real-model trial, devices, browsers, screen reader, model download on the hosted site, migration `003` on Neon, `FEATURES` in Vercel and Vercel accepting an empty `FEATURES=` are **team-reported only**.
- **A merge to `main` produced no deployment once** (`9bada51`, pull request #31; cause unknown, EVAL-021).
- No real-user or business data exists.

**What the verdict establishes and what it does not:**
- **It establishes:** iteration 3 is functionally complete, strongly verified, and released as the verified code with its feature switches on; no BLOCKER, CRITICAL or HIGH finding is open.
- **It does not establish:** that a user has placed an order on the hosted site, that the real model recognizes well, that the hosted model download works for users, or anything about adoption, reliability under load or product value.
- **What would change it:** a failure of a signed-in flow on Production, a Production state that differs from the verified code, or a new BLOCKER or CRITICAL defect.

## 2. Evaluation Scope and Evidence

### Evaluation baseline

| Source | What it sets |
|---|---|
| `artifacts/00_context/PROJECT_CONTEXT_V4.md` | Project context (no iteration-3 context change) |
| `artifacts/01_discovery/PRODUCT_VISION_V4.md` and `PRODUCT_VISION_V5_ITERATION2.md` | P01-MVP-001 to -014 (without the retired -004); P01-SUCCESS-001 to -011 |
| `PRODUCT_VISION_V6_ITERATION3.md` | P01-MVP-015 to -017 and -018 (ordering enters scope again); P01-SUCCESS-012 to -015; exclusions P01-OOS-017 to -022; TD-35 to TD-43 |
| `artifacts/02_requirements/REQUIREMENTS_V5.md` v5.0 | US-043 to US-046 (AC-161 to AC-183) and the ordering stories US-027 to US-033 |
| `ARCHITECTURE_V3.md`, `V4.md`, `V5.md` | Architecture and the photo delta (ADR-023 to -025); feature switches (ADR-017) |
| `PRIORITIZATION_V4.md` | PRIOR-013: all five ordering switches on in Production |

### Sources inspected

| Stage | Sources |
|---|---|
| Implementation | `IMPLEMENTATION_INDEX.md`: the 11 iteration-3 stories, all P06 `PASS_WITH_WARNINGS`; the code under `src/` and `client/src/` |
| QA | `TEST_EXECUTION_REPORT_V3.md`, `TEST_ANALYSIS_REPORT_V3.md` (round 3, `PASS_WITH_WARNINGS`), `BUG_FIX_REPORT_V3.md`, `test_execution_summary_v3.json`, `artifacts/07_qa/evidence/p07_iter3_*` |
| Deployment | `DEPLOYMENT.md` v5.0 (`READY_WITH_ASSUMPTIONS`), `DEPLOYMENT_VALIDATION_V5.md` (`PASS_WITH_WARNINGS`), `artifacts/08_deployment/evidence/p08_iter3_release_*` |
| Documentation | `README.md`, `docs/`, `DOCUMENTATION_REPORT.md` 4.0 (`READY_WITH_ASSUMPTIONS`), `DOCUMENTATION_VALIDATION_V5.md` (`PASS_WITH_WARNINGS`), `artifacts/09_documentation/evidence/p09_iter3r_*` |
| This evaluation's own checks | `evidence/p10_iter3r_live_checks.txt` (GitHub branch heads, deployments, check runs and workflow runs, branch protection, `/api/session`, route probes, served bundle hash, the smoke test with `APP_ORIGIN`, `SMOKE_REQUIRE_ALL=1` and `SMOKE_EXPECT_ORDERING=1`, `npm audit` on the lockfiles of `4088139` and `HEAD`); `evidence/p10_iter3r_build.txt`, `_npm_test.txt`, `_qa_node.txt`, `_project_playwright.txt`, `_qa_browser_iteration3.txt`, `_qa_browser_iteration2.txt` |

### Missing or inaccessible sources

- The Vercel and Neon dashboards: the value of `FEATURES`, the migration state of Neon (migration `003`), rollback, `NODE_ENV`, the Node version.
- GitHub job logs and Vercel build logs (not public); only step conclusions and timestamps were read.
- Any record of the team's manual tests (real model, devices, browsers, screen reader, hosted model download, signed-in use of Production).
- The cause of the missing deployment for `9bada51`.

### Evaluation limitations

- The evaluator did not sign in to Production and created no account or order there (it would write to the production database).
- The photo tests use a scripted classifier. The real CLIP model was not run by the pipeline (TD-43).
- P07 to P10 were produced by the same AI session. This evaluation relies on external evidence (GitHub API, live HTTP, `git` comparisons, a clean bundle hash, its own test and audit runs) more than on those reports' conclusions, but it is not independent in the strict sense.
- The tests ran on this machine against a disposable local PostgreSQL, the same setup as P08 and P09.

## 3. Requirements and Feature Assessment

What the statuses mean:
- **VERIFIED:** implemented and covered by passing automated tests at API level and, where marked, in the browser.
- **For photo features:** the application's behavior around the classifier is verified with a scripted classifier. The quality of the real recognition is team-reported only, so the two capabilities that depend on it are `PARTIALLY_VERIFIED`.
- **The «Production» column:** the deployed code equals the repository code (commit `4088139`, same tree outside documents; same client bundle). A capability is `VERIFIED` there when its tests ran on that code and it needs nothing else to run; `PARTIALLY_VERIFIED` when a part that matters was not observed on the hosted site.

| ID | Capability | Status (repository) | Browser-level evidence | Production (`4088139`) | Evidence |
|---|---|---|---|---|---|
| P01-MVP-001 | Search and species filter; provider-name search | VERIFIED | E2E-030/031/032 | VERIFIED | `search/offerings.js`; search tests |
| P01-MVP-002 | Booking, also at home | VERIFIED (API) | Booking screen rendered; no automated click-through | VERIFIED | `scheduling/booking.js`, `slots.js` |
| P01-MVP-003 | Provider catalog (create, edit, remove) | VERIFIED | E2E-020 | VERIFIED | TEST-CM-* |
| P01-MVP-005 | Pet management | VERIFIED | E2E-001/002 | VERIFIED | TEST-PET-* |
| P01-MVP-006 | Accounts and authentication (sign-in by email, no account-type selector) | VERIFIED | Sign-in specs | VERIFIED (Argon2 and database path: SMOKE-06 passed on Production, 2026-12-02) | `identity/`; migration `003` |
| P01-MVP-007 | Appointment management, both roles | VERIFIED | E2E-010/011/012 | VERIFIED | TEST-CH-* |
| P01-MVP-008 | Provider public profile | VERIFIED | E2E-032 | VERIFIED | `provider/profile.js` |
| P01-MVP-009 / -018 | Product ordering and availability (US-027 to US-033) | VERIFIED (21 criteria; API, database and browser tests) | `ordering.iteration3.spec.js` (20 tests) | **PARTIALLY_VERIFIED**: switches on and guards live (401 on the three routes probed here and on six probed by P08; SMOKE-10 and SMOKE-11 pass); no signed-in order was run on the hosted site | `ordering/ordering.js`, `catalog/offerings.js`; `ordering.integration.test.js`, `iteration3-ordering-access.test.js`; `p10_iter3r_live_checks.txt` |
| P01-MVP-010 | Working hours | VERIFIED | View walk | VERIFIED | `provider/working-hours.js` |
| P01-MVP-011 | Voice search | VERIFIED (simulated speech) | E2E-101/102/103 | VERIFIED | TEST-VS-* |
| P01-MVP-012 | VetCare Assistant | VERIFIED (simulated speech) | E2E-110 to E2E-116 | VERIFIED | TEST-AS-* |
| P01-MVP-013 | Completion of iteration-1 workflows | VERIFIED | As MVP-003, -005, -007 | VERIFIED | — |
| P01-MVP-014 | «Escuchar» (optional) | VERIFIED | E2E-120/121/122 | VERIFIED | `voice/ListenButton.jsx` |
| P01-MVP-015 | Search by photo (products and pet food) | PARTIALLY_VERIFIED (behavior verified with a scripted classifier; real recognition team-reported) | `photo.iteration3.spec.js` (21 tests) | PARTIALLY_VERIFIED (client identical to a rebuild; hosted model download team-reported) | `recognizer.js`, `labels.js`, `photo-recognition.unit.test.js` |
| P01-MVP-016 | Breed suggestion from a photo | PARTIALLY_VERIFIED (same) | same | PARTIALLY_VERIFIED | `PhotoBreedField.jsx` |
| P01-MVP-017 | Visible-issue check (minimal) | VERIFIED as a behavior: the outcomes, the non-diagnosis notice and the link to find a veterinarian. Accuracy is not a criterion (TD-39) | `photo.iteration3.spec.js` | PARTIALLY_VERIFIED (hosted run not observed) | `OwnerPhotoCheck.jsx`, `labels.js` |

**Totals:**

| Version | Verified | Partially verified | Not verified | Not implemented | Not active | Total |
|---|---|---|---|---|---|---|
| Repository | 14 | 2 | 0 | 0 | 0 | 16 |
| Production | 12 | 4 | 0 | 0 | 0 | 16 |

The unit is the 16 current capabilities: `P01-MVP-001` to `-017` without the retired `-004`, with ordering counted once (`-009`, brought back by `-018`). Compared with issue 4, ordering moved from `NOT_ACTIVE` to `PARTIALLY_VERIFIED` in Production: the switches are on, and the missing part is an order placed on the hosted site.

**Acceptance criteria.** 44 of 44 in-scope iteration-3 criteria have passing evidence: AC-069 to AC-073, AC-085, AC-089 to AC-101, AC-110, AC-111 (ordering, 21) and AC-161 to AC-183 (photo, 23). Nine of them (AC-161, 163, 167, 169, 173, 174, 175, 177, 181) also depend on the real model's recognition, which the automated tests replace with a scripted classifier.

**Incomplete or unverified:**
- an order placed on the hosted site (EVAL-014);
- the real model's behavior and the hosted model download (team-reported; EVAL-014, EVAL-019);
- a booking clicked through the booking screen, still not automated (EVAL-008);
- documented deviations accepted by the team: the structure of the order form (OBS-201, P09-DISC-206) and a tie rule in the visible check (OBS-202, P09-DISC-207).

## 4. Functional and Technical Quality

### Test results

All five suites were re-run by this evaluation on 2026-12-02 on `dev` `686d6b3` (code identical to Production):

| Suite | Result | Source |
|---|---|---|
| Project (`npm test`) | **414/414** | `p10_iter3r_npm_test.txt` |
| QA (node) | **322/322**, 0 todo | `p10_iter3r_qa_node.txt` |
| Project browser (`tests/e2e`) | **14/14** | `p10_iter3r_project_playwright.txt` |
| QA browser, iteration 3 | **41/41** (ordering 20, photo 21; scripted classifier) | `p10_iter3r_qa_browser_iteration3.txt` |
| QA browser, iteration 2 | **22/22** | `p10_iter3r_qa_browser_iteration2.txt` |
| **Total** | **813/813**, 0 failed, 0 skipped | equals P07 round 3, P08 and P09 |
| Build (`env -u NODE_ENV npm run build`) | passes; main bundle `index-DW5yKpFY.js` (433.79 kB), the file Production serves | `p10_iter3r_build.txt` |
| Coverage of `src/**` | 99.22 % line, 95.69 % branch, 98.01 % function (client not measured) | P07 round 3, not re-measured here |
| Mutation check | 14 of 17 mutants detected; 3 survivors (2 equivalent guards in the ordering cancel, 1 unspecified tie rule) | P07 |

**On the deployed revision:**
- GitHub CI on `4088139` (`build-and-test`, run `46826320229`) succeeded; the post-deploy `smoke` (run `46826362874`) succeeded.
- This evaluation ran the current smoke script against Production with `APP_ORIGIN`, `SMOKE_REQUIRE_ALL=1` and `SMOKE_EXPECT_ORDERING=1`: **11 passed, 0 failed, 0 skipped** (07:50Z). In issue 4 the same script gave 8 passed and 3 skipped.
- The smoke test does not place an order; it checks the guards and the switches.

### Defects and their status

| Defect | Severity | Status |
|---|---|---|
| DEF-201 order form omits the payment sentence | MINOR | Resolved; **in Production** (code identical) |
| DEF-202 order button text («Confirmar pedido» instead of «Hacer pedido») and the quantity message | MINOR | Resolved; **in Production** (the served bundle has «Hacer pedido» once and «Confirmar pedido» zero times) |
| DEF-203 «Pedir» offered for an unavailable product | MINOR | Resolved; in Production |
| DEF-204 file input overflow at 375 px | MINOR | Resolved; in Production |

There is no unresolved BLOCKER or CRITICAL defect. P07 is `PASS_WITH_WARNINGS`; P08 and P09 re-runs are `PASS_WITH_WARNINGS`.

### Security, reliability, maintainability, compatibility

**Security:**
- **Covered:** access control and the origin guard; the guard order for switches (off → 404, no session → 401, wrong role → 404), tested in QA and, for the on state, observed on the live site; no secrets in the repository (P08 and P09 scans).
- **Privacy of photos:** a browser test shows that no request carries an image. Production has no Content-Security-Policy header (P08), a limit already recorded (EVAL-020).
- **Dependencies (EVAL-013, closed):** this evaluation ran `npm audit --omit=dev --package-lock-only` on the lockfile of `4088139` and of `HEAD`: **0 vulnerabilities in both** (`p10_iter3r_live_checks.txt`). The three advisories of issue 4 (cross-spawn, react-router, react-router-dom) are fixed in what Production is built from. New advisories can appear at any time; nothing in the pipeline re-audits on a schedule (P08-RISK-010).
- **Third party at runtime:** the browser downloads the model (about 154 MB) from the Hugging Face Hub on first use (EVAL-020).

**Reliability:**
- The smoke checks pass on Production, including the database path (`/api/health/db`) and the Argon2 sign-in path (SMOKE-06). No uptime, latency or error-rate measurement exists. Neon scales to zero.
- **Release hazard (carried, EVAL-011):** `e8afed4` and older revisions refuse to start in production when `FEATURES` lists `orders`, `order_status`, `order_cancel_owner` or `order_cancel_provider` (P08-RISK-011). The current code has no such lock; an unset `FEATURES` in production means all five on, an empty `FEATURES=` means none (kill switch, team-reported accepted by Vercel). While a switch is off the smoke test with `SMOKE_EXPECT_ORDERING=1` goes red by design (P08-RISK-012).
- **Release reliability (EVAL-021):** one merge to `main` (`9bada51`) produced no deployment record; Production stayed on the previous commit until the next pull request.

**Maintainability:**
- Modular structure; the ordering module has 100 % line coverage; the documentation was checked by script against the code (routes, variables, paths and links) by P09.

**Compatibility:**
- Target browsers: Chrome desktop and Chrome Android (ADR-022, NFR-003). Only Chromium is automated. The photo features need WebAssembly and a successful model download; they hide or fail gracefully otherwise (tested with the model absent).
- Firefox, Safari, devices and a screen reader are team-reported.

### Measurement gaps

- No accuracy measurement of the model on real photos; thresholds 0.35 / 0.25 / 0.40 were never tuned (EVAL-019).
- No time or memory measurement of the first model load (about 154 MB plus a 26.86 MB wasm asset).
- No load or performance test; no accessibility audit beyond keyboard and focus checks in the browser tests.
- No user data.

## 5. Deployment and Operational Readiness

**Actual deployment status: deployed and verified at smoke and revision level; Production runs `4088139` with the ordering switches on.** This evaluator corroborated it on 2026-12-02T07:50Z:
- **Latest Production deployment:** `8218650280` for `4088139`, created 06:39:30Z, status `success` 06:39:31Z. `origin/main` is `4088139`; `origin/dev` is `686d6b3` (same code).
- **Checks on `4088139`:** `smoke` success (06:39:37Z to 06:39:45Z); `build-and-test` success (06:39:16Z to 06:41:37Z).
- **Client served:** `index-DW5yKpFY.js`, sha256 `9aa8bdbe…12e9`, equal to P08's clean rebuild; this evaluation's own build produced the same file name.
- **Switches:** `/api/session` returns `features: ["stock","orders","order_status","order_cancel_owner","order_cancel_provider"]`; `GET /api/owner/orders`, `/api/provider/orders` and `/api/products/x/order-context` answer 401 `UNAUTHENTICATED` (issue 4: 404 and `features: []`).
- **Smoke test run by this evaluation:** 11 passed, 0 failed, 0 skipped.
- **Team statement of 2026-12-02** («ya está desplegada con las funcionalidades»): when issue 4 was written it was contradicted by the observation; after pull request #32 it is **confirmed** for the code and the switches.

**Automation and reproducibility:**
- **CI:** install, database guard, build, project suite, project browser suite and the QA node suite. The QA browser suites (63 tests) are not in CI (EVAL-015).
- **Smoke:** runs on every Production deployment and includes SMOKE-10 and SMOKE-11 (`SMOKE_EXPECT_ORDERING=1`); it passed 11 of 11 on the first release that carries them.
- **CI is not a gate (EVAL-007):** `main` is protected but `required_status_checks.enforcement_level` is `off` and `protection.enabled` is `false`. For `4088139`, the Production deployment and its smoke finished about two minutes before CI did. The earlier `a34ac5b` reached Production with a failed CI run. The team said it accepts the risk.
- **A merge without a deployment (EVAL-021):** pull request #31 (`9bada51`, 2026-12-02T05:31Z) has CI green and no deployment record (`deployments?sha=9bada51` returns `[]`). Cause unknown; not readable without Vercel's dashboard.
- **Reproducibility:** build and tests re-run clean on this machine; P08 reproduced the served client by a clean rebuild and this evaluation matched its hash. Setup commands were re-executed by P09, including migrations `001` to `003` on a fresh database. The Docker demo was not executed.

**Outstanding prerequisites and checks:**
- A recorded signed-in order on the hosted site, with a test account that the team agrees to create in production (EVAL-014).
- A dated record of the team's manual checks: `FEATURES` in Vercel, `migrate:status` from Neon (migration `003`), the real model, devices, browsers, screen reader, hosted model download.
- One Vercel rollback exercise (EVAL-011); the required check on `main` or its recorded acceptance (EVAL-007); the cause of the skipped deployment (EVAL-021).

A deployment that passes its smoke test is not production readiness for real users, and is not presented as such.

## 6. Documentation and Traceability

- **Completeness and accuracy:**
  - P09 4.0 is `READY_WITH_ASSUMPTIONS`; its validation is `PASS_WITH_WARNINGS`; the documents were committed in `686d6b3`.
  - The documentation states that ordering is **on** in Production, with the five switches, the production default of `FEATURES` (unset = five on, a list = those, empty = none), and what was **not** verified on the hosted site (a signed-in order, the model download). This evaluation's live re-read agrees.
  - P09 found and fixed a stale README sentence (sign-in «eligiendo el tipo de cuenta», P09-DISC-208).
  - Every setup and test command except the Docker demo was executed by P09.
- **Traceability:**
  - **Requirements:** capabilities map to P01-MVP IDs, stories and acceptance criteria; P07 maps all 44 in-scope iteration-3 criteria to tests.
  - **Defects:** DEF-201 to DEF-204 trace to stories, fixes and regression tests.
  - **Deployment:** traces to ADRs, PRIOR-013 and evidence; P08 v5.0 lists the release timeline with run and deployment IDs.
- **Inconsistencies between artifacts:**
  - The requirement text of EPIC-001 (sign-in chooses the account type) conflicts with UX_SPEC_V4, API_SPEC_V2 and the code (P09-DISC-201; documented, optional to align).
  - `ARCHITECTURE_V5.md` §15 and the P08 text of 2026-12-01 say the switches are off unless `FEATURES` lists them; since 2026-12-02 an unset `FEATURES` in production means all five on (P09-DISC-209; documented in the docs, the architecture file was not edited).
  - P07's summary calls iteration-3 features «not deployed» and the switches «locked» (P09-DISC-204, historical, left unedited).
  - `FRONTEND_AUDIT.md` (2026-11-19) predates later changes and was not refreshed (EVAL-017).
  - The P06 index lists US-028 as `READY_FOR_VALIDATION` although its validation is `PASS_WITH_WARNINGS` (minor, outside P09).

## 7. Success Criteria and Outcome Assessment

There are 15 approved criteria: P01-SUCCESS-001 to -008 (V4), -009 to -011 (V5) and -012 to -015 (V6). The original targets are unchanged. The «Production» column shows what users get today.

| ID | Criterion (short) | Evidence | Repository | Production |
|---|---|---|---|---|
| P01-SUCCESS-001 | Owner signs up with a pet, then adds, edits, removes pets | TEST-PET-*, E2E-001/002 | MET | MET |
| P01-SUCCESS-002 | Provider signs up, completes profile and hours, publishes and updates services and products | TEST-CM-*, E2E-020 | MET | MET |
| P01-SUCCESS-003 | Search across Bogotá, species filter, provider details | search tests; E2E-030/032 | MET | MET |
| P01-SUCCESS-004 | Book a 1-hour slot within hours; address for home visits | booking tests | MET (API level; see -007) | MET |
| P01-SUCCESS-005 | Both roles create an account and sign in to their own interface | identity tests; sign-in specs; SMOKE-06 on Production | MET | MET |
| P01-SUCCESS-006 | Either party cancels or reschedules; the provider sees its appointments | TEST-CH-*, E2E-010/011/012 | MET | MET |
| P01-SUCCESS-007 | From need to a booked appointment without outside channels | Each step tested; no recorded single walk-through; team-reported manual check | PARTIALLY_MET | PARTIALLY_MET |
| P01-SUCCESS-008 | Order a product to an address; the provider sees the order | 21 criteria; API, DB and browser tests (20 browser) | **MET** | **PARTIALLY_MET**: switches on and guards live; no order placed on the hosted site |
| P01-SUCCESS-009 | Find a service or product using only the voice | E2E-101 with simulated recognition; real voice team-reported | PARTIALLY_MET | PARTIALLY_MET |
| P01-SUCCESS-010 | The assistant answers correctly, shows text and reads it aloud | TEST-AS-*; E2E-110 to E2E-116; real voices team-reported | PARTIALLY_MET | PARTIALLY_MET |
| P01-SUCCESS-011 | Without speech support, typing still works | E2E-103, E2E-115, E2E-122 | MET | MET |
| P01-SUCCESS-012 | Find a product or pet food by photo; recognized text editable; same results as typing; species filter for food | AC-167 to AC-176; browser tests with a scripted classifier; real model «muy bueno» (team-reported) | PARTIALLY_MET | PARTIALLY_MET |
| P01-SUCCESS-013 | Breed suggestion from a photo, accepted or changed; registration works without it | AC-161 to AC-166; same | PARTIALLY_MET | PARTIALLY_MET |
| P01-SUCCESS-014 | The visible-issue check shows its outcomes with the non-diagnosis notice and a way to find a veterinarian; never names a condition or treatment | AC-177 to AC-183; TEST-E2E-363 | MET | PARTIALLY_MET (hosted run not observed) |
| P01-SUCCESS-015 | Photos never stored or sent; when the features cannot run, searching and registering still work | TEST-E2E-356 (no request carries an image); fallback tests | MET | PARTIALLY_MET (hosted run not observed) |

**Totals:**

| Version | Met | Partially met | Not met | Unmeasured | Total |
|---|---|---|---|---|---|
| Repository | 10 | 5 | 0 | 0 | 15 |
| Production | 7 | 8 | 0 | 0 | 15 |

Production met: -001 to -006 and -011. Production partially met: -007, -008, -009, -010, -012, -013, -014, -015. Issue 4 had 7 / 7 / 1; the change is P01-SUCCESS-008, from `NOT_MET` to `PARTIALLY_MET`.

The «partially met» criteria are not failures. The behavior is verified, but the part that needs a real user, a real voice, the real model or an order on the hosted site rests only on team statements or was not observed.

**By category:**
- **Demonstrated outcomes:** PARTIALLY_VERIFIED. As above.
- **Operational outcomes:** PARTIALLY_VERIFIED. Production is deployed on the verified code, CI green, smoke 11 of 11; no uptime, latency, error-rate or model-load data.
- **User and business outcomes:** DATA_UNAVAILABLE. After launch one would collect: orders placed and completed, share of searches by photo versus typed and voice, how often the photo suggestion is accepted or edited, fallback rate when the model cannot load, and returning users.

## 8. Risks and Prioritized Recommendations

**Open findings:**

| Finding ID | Description | Priority | Evidence / gap | Expected benefit | Suggested next action | Related |
|---|---|---|---|---|---|---|
| EVAL-007 | CI is not a required check on `main` (`enforcement_level: off`); Vercel deploys in parallel. Seen twice: `a34ac5b` failed CI and reached Production; `4088139` was live and smoke-tested about two minutes before CI finished | MEDIUM | GitHub branch API; run list; `p10_iter3r_live_checks.txt`. The team said it accepts the risk | A failing commit could not reach Production | Repository admin requires `build-and-test` on `main` (and, if wanted, makes Vercel wait for it); or record the team's acceptance | P08-RISK-002, VAL-204 |
| EVAL-014 | (extended) Real model on real photos, devices and browsers, the screen reader, the model download on the hosted site, migration `003` on Neon, `FEATURES` in Vercel, Vercel accepting an empty `FEATURES=`, and any signed-in use of Production exist only as team statements; **no order was placed on the hosted site by anyone with a record** | MEDIUM | P07 §12; P08 VAL-205, VAL-207, VAL-213; P09-LIMIT-203, -204 | Turns attestations into evidence; needed to call P01-SUCCESS-008, -009, -010, -012, -013 fully met in Production | A dated record (browser and version, device, photos used, steps, result); one signed-in order on the hosted site with a test account the team agrees to create; `npm run migrate:status` from Neon; the Vercel `FEATURES` value | P01-RISK-015, P01-RISK-017 to -021, P01-SUCCESS-008 |
| EVAL-019 | Real recognition quality and cost are unmeasured: no accuracy figure, thresholds never tuned, no first-load time or memory for a 154 MB model and a 26.86 MB wasm asset | MEDIUM | `docs/KNOWN_LIMITATIONS.md`; P07 §8; P08 VAL-210. The team's «muy bueno» has no record | Evidence for the quality of photo search and for mobile users on slow connections | A small labeled set of real photos and a recorded run of the real model; time the first load on a throttled connection | NFR-010, P02-ASM-025, US-043 to US-046 |
| EVAL-008 | No automated booking click-through and no recorded end-to-end walk from need to appointment | LOW | Browser specs create appointments through the API | Closes P01-SUCCESS-007 | One browser test: search → profile → book → «Mis citas» | P01-SUCCESS-007, US-019 |
| EVAL-011 | (extended) Rollback never exercised; migrations have no down step; old code (`e8afed4` and before) refuses `FEATURES` with ordering names, so a rollback is safe only while `FEATURES` is unset or empty; with a switch off the smoke goes red by design | LOW | `DEPLOYMENT.md` §8.4, §10; P08 VAL-201, VAL-211, P08-RISK-011, -012 | Confidence to recover | Exercise one Vercel rollback and record the `FEATURES` precondition | — |
| EVAL-015 | The QA browser suites (22 and 41) are not in CI | LOW | `ci.yml`; P08 VAL-206 | Regression safety on every change | Add a CI step for the two QA Playwright configs | — |
| EVAL-016 | Known assistant limits: dotted names («Dr. Huesos»); «Escuchar» wording differs from the UX templates | LOW | US-016 V2 W-01; P07 INFO-104, -105 | Better answers for real provider names | Keep periods inside names; align the templates or amend UX | BR-052, US-042 |
| EVAL-017 | The Docker demo stack was never executed by the pipeline, and `FRONTEND_AUDIT.md` is stale | LOW | P09 GAP-201, LIMIT-201 | Trustworthy demo instructions | Run the stack once and record it; date or refresh the audit | — |
| EVAL-020 | The first use of a photo feature depends on a third party (Hugging Face Hub); Production sends no Content-Security-Policy | LOW | P08 headers check (0 CSP); `recognizer.js` | Resilience when the hub is slow or unavailable; narrower attack surface | Decide whether to host the model, and add a CSP that allows the hub; keep the typed fallback | ADR-023, P05-RISK-027 to -031 |
| EVAL-021 | (new) A merge to `main` does not always produce a Production deployment: pull request #31 (`9bada51`) has none, and Production stayed on `e8afed4` until pull request #32 | MEDIUM (as P08 VAL-212) | `p10_iter3r_live_checks.txt` (`deployments?sha=9bada51` = `[]`); P08-RISK-015, VAL-212 | Predictable releases | Read Vercel's deployment list for that commit and record the cause (ignored build step, skipped build, webhook); after each merge confirm the deployment | P08-RISK-015 |
| EVAL-006 | No real-user or business data | LOW | — | Evidence of value | Collect the metrics listed in §7 after launch | — |

**Findings resolved or closed since issue 4:**

| Finding ID | Resolution |
|---|---|
| EVAL-018 (HIGH) | Ordering not available in Production: **closed.** Deployment `8218650280` = `4088139`; `/api/session` lists the five switches; the ordering routes answer 401; the smoke test passes 11 of 11 (this evaluation and workflow run `46826362874`). A signed-in order on the hosted site remains unobserved and is carried by EVAL-014 |
| EVAL-012 (MEDIUM) | Production not equal to the verified repository: **closed.** Same tree outside documents; the served bundle hash equals the clean rebuild; the five code files and the lockfile are deployed |
| EVAL-013 (MEDIUM) | Dependency advisories in the Production lockfile: **closed.** `npm audit --omit=dev` on `4088139:package-lock.json` = 0 vulnerabilities (run by this evaluation). Recurrence is covered by P08-RISK-010 |
| EVAL-001 to EVAL-005, EVAL-009, EVAL-010 | Resolved in earlier issues |

## 9. Next Evaluation Steps

Evidence that would resolve the remaining uncertainty:
1. A recorded signed-in order on the hosted site (owner places, provider sees and changes status, owner cancels), with a test account the team agrees to create in production; plus the model download on the hosted site.
2. A dated record of the manual tests: the real model on a labeled set of photos, devices and browsers, the screen reader, `migrate:status` from Neon, the Vercel `FEATURES` value.
3. The required check on `main`, or an explicit acceptance recorded in the repository.
4. The cause of the skipped deployment for `9bada51`.
5. One automated booking click-through.
6. After real use: the usage metrics in §7.

**Conditions for reassessment:** a change of the deployed commit; a failure in a signed-in flow on Production; a new BLOCKER, CRITICAL or HIGH finding; or the evidence in items 1 and 2 above (which would allow `P01-SUCCESS-008`, `-012` and `-013` to be called met in Production).

## 10. Final Verdict

**Final verdict: READY_FOR_NEXT_STAGE**

**Justification:**
- **Since issue 4:** the one release that was missing happened and is verified from outside the pipeline's own reports: the deployed commit, the served bundle hash, the switches, the ordering guards, a smoke test at 11 of 11 and a clean dependency audit of the deployed lockfile. The three findings that held issue 4 (EVAL-018, EVAL-012, EVAL-013) are closed.
- **Iteration 3 against its scope:** complete; 813 of 813 automated tests re-run here; 44 of 44 in-scope acceptance criteria with passing evidence; no BLOCKER, CRITICAL or HIGH finding open; P07, P08 and P09 are `PASS_WITH_WARNINGS`.
- **What stays open (no finding above MEDIUM):** CI does not gate Production (EVAL-007), team-reported checks and the lack of an order placed on the hosted site (EVAL-014), the unmeasured model (EVAL-019), and a merge that produced no deployment for an unknown reason (EVAL-021). They are verification and process gaps, disclosed in every section, not defects of the delivered code.
- **Why not `NEEDS_ITERATION`:** nothing observed contradicts the delivered state, and the open items do not require new development to proceed; they are evidence the team can add.
- **Why not `BLOCKED`:** there is no BLOCKER or CRITICAL defect and the evaluation could be completed.

This verdict does not say the product is ready for real users. It says the work of iteration 3 is done, is what Production runs, and is verified to the level the pipeline can reach without writing to the production database. It makes no claim about the quality of the real model, reliability under real load, adoption or business value.

## 11. Incomplete evaluation tasks

- Signed-in verification of Production by the evaluator; no account or order was created on the production database.
- Inspection of the Vercel and Neon dashboards: `FEATURES`, migration `003`, rollback, why `9bada51` was not deployed.
- Running the real model; the team reports it, with no record.
- Measuring model accuracy and first-load time.
- User and business outcome assessment. No data exists.

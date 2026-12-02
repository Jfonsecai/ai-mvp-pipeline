# MVP Final Evaluation

**Issue 4: iteration 3, 2026-12-01 (live checks 2026-12-02T04:07Z).**
- Issue 3 (iteration 2, 2026-11-30, verdict `NEEDS_ITERATION`) is kept unchanged as `MVP_EVALUATION_V3.md` and `eval_metrics_v3.json`.
- Issue 2 (iteration 1) is `MVP_EVALUATION_V2.md` and `eval_metrics_v2.json`. Issue 1 is on the `evaluation` branch.
- Finding IDs `EVAL-001` to `EVAL-017` are kept with their history; new findings start at `EVAL-018`.

## 1. Executive Summary

- **Overall verdict:** NEEDS_ITERATION. Narrow scope: a release step, not new development.
- **Current MVP maturity:** PARTIALLY_VERIFIED.
  - **Code verified in the repository:** `dev` `70c101a` (same application code as `fa9bc71`).
    - The iteration-3 scope is complete: photo search, breed suggestion, the visible-issue check, and product ordering with availability.
    - 736 node tests were re-run by this evaluation and pass; browser suites ran in P08 and P09 on the same code.
  - **Running in Production:** `e8afed4` (deployed 2026-12-02T00:02Z). It has the photo features, but **the five ordering switches are off**, so the ordering feature the iteration promised as its core is **not available to users**.

**Main demonstrated strengths:**
- **Scope.** 14 of the 16 current MVP capabilities are verified in the repository, and the other 2 (breed suggestion, photo search) are verified in behavior but depend on a real model whose quality is team-reported. The iteration-2 gap (ordering, deferred by TD-29) was closed: ordering was brought back into scope and implemented (US-027 to US-033).
- **Tests.** 813 automated tests passed in P07 round 3 (322 QA node, 414 project, 41 + 22 QA browser, 14 project browser). This evaluation re-ran the two node suites on 2026-12-01 and obtained **414/414 and 322/322**. `src/**` line coverage is 99.22 %. 44 of 44 in-scope acceptance criteria have passing evidence.
- **Defects.** Four MINOR defects found by P07 (DEF-201 to DEF-204) are resolved in the repository. No BLOCKER or CRITICAL defect is open.
- **Privacy by construction.** A browser test asserts that no request carries a photo (AC-172, AC-183, NFR-009).
- **Delivery pipeline.** Production `e8afed4` had green CI and a green post-deploy smoke test; the served client has the same hashed file names as P08's rebuild. The smoke script now has two ordering checks (SMOKE-10 and SMOKE-11).

**Most important limitations and risks:**
- **Ordering is not live.** `GET /api/owner/orders` and `/api/provider/orders` answer 404 and `/api/session` lists `features: []`. The decision to turn on all five switches (PRIOR-013, 2026-12-01) is not applied. The team said on 2026-12-02 that it was already deployed; this evaluation did **not** find it so, in `origin/main` (still `e8afed4`), in the deployments API or on the site.
- Production lacks five code files (the P07.3 fixes) and the lockfile that removes three new advisories (EVAL-012, EVAL-013). Its code still has the old startup lock: setting `FEATURES` before releasing the new code stops the app at startup.
- The real-model result, devices and browsers, the screen reader, the model download on the hosted site and migration `003` on Neon are **team-reported only**, with no record (EVAL-014). No accuracy or load-time measurement of the model exists (EVAL-019).
- CI is still not a required check on `main`; a commit whose CI failed (`a34ac5b`) did reach Production before the fix (EVAL-007).
- No real-user or business data exists.

**What the verdict establishes and what it does not:**
- **It establishes:** iteration 3 is functionally complete and strongly verified in the repository, and Production serves the photo features and a healthy platform.
- **It does not establish:** that users can order products (they cannot yet), that the real model recognizes well in practice, or anything about adoption or product value.
- **What changes it:** applying PRIOR-013 through the release order of P08 (merge to `main`, set `FEATURES`, redeploy), then re-running P08 to P10 with the post-release smoke at 11 of 11, should move it to `READY_FOR_NEXT_STAGE`.

## 2. Evaluation Scope and Evidence

### Evaluation baseline

| Source | What it sets |
|---|---|
| `artifacts/00_context/PROJECT_CONTEXT_V4.md` | Project context (no iteration-3 context change) |
| `artifacts/01_discovery/PRODUCT_VISION_V4.md` and `PRODUCT_VISION_V5_ITERATION2.md` | P01-MVP-001 to -014 (without the retired -004); P01-SUCCESS-001 to -011 |
| `PRODUCT_VISION_V6_ITERATION3.md` | P01-MVP-015 to -017 and -018 (ordering enters scope again); P01-SUCCESS-012 to -015; exclusions P01-OOS-017 to -022; TD-35 to TD-43 |
| `artifacts/02_requirements/REQUIREMENTS_V5.md` v5.0 | US-043 to US-046 (AC-161 to AC-183) and the ordering stories US-027 to US-033 |
| `ARCHITECTURE_V3.md`, `V4.md`, `V5.md` | Architecture and the photo delta (ADR-023 to -025) |

### Sources inspected

| Stage | Sources |
|---|---|
| Implementation | `IMPLEMENTATION_INDEX.md`: the 11 iteration-3 stories, all P06 `PASS_WITH_WARNINGS`; the code under `src/` and `client/src/` |
| QA | `TEST_EXECUTION_REPORT_V3.md`, `TEST_ANALYSIS_REPORT_V3.md` (round 3, `PASS_WITH_WARNINGS`), `BUG_FIX_REPORT_V3.md`, `test_execution_summary_v3.json`, `artifacts/07_qa/evidence/p07_iter3_*` |
| Deployment | `DEPLOYMENT.md` v4.0 and its addendum (`READY_WITH_ASSUMPTIONS`), `DEPLOYMENT_VALIDATION_V4.md` (`PASS_WITH_WARNINGS`), `artifacts/08_deployment/evidence/p08_iter3_*` |
| Documentation | `README.md`, `docs/`, `DOCUMENTATION_REPORT.md` 3.0 (`READY_WITH_ASSUMPTIONS`), `DOCUMENTATION_VALIDATION_V4.md` (`PASS_WITH_WARNINGS`), `artifacts/09_documentation/evidence/p09_iter3_*` |
| This evaluation's own checks | `evidence/p10_iter3_live_checks.txt` (GitHub branch heads and deployments, check runs, served assets, a smoke run, route probes, `npm audit`), `evidence/p10_iter3_npm_test.txt` (414/414) and `evidence/p10_iter3_qa_node.txt` (322/322); the package versions of the Production lockfile read from `git show e8afed4:package-lock.json` (checked against P08's audit) |

### Missing or inaccessible sources

- The Vercel and Neon dashboards: the value of `FEATURES`, the migration state of Neon (migration `003`), rollback, `NODE_ENV`.
- GitHub job logs and Vercel build logs (not public).
- Any record of the team's manual tests (real model, devices, browsers, screen reader, hosted model download).
- The Production deployment status of anything that is not the `vetcare-mvp.vercel.app` domain.

### Evaluation limitations

- The evaluator did not sign in to Production and created no account there.
- The browser suites were not re-run by this evaluation. They were run by P08 (QA 22 and 41) and P09 (14) on the same application code; the only commit since (`70c101a`) changed documents and the comment of `.env.example`.
- The photo tests use a scripted classifier. The real CLIP model was not run by the pipeline (TD-43).
- P07 to P10 were produced by the same AI session. This evaluation relies on external evidence (GitHub API, live HTTP, `git` comparisons, its own test runs) more than on those reports' conclusions, but it is not independent in the strict sense.

## 3. Requirements and Feature Assessment

What the statuses mean:
- **VERIFIED:** implemented in the repository and covered by passing automated tests at API level and, where marked, in the browser.
- **For photo features:** the application's behavior around the classifier is verified with a scripted classifier. The quality of the real recognition is team-reported only, so the two capabilities that depend on it are `PARTIALLY_VERIFIED`.
- **The «Production» column:** comes from P08 (code at `e8afed4` compared with the repository), P09's re-read and this evaluation's live checks.

| ID | Capability | Status (repository) | Browser-level evidence | Production (`e8afed4`) | Evidence |
|---|---|---|---|---|---|
| P01-MVP-001 | Search and species filter; provider-name search | VERIFIED | E2E-030/031/032 | VERIFIED | `search/offerings.js`; search tests |
| P01-MVP-002 | Booking, also at home | VERIFIED (API) | Booking screen rendered; no automated click-through | VERIFIED | `scheduling/booking.js`, `slots.js` |
| P01-MVP-003 | Provider catalog (create, edit, remove) | VERIFIED | E2E-020 | VERIFIED | TEST-CM-* |
| P01-MVP-005 | Pet management | VERIFIED | E2E-001/002 | VERIFIED | TEST-PET-* |
| P01-MVP-006 | Accounts and authentication (sign-in by email, no account-type selector) | VERIFIED | Sign-in specs | VERIFIED (Argon2 path: SMOKE-06 in CI) | `identity/`; migration `003` |
| P01-MVP-007 | Appointment management, both roles | VERIFIED | E2E-010/011/012 | VERIFIED | TEST-CH-* |
| P01-MVP-008 | Provider public profile | VERIFIED | E2E-032 | VERIFIED | `provider/profile.js` |
| P01-MVP-009 / -018 | Product ordering and availability (US-027 to US-033) | **VERIFIED** (21 criteria; API, database and browser tests) | `ordering.iteration3.spec.js` (20 tests) | **NOT_ACTIVE**: code deployed, switches off, routes answer 404 | `ordering/ordering.js`, `catalog/offerings.js`; `ordering.integration.test.js`, `iteration3-ordering-access.test.js` |
| P01-MVP-010 | Working hours | VERIFIED | View walk | VERIFIED | `provider/working-hours.js` |
| P01-MVP-011 | Voice search | VERIFIED (simulated speech) | E2E-101/102/103 | VERIFIED | TEST-VS-* |
| P01-MVP-012 | VetCare Assistant | VERIFIED (simulated speech) | E2E-110 to E2E-116 | VERIFIED | TEST-AS-* |
| P01-MVP-013 | Completion of iteration-1 workflows | VERIFIED | As MVP-003, -005, -007 | VERIFIED | — |
| P01-MVP-014 | «Escuchar» (optional) | VERIFIED | E2E-120/121/122 | VERIFIED | `voice/ListenButton.jsx` |
| P01-MVP-015 | Search by photo (products and pet food) | PARTIALLY_VERIFIED (behavior verified with a scripted classifier; real recognition team-reported) | `photo.iteration3.spec.js` (21 tests) | PARTIALLY_VERIFIED (client identical to a rebuild; hosted model download team-reported) | `recognizer.js`, `labels.js`, `photo-recognition.unit.test.js` |
| P01-MVP-016 | Breed suggestion from a photo | PARTIALLY_VERIFIED (same) | same | PARTIALLY_VERIFIED | `PhotoBreedField.jsx` |
| P01-MVP-017 | Visible-issue check (minimal) | VERIFIED as a behavior: the outcomes, the non-diagnosis notice and the link to find a veterinarian. Accuracy is not a criterion (TD-39) | `photo.iteration3.spec.js` | PARTIALLY_VERIFIED | `OwnerPhotoCheck.jsx`, `labels.js` |

**Totals:**

| Version | Verified | Partially verified | Not verified | Not implemented | Not active | Total |
|---|---|---|---|---|---|---|
| Repository | 14 | 2 | 0 | 0 | 0 | 16 |
| Production | 12 | 3 | 0 | 0 | 1 | 16 |

The unit is the 16 current capabilities: `P01-MVP-001` to `-017` without the retired `-004`, with ordering counted once (`-009`, brought back by `-018`).

**Acceptance criteria.** 44 of 44 in-scope iteration-3 criteria have passing evidence: AC-069 to AC-073, AC-085, AC-089 to AC-101, AC-110, AC-111 (ordering, 21) and AC-161 to AC-183 (photo, 23). Nine of them (AC-161, 163, 167, 169, 173, 174, 175, 177, 181) also depend on the real model's recognition, which the automated tests replace with a scripted classifier.

**Incomplete or unverified:**
- ordering is not usable in Production (state, not implementation: EVAL-018);
- the real model's behavior (team-reported);
- a booking clicked through the booking screen, still not automated (EVAL-008);
- documented deviations accepted by the team: the structure of the order form (OBS-201) and a tie rule in the visible check (OBS-202).

## 4. Functional and Technical Quality

### Test results

| Suite | Result on the repository | Run by / date |
|---|---|---|
| Project (`npm test`) | **414/414** | This evaluation, 2026-12-01 (`p10_iter3_npm_test.txt`); also P09 and P08 |
| QA (node) | **322/322**, 0 todo | This evaluation, 2026-12-01 (`p10_iter3_qa_node.txt`); also P09 and P08 |
| Project browser (`tests/e2e`) | 14/14 | P09, 2026-12-01 (not re-run here) |
| QA browser, iteration 3 | 41/41 (ordering 20, photo 21; scripted classifier) | P08, 2026-12-01 (not re-run here) |
| QA browser, iteration 2 | 22/22 | P08, 2026-12-01 (not re-run here) |
| Total in P07 round 3 | 813/813 | P07 |
| Coverage of `src/**` | 99.22 % line, 95.69 % branch, 98.01 % function (client not measured) | P07 round 3 |
| Mutation check | 14 of 17 mutants detected; 3 survivors (2 equivalent guards in the ordering cancel, 1 unspecified tie rule) | P07 |

**On the deployed revision:** GitHub CI on `e8afed4` is green (`build-and-test`), and the post-deploy `smoke` check is green. This evaluation ran the current smoke script against Production: 8 passed, 0 failed, 3 skipped (SMOKE-06 needs `APP_ORIGIN`; SMOKE-10 and SMOKE-11 need `SMOKE_EXPECT_ORDERING=1`, and would fail today, as P08 recorded).

### Defects and their status

| Defect | Severity | Status |
|---|---|---|
| DEF-201 order form omits the payment sentence | MINOR | Resolved in the repository; not in Production |
| DEF-202 order button text («Confirmar pedido» instead of «Hacer pedido») and the quantity message | MINOR | Resolved in the repository; not in Production |
| DEF-203 «Pedir» offered for an unavailable product | MINOR | Resolved in the repository; not in Production |
| DEF-204 file input overflow at 375 px | MINOR | Resolved in the repository; not in Production |

There is no unresolved BLOCKER or CRITICAL defect. P07 is `PASS_WITH_WARNINGS`.

### Security, reliability, maintainability, compatibility

**Security:**
- **Covered:** access control and the origin guard; the guard order for switches (off → 404, no session → 401, wrong role → 404) tested in QA and checked on the live site for the off state; no secrets in the repository (P08 and P09 scans).
- **Privacy of photos:** a browser test shows that no request carries an image. Production has no Content-Security-Policy header (P08), a limit already recorded.
- **Dependencies (EVAL-013):** the iteration-2 advisories (body-parser, qs) are gone from Production (`body-parser 2.4.0`, `qs 6.17.1`). P08's `npm audit --omit=dev` (before its lockfile fix) reported three newer advisories; this evaluation read the Production lockfile (`git show e8afed4:package-lock.json`) and found the same vulnerable versions (cross-spawn 7.0.6, react-router and react-router-dom 7.18.4), so they apply to Production: cross-spawn (critical, Windows batch-file command injection, reached through `argon2` → `cross-env`, not used by the running server) and react-router and react-router-dom (high; server-side rendering and a vendored deserializer, while the app uses the router only in the browser). Their exploitability was judged from usage, not tested. The repository's lockfile has 0 (this evaluation re-ran the audit: `found 0 vulnerabilities`).
- **Third party at runtime:** the browser downloads the model (about 154 MB) from the Hugging Face Hub on first use (EVAL-020).

**Reliability:**
- The smoke checks pass on Production. No uptime, latency or error-rate measurement exists. Neon scales to zero.
- **Release hazard:** the deployed `config.js` still stops the app at startup if any ordering switch is set. Rolling back to the previous code with `FEATURES` already set would do the same.

**Maintainability:**
- Modular structure; the ordering module has 100 % line coverage; the documentation was checked by script against the code (43 routes, variables, paths and links).
- The lockfile is updated by `npm audit fix`; advisories can recur at any time (P08-RISK-010).

**Compatibility:**
- Target browsers: Chrome desktop and Chrome Android (ADR-022, NFR-003). Only Chromium is automated. The photo features need WebAssembly and a successful model download; they hide or fail gracefully otherwise (tested with the model absent).
- Firefox, Safari, devices and a screen reader are team-reported.

### Measurement gaps

- No accuracy measurement of the model on real photos; thresholds 0.35 / 0.25 / 0.40 were never tuned (EVAL-019).
- No time or memory measurement of the first model load (about 154 MB plus a 26.86 MB wasm asset).
- No load or performance test; no accessibility audit beyond keyboard and focus checks in the browser tests.
- No user data.

## 5. Deployment and Operational Readiness

**Actual deployment status: deployed and verified at smoke level; Production runs `e8afed4` with the ordering switches off.** This evaluator corroborated it on 2026-12-02T04:07Z:
- **Latest Production deployment:** `8212262423` for `e8afed4` (2026-12-02T00:02:01Z). `origin/main` is still `e8afed4`; `origin/dev` is `70c101a`.
- **Checks on `e8afed4`:** `build-and-test` and `smoke` succeeded.
- **Client served:** `index-z5Mpbjwl.js` and `index-lyHl6AeS.css`, the names P08 recorded for the rebuild of `e8afed4`.
- **Smoke test run by this evaluation:** 8 passed, 0 failed, 3 skipped.
- **Ordering:** `/api/owner/orders`, `/api/provider/orders` and `/api/products/x/order-context` answer 404 `NOT_FOUND`; `/api/session` returns `features: []`. With the switches on they would answer 401 without a session.
- **Team statement:** «ya está desplegada con las funcionalidades» (2026-12-02). **Not confirmed**: nothing newer than `e8afed4` exists on `main` or in the deployments API. If a release was made somewhere else, this evaluation cannot see it.

**Automation and reproducibility:**
- **CI:** install, database guard, build, project suite, browser E2E and QA suite (QA browser suites are not in CI).
- **Smoke:** runs on every Production deployment; it now includes SMOKE-10 and SMOKE-11 (`SMOKE_EXPECT_ORDERING=1`), so it will be red until the ordering switches are on.
- **History:** the push `a34ac5b` to `main` had a failed CI run and still became a Production deployment (the post-deploy smoke passed); `e8afed4` is green. This shows that a failing commit is not blocked (EVAL-007).
- **Reproducibility:** build and tests re-run clean on this machine; P08 reproduced the served client by a clean rebuild.
- **Setup commands:** re-executed by P09, including migrations `001` to `003` on a fresh database. The Docker demo was not executed.

**Outstanding prerequisites for ordering to be live:**
1. merge the repository state to `main` (the P07.3 fixes, the lockfile, the removal of the startup lock);
2. **only then** set `FEATURES=stock,orders,order_status,order_cancel_owner,order_cancel_provider` in Vercel;
3. redeploy, then run the smoke test with `SMOKE_EXPECT_ORDERING=1` and `APP_ORIGIN` (11 of 11).

Also open: migration `003` applied on Neon (team-reported), a record of the manual checks, one rollback (EVAL-011), and the required check on `main` (EVAL-007).

A deployment that passes its smoke test is not production readiness for real users, and is not presented as such.

## 6. Documentation and Traceability

- **Completeness and accuracy:**
  - P09 3.0 is `READY_WITH_ASSUMPTIONS`; its validation is `PASS_WITH_WARNINGS`; the documents were committed in `70c101a`.
  - The documentation describes the repository and states plainly that ordering is off in Production. The validator re-read Production and the notes were accurate; this evaluation's re-read agrees.
  - Every setup and test command except the Docker demo was executed by P09.
- **Traceability:**
  - **Requirements:** capabilities map to P01-MVP IDs, stories and acceptance criteria; P07 maps all 44 in-scope iteration-3 criteria to tests.
  - **Defects:** DEF-201 to DEF-204 trace to stories, fixes and regression tests.
  - **Deployment:** traces to ADRs, PRIOR-013 and evidence.
- **Inconsistencies between artifacts:**
  - The requirement text of EPIC-001 (sign-in chooses the account type) conflicts with UX_SPEC_V4, API_SPEC_V2 and the code (P09-DISC-201; documented, optional to align).
  - P07's summary calls iteration-3 features «not deployed» and the switches «locked»; P08 later released the photo features and removed the lock (P09-DISC-204, historical, left unedited).
  - The «already deployed» team statement conflicts with the observed state (P09-DISC-202, P08 VAL-202).
  - `FRONTEND_AUDIT.md` (2026-11-19) predates later changes and was not refreshed.
  - The P06 index lists US-028 as `READY_FOR_VALIDATION` although its validation is `PASS_WITH_WARNINGS` (minor, outside P09).

## 7. Success Criteria and Outcome Assessment

There are 15 approved criteria: P01-SUCCESS-001 to -008 (V4), -009 to -011 (V5) and -012 to -015 (V6). The original targets are unchanged. The «Production» column shows what users get today.

| ID | Criterion (short) | Evidence | Repository | Production |
|---|---|---|---|---|
| P01-SUCCESS-001 | Owner signs up with a pet, then adds, edits, removes pets | TEST-PET-*, E2E-001/002 | MET | MET |
| P01-SUCCESS-002 | Provider signs up, completes profile and hours, publishes and updates services and products | TEST-CM-*, E2E-020 | MET | MET |
| P01-SUCCESS-003 | Search across Bogotá, species filter, provider details | search tests; E2E-030/032 | MET | MET |
| P01-SUCCESS-004 | Book a 1-hour slot within hours; address for home visits | booking tests | MET (API level; see -007) | MET |
| P01-SUCCESS-005 | Both roles create an account and sign in to their own interface | identity tests; sign-in specs | MET | MET |
| P01-SUCCESS-006 | Either party cancels or reschedules; the provider sees its appointments | TEST-CH-*, E2E-010/011/012 | MET | MET |
| P01-SUCCESS-007 | From need to a booked appointment without outside channels | Each step tested; no recorded single walk-through; team-reported manual check | PARTIALLY_MET | PARTIALLY_MET |
| P01-SUCCESS-008 | Order a product to an address; the provider sees the order | 21 criteria; API, DB and browser tests (20 browser) | **MET** | **NOT_MET** (switches off) |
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
| Production | 7 | 7 | 1 | 0 | 15 |

The «partially met» criteria are not failures. The behavior is verified, but the part that needs a real user, a real voice or the real model rests only on team statements. P01-SUCCESS-008 is the only one that differs by a release step.

**By category:**
- **Demonstrated outcomes:** PARTIALLY_VERIFIED. As above.
- **Operational outcomes:** PARTIALLY_VERIFIED. Production is deployed, CI green, smoke green at 8 of 8 run checks; no uptime, latency, error-rate or model-load data.
- **User and business outcomes:** DATA_UNAVAILABLE. After launch one would collect: orders placed and completed, share of searches by photo versus typed and voice, how often the photo suggestion is accepted or edited, fallback rate when the model cannot load, and returning users.

## 8. Risks and Prioritized Recommendations

**New and open findings:**

| Finding ID | Description | Priority | Evidence / gap | Expected benefit | Suggested next action | Related |
|---|---|---|---|---|---|---|
| EVAL-018 | Ordering is not available in Production: the five switches are off and the decided PRIOR-013 is not applied. The team said it was deployed; the observation says otherwise | HIGH | `p10_iter3_live_checks.txt` (404, `features: []`, `main` = `e8afed4`); P08 VAL-201, VAL-202; P09-DISC-202 | Users can order, as the iteration intends; closes P01-SUCCESS-008 in Production | Follow P08 §8.4 in this order: merge to `main`, set `FEATURES`, redeploy; smoke with `SMOKE_EXPECT_ORDERING=1`; re-run P08 to P10. If it was released elsewhere, record where | US-027 to US-033, P01-MVP-009/018, PRIOR-013 |
| EVAL-012 | (re-scoped) Production is `e8afed4`, not the verified repository: five code files (the DEF-201 to DEF-204 fixes and the cancel-dialog focus fix), `config.js` with the old startup lock, and the lockfile | MEDIUM (reduced from HIGH: the iteration-2 differences are gone) | P08 §9, VAL-202; `git diff e8afed4 HEAD` | Users get the verified build | Same release as EVAL-018 | DEF-201 to DEF-204, US-031 |
| EVAL-013 | (re-scoped) The Production lockfile has three advisories published after 2026-11-29: cross-spawn critical (not used by the running server), react-router and react-router-dom high (client-only use). The body-parser and qs advisories are resolved there | MEDIUM (reduced) | `p08_iter3_npm_audit.txt`; the versions in `e8afed4:package-lock.json` read by this evaluation; repository lockfile 0 | Removes known advisories from the deployed dependencies | Release the lockfile with EVAL-018; re-run the audit after every dependency change | P08-RISK-010, VAL-203 |
| EVAL-007 | CI is not a required check on `main` (`required_status_checks.enforcement_level: off`); Vercel deploys in parallel. Evidence that it matters: `a34ac5b` failed CI and reached Production | MEDIUM | GitHub branch API; run list; `p10_iter3_live_checks.txt`. The team said not to worry about CI | A failing commit could not reach Production | Repository admin requires `build-and-test` on `main`; or record the team's acceptance of the risk | P08-RISK-002 |
| EVAL-014 | (extended) Real model on real photos, devices and browsers, the screen reader, the model download on the hosted site, migration `003` on Neon, the value of `FEATURES`, and the «deployed» statement exist only as team statements | MEDIUM | P07 §12; P08-LIMIT; P09 verification log | Turns attestations into evidence; needed to call P01-SUCCESS-009, -010, -012, -013 fully met | A dated record (browser and version, device, photos used, steps, result); `npm run migrate:status` output from Neon; the Vercel `FEATURES` value | P01-RISK-015, P01-RISK-017 to -021 |
| EVAL-019 | (new) Real recognition quality and cost are unmeasured: no accuracy figure, thresholds never tuned, no first-load time or memory for a 154 MB model and a 26.86 MB wasm asset | MEDIUM | `docs/KNOWN_LIMITATIONS.md`; P07 §8; P08 §9 | Evidence for the quality of photo search and for mobile users on slow connections | A small labeled set of real photos and a recorded run of the real model; time the first load on a throttled connection | NFR-010, P02-ASM-025, US-043 to US-046 |
| EVAL-008 | No automated booking click-through and no recorded end-to-end walk from need to appointment | LOW | Browser specs create appointments through the API | Closes P01-SUCCESS-007 | One browser test: search → profile → book → «Mis citas» | P01-SUCCESS-007, US-019 |
| EVAL-015 | The QA browser suites (22 and 41) are not in CI; the smoke test checks ordering only when told to | LOW (partly addressed: SMOKE-10 and SMOKE-11 exist) | `ci.yml`; P08 | Regression safety on every change | Add a CI step for the QA browser configs | — |
| EVAL-016 | Known assistant limits: dotted names («Dr. Huesos»); «Escuchar» wording differs from the UX templates | LOW | US-016 V2 W-01; P07 INFO-104, -105 | Better answers for real provider names | Keep periods inside names; align the templates or amend UX | BR-052, US-042 |
| EVAL-011 | Rollback never exercised; migrations have no down step | LOW | `DEPLOYMENT.md` §10 | Confidence to recover; matters more now that the startup lock makes a rollback with `FEATURES` set unsafe | Exercise one Vercel rollback before the ordering release | — |
| EVAL-017 | The Docker demo stack was never executed by the pipeline, and `FRONTEND_AUDIT.md` is stale | LOW | P09 GAP-202, LIMIT-201 | Trustworthy demo instructions | Run the stack once and record it; date or refresh the audit | — |
| EVAL-020 | (new) The first use of a photo feature depends on a third party (Hugging Face Hub); Production sends no Content-Security-Policy | LOW | P08 headers check; `recognizer.js` | Resilience when the hub is slow or unavailable; narrower attack surface | Decide whether to host the model, and add a CSP that allows the hub; keep the typed fallback | ADR-023, P05-RISK-027 to -031 |
| EVAL-006 | No real-user or business data | LOW | — | Evidence of value | Collect the metrics listed in §7 after launch | — |

**Findings resolved or closed since issue 3:**

| Finding ID | Resolution |
|---|---|
| EVAL-002 | Ordering. Closed in issue 3 as deferred; **now implemented** (US-027 to US-033). Its Production side is EVAL-018 |
| EVAL-013 (old) | body-parser and qs advisories: **resolved** in Production (`2.4.0`, `6.17.1`). New advisories are tracked by the re-scoped EVAL-013 |
| EVAL-012 (old) | Production four weeks behind `dev`: **mostly resolved** by `e8afed4`. The remainder is the re-scoped EVAL-012 |
| EVAL-001, EVAL-003, EVAL-004, EVAL-005, EVAL-009, EVAL-010 | Resolved in earlier issues |

## 9. Next Evaluation Steps

Evidence that would resolve the remaining uncertainty:
1. After the release in §5:
   - the Production deployment record for the new commit;
   - the post-deploy smoke at 11 of 11 with `SMOKE_EXPECT_ORDERING=1`;
   - `/api/session` listing the five features;
   - the current QA suite and the browser suites passing against the deployed commit;
   - `npm audit --omit=dev` at 0 on the deployed lockfile.
2. A dated record of the manual tests: the real model on a labeled set of photos, devices and browsers, the screen reader, the hosted model download, `migrate:status` from Neon.
3. The required check on `main`, or an explicit acceptance.
4. One automated booking click-through.
5. After real use: the usage metrics in §7.

**Conditions for reassessment:** EVAL-018 closed by a verified release (and EVAL-012 and EVAL-013 with it). On that evidence the verdict is expected to move to `READY_FOR_NEXT_STAGE`, unless the release reveals a problem.

## 10. Final Verdict

**Final verdict: NEEDS_ITERATION**

**Justification:**
- **Since issue 3:** iteration 3 met its approved scope in the repository. Ordering came back and is verified end to end; the photo features exist, are tested and keep photos on the device; 813 automated tests pass (736 re-run here); there is no open BLOCKER or CRITICAL defect; the iteration-2 vulnerability and most of the repository-to-Production gap are closed.
- **What holds the verdict now:** the delivery state. The iteration's core feature, ordering, is not available to users, although the team decided to turn it on and reported it done. Production also lacks five code files and the lockfile fix, and it carries a startup lock that makes the release order critical. These are one finding of HIGH priority (EVAL-018) and two of MEDIUM priority (EVAL-012, EVAL-013) that the same release closes.
- **Why not `BLOCKED`:** there is no BLOCKER or CRITICAL defect, P07 to P09 are `PASS_WITH_WARNINGS`, and the evaluation could be completed.
- **Why not `READY_FOR_NEXT_STAGE`:** that would present ordering as delivered when users cannot order, and would accept an unverified statement over an observation.

This verdict does not say the project failed. It says the work is done and well verified in the repository, and that one release, in a stated order and with no new development and no migration, separates it from a delivered state that matches its evidence. It makes no claim about the quality of the real model, adoption or business value.

## 11. Incomplete evaluation tasks

- Signed-in verification of Production by the evaluator; no account was created on the production database.
- Re-running the three browser suites; they were run by P08 and P09 on the same code.
- Inspection of the Vercel and Neon dashboards: `FEATURES`, migration `003`, rollback.
- Running the real model; the team reports it, with no record.
- User and business outcome assessment. No data exists.

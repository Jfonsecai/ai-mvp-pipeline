# Documentation Report

## 1. Document Metadata

- **Version:** 4.0 (iteration 3, re-run after the release, 2026-12-02). Version 3.0 (iteration 3, before the release, 2026-12-01) is kept unchanged as `DOCUMENTATION_REPORT_V3.md`; version 2.0 (iteration 2) as `DOCUMENTATION_REPORT_V2.md`; version 1.2 as `DOCUMENTATION_REPORT_V1.md`.
- **Stage:** P09 — Documentation
- **Status:** READY_WITH_ASSUMPTIONS
- **Generated From:**
  - repository source and configuration (`dev`);
  - artifacts P00–P08 of the three iterations;
  - their validation reports;
  - executions made by this stage on 2026-12-02 (`evidence/p09_iter3r_*.txt`), and the P08 re-run of the same day against Production (`artifacts/08_deployment/evidence/p08_iter3_release_*`).
- **Validation Dependency:** every upstream stage is `PASS_WITH_WARNINGS` or better; none is `FAIL` or `BLOCKED`:
  - P00 `CONTEXT_VALIDATION_V2.md` (no iteration-3 context validation exists; the context was not changed for iteration 3: UNKNOWN, no evidence of invalidity);
  - P01 `PRODUCT_VISION_VALIDATION_V4.md`;
  - P02 `REQUIREMENTS_VALIDATION_V5.md`;
  - P03 `PRIORITIZATION_VALIDATION_V4.md`;
  - P04 `UX_SPEC_VALIDATION_V5.md`;
  - P05 `ARCHITECTURE_VALIDATION_V5.md`;
  - P06: the 11 iteration-3 story validations in `IMPLEMENTATION_INDEX.md` (all `PASS_WITH_WARNINGS`);
  - P07 `TEST_ANALYSIS_REPORT_V3.md`, round 3;
  - P08 `DEPLOYMENT_VALIDATION_V5.md` (re-run after the release, `PASS_WITH_WARNINGS`).
- **Implementation Reference:**
  - **Documented code:** `dev` at `c3df8ec`. Its code and configuration are identical to the deployed commit `4088139` (`git diff` outside `artifacts/`, `docs/` and `README.md` is empty); the differences are documents and artifacts only.
  - **Production:** runs `4088139` (`main`, pull request #32, deployed 2026-12-02T06:39Z) **with the five ordering switches on**. The documentation and Production describe the same code.

## 2. Documentation Summary

Spanish documentation, in the language of the project's documentation, for three groups of readers:
- developers who did not take part in the project;
- the evaluators of the course;
- users of the two roles (pet owner and provider).

**What this re-run changed (version 3.0 to 4.0).**
- **Production state.** README, setup, limitations, coverage, API, architecture, frontend and the user guide said that ordering was «apagado en producción» and that the activation was decided but not applied. P08 re-read Production on 2026-12-02: it runs `4088139`, `/api/session` lists the five switches, the ordering routes answer 401, and the smoke test passes 11 of 11. The documents now say so, and they say what was **not** verified on the hosted site (a signed-in order, the model download).
- **«Production versus repository».** The long list of differences (five code files, the lockfile, the order of the release) is gone: both are the same code. The section now lists the open points: a merge that produced no deployment (`9bada51`), CI finishing after the deployment, and the unverified items.
- **`FEATURES` default.** The documents describe the production default (unset = five on; a list = those; empty = none), and the rollback hazard of the old code.
- **A stale sentence found in the README.** It still said that sign-in chooses the account type. The code has no selector (since migration `003`); the README was corrected (P09-DISC-208).
- **Tests re-run by this stage**, including the two QA browser suites that version 3.0 cited from P08.
- No document was invented. `docs/FRONTEND_AUDIT.md` (an audit of 2026-11-19) was not changed.

## 3. Documentation Inventory

| ID | File | Purpose | Primary Sources | Status |
|---|---|---|---|---|
| P09-DOC-001 | `README.md` | Entry point | `package.json`, `client/package.json`, P01–P08 | COMPLETE |
| P09-DOC-002 | `docs/SETUP.md` | Install, configure, run, migrate, deploy, activate ordering | `package.json`, `.env.example`, `scripts/`, `vercel.json`, P08 | COMPLETE |
| P09-DOC-003 | `docs/ARCHITECTURE.md` | Structure as built, including `ordering/` and `client/src/photo/` | `src/`, `client/src/`, `compose.yaml`, ARCHITECTURE_V3–V5 | COMPLETE |
| P09-DOC-004 | `docs/API.md` | 43 routes and the switch behavior | `src/modules/*`, `src/http/middleware.js` | COMPLETE |
| P09-DOC-005 | `docs/DATA_MODEL.md` | Tables, migrations `001`–`003` | `migrations/`, `src/modules/ordering/ordering.js` | COMPLETE |
| P09-DOC-006 | `docs/USER_GUIDE.md` | Both roles, photo and ordering flows | `client/src/App.jsx`, `client/src/pages/`, `client/src/photo/` | COMPLETE |
| P09-DOC-007 | `docs/TESTING.md` | Suites, commands, results | `package.json`, test directories, P07, P08, this stage's runs | COMPLETE |
| P09-DOC-008 | `docs/REQUIREMENTS_COVERAGE.md` | 16 capabilities with status and evidence | P01–P07, code | COMPLETE |
| P09-DOC-009 | `docs/KNOWN_LIMITATIONS.md` | Limits, production state, photo caveats | P01, P07, P08, code | COMPLETE |
| P09-DOC-010 | `docs/FRONTEND.md` | Screens and routes (additional, kept from earlier rounds) | `client/src/App.jsx`, `client/src/pages/` | COMPLETE |
| P09-DOC-011 | `docs/DEMO_DATA.md` | Local Docker demo (additional) | `compose.yaml`, `scripts/seed-demo.js` | PARTIAL (compose not run in this stage: P09-LIMIT-201) |
| P09-DOC-012 | `docs/FRONTEND_AUDIT.md` | Frontend audit of 2026-11-19 (additional, not changed in this stage) | — | NOT_APPLICABLE to this iteration's changes; historical |

## 4. Implementation Evidence Summary

| Area | Evidence Examined | Notes |
|---|---|---|
| Stack | `package.json`, `client/package.json`, `package-lock.json`, `vercel.json`, `compose.yaml`, `Dockerfile` | Node 22, Express 5, `pg`, `argon2`; React 19, React Router 7, Vite; `@huggingface/transformers` 4.3.2 (client); Playwright; Vercel + Neon |
| Scripts | `package.json` `scripts` | `dev:api`, `dev:client`, `build`, `test`, `test:e2e`, `migrate`, `migrate:status`; all exist and the last five were run |
| API | every `router.*` call under `src/` | 43 routes, 7 in `ordering/ordering.js`, availability in `catalog/offerings.js`; feature guards read from `guard({ feature })` |
| Switches | `src/shared/enums.js`, `features.js`, `config.js`, `src/http/middleware.js`, `/api/session` response; API started in production mode with `FEATURES` unset, empty and a list | Five names; unknown name stops start-up; no production lock any more; in production an unset `FEATURES` = five on, empty = none |
| Data | `migrations/001`–`003`, schema created by `npm run migrate` on a scratch database | 8 product tables + `schema_migration`; `removed_at`; `account_email_uq` |
| Client | `client/src/App.jsx`, `pages/`, `photo/`, `orders/`, `design-system/` | 29 `<Route>` elements in `App.jsx` (27 screens plus `/not-found` and the catch-all); photo module and ordering screens |
| Photo | `recognizer.js`, `labels.js`, `usePhotoRecognition.js`, `PhotoBreedField.jsx`, `OwnerPhotoCheck.jsx`, `OwnerSearch.jsx` | Model id, limits (10 MB, 512 px), thresholds, messages |
| Tests | `tests/`, `tests/e2e/`, `artifacts/07_qa/test_suites/`, run results | Section 6 |
| Deployment | P08 `DEPLOYMENT.md` v5.0 and evidence; live re-read on 2026-12-02 (07:07Z and 07:14Z by P08, again by this stage) | Production `4088139`; ordering on; smoke 11/11 |
| Artifacts | `artifacts/00`–`08` with their validation reports | P09 does not modify them |

## 5. Capability Coverage

| ID | Capability | Source | Implementation Status | Evidence | Documented In |
|---|---|---|---|---|---|
| P09-COV-001 to -013 | The thirteen iteration 1 and 2 capabilities | P01-MVP-001 to -014 (P01-MVP-004 retired) | IMPLEMENTED (unchanged; -005 with the sign-in correction) | See `docs/REQUIREMENTS_COVERAGE.md`; 414 + 322 tests re-run, 14 browser tests re-run | README, coverage, guide |
| P09-COV-008 | Product ordering and availability | P01-MVP-009, P01-MVP-018; US-027 to US-033 | IMPLEMENTED, behind five switches; **on in Production** (switches and guards observed; a signed-in order was not run on the hosted site) | `src/modules/ordering/ordering.js`, `catalog/offerings.js`, client pages, tests, P07 round 3 | README, API, guide, limitations |
| P09-COV-014 | Search by photo (products, pet food) | P01-MVP-015; US-044, US-045 | IMPLEMENTED (browser and model dependent) | `OwnerSearch.jsx`, `recognizer.js`, `labels.js`, `tests/photo-search.test.js`, QA photo tests (simulated model) | README, guide, limitations |
| P09-COV-015 | Breed suggestion from a photo | P01-MVP-016; US-043 | IMPLEMENTED (browser and model dependent) | `PhotoBreedField.jsx`, `OwnerPets.jsx`, `OwnerSignUp.jsx` | same |
| P09-COV-016 | Visible-issue check, minimal | P01-MVP-017; US-046 | IMPLEMENTED (indicative, non-diagnostic) | `OwnerPhotoCheck.jsx`, `labels.js` | same |

No iteration-3 capability is NOT_IMPLEMENTED. Nine acceptance criteria depend on the real model (AC-161, 163, 167, 169, 173, 174, 175, 177, 181): status for them is **UNVERIFIED by execution**, because the automated tests use a scripted classifier and the real-model result is team-reported.

## 6. Verification Log

| ID | Statement or Instruction | Location | Method | Level | Result |
|---|---|---|---|---|---|
| P09-VERIFY-201 | `npm run migrate:status` / `npm run migrate` on a new database apply `001`–`003`; a second run applies nothing | SETUP, DATA_MODEL, README | Run on a scratch database (`p09_iter3r_checks.txt`) | VERIFIED_BY_EXECUTION | PASS |
| P09-VERIFY-202 | The migrator refuses to run when `VERCEL` is set | SETUP, DATA_MODEL | Run with `VERCEL=1` | VERIFIED_BY_EXECUTION | PASS |
| P09-VERIFY-203 | The migrated schema has 8 product tables + `schema_migration`, `removed_at` on `pet` and `offering`, `account_email_uq`, and the `product_order` columns | DATA_MODEL | Catalog queries on the scratch database | VERIFIED_BY_EXECUTION | PASS |
| P09-VERIFY-204 | `npm run build` succeeds and emits a 26,86 MB wasm asset | SETUP, README, LIMITATIONS | Run with `NODE_ENV` unset (`p09_iter3r_build.txt`) | VERIFIED_BY_EXECUTION | PASS |
| P09-VERIFY-205 | `npm test`: 414 of 414 | README, TESTING, COVERAGE | Run (`p09_iter3r_npm_test.txt`) | VERIFIED_BY_EXECUTION | PASS |
| P09-VERIFY-206 | QA node suite: 322 of 322 | same | Run (`p09_iter3r_qa_node.txt`) | VERIFIED_BY_EXECUTION | PASS |
| P09-VERIFY-207 | `npm run test:e2e`: 14 of 14 | same | Run (`p09_iter3r_project_playwright.txt`) | VERIFIED_BY_EXECUTION | PASS |
| P09-VERIFY-208 | QA browser suites 22 of 22 and 41 of 41 | TESTING, README | **Run by this stage** (`p09_iter3r_qa_browser_iteration2.txt`, `_iteration3.txt`) | VERIFIED_BY_EXECUTION | PASS |
| P09-VERIFY-209 | API in production mode with `FEATURES` **unset** answers `/api/health` 200, `/api/health/db` 200, `/api/session` lists the five features and `/api/owner/orders` answers 401; with `FEATURES=` empty the list is empty and the route answers 404; with `FEATURES=orders,stock` the list is those two | SETUP, API, README, LIMITATIONS | Run on port 3311 against a scratch database | VERIFIED_BY_EXECUTION | PASS |
| P09-VERIFY-210 | 43 registered routes; ordering routes and guards | API | Inspection of every `router.*` call | VERIFIED_BY_INSPECTION | PASS |
| P09-VERIFY-211 | Guard order: feature (404), session (401), role (404) | API, DEPLOYMENT | Inspection of `middleware.js`; P08 SMOKE-10/11 on both states | VERIFIED_BY_INSPECTION and EXECUTION | PASS |
| P09-VERIFY-212 | Sign-in has no account-type selector and the API takes email and password only | USER_GUIDE, FRONTEND, **README (corrected in this run)** | `SignIn.jsx` (only the demo shortcut buttons exist), `sign-up.js`, API_SPEC_V2 `SignInRequest` | VERIFIED_BY_INSPECTION | PASS |
| P09-VERIFY-213 | Photo limits and constants: JPEG/PNG/WebP, 10 MB, 512 px, model id, thresholds 0.35/0.25/0.40 | ARCHITECTURE, LIMITATIONS, FRONTEND | `recognizer.js`, `labels.js` | VERIFIED_BY_INSPECTION | PASS |
| P09-VERIFY-214 | Screen routes, nav items and button texts of the guide (including «Hacer pedido», «Cancelar pedido», «Marcar como despachado», «Revisar una foto» and its three results) | USER_GUIDE, FRONTEND | `App.jsx`, `pages/`, `photo/` | VERIFIED_BY_INSPECTION | PASS |
| P09-VERIFY-215 | Production = `4088139`; client identical to a clean rebuild (SHA-256); ordering routes 401; `/api/session` lists the five features; smoke 11/11 | README, LIMITATIONS, SETUP, ARCHITECTURE, API, GUIDE, COVERAGE | GitHub API and HTTP read by this stage on 2026-12-02 (`p09_iter3r_production_reread.txt`); P08 evidence (`p08_iter3_release_*`) | VERIFIED_BY_EXECUTION | PASS |
| P09-VERIFY-216 | Production and the repository have the same code and configuration | README, LIMITATIONS, ARCHITECTURE | `git diff --stat 4088139 HEAD` outside `artifacts/`, `docs/` and `README.md` is empty (`p09_iter3r_checks.txt`) | VERIFIED_BY_EXECUTION | PASS |
| P09-VERIFY-217 | Production sends no CSP | ARCHITECTURE, LIMITATIONS | Response headers (P08 evidence; re-read) | VERIFIED_BY_EXECUTION | PASS |
| P09-VERIFY-218 | Docker Compose demo runs with the five switches | DEMO_DATA | Not run (would download images); file parsed and read | UNVERIFIED (marked in DEMO_DATA) | NOT RUN |
| P09-VERIFY-219 | Real-model quality, devices, browsers, screen reader, model download on the hosted site, migration `003` on Neon, `FEATURES` in Vercel, empty `FEATURES` accepted by Vercel | LIMITATIONS, README, COVERAGE | Team statements | UNVERIFIED (marked as team-reported) | NOT VERIFIED |
| P09-VERIFY-220 | «Production already deployed with the ordering features» (team statement 2026-12-02) | LIMITATIONS, README, SETUP | Re-read of GitHub and Production after pull request #32 | Confirmed by the observation (it was not true when first checked, at 03:22Z, and became true at 06:39Z) | CONFIRMED; documented as applied |
| P09-VERIFY-221 | A merge to `main` can produce no deployment (`9bada51`) | README, SETUP, LIMITATIONS | GitHub deployments API (`deployments?sha=…` returns `[]`), P08 | VERIFIED_BY_EXECUTION | PASS (cause unknown, stated) |
| P09-VERIFY-222 | A signed-in order, the model download and the model's accuracy on the hosted site | README, USER_GUIDE, LIMITATIONS | Not run (would write to the production database; downloads ~154 MB) | UNVERIFIED (stated as not tested) | NOT RUN |

## 7. Discrepancies

Earlier discrepancies: iteration 1 (`DOCUMENTATION_REPORT_V1.md`) and iteration 2 (`DOCUMENTATION_REPORT_V2.md`, DISC-101 to -107). Their status now:
- **DISC-001 / DISC-104 (ordering and its demo seed)** are closed: ordering is back in scope (P01-MVP-018) and implemented; the seed's orders are consistent.
- **DISC-101 (Production older than the documented code)** was replaced by DISC-202, which is now closed: Production runs the documented code.
- **DISC-102, -103, -105, -106** stay as they were, now without the «only on `dev`» qualifier (Production has them). **DISC-003 to -005** are unchanged.

| ID | Type | Description | Artifact Source | Code Evidence | Documentation Treatment | Decision Required |
|---|---|---|---|---|---|---|
| P09-DISC-201 | ARTIFACT_CONFLICT | `REQUIREMENTS_V5.md` EPIC-001 says sign-in chooses the account type. `UX_SPEC_V4.md` (section «Decisión posterior») and `API_SPEC_V2.yaml` (`SignInRequest`: email and password) say there is no selector; the code has none, and migration `003` makes the email unique so the type is inferred | REQUIREMENTS_V5 EPIC-001 vs UX_SPEC_V4, API_SPEC_V2 | `SignIn.jsx`; `sign-up.js` sign-in; `migrations/003_global_account_email.sql` | Documents the code (no selector); coverage row P09-COV-005 | Optional: align the requirement text |
| P09-DISC-202 | DEVIATION (release state) | **CLOSED 2026-12-02.** Version 3.0 recorded that the documented code was not what Production ran (five code files, the lockfile and the ordering switches off) because PRIOR-013 was decided but not applied. After pull request #32 Production runs `4088139`, the same code as the repository, with the five switches on | P08 `DEPLOYMENT.md` v5.0 §1, §9; `DEPLOYMENT_VALIDATION_V5.md` | `git diff 4088139 HEAD` (empty outside documents); `GET /api/session`; `GET /api/owner/orders` → 401 | README, LIMITATIONS, SETUP, API, GUIDE, FRONTEND, ARCHITECTURE and COVERAGE now describe ordering as on in Production | No |
| P09-DISC-203 | DEVIATION | `.env.example` comment about the production default was stale | ARCHITECTURE_V5 §15; PRIORITIZATION_V4 PRIOR-013 | `.env.example`; `src/shared/config.js` | RESOLVED 2026-12-01 and again 2026-12-02: the comment now says unset = five on in production, empty = none | No |
| P09-DISC-204 | ARTIFACT_CONFLICT | `test_execution_summary_v3.json` and P07 §8.5 say iteration-3 features are «not deployed» and the ordering switches «locked off in production». Iteration 3 is in Production with ordering on, and the lock was removed | P07 round 3 `deployment` field vs P08 DEPLOYMENT v5.0 | `git log origin/main`; `src/shared/config.js` | The documentation follows P08 and the code. P07 files are historical and are not edited by P09 | No |
| P09-DISC-205 | UNSPECIFIED_BEHAVIOR | The recognizer writes `[VetCare photo] first model load: N ms` to the browser console and exposes `getPhotoModelLoadDurationMs()` | ARCHITECTURE_V5 (no requirement for it) | `client/src/photo/recognizer.js` | Listed here; not in the user documents | No |
| P09-DISC-206 | DEVIATION (accepted by the team) | The order form does not have the structure of SCR-UX-015 (no «Precio unitario» row, no «Tu pedido» / «Entrega» sections, no address placeholder; back link always «Volver a buscar») | UX_SPEC_V2 SCR-UX-015; P07 OBS-201 | `client/src/pages/OrderProduct.jsx` | USER_GUIDE and FRONTEND describe the real form | No (closed by the team 2026-12-01) |
| P09-DISC-207 | PARTIALLY_IMPLEMENTED (requirement gap) | A tie between the «visible issue» and «healthy» groups yields «No identificamos nada visible»; the requirements define no tie rule | AC-177 to AC-183; P07 OBS-202 | `labels.js` `classifyVisibleCheckPredictions` | KNOWN_LIMITATIONS | No (closed by the team) |
| **P09-DISC-208** | CONTRADICTION inside the documentation (found in this run) | `README.md` still said «inicio de sesión eligiendo el tipo de cuenta». Version 3.0 of this report claimed that the sign-in description had been corrected, but only `USER_GUIDE.md`, `FRONTEND.md` and the coverage table were; the README line was missed | UX_SPEC_V4 «Decisión posterior»; API_SPEC_V2 | `SignIn.jsx` has no selector (only the demo shortcut buttons «Entrar como dueño» / «Entrar como proveedor» in demo mode, which fill the form) | **Corrected in the README** in this run | No |
| **P09-DISC-209** | ARTIFACT_CONFLICT | `ARCHITECTURE_V5.md` §15 and the P08 text of 2026-12-01 say the switches are off in production unless `FEATURES` lists them. Since 2026-12-02 an **unset** `FEATURES` in production means all five on (an empty value means none) | ARCHITECTURE_V5 §15 | `src/shared/config.js` (`env.FEATURES === undefined && nodeEnv === 'production'`) | The documentation follows the code; the artifact is a design record and is not edited by P09 | Optional: record the new default in the architecture |

## 8. Known Limitations

| ID | Limitation | Origin | Documented In |
|---|---|---|---|
| P09-LIMIT-201 | The Docker Compose demo (`compose.yaml` with five switches) was not run in this stage | This stage | DEMO_DATA, SETUP |
| P09-LIMIT-203 | Real-model quality, devices, browsers, screen reader, the model download on the hosted site, migration `003` on Neon and `FEATURES` in Vercel are team-reported or unobserved | P07 §12, P08 | LIMITATIONS, README |
| P09-LIMIT-204 | Ordering is on in Production, but **no signed-in order was run on the hosted site** (it would create an account and an order in the production database). Switches, guards and the deployed client are verified; the flow is verified only in the test suites | P08 | README, LIMITATIONS, USER_GUIDE, COVERAGE |
| P09-LIMIT-205 | No performance measurement of the model download, the wasm load or memory; the model's accuracy was not measured | P07, P08, P10 | LIMITATIONS, README |
| P09-LIMIT-206 | CI does not gate Production (accepted by the team): the deployment of `4088139` was live and smoke-tested about two minutes before CI finished; QA browser suites are not in CI. A merge (`9bada51`) produced no deployment, cause unknown | P08 | LIMITATIONS, TESTING, SETUP |
| P09-LIMIT-207 | Ground truth for the three previous items of iteration 2 (voice, assistant) is unchanged | Reports V1–V2 | LIMITATIONS |

(P09-LIMIT-202 of version 3.0, «QA browser suites not re-run by P09», is closed: this stage re-ran them.)

## 9. Documentation Gaps

| ID | Gap | Reason | Impact |
|---|---|---|---|
| P09-GAP-201 | No instructions to verify the model download on the hosted site | No evidence exists | Low |
| P09-GAP-202 | `docs/FRONTEND_AUDIT.md` is not updated for iteration 3 | Out of this stage's changes; historical audit | Low; the file is labeled by date |
| P09-GAP-203 | Iteration-3 test counts of CI on GitHub are not stated | GitHub job logs are not public | Low; local counts are given |

## 10. Documentation Assumptions

| ID | Assumption | Impact | Validation Needed |
|---|---|---|---|
| P09-ASSUMPTION-201 | The readers are the same as in iteration 2 (developers, evaluators, users of both roles); Spanish remains the language | Language and level of detail | No |
| P09-ASSUMPTION-202 | PRIOR-013 (all five switches on) is the intended production state, taken from the team's decision in P08. It is now **applied and observed** | None left | No |
| P09-ASSUMPTION-203 | The team's statements of 2026-12-01 and 2026-12-02 (real model, devices, screen reader, model download on the hosted site, migration `003`, `FEATURES` in Vercel, empty `FEATURES` accepted by Vercel) are true; they are labeled as team-reported | Not counted as evidence | Record dates, devices and versions; `migrate:status` output |

## 11. Open Questions

| ID | Question | Affected Area | Priority |
|---|---|---|---|
| P09-QUESTION-201 | Was the release done somewhere P09 cannot see? **Answered:** it was done on `vetcare-mvp.vercel.app` with pull request #32 (`4088139`, 2026-12-02 06:39Z) | README, LIMITATIONS, SETUP | Closed |
| P09-QUESTION-202 | Should `.env.example`, REQUIREMENTS_V5 EPIC-001 and ARCHITECTURE_V5 §15 be aligned with the decisions (DISC-201, DISC-209)? | Artifacts | Low |
| P09-QUESTION-203 | Why did the merge of pull request #31 (`9bada51`) produce no Production deployment? Only the Vercel project can answer (P08-RISK-015) | SETUP, LIMITATIONS | Medium |

## 12. Documentation Risks

| ID | Risk | Impact | Mitigation Consideration |
|---|---|---|---|
| P09-RISK-201 | CLOSED. The documents said «off in Production»; they were re-run after the release | — | — |
| P09-RISK-202 | `DEMO_DATA.md` lists demo credentials (`VetCareDemo2026!`) that are in `scripts/seed-demo.js` and `compose.yaml`; they are demo-only values for a local database, kept from earlier rounds | Sensitive-looking content in public docs | The team may remove them; they work only against the local demo seed |
| P09-RISK-203 | CLOSED for the release (no variable has to be set). A new risk remains: if someone defines `FEATURES` in Vercel with a list or an empty value, the documents' «all five on» is no longer true until it is removed | Documentation wrong after a configuration change | Read `GET /api/session`; re-run P09 after a change to the switches |
| P09-RISK-204 | The documents state facts about Production at a point in time (2026-12-02). A later deployment, rollback or kill-switch use makes them stale | Documentation wrong after a change | Re-run P08 and P09 after any Production change |

## 13. Scope Summary

### Documented as Implemented
- Iteration 1 and 2 capabilities (search, booking, appointments, pets, catalog, accounts, provider profile and hours, voice search, assistant, «Escuchar»).
- Photo search (products and food), breed suggestion and the visible-issue check (iteration 3).
- Product ordering and availability (US-027 to US-033), in the repository, the demo and Production (a signed-in flow was not run on the hosted site).

### Documented as Partial
- None by status. Photo functions depend on the browser and the model, whose real behavior on the hosted site is team-reported.

### Documented as Not Implemented
- Nothing from the MVP scope. Out-of-scope exclusions are listed under Future and Out of Scope.

### Future and Out of Scope
- Iteration 1: payments, notifications, reviews, real-time tracking, provider verification, other cities, administration, staff or clinic capacity.
- Iteration 2: voice or assistant actions, generative AI, paid voice, provider voice, storing audio or conversations, other languages, continuous listening.
- Iteration 3: storing or uploading photos, server-side or paid image analysis, medical diagnosis from photos, provider photo features, brand or exact product recognition, species detection replacing the owner's choice.

### Pending Decisions
- None required. Optional: aligning REQUIREMENTS_V5 EPIC-001 (DISC-201) and ARCHITECTURE_V5 §15 (DISC-209). PRIOR-013 is applied (DISC-202 closed).

## 14. Traceability Summary

The documents derive from the repository source, configuration and test runs (ground truth) and from the artifacts P01–P08 for scope and intent. Capability rows cite the P01 identifiers (P01-MVP-001 to -018) and the stories and acceptance criteria of `product_backlog_requirements_v5.json`. Production state comes from P08 evidence (`p08_iter3_release_*`) and a read-only re-read by this stage on 2026-12-02. Team statements are labeled where used. No source code or earlier artifact was modified by this stage.

## 15. Documentation Status

**READY_WITH_ASSUMPTIONS**

- All required documents were produced and every command, path, variable, route and entity was verified by inspection or execution; the suites were re-run on a tree that has the same code as Production.
- Unverified items are marked: the Compose demo, the real-model results, the signed-in order and the model download on the hosted site, and the team-reported checks.
- The documentation says that ordering is **on in Production**, with the evidence of the observation, and says plainly what was not tested there.
- No statement contradicts the implementation. Differences between artifacts and implementation are registered (DISC-201 to -209).

## Generation Metadata

Generated by:
P09 — Documentation Prompt

Prompt Version:
1.0

Status:
READY_WITH_ASSUMPTIONS

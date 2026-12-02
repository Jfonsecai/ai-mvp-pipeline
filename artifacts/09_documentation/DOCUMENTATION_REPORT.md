# Documentation Report

## 1. Document Metadata

- **Version:** 3.0 (iteration 3, 2026-12-01). Version 2.0 (iteration 2, 2026-11-30) is kept unchanged as `DOCUMENTATION_REPORT_V2.md`; version 1.2 as `DOCUMENTATION_REPORT_V1.md`.
- **Stage:** P09 — Documentation
- **Status:** READY_WITH_ASSUMPTIONS
- **Generated From:**
  - repository source and configuration (`dev`);
  - artifacts P00–P08 of the three iterations;
  - their validation reports;
  - executions made by this stage on 2026-12-01 (`evidence/p09_iter3_*.txt`) and, for the two QA browser suites, the P08 executions of the same day on the same code.
- **Validation Dependency:** every upstream stage is `PASS_WITH_WARNINGS` or better; none is `FAIL` or `BLOCKED`:
  - P00 `CONTEXT_VALIDATION_V2.md` (no iteration-3 context validation exists; the context was not changed for iteration 3: UNKNOWN, no evidence of invalidity);
  - P01 `PRODUCT_VISION_VALIDATION_V4.md`;
  - P02 `REQUIREMENTS_VALIDATION_V5.md`;
  - P03 `PRIORITIZATION_VALIDATION_V4.md`;
  - P04 `UX_SPEC_VALIDATION_V5.md`;
  - P05 `ARCHITECTURE_VALIDATION_V5.md`;
  - P06: the 11 iteration-3 story validations in `IMPLEMENTATION_INDEX.md` (all `PASS_WITH_WARNINGS`);
  - P07 `TEST_ANALYSIS_REPORT_V3.md`, round 3;
  - P08 `DEPLOYMENT_VALIDATION_V4.md` (with its addendum of 2026-12-02).
- **Implementation Reference:**
  - **Documented code:** `dev` at `fa9bc71` ("P07 and P08 third iteration"; includes the P07.3 fixes and the P08 code changes), plus this stage's and P08's uncommitted documentation changes.
  - **Production:** runs `e8afed4` (`main`, deployed 2026-12-02T00:02Z), with the ordering switches off. The documentation states each difference.

## 2. Documentation Summary

Spanish documentation, in the language of the project's documentation, for three groups of readers:
- developers who did not take part in the project;
- the evaluators of the course;
- users of the two roles (pet owner and provider).

**What iteration 3 changed:**
- README, coverage, user guide, frontend, architecture, API, data model, setup, testing and limitations now include the photo features (US-043 to US-046) and the ordering flow (US-027 to US-033), and the three migrations.
- The "Production versus repository" section was rewritten: Production now runs iteration 3 (`e8afed4`), so the long list of iteration-2 differences no longer applies. The remaining differences are five code files, the lockfile and, above all, the **ordering switches, which are off**.
- The sign-in description was corrected: there is no account-type selector since migration `003` (it was described in the iteration-2 documents).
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
| Switches | `src/shared/enums.js`, `features.js`, `config.js`, `src/http/middleware.js`, `/api/session` response | Five names; unknown name stops start-up; no production lock any more |
| Data | `migrations/001`–`003`, schema created by `npm run migrate` on a scratch database | 8 product tables + `schema_migration`; `removed_at`; `account_email_uq` |
| Client | `client/src/App.jsx`, `pages/`, `photo/`, `orders/`, `design-system/` | 29 `<Route>` elements in `App.jsx` (27 screens plus `/not-found` and the catch-all); photo module and ordering screens |
| Photo | `recognizer.js`, `labels.js`, `usePhotoRecognition.js`, `PhotoBreedField.jsx`, `OwnerPhotoCheck.jsx`, `OwnerSearch.jsx` | Model id, limits (10 MB, 512 px), thresholds, messages |
| Tests | `tests/`, `tests/e2e/`, `artifacts/07_qa/test_suites/`, run results | Section 6 |
| Deployment | P08 `DEPLOYMENT.md` v4.0 and evidence; live re-read on 2026-12-02 03:22Z | Production state; ordering off |
| Artifacts | `artifacts/00`–`08` with their validation reports | P09 does not modify them |

## 5. Capability Coverage

| ID | Capability | Source | Implementation Status | Evidence | Documented In |
|---|---|---|---|---|---|
| P09-COV-001 to -013 | The thirteen iteration 1 and 2 capabilities | P01-MVP-001 to -014 (P01-MVP-004 retired) | IMPLEMENTED (unchanged; -005 with the sign-in correction) | See `docs/REQUIREMENTS_COVERAGE.md`; 414 + 322 tests re-run, 14 browser tests re-run | README, coverage, guide |
| P09-COV-008 | Product ordering and availability | P01-MVP-009, P01-MVP-018; US-027 to US-033 | IMPLEMENTED in the repository, behind five switches; **off in Production** | `src/modules/ordering/ordering.js`, `catalog/offerings.js`, client pages, tests, P07 round 3 | README, API, guide, limitations |
| P09-COV-014 | Search by photo (products, pet food) | P01-MVP-015; US-044, US-045 | IMPLEMENTED (browser and model dependent) | `OwnerSearch.jsx`, `recognizer.js`, `labels.js`, `tests/photo-search.test.js`, QA photo tests (simulated model) | README, guide, limitations |
| P09-COV-015 | Breed suggestion from a photo | P01-MVP-016; US-043 | IMPLEMENTED (browser and model dependent) | `PhotoBreedField.jsx`, `OwnerPets.jsx`, `OwnerSignUp.jsx` | same |
| P09-COV-016 | Visible-issue check, minimal | P01-MVP-017; US-046 | IMPLEMENTED (indicative, non-diagnostic) | `OwnerPhotoCheck.jsx`, `labels.js` | same |

No iteration-3 capability is NOT_IMPLEMENTED. Nine acceptance criteria depend on the real model (AC-161, 163, 167, 169, 173, 174, 175, 177, 181): status for them is **UNVERIFIED by execution**, because the automated tests use a scripted classifier and the real-model result is team-reported.

## 6. Verification Log

| ID | Statement or Instruction | Location | Method | Level | Result |
|---|---|---|---|---|---|
| P09-VERIFY-201 | `npm run migrate:status` / `npm run migrate` on a new database apply `001`–`003`; a second run applies nothing | SETUP, DATA_MODEL, README | Run on a scratch database (`p09_iter3_checks.txt`) | VERIFIED_BY_EXECUTION | PASS |
| P09-VERIFY-202 | The migrator refuses to run when `VERCEL` is set | SETUP, DATA_MODEL | Run with `VERCEL=1` | VERIFIED_BY_EXECUTION | PASS |
| P09-VERIFY-203 | The migrated schema has 8 product tables + `schema_migration`, `removed_at` on `pet` and `offering`, `account_email_uq` | DATA_MODEL | Catalog queries on the scratch database | VERIFIED_BY_EXECUTION | PASS |
| P09-VERIFY-204 | `npm run build` succeeds and emits a 26,86 MB wasm asset | SETUP, README, LIMITATIONS | Run (`p09_iter3_build.txt`) | VERIFIED_BY_EXECUTION | PASS |
| P09-VERIFY-205 | `npm test`: 414 of 414 | README, TESTING, COVERAGE | Run (`p09_iter3_npm_test.txt`) | VERIFIED_BY_EXECUTION | PASS |
| P09-VERIFY-206 | QA node suite: 322 of 322 | same | Run (`p09_iter3_qa_node.txt`) | VERIFIED_BY_EXECUTION | PASS |
| P09-VERIFY-207 | `npm run test:e2e`: 14 of 14 | same | Run (`p09_iter3_project_playwright.txt`) | VERIFIED_BY_EXECUTION | PASS |
| P09-VERIFY-208 | QA browser suites 22 of 22 and 41 of 41 | TESTING, README | Cited from P08 executions of the same day on the same code | VERIFIED_BY_EXECUTION (by P08; cited) | PASS |
| P09-VERIFY-209 | API in production mode with the five switches answers `/api/health` 200, `/api/health/db` 200 and `/api/session` lists the five features | SETUP | Run on port 3311 | VERIFIED_BY_EXECUTION | PASS |
| P09-VERIFY-210 | 43 registered routes; ordering routes and guards | API | Inspection of every `router.*` call | VERIFIED_BY_INSPECTION | PASS |
| P09-VERIFY-211 | Guard order: feature (404), session (401), role (404) | API, DEPLOYMENT | Inspection of `middleware.js`; P08 SMOKE-10/11 on both states | VERIFIED_BY_INSPECTION and EXECUTION | PASS |
| P09-VERIFY-212 | Sign-in has no account-type selector and the API takes email and password only | USER_GUIDE, FRONTEND | `SignIn.jsx`, `sign-up.js`, API_SPEC_V2 `SignInRequest` | VERIFIED_BY_INSPECTION | PASS |
| P09-VERIFY-213 | Photo limits and constants: JPEG/PNG/WebP, 10 MB, 512 px, model id, thresholds 0.35/0.25/0.40 | ARCHITECTURE, LIMITATIONS, FRONTEND | `recognizer.js`, `labels.js` | VERIFIED_BY_INSPECTION | PASS |
| P09-VERIFY-214 | Screen routes, nav items and button texts of the guide (including «Hacer pedido», «Cancelar pedido», «Marcar como despachado», «Revisar una foto» and its three results) | USER_GUIDE, FRONTEND | `App.jsx`, `pages/`, `photo/` | VERIFIED_BY_INSPECTION | PASS |
| P09-VERIFY-215 | Production = `e8afed4`; client identical to a clean rebuild; ordering routes 404 | README, LIMITATIONS, SETUP | GitHub API, HTTP, P08 rebuild comparison; re-read at 2026-12-02 03:22Z | VERIFIED_BY_EXECUTION (P08 evidence, re-read this round) | PASS |
| P09-VERIFY-216 | Production differs from the repository by five code files | LIMITATIONS, ARCHITECTURE | `git diff --name-only e8afed4 HEAD` on `client/` and `src/` | VERIFIED_BY_EXECUTION | PASS |
| P09-VERIFY-217 | Production sends no CSP | ARCHITECTURE, LIMITATIONS | Response headers (P08 evidence) | VERIFIED_BY_EXECUTION | PASS |
| P09-VERIFY-218 | Docker Compose demo runs with the five switches | DEMO_DATA | Not run (would download images); file parsed and read | UNVERIFIED (marked in DEMO_DATA) | NOT RUN |
| P09-VERIFY-219 | Real-model quality, devices, browsers, screen reader, model download on the hosted site, migration `003` on Neon | LIMITATIONS, README, COVERAGE | Team statements | UNVERIFIED (marked as team-reported) | NOT VERIFIED |
| P09-VERIFY-220 | «Production already deployed with the ordering features» (team statement 2026-12-02) | LIMITATIONS, README, SETUP | Re-read of GitHub and Production | Contradicted by the observation | NOT CONFIRMED; documented as not applied |

## 7. Discrepancies

Earlier discrepancies: iteration 1 (`DOCUMENTATION_REPORT_V1.md`) and iteration 2 (`DOCUMENTATION_REPORT_V2.md`, DISC-101 to -107). Their status now:
- **DISC-001 / DISC-104 (ordering and its demo seed)** are closed: ordering is back in scope (P01-MVP-018) and implemented; the seed's orders are consistent.
- **DISC-101 (Production older than the documented code)** is replaced by DISC-202: Production now runs iteration 3.
- **DISC-102, -103, -105, -106** stay as they were, now without the «only on `dev`» qualifier (Production has them). **DISC-003 to -005** are unchanged.

| ID | Type | Description | Artifact Source | Code Evidence | Documentation Treatment | Decision Required |
|---|---|---|---|---|---|---|
| P09-DISC-201 | ARTIFACT_CONFLICT | `REQUIREMENTS_V5.md` EPIC-001 says sign-in chooses the account type. `UX_SPEC_V4.md` (section «Decisión posterior») and `API_SPEC_V2.yaml` (`SignInRequest`: email and password) say there is no selector; the code has none, and migration `003` makes the email unique so the type is inferred | REQUIREMENTS_V5 EPIC-001 vs UX_SPEC_V4, API_SPEC_V2 | `SignIn.jsx`; `sign-up.js` sign-in; `migrations/003_global_account_email.sql` | Documents the code (no selector); coverage row P09-COV-005 | Optional: align the requirement text |
| P09-DISC-202 | DEVIATION (release state) | The documented code is not what Production runs: five code files, the lockfile and, mainly, the five ordering switches off in Production. PRIOR-013 (all five on) was decided on 2026-12-01 but is not applied. The team said it was already deployed; the re-read of GitHub and Production at 2026-12-02 03:22Z did not confirm it | P08 `DEPLOYMENT.md` §1, §15, anexo; `DEPLOYMENT_VALIDATION_V4.md` VAL-201, VAL-202 | `git diff e8afed4 HEAD`; `GET /api/owner/orders` → 404 | README, LIMITATIONS, SETUP, API, guide label ordering as off in Production. Re-run P09 after the release | Yes (apply PRIOR-013, §8.4) |
| P09-DISC-203 | DEVIATION | `.env.example` still says «Empty = none enabled (production default, ARCHITECTURE 15.1 item 5)»; ARCHITECTURE_V5 §15 says switches are off in Production until PRIOR-013, which is now decided (all five on). The code no longer enforces any lock. P09 does not edit `.env.example` | ARCHITECTURE_V5 §15; PRIORITIZATION_V4 PRIOR-013; P08 decision | `.env.example` lines 16–19; `src/shared/config.js` | SETUP and README describe `FEATURES` as the decision; the comment in `.env.example` is stale and noted here | RESOLVED 2026-12-01 by the user's request: the comment in `.env.example` was updated (default empty; production = all five, set after the release) |
| P09-DISC-204 | ARTIFACT_CONFLICT | `test_execution_summary_v3.json` and P07 §8.5 say iteration-3 features are «not deployed» and the ordering switches «locked off in production». Since P08, iteration 3 is in Production (photo on, ordering off) and the lock has been removed | P07 round 3 `deployment` field vs P08 DEPLOYMENT v4.0 | `git log origin/main`; `src/shared/config.js` | The documentation follows P08 and the code. P07 files are historical and are not edited by P09 | No |
| P09-DISC-205 | UNSPECIFIED_BEHAVIOR | The recognizer writes `[VetCare photo] first model load: N ms` to the browser console and exposes `getPhotoModelLoadDurationMs()` | ARCHITECTURE_V5 (no requirement for it) | `client/src/photo/recognizer.js` | Listed here; not in the user documents | No |
| P09-DISC-206 | DEVIATION (accepted by the team) | The order form does not have the structure of SCR-UX-015 (no «Precio unitario» row, no «Tu pedido» / «Entrega» sections, no address placeholder; back link always «Volver a buscar») | UX_SPEC_V2 SCR-UX-015; P07 OBS-201 | `client/src/pages/OrderProduct.jsx` | USER_GUIDE and FRONTEND describe the real form | No (closed by the team 2026-12-01) |
| P09-DISC-207 | PARTIALLY_IMPLEMENTED (requirement gap) | A tie between the «visible issue» and «healthy» groups yields «No identificamos nada visible»; the requirements define no tie rule | AC-177 to AC-183; P07 OBS-202 | `labels.js` `classifyVisibleCheckPredictions` | KNOWN_LIMITATIONS | No (closed by the team) |

## 8. Known Limitations

| ID | Limitation | Origin | Documented In |
|---|---|---|---|
| P09-LIMIT-201 | The Docker Compose demo (`compose.yaml` with five switches) was not run in this stage | This stage | DEMO_DATA, SETUP |
| P09-LIMIT-202 | The two QA browser suites were not re-run by P09; P08 ran them the same day | This stage | TESTING |
| P09-LIMIT-203 | Real-model quality, devices, browsers, screen reader, hosted ordering flow, the model download on the hosted site and migration `003` on Neon are team-reported or unobserved | P07 §12, P08 | LIMITATIONS, README |
| P09-LIMIT-204 | Ordering is off in Production; the documented flows exist only in the repository and the demo | P08 | README, LIMITATIONS, SETUP |
| P09-LIMIT-205 | No performance measurement of the model download, the wasm load or memory | P07, P08 | LIMITATIONS |
| P09-LIMIT-206 | CI does not gate Production (accepted by the team); QA browser suites are not in CI | P08 | LIMITATIONS, TESTING |
| P09-LIMIT-207 | Ground truth for the three previous items of iteration 2 (voice, assistant) is unchanged | Reports V1–V2 | LIMITATIONS |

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
| P09-ASSUMPTION-202 | PRIOR-013 (all five switches on) is the intended production state, taken from the team's decision in P08 | The documents describe ordering as «decided, not applied» | The team applies and confirms it |
| P09-ASSUMPTION-203 | The team's statements of 2026-12-01 and 2026-12-02 (real model, devices, screen reader, model download on the hosted site, migration `003`) are true; they are labeled as team-reported | Not counted as evidence | Record dates, devices and versions |

## 11. Open Questions

| ID | Question | Affected Area | Priority |
|---|---|---|---|
| P09-QUESTION-201 | Was the release done somewhere P09 cannot see (another domain, a Vercel-only deployment)? Production at `vetcare-mvp.vercel.app` was still `e8afed4` with ordering off at 2026-12-02 03:22Z | README, LIMITATIONS, SETUP | High |
| P09-QUESTION-202 | Should `.env.example` and REQUIREMENTS_V5 EPIC-001 be aligned with the decisions (DISC-201, DISC-203)? | Artifacts | Low |

## 12. Documentation Risks

| ID | Risk | Impact | Mitigation Consideration |
|---|---|---|---|
| P09-RISK-201 | If the team releases the ordering switches, README, LIMITATIONS, SETUP, API, USER_GUIDE and FRONTEND will say «off in Production» | Documentation wrong after the release | Re-run P09 after §8.4 of `DEPLOYMENT.md` |
| P09-RISK-202 | `DEMO_DATA.md` lists demo credentials (`VetCareDemo2026!`) that are in `scripts/seed-demo.js` and `compose.yaml`; they are demo-only values for a local database, kept from earlier rounds | Sensitive-looking content in public docs | The team may remove them; they work only against the local demo seed |
| P09-RISK-203 | The setup order for activating `FEATURES` is easy to get wrong (setting it before the code release breaks start-up) | Production outage | Documented in SETUP, KNOWN_LIMITATIONS and P08 §8.4, §10 |

## 13. Scope Summary

### Documented as Implemented
- Iteration 1 and 2 capabilities (search, booking, appointments, pets, catalog, accounts, provider profile and hours, voice search, assistant, «Escuchar»).
- Photo search (products and food), breed suggestion and the visible-issue check (iteration 3).
- Product ordering and availability (US-027 to US-033), in the repository and the demo.

### Documented as Partial
- None by status. Photo functions depend on the browser and the model; ordering is not active in Production (state, not implementation).

### Documented as Not Implemented
- Nothing from the MVP scope. Out-of-scope exclusions are listed under Future and Out of Scope.

### Future and Out of Scope
- Iteration 1: payments, notifications, reviews, real-time tracking, provider verification, other cities, administration, staff or clinic capacity.
- Iteration 2: voice or assistant actions, generative AI, paid voice, provider voice, storing audio or conversations, other languages, continuous listening.
- Iteration 3: storing or uploading photos, server-side or paid image analysis, medical diagnosis from photos, provider photo features, brand or exact product recognition, species detection replacing the owner's choice.

### Pending Decisions
- Applying PRIOR-013 in Production (DISC-202).
- Aligning REQUIREMENTS_V5 EPIC-001 (DISC-201; optional). DISC-203 (`.env.example`) was resolved after the report.

## 14. Traceability Summary

The documents derive from the repository source, configuration and test runs (ground truth) and from the artifacts P01–P08 for scope and intent. Capability rows cite the P01 identifiers (P01-MVP-001 to -018) and the stories and acceptance criteria of `product_backlog_requirements_v5.json`. Production state comes from P08 evidence and a read-only re-read on 2026-12-02. Team statements are labeled where used. No source code or earlier artifact was modified by this stage.

## 15. Documentation Status

**READY_WITH_ASSUMPTIONS**

- All required documents were produced and every command, path, variable, route and entity was verified by inspection or execution.
- Unverified items are marked: the Compose demo, the real-model results and the team-reported checks.
- The documentation says plainly that ordering is **off in Production** and that the decision to activate it is not applied.
- No statement contradicts the implementation. Differences between artifacts and implementation are registered (DISC-201 to -207).

## Generation Metadata

Generated by:
P09 — Documentation Prompt

Prompt Version:
1.0

Status:
READY_WITH_ASSUMPTIONS

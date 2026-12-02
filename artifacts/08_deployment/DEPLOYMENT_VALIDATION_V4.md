# P08 Deployment Validation Report

## 1. Validation Metadata

- **Validator:** P08 Deployment Validator
- **Project:** VetCare (ai-mvp-pipeline), MVP, iteration 3 (photo recognition US-043 to US-046, ordering US-027 to US-033)
- **Deployment Version:** `artifacts/08_deployment/DEPLOYMENT.md` v4.0
- **Validation Date:** 2026-12-01 (GitHub and Vercel timestamps are UTC and fall on 2026-12-02). Earlier rounds are kept unchanged:
  - `DEPLOYMENT_VALIDATION.md` (2026-10-12, `BLOCKED`);
  - `DEPLOYMENT_VALIDATION_V2.md` (2026-10-14, `PASS_WITH_WARNINGS`);
  - `DEPLOYMENT_VALIDATION_V3.md` (2026-11-30, `PASS_WITH_WARNINGS`).
- **Architecture Version / Source:**
  - `ARCHITECTURE_V3.md` §5.5 (deployment view);
  - `ARCHITECTURE_V4.md` (iteration 2);
  - `ARCHITECTURE_V5.md` (iteration 3: ordering, photo recognition in the browser, switches §15).
- **Code Revision:**
  - Deployed and validated: `e8afed4` (`main`, Production since 2026-12-02T00:02:01Z).
  - Repository at validation time: `dev` `08622d7` plus **uncommitted** changes: P07.3 fixes, the P08 changes (P08-CHANGE-005), the lockfile update, and the P07/P08 documents and evidence.
- **Test Source:** `artifacts/07_qa/*_V3.md`, `test_execution_summary_v3.json` (round 3, `PASS_WITH_WARNINGS`), and the executions of this round.
- **Overall Result:** **PASS_WITH_WARNINGS**
- **Advance Condition:** Build + Tests + Deployment, all functioning and verified. **Satisfied for the deployed revision `e8afed4`.** Not satisfied for ordering being live: it is not deployed (VAL-201).

## 2. Executive Summary

**Scope of this P08.** The team decided PRIOR-013 on 2026-12-01: all five ordering switches are on in Production. The code still refused them in production (a guard "until the P08 decision"). This P08 therefore (1) removed that lock and rewrote the two tests that pinned it, (2) added smoke checks that can tell "switch on" from "switch off" without writing data, (3) updated the lockfile for new advisories, and (4) documented how to release it. This session cannot reach Vercel, so it did **not** set `FEATURES` and did not deploy.

**What is verified.**
- **Deployed revision `e8afed4`:**
  - CI run `46775228403` success; Production deployment `8212262423` success; post-deploy smoke run `46775274342` success.
  - A clean rebuild of `e8afed4` produces exactly the client files Production serves (`index-z5Mpbjwl.js`, `index-lyHl6AeS.css`).
  - The deployed bundle has the photo and ordering screens; the 26.86 MB wasm asset is served with `application/wasm`.
  - Ordering is off in Production, as it should be before the release: both order list routes answer 404.
- **Working tree (what will be released):**
  - project suite 414/414, QA node 322/322, project browser 14/14, QA browser iteration 3 41/41 and iteration 2 22/22, 0 skipped;
  - these were run after the lockfile update;
  - the build is clean and `npm audit --omit=dev` reports 0 vulnerabilities (3 before the fix).
- **New smoke checks, verified in both directions:** in production mode with the five switches on, 8/8 pass; with `FEATURES` empty, SMOKE-10 and SMOKE-11 fail and the others pass; against Production today SMOKE-10 fails with 404.

**Why not `PASS`.** No finding is critical or high.
- Ordering is decided but not live; its release has an order that can break Production if reversed (VAL-201, VAL-202).
- The dependency fix and the code are not committed or deployed (VAL-203).
- CI is still not an enforced gate (VAL-204, carried).
- The hosted ordering flow and the model download from the hosted site are team-reported, not evidenced (VAL-205).

**Independence limitation.** The same AI session produced `DEPLOYMENT.md` v4.0, the code changes it documents, and this report. To reduce that bias, the deciding evidence comes from other systems: the GitHub REST API, the live HTTP service, the Vercel deployment records, a rebuild compared with the served bundle, and re-reads of Production by the validator (`evidence/p08_iter3_validation_checks.txt`). The code changes are small and were tested by the existing suites, but they were not reviewed by a second person.

## 3. Structural Validation

| Artifact / Area | Present | Valid | Executed / Verified | Notes |
|---|---|---|---|---|
| Workflow `ci.yml` | Yes | Yes (parses; `contents: read`; `ubuntu-24.04`) | **Executed on GitHub:** run `46775228403`, `success` | Unchanged by this P08 |
| Workflow `post-deploy-smoke.yml` | Yes | Yes (parses) | **Executed:** run `46775274342`, `success`, on the **old** version of the file. The new `SMOKE_EXPECT_ORDERING` line has not run on GitHub (VAL-209) | Diff = 2 lines (a comment and the variable) |
| `vercel.json` | Yes | Yes (JSON parses) | **Executed by Vercel:** deployment `success`; SMOKE-01/07/08/09 | Unchanged |
| `scripts/smoke-test.js` | Yes | Yes | **Executed:** locally in production mode (three feature settings) and against Production, read-only | SMOKE-10/11 added |
| Docker | For deployment: no (by architecture). Local stack: `Dockerfile`, `.dockerignore`, `compose.yaml` | N/A for deployment | **Not built or run** (VAL-208) | `compose.yaml` `FEATURES` line changed; YAML parses |
| `DEPLOYMENT.md` | Yes (v4.0) | Yes: the 15 required sections in order | Cross-checked (§13) | v3.0 kept as `DEPLOYMENT_V3.md` |
| Environment configuration | Yes | Yes (§12) | `FEATURES` in Vercel not inspected (VAL-201) | One new variable, `SMOKE_EXPECT_ORDERING`, workflow-side only |
| Deployment verification | Yes | Yes | Smoke by hand against Production; rebuild comparison | §10 |
| Deployment | Yes | Yes | **Executed:** `e8afed4` `success` | §9 |

## 4. Findings

Status of earlier findings:
- VAL-102 (CI not a gate) is open, carried as VAL-204.
- VAL-101 (Production vulnerabilities, iteration 2) is closed for the code: Production was deployed with the clean lockfile of 2026-11-29. New advisories are VAL-203.
- VAL-103 (Production older than verified code) is changed: Production now runs iteration 3 as of P06; the difference to the working tree is listed in `DEPLOYMENT.md` §1 and covered by VAL-202.
- VAL-104 and VAL-106 (smoke without iteration-2 routes; QA browser suite not in CI) continue as VAL-206 and `DEPLOYMENT.md` P08-LIMIT-010.
- VAL-105 (team-reported items) continues as VAL-205.

| ID | Severity | Category | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| VAL-201 | MEDIUM | Deployment Configuration Risk | **The release order can break Production.** The code in Production (`e8afed4`) stops at start-up if `FEATURES` contains an ordering name. If the owner sets `FEATURES` before the new code is deployed, every `/api` request fails; the same happens if Production is rolled back to the old code while `FEATURES` is set. The current Vercel `FEATURES` value is unknown (not inspectable here) | `git show e8afed4:src/shared/config.js` (the guard); `DEPLOYMENT.md` §8.4, §10, P08-RISK-011 | Follow §8.4 in order: release code, then set `FEATURES`, then redeploy. Clear `FEATURES` before any rollback to an older revision |
| VAL-202 | MEDIUM | Release State | **PRIOR-013 is decided but not applied: ordering is not live.** The lock removal, the P07.3 fixes (which correct the order form text, the «Pedir producto» link and the photo button overflow) and the new smoke checks are in the working tree only. Production still has the old order-form text (the bundle contains «Confirmar pedido») | `p08_iter3_deployed_revision_check.txt`; `git status` | Commit, pull request, merge, set `FEATURES`, redeploy (§8.4), then re-run this validation against the new Production revision |
| VAL-203 | MEDIUM | Security | **Three new dependency advisories** (cross-spawn critical; react-router and react-router-dom high ×2; all published after the clean audit of 2026-11-29). `npm audit fix` removed them with a lockfile-only change (cross-spawn 7.1.2, react-router 7.18.7). The suites and the build were re-run after the change. Production still has the old lockfile. Exploitability was assessed from usage (a client-only router; `cross-env` reached through `argon2`), not tested | `p08_iter3_npm_audit.txt`, `p08_iter3_npm_audit_after_fix.txt`, `p08_iter3_lockfile_audit_fix.diff`; `DEPLOYMENT.md` §12 | Commit the lockfile with the release. Re-run `npm audit` at the time of merging, since new advisories appear without code changes |
| VAL-204 | MEDIUM | Deployment Configuration Defect | **CI is still not an enforced gate.** `main`: `protection.enabled: false`, `required_status_checks.enforcement_level: off` (GitHub API, 2026-12-02). Every Production commit so far had green CI | `p08_iter3_github_history.txt` | Repository admin: require `build-and-test` on `main` |
| VAL-205 | LOW | Unsupported Assumption (documented) | Team-reported, not observed: real CLIP model on real photos («muy bueno»), devices and browsers («bien»), screen reader pass. No logs, versions or build id. **Nothing was exercised on the hosted site**: the model download from Hugging Face in the hosted build, the ordering flow with the switches on | `DEPLOYMENT.md` §9, P08-ASSUMPTION-005, P08-LIMIT-008; `TEST_ANALYSIS_REPORT_V3.md` §12 | After §8.4, run one signed-in ordering flow and one photo check on the hosted site, and note date, browser and device |
| VAL-206 | LOW | Test Integration | The QA browser suites (22 + 41 = 63 tests) are not run by CI. CI runs the project's 14 browser tests | `ci.yml`; `DEPLOYMENT.md` P08-LIMIT-009 | Optional: add steps with the two QA Playwright configs (the iteration-3 one needs ports 5182/3302 and its Vite alias) |
| VAL-207 | LOW | Unverified State | Migration `003_global_account_email.sql` is in the repository and in Production's commit, but whether Neon has it was not checked. This P08 did not access Neon | `DEPLOYMENT.md` P08-LIMIT-011 | DevOps role: attach `npm run migrate:status` output (no connection string) |
| VAL-208 | INFO | Scope / Security hygiene | `compose.yaml` contains a database password (`vetcare_demo_only`) in two connection strings of the **local demo** database. It is demo-only, predates this P08 and is not used in deployment. The changed `FEATURES` line was only YAML-checked; the stack was not started | secret scan in `p08_iter3_validation_checks.txt` | None for P08. Never reuse that value elsewhere |
| VAL-209 | INFO | Workflow Behavior | The first Production deployment of the release (§8.4 step 1) will turn the post-deploy smoke red at SMOKE-10 until `FEATURES` is set and Production is redeployed. That is intended but it is a red run that is not a breakage. The changed workflow file has not yet run on GitHub | `DEPLOYMENT.md` P08-RISK-012 | Read the failing check ID before reacting; the second deployment must be 11/11 |
| VAL-210 | INFO | Performance | The client ships a 26.86 MB wasm file and the feature downloads a ~154 MB model; assets are served with `max-age=0, must-revalidate`. Nothing was measured | `DEPLOYMENT.md` P08-RISK-013 | None required for the MVP; measure if the demo network is poor |
| VAL-211 | INFO | Rollback | Vercel Instant Rollback and Neon restore were never exercised | `DEPLOYMENT.md` §10 | None required |

## 5. Build Validation

### Build Definition
`npm run build` runs `vite build` in the client workspace, with output in `public/`. `ci.yml` runs it after `npm ci` and the guard; Vercel's `@vercel/static-build` runs the same script.

### Execution Evidence
- GitHub run `46775228403`, step "Build": `success`.
- Clean `npm ci` + `npm run build` of `e8afed4` in a separate worktree: `index-z5Mpbjwl.js` and `index-lyHl6AeS.css`, **identical** to what Production serves (`p08_iter3_deployed_revision_check.txt`).
- The working tree builds (`p08_iter3_client_build.txt`): `✓ built`, with the `ort-wasm-*.wasm` asset of 26,861.77 kB.

### Result
**PASS**

## 6. Test Validation

### Test Definition
CI runs `npm test`, `npm run test:e2e` and the QA node suite, after a guard that prevents silent database skips.

### Execution Evidence
- **GitHub run `46775228403` (`e8afed4`):** all steps `success`. Job logs are not public, so the counts were not read.
- **Local, working tree, 2026-12-01, `TEST_DATABASE_URL` exported, 0 skipped:**
  - project suite 414/414 (`p08_iter3_project_npm_test.txt`);
  - QA node suite 322/322 (`p08_iter3_qa_node.txt`);
  - project browser 14/14 (`p08_iter3_project_playwright.txt`);
  - QA browser iteration 3 41/41 and iteration 2 22/22 (`p08_iter3_qa_browser_iteration3.txt`, `_iteration2.txt`);
  - total **813**, equal to P07 round 3.
- **Changed tests:** the production-lock test in `tests/ordering.test.js` and TEST-SEC-303 were rewritten to the new rule (all five accepted in production, empty = off, an unknown name throws). They pass inside the counts above. Nothing else in the suites was edited.
- **Run order:** the node suites first ran before `npm audit fix`; the build and the browser suites ran after it. To close that gap both node suites were **repeated after the lockfile update**: project 414/414 and QA node 322/322, 0 skipped (`p08_iter3_project_npm_test_after_lockfile.txt`, `p08_iter3_qa_node_after_lockfile.txt`).

### Result
**PASS**

## 7. Docker Validation

### Configuration Review
- **Deployment:** none, by architecture (ARCHITECTURE_V3 §5.5). `DEPLOYMENT.md` §6 agrees.
- **Local demo stack:** `Dockerfile` (`node:22-bookworm-slim`, `npm ci`, `npm run dev:api`), `.dockerignore`, `compose.yaml` (database, migrate, seed, api, web). The `api` service's `FEATURES` now lists the five switches, which matches PRIOR-013 and is accepted by the new config rule.

### Image Build Result
NOT_APPLICABLE for deployment. The local image was not built.

### Container Runtime Result
NOT_APPLICABLE. `docker compose up` was not run (VAL-208). The Docker engine was used only to start the existing test database `vetcare-postgres`, and a scratch database inside it, created and dropped by this run.

### Findings
VAL-208 (INFO).

## 8. Workflow Validation

### Trigger and Execution Flow
- `ci.yml`: push to `main` and pull requests.
- `post-deploy-smoke.yml`: `deployment_status` (Production, `success`) and `workflow_dispatch`.

Both were observed for `e8afed4`. The latest runs: CI `46775228403` (success), smoke `46775274342` (success), Preview smoke runs skipped by design.

### Build, Test, Packaging, Deployment, Verification Stages
- Build: §5. Test: §6 (CI runs the project browser suite, not the QA browser suites: VAL-206).
- Packaging: not applicable.
- Deployment: Vercel Git integration, in parallel with CI and not gated (VAL-204).
- Verification: post-deploy smoke. With the workflow change it will also require the ordering switches to be on (VAL-209).

## 9. Deployment Validation

### Target
Vercel (client and function) and Neon (PostgreSQL), `https://vetcare-mvp.vercel.app`; consistent with ARCHITECTURE_V3 §5.5.

### Deployment Procedure
`DEPLOYMENT.md` §8.2 (every release), §8.3 (how iteration 3 reached Production) and §8.4 (putting ordering live). §8.4 was checked against the code: the old guard in `e8afed4` proves the order constraint (VAL-201), and the new `config.js` accepts the five names in production.

### Execution Evidence
- Deployment `8212262423`: `e8afed4`, Production, `success` at 2026-12-02T00:02:01Z; it is the latest Production deployment (the previous is `a34ac5b`).
- The deployment that carries the ordering decision has **not** been performed.

### Result
**VERIFIED** for `e8afed4`. **NOT_PERFORMED** for the ordering release.

## 10. Deployment Verification

| Check | Result |
|---|---|
| `/api/health`, `/api/health/db` | `{"status":"ok"}` and `{"status":"ok","database":"ok"}` (validator re-read) |
| Smoke by hand, Production | SMOKE-01 to 05, 07, 08, 09 pass; SMOKE-06 and SMOKE-11 skipped (no `APP_ORIGIN` supplied, to avoid sending anything); SMOKE-10 fails with 404, as expected before the release |
| Smoke in the pipeline for `e8afed4` | run `46775274342` success |
| `GET /api/owner/orders`, `/api/provider/orders` (Production) | 404 both: ordering switches off |
| Client revision | Served asset names equal the rebuild of `e8afed4` |
| Client features | «Revisar una foto», «Pedir producto», «Cancelar pedido», «Mis pedidos» and the model name present in the bundle |
| Wasm asset | 200, `application/wasm`, 26,861,777 bytes |
| New smoke checks, local production mode | five switches: 8/8; empty `FEATURES`: SMOKE-10 and SMOKE-11 fail, six pass; without `order_status`: SMOKE-11 fails |
| Signed-in flows, model download on the hosted site | Not exercised (VAL-205) |

## 11. Security Validation

- **Secret handling:** the scan of `DEPLOYMENT.md`, the new evidence, the workflows and the smoke script found only the demo-only password of `compose.yaml` (VAL-208, not new). The smoke test sends no real credential (SMOKE-06 uses a fixed non-existent identity). SMOKE-10/11 send no session and a nil UUID; nothing can be created or changed. No account, order or data was created in Production.
- **Permissions:** `contents: read` in both workflows; actions pinned to major tags (P08-RISK-003).
- **Switch guard:** order is feature, then session, then role (`src/http/middleware.js`), so a disabled operation does not reveal itself. Verified by SMOKE-10/11 in both states.
- **Dependencies:** VAL-203.
- **Privacy:** photos stay in the browser (ADR-023). The model request goes to Hugging Face (`DEPLOYMENT.md` §12). The deployed page sends no CSP, so the request is not blocked; any future CSP must allow it.

## 12. Environment and Configuration Audit

| Configuration Item | Expected | Present | Classification | Result |
|---|---|---|---|---|
| `APP_ORIGIN` (Vercel) | Public origin | Confirmed by SMOKE-05/06 in the pipeline | PUBLIC CONFIGURATION | PASS |
| `DATABASE_URL` (Vercel) | Pooled Neon string | Confirmed by SMOKE-02 | SECRET | PASS |
| `DATABASE_URL_UNPOOLED` | DevOps only | Not in the repository or workflows | SECRET | PASS |
| **`FEATURES` (Vercel)** | The five names (PRIOR-013) | **Not set / not inspectable.** Behavior shows ordering is off | PUBLIC CONFIGURATION | **PENDING** (VAL-201, VAL-202) |
| `SMOKE_EXPECT_ORDERING` | `1` in the post-deploy workflow | Present in the working tree; not on `main` | PUBLIC CONFIGURATION | PASS (not yet executed on GitHub) |
| `TEST_DATABASE_URL` (CI) | Service container | `ci.yml` | ENVIRONMENT-SPECIFIC | PASS |
| GitHub `SMOKE_BASE_URL`, `APP_ORIGIN` | Defined | Smoke run green with `SMOKE_REQUIRE_ALL` | PUBLIC CONFIGURATION | PASS |
| New variables in iteration 3 | None expected | None in `.env.example`; the only new name is the workflow-side `SMOKE_EXPECT_ORDERING` | — | PASS |

## 13. Documentation Validation

`DEPLOYMENT.md` v4.0 was compared with the repository, the GitHub API, the live service and the rebuild:
- Revision, deployment id, run ids, asset names, wasm size, migration list, variables, the old guard, and the test counts match the evidence files.
- **Corrected during cross-checking, before this report:**
  1. The migration note claimed `003` predated iteration 3's merge; the evidence only shows it was committed on 2026-12-01. The statement was reduced to what is shown.
  2. `compose.yaml` and the Dockerfile are now on `main` too (verified in `e8afed4`), so the earlier "dev only" wording of v3.0 was not repeated.
- Statements not proven are labeled: team-reported tests, the unverified model download on the hosted site, `FEATURES` in Vercel, migration `003` on Neon.
- No statement says that ordering is available to users.

## 14. Architecture Consistency Audit

| Deployment Element | Architecture Source | Classification | Result |
|---|---|---|---|
| Vercel CDN + one function + Neon | ARCHITECTURE_V3 §5.5, ADR-014 | CONSISTENT | PASS |
| Ordering module in the same function | ARCHITECTURE_V5 | CONSISTENT | PASS |
| No migration for iteration 3 | ARCHITECTURE_V5 | CONSISTENT (`migrations/` unchanged by iteration 3) | PASS |
| Photo recognition in the browser, model from the Hub | ADR-023 | CONSISTENT | PASS |
| Switches off in production until PRIOR-013 | ARCHITECTURE_V5 §15 | CONSISTENT; the decision is now taken and the code follows it | PASS |
| Local Docker stack not deployed | ARCHITECTURE_V4 §19.3 | CONSISTENT | PASS |

## 15. Traceability Summary

1. **Decision:** PRIOR-013, taken at P08, all five switches on.
2. **Code:** `src/shared/config.js`, `tests/ordering.test.js`, TEST-SEC-303, `scripts/smoke-test.js`, `post-deploy-smoke.yml`, `compose.yaml`, `package-lock.json` (working tree).
3. **Deployed:** `e8afed4`; CI `46775228403`; deployment `8212262423`; smoke `46775274342`.
4. **This round:** local production-mode smoke (three settings), Production smoke by hand, rebuild comparison, 813 tests on the working tree, audit before and after.
5. **Open:** the release of §8.4 and its verification.

## 16. Scope / Change Audit

> No unsupported scope or deployment expansion detected.

Changes made by this P08 (all listed in `DEPLOYMENT.md` P08-CHANGE-005):
- `src/shared/config.js`: the production guard on the ordering switches removed (the one application behavior change; it implements the team's decision).
- `tests/ordering.test.js`, `artifacts/07_qa/test_suites/security/iteration3-ordering-access.test.js`: the two tests that pinned the guard now pin the new rule.
- `scripts/smoke-test.js`: SMOKE-10 and SMOKE-11.
- `.github/workflows/post-deploy-smoke.yml`: one variable and a comment.
- `compose.yaml`: the `FEATURES` line.
- `package-lock.json`: `npm audit fix`.
- No change to `vercel.json`, `ci.yml`, the Dockerfile or any migration. No file was committed.

## 17. Recommended Corrections

1. **VAL-201 / VAL-202:** run §8.4 in order and re-run P08 validation against the new Production revision.
2. **VAL-203:** commit the lockfile; re-audit at merge time.
3. **VAL-204:** require `build-and-test` on `main`.
4. **VAL-205 / VAL-207:** record one hosted ordering flow and one photo check; attach the `migrate:status` output.
5. **VAL-206:** optional CI step for the QA browser suites.

## 18. Advance Readiness

- Build functioning: **YES**
- Tests functioning: **YES**
- Deployment functioning: **YES** (`e8afed4`)
- Deployment verified: **YES** (for `e8afed4`). **NO for ordering enabled in Production**, which does not exist yet.

Result: **READY** to proceed, with the condition below.

## 19. Final Decision

**Result:** PASS_WITH_WARNINGS

### Conditions to Proceed
- P09 may start.
- P09 must say that **Production today runs iteration 3 with ordering switched off**, and must not present ordering as available until §8.4 is done and verified (VAL-202).
- `DEPLOYMENT.md` keeps `READY_WITH_ASSUMPTIONS`.

### Conditions to Revalidate
- The release of §8.4: the deployment of the working tree, setting `FEATURES`, the redeploy and the 11/11 smoke.
- Any new Production deployment or change to `vercel.json`, `src/index.js`, the workflows or the Vercel/Neon configuration.
- Enabling the required check (VAL-204).

## 20. Validator Integrity Statement

- **No source artifact was modified by the validation.** The corrections of §13 were made to `DEPLOYMENT.md` during generation, before this report, and are disclosed here. The code changes of §16 were made by the P08 generation step on the team's decision, not by the validation.
- **No deployment decision was invented.** PRIOR-013 was decided by the team in chat on 2026-12-01 ("the five switches"). The target, domain, revision and variables come from the repository, the GitHub API and the live service.
- **No unsupported infrastructure was approved without being identified.** The Docker files are identified as local-only.
- **No secrets were reproduced.** The only credential-like string found is the demo database password already in `compose.yaml`; it is named, not copied.
- **No tests were accepted merely because a workflow step existed.** The suites were re-executed locally, all of them after the lockfile update (§6). The job logs of GitHub were not readable, so CI counts rest on the local runs.
- **No deployment was marked successful without adequate evidence.** The success applies to `e8afed4` only. Ordering enabled in Production is reported as not performed.
- **Findings are evidence-based.** Team statements are reported as such (VAL-205).

## Addendum 2026-12-02

- Team statements (recorded as team-reported, not observed): migration `003` applied on Neon (VAL-207 closed by attestation); model download works on the hosted site (VAL-205 reduced by attestation); the team accepts the unenforced CI gate (VAL-204 stays open as an accepted risk).
- The statement that the application is already deployed with the features **was checked and not confirmed**: Production is still `e8afed4`, ordering routes answer 404, SMOKE-10 fails (`evidence/p08_iter3_post_release_check.txt`). VAL-201 and VAL-202 remain open. The result stays **PASS_WITH_WARNINGS**; revalidate after the release is observed.

# P08 Deployment Validation Report

## 1. Validation Metadata

- **Validator:** P08 Deployment Validator
- **Project:** VetCare (ai-mvp-pipeline), MVP, iteration 3 (photo recognition US-043 to US-046, ordering US-027 to US-033), **re-run after the release**
- **Deployment Version:** `artifacts/08_deployment/DEPLOYMENT.md` v5.0
- **Validation Date:** 2026-12-02 (GitHub, Vercel and the executions are UTC, 07:05Z to 07:15Z). Earlier rounds are kept unchanged:
  - `DEPLOYMENT_VALIDATION.md` (2026-10-12, `BLOCKED`);
  - `DEPLOYMENT_VALIDATION_V2.md` (2026-10-14, `PASS_WITH_WARNINGS`);
  - `DEPLOYMENT_VALIDATION_V3.md` (2026-11-30, `PASS_WITH_WARNINGS`);
  - `DEPLOYMENT_VALIDATION_V4.md` (2026-12-01, `PASS_WITH_WARNINGS`, before the release, with an addendum of 2026-12-02).
- **Architecture Version / Source:**
  - `ARCHITECTURE_V3.md` §5.5 (deployment view);
  - `ARCHITECTURE_V4.md` (iteration 2);
  - `ARCHITECTURE_V5.md` (iteration 3: ordering, photo recognition in the browser, switches §15).
- **Code Revision:**
  - Deployed and validated: `4088139` (`main`, "Merge pull request #32 from Jfonsecai/dev"), Production since 2026-12-02T06:39:31Z, deployment `8218650280`.
  - Repository at validation time: `dev` at `609fc60`, whose tree is **identical** to the tree of `4088139` (`80d321e2…`; `git diff` between them is empty). No tracked file other than `DEPLOYMENT.md` is modified.
- **Test Source:** `artifacts/07_qa/*_V3.md`, `test_execution_summary_v3.json` (round 3, `PASS_WITH_WARNINGS`), and the executions of this round.
- **Overall Result:** **PASS_WITH_WARNINGS**
- **Advance Condition:** Build + Tests + Deployment, all functioning and verified. **Satisfied for the deployed revision `4088139`, with ordering on in Production.**

## 2. Executive Summary

**Scope of this re-run.** Version 4.0 ended with PRIOR-013 decided but not applied: Production ran `e8afed4` with ordering off. Since then the team merged pull request #31 (no Production deployment followed) and #32 (`4088139`), which carries the P07.3 fixes, the lifted production lock, SMOKE-10/11, the lockfile fix and the new production default of `FEATURES` (unset = all five on). This round re-reads Production and GitHub, rebuilds the deployed commit, and re-executes every suite. It changes no code.

**What is verified.**
- **Deployment:** deployment `8218650280` (`4088139`, Production, `success`). `GET /api/session` lists the five switches; the two order lists and the four write operations answer 401 without a session (they answered 404 on `e8afed4`).
- **Smoke:** GitHub run `46826362874` `success`, and a smoke run by hand with `APP_ORIGIN`, `SMOKE_REQUIRE_ALL=1` and `SMOKE_EXPECT_ORDERING=1`: **11 passed, 0 failed, 0 skipped**, run twice (07:08Z by the generation step, 07:14Z by the validator).
- **Traceability of the client:** a clean `npm ci` + `npm run build` of `4088139` produces the same SHA-256 as Production for the main bundle, the stylesheet and the wasm file.
- **Build and tests:** CI run `46826320229` `success` (every step); locally 813/813 (project 414, QA node 322, project browser 14, QA browser 41 + 22), 0 skipped, on a tree identical to the deployed one. `npm audit --omit=dev`: 0 vulnerabilities.
- **Dependency fix released:** the deployed lockfile has cross-spawn 7.1.2 and react-router(-dom) 7.18.7.

**Why not `PASS`.** No finding is critical or high.
- CI still does not gate Production, and this release was live and smoke-tested two minutes before CI finished (VAL-204).
- A merged pull request produced no Production deployment once, for an unknown reason (VAL-212).
- A signed-in ordering flow and the model download on the hosted site were not exercised by this session; the team reports the model works (VAL-205).
- Migration `003` on Neon, `FEATURES` in Vercel and the empty-value kill switch are reported by the team as checked and correct (2026-12-02), without evidence; this session did not observe them (VAL-207, VAL-201, VAL-213). Instant Rollback is not verified (VAL-211).

**Independence limitation.** The same AI session produced `DEPLOYMENT.md` v5.0, the earlier code changes it documents, and this report. To reduce that bias, the deciding evidence comes from other systems: the GitHub REST API, the live service, the Vercel deployment records, and a rebuild compared by hash with what Production serves; the validator re-read Production and re-ran the smoke test on its own (`evidence/p08_iter3_release_validation_checks.txt`). Nothing was reviewed by a second person.

## 3. Structural Validation

| Artifact / Area | Present | Valid | Executed / Verified | Notes |
|---|---|---|---|---|
| Workflow `ci.yml` | Yes | Yes (parses; `contents: read`; `ubuntu-24.04`) | **Executed on GitHub:** run `46826320229`, `success`, every step | Unchanged |
| Workflow `post-deploy-smoke.yml` | Yes | Yes (parses) | **Executed:** run `46826362874`, `success`, **with** `SMOKE_EXPECT_ORDERING=1` (closes VAL-209) | Unchanged since version 4.0 |
| `vercel.json` | Yes | Yes (JSON parses) | **Executed by Vercel:** deployment `success`; SMOKE-01/07/08/09 | Unchanged |
| `scripts/smoke-test.js` | Yes | Yes | **Executed against Production:** 11/11, twice | SMOKE-10/11 now verified on the real platform in both directions (off on 2026-12-01, on on 2026-12-02) |
| Docker | For deployment: no (by architecture). Local stack: `Dockerfile`, `.dockerignore`, `compose.yaml` | N/A for deployment | **Not built or run** (VAL-208) | Unchanged |
| `DEPLOYMENT.md` | Yes (v5.0) | Yes: the 15 required sections in order | Cross-checked (§13) | v4.0 kept as `DEPLOYMENT_V4.md` |
| Environment configuration | Yes | Yes (§12) | `FEATURES` in Vercel not inspected by this session (team: correct); the behavior is the default of the code | No new variable |
| Deployment verification | Yes | Yes | Smoke by hand; route probes; rebuild comparison | §10 |
| Deployment | Yes | Yes | **Executed:** `4088139` `success` | §9 |

## 4. Findings

Status of the findings of `DEPLOYMENT_VALIDATION_V4.md`:
- **VAL-201** (release order can break Production): the release happened with no variable to set, so the order problem is gone; what remains is the rollback hazard, reduced to LOW below.
- **VAL-202** (ordering decided but not live): **CLOSED**. Ordering is live (`/api/session`, route probes, smoke 11/11) and the P07.3 fixes are in Production (the bundle has «Hacer pedido», not «Confirmar pedido»).
- **VAL-203** (dependency advisories): **CLOSED for the code**. The lockfile fix is in Production; `npm audit` is clean.
- **VAL-204** (CI not a gate): open, accepted by the team, with new evidence below.
- **VAL-205, VAL-206, VAL-207, VAL-208, VAL-210, VAL-211:** continue.
- **VAL-209** (first release shows a red smoke run): **CLOSED**. The first release of this code passed 11 of 11.

| ID | Severity | Category | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| VAL-201 | LOW | Deployment Configuration Risk | **Rollback hazard.** `e8afed4` refuses to start in production if `FEATURES` contains `orders`, `order_status`, `order_cancel_owner` or `order_cancel_provider`. Rolling back to it is safe only while `FEATURES` is unset or empty in Vercel, whose value is not inspectable here | `git show e8afed4:src/shared/config.js` (validation checks §10); `DEPLOYMENT.md` §10, P08-RISK-011 | Do not define `FEATURES` with those names and roll back to an older revision; if it is defined, clear it before rolling back |
| VAL-204 | MEDIUM | Deployment Configuration Defect | **CI is still not an enforced gate, and it was observably late.** `main`: `protection.enabled: false`, `required_status_checks.enforcement_level: off`. For `4088139`: CI started 06:39:13Z and finished 06:41:37Z; the Production deployment (06:39:31Z) and its smoke run (finished 06:39:45Z) did not wait for it. An earlier release (`a34ac5b`) reached Production with a failed CI. The team has accepted this risk | `p08_iter3_release_github_history.txt` | Repository admin: require `build-and-test` on `main`, or accept the risk knowingly (already accepted) |
| VAL-205 | LOW | Unsupported Assumption (documented) | Team-reported, not observed: real CLIP model on real photos («muy bueno»), devices and browsers («bien»), screen-reader pass, the model download on the hosted site. **This session exercised no signed-in flow and no model download on the hosted site.** Model accuracy and load time are not measured (EVAL-019) | `DEPLOYMENT.md` §9, P08-ASSUMPTION-005, P08-LIMIT-008, P08-LIMIT-012; `TEST_ANALYSIS_REPORT_V3.md` §12 | One person runs one signed-in order and one photo check on the hosted site and notes date, browser and device. Creating an account and an order in the production database needs the team's decision |
| VAL-206 | LOW | Test Integration | The QA browser suites (22 + 41 = 63 tests) are not run by CI. CI runs the project's 14 browser tests. All 63 were executed locally this round and passed | `ci.yml`; `DEPLOYMENT.md` P08-LIMIT-009 | Optional: add steps with the two QA Playwright configs (the iteration-3 one needs ports 5182/3302 and its Vite alias) |
| VAL-207 | LOW | Unverified State | Migration `003_global_account_email.sql`: the team says Neon has it and that it was checked (team-reported 2026-12-02, no evidence). Not verifiable here: it needs the direct Neon string. SMOKE-06 and the 401/404 probes work with or without it | `DEPLOYMENT.md` P08-LIMIT-011 | DevOps role: attach the output of `npm run migrate:status` (no connection string) |
| VAL-208 | INFO | Scope / Security hygiene | `compose.yaml` contains a database password (`vetcare_demo_only`) in two connection strings of the **local demo** database. Demo-only, not used in deployment, unchanged. The Docker stack was not started | secret scan in `p08_iter3_release_validation_checks.txt` (it excludes `compose.yaml`, which is the known case) | None for P08. Never reuse that value elsewhere |
| VAL-210 | INFO | Performance | The client ships a 26.86 MB wasm file and the feature downloads a ~154 MB model; assets are served with `max-age=0, must-revalidate`. Nothing was measured | `DEPLOYMENT.md` P08-RISK-013 | None required for the MVP; measure if the demo network is poor |
| VAL-211 | INFO | Rollback | Vercel Instant Rollback and Neon restore were never exercised | `DEPLOYMENT.md` §10 | None required |
| **VAL-212** | MEDIUM | Deployment Configuration Risk | **A merge to `main` did not produce a Production deployment.** Pull request #31 (`9bada51`, merged 2026-12-02T05:31Z) has **no** deployment record (`deployments?sha=…` returns `[]`); CI ran and was green. Production stayed on `e8afed4` until pull request #32 (06:39Z). The tree of `9bada51` equals that of `41a48a8`, which had been deployed as a Preview. The cause was not determined (a Vercel behavior or a project setting that this session cannot see) | validation checks §6 (`[]` for `9bada51`); `p08_iter3_release_github_history.txt`; `DEPLOYMENT.md` §8.3, P08-RISK-015 | The account owner opens the Vercel deployments list for the `9bada51` time window and reads the reason. After every merge, confirm with `GET /api/session` or the GitHub deployments list; a merged PR or a green CI is not a deployment |
| **VAL-213** | LOW | Unverified Behavior | **The kill switch was not observed by this session.** The documented way to turn ordering off without a code release is `FEATURES=` (empty) in Vercel plus a redeploy. The code behavior is tested (`tests/ordering.test.js`). The team reports on 2026-12-02 that Vercel accepts an empty value and that the setup is correct (team-reported, no evidence). While a switch is off, the post-deploy smoke fails at SMOKE-10/11 by design | `DEPLOYMENT.md` §8.4 | None required if the team's statement holds; if the kill switch is ever used, note the date and the `/api/session` result |

## 5. Build Validation

### Build Definition
`npm run build` runs `vite build` in the client workspace, with output in `public/`. `ci.yml` runs it after `npm ci` and the guard; Vercel's `@vercel/static-build` runs the same script.

### Execution Evidence
- GitHub run `46826320229`, step "Build (client bundle into public/)": `success`.
- **Clean `npm ci` + `npm run build` of `4088139` in a separate git worktree:** `index-DW5yKpFY.js` (433,799 bytes), `index-DdA9F50j.css` and `ort-wasm-simd-threaded.asyncify-CxOG5pUO.wasm` have the **same SHA-256** as the files Production serves (`p08_iter3_release_revision_check.txt`). `npm ci` reported 0 vulnerabilities.
- The working tree builds with `NODE_ENV` unset: the same four file names (`p08_iter3_release_client_build.txt`).
- **A trap, recorded:** a first local build, started from a shell that had exported `NODE_ENV=development` from `.env`, produced `index-D2-pHwY4.js` (724 kB, React development build). The cause was found and the build repeated; the evidence file says so. It is a property of that shell, not of the repository: `public/` is ignored by git, and CI and Vercel do not set `NODE_ENV` for the build.

### Result
**PASS**

## 6. Test Validation

### Test Definition
CI runs `npm test`, `npm run test:e2e` and the QA node suite, after a guard that prevents silent database skips.

### Execution Evidence
- **GitHub run `46826320229` (`4088139`):** all steps `success`. Job logs are not public, so the counts were not read.
- **Local, on a tree identical to `4088139`, 2026-12-02, test database `vetcare_test` on localhost, 0 skipped:**
  - project suite 414/414 (`p08_iter3_release_project_npm_test.txt`);
  - QA node suite 322/322 (`p08_iter3_release_qa_node.txt`);
  - project browser 14/14 (`p08_iter3_release_project_playwright.txt`);
  - QA browser iteration 3 41/41 and iteration 2 22/22 (`p08_iter3_release_qa_browser_iteration3.txt`, `_iteration2.txt`);
  - total **813**, equal to P07 round 3 and to version 4.0.
- **Tests of the production default of `FEATURES`:** `tests/ordering.test.js` and TEST-SEC-303 pass inside the counts (production unset = five on; a list = those; empty = none; an unknown name throws; development and test unset = none).
- **Environment of the runs:** the shell exported the variables of `.env` (all point to `localhost`: `vetcare_dev`, `vetcare_test`), not any hosted database. The suites passed in full, so the exported variables did not change their results.
- The Playwright run rewrites three US-023 screenshots; they were restored with `git checkout` (`git status` shows no change to them).

### Result
**PASS**

## 7. Docker Validation

### Configuration Review
- **Deployment:** none, by architecture (ARCHITECTURE_V3 §5.5). `DEPLOYMENT.md` §6 agrees.
- **Local demo stack:** `Dockerfile`, `.dockerignore`, `compose.yaml` (database, migrate, seed, api, web), unchanged. The `api` service's `FEATURES` lists the five switches.

### Image Build Result
NOT_APPLICABLE for deployment. The local image was not built.

### Container Runtime Result
NOT_APPLICABLE. `docker compose up` was not run (VAL-208). The Docker engine was used only through the existing test database container.

### Findings
VAL-208 (INFO).

## 8. Workflow Validation

### Trigger and Execution Flow
- `ci.yml`: push to `main` and pull requests.
- `post-deploy-smoke.yml`: `deployment_status` (Production, `success`) and `workflow_dispatch`.

Both were observed for `4088139`: CI `46826320229` (success), smoke `46826362874` (success). Preview smoke runs are skipped by design (for example `46822275064`).

### Build, Test, Packaging, Deployment, Verification Stages
- Build: §5. Test: §6 (CI runs the project browser suite, not the QA browser suites: VAL-206).
- Packaging: not applicable.
- Deployment: Vercel Git integration, in parallel with CI and not gated (VAL-204); once it skipped a merge (VAL-212).
- Verification: post-deploy smoke, which now requires the five ordering switches to be on; it passed.

## 9. Deployment Validation

### Target
Vercel (client and function) and Neon (PostgreSQL), `https://vetcare-mvp.vercel.app`; consistent with ARCHITECTURE_V3 §5.5.

### Deployment Procedure
`DEPLOYMENT.md` §8.2 (every release), §8.3 (how iteration 3 reached Production, as a timeline) and §8.4 (switches). The new §8.4 was checked against the code: `git show 4088139:src/shared/config.js` implements "unset in production = five on; empty = none", and `git show e8afed4:src/shared/config.js` proves the rollback hazard (VAL-201).

### Execution Evidence
- Deployment `8218650280`: `4088139`, Production, `success` at 2026-12-02T06:39:31Z. It is the latest Production deployment (the previous is `8212262423`, `e8afed4`).
- No Production deployment exists for `9bada51` (VAL-212).

### Result
**VERIFIED** for `4088139`, ordering included.

## 10. Deployment Verification

| Check | Result |
|---|---|
| `/api/health`, `/api/health/db` | `{"status":"ok"}` and `{"status":"ok","database":"ok"}` |
| `GET /api/session` without a cookie | `state: none`, `features`: the five names; `Cache-Control: no-store` (generation step 07:07Z, validator 07:14Z) |
| `GET /api/owner/orders`, `/api/provider/orders` | 401 `UNAUTHENTICATED` both (switch on) |
| Four write operations, own origin, no session, nil UUID | 401 `UNAUTHENTICATED` each (availability, order status, owner cancel, provider cancel) |
| Smoke by hand, Production | **11 passed, 0 failed, 0 skipped**, twice |
| Smoke in the pipeline for `4088139` | run `46826362874` success |
| Client revision | Served asset names and SHA-256 equal the clean rebuild of `4088139` |
| Client features | «Revisar una foto», «Hacer pedido», «Pedir producto», «Cancelar pedido», «Mis pedidos», «VetCare no procesa» and the model name present; «Confirmar pedido» absent |
| Wasm asset | 200, `application/wasm`, 26,861,777 bytes |
| Headers | `Strict-Transport-Security` present; no `Content-Security-Policy` |
| New smoke checks, local production mode (version 4.0) | five switches: 8/8; empty `FEATURES`: SMOKE-10 and SMOKE-11 fail, six pass; without `order_status`: SMOKE-11 fails |
| Signed-in flows, model download on the hosted site | Not exercised (VAL-205) |

## 11. Security Validation

- **Secret handling:** the scan of `DEPLOYMENT.md`, the new evidence, the workflows and the smoke script found nothing (the known demo password of `compose.yaml` is outside the scan, VAL-208). The smoke test sends no real credential (SMOKE-06 uses a fixed non-existent identity). SMOKE-10/11 and the route probes send no session and a nil UUID; nothing can be created or changed. **No account, order or data was created in Production** by this round.
- **Permissions:** `contents: read` in both workflows; actions pinned to major tags (P08-RISK-003).
- **Switch guard:** feature, then session, then role (`src/http/middleware.js`). With the switches on, every ordering operation probed answers 401 without a session. Role and ownership rules were not exercised against Production; they are covered by the 17 security and 26 integration tests run locally on the same tree.
- **Dependencies:** `npm audit --omit=dev` 0 vulnerabilities; the deployed lockfile has the fixed versions. Nothing in the pipeline re-runs the audit, so new advisories will go unnoticed until someone does.
- **Privacy:** photos stay in the browser (ADR-023). The model request goes to Hugging Face (`DEPLOYMENT.md` §12). The deployed page sends no CSP, so the request is not blocked; any future CSP must allow it.

## 12. Environment and Configuration Audit

| Configuration Item | Expected | Present | Classification | Result |
|---|---|---|---|---|
| `APP_ORIGIN` (Vercel) | Public origin | Confirmed by SMOKE-05/06 (pipeline and by hand) | PUBLIC CONFIGURATION | PASS |
| `DATABASE_URL` (Vercel) | Pooled Neon string | Confirmed by SMOKE-02 | SECRET | PASS |
| `DATABASE_URL_UNPOOLED` | DevOps only | Not in the repository or workflows | SECRET | PASS |
| **`FEATURES` (Vercel)** | Unset (default: five on) or the five names | **Not inspectable by this session.** Team-reported correct (2026-12-02). Behavior shows the five on, which is what either value gives | PUBLIC CONFIGURATION | PASS (by behavior) |
| `SMOKE_EXPECT_ORDERING` | `1` in the post-deploy workflow | In `main`; the workflow ran with it and passed | PUBLIC CONFIGURATION | PASS |
| `TEST_DATABASE_URL` (CI) | Service container | `ci.yml` | ENVIRONMENT-SPECIFIC | PASS |
| GitHub `SMOKE_BASE_URL`, `APP_ORIGIN` | Defined | Smoke run green with `SMOKE_REQUIRE_ALL` | PUBLIC CONFIGURATION | PASS |
| New variables in iteration 3 | None expected | None in `.env.example`; the only new name is the workflow-side `SMOKE_EXPECT_ORDERING` | — | PASS |

## 13. Documentation Validation

`DEPLOYMENT.md` v5.0 was compared with the repository, the GitHub API, the live service and the rebuild:
- Revision, deployment ids, run ids, asset names and hashes, wasm size, migration list, variables, the old guard, the test counts and the audit result match the evidence files (validation checks §5 to §7: all referenced evidence files exist, all ids exist in the API).
- **Corrected during cross-checking, before this report:** the rollback hazard was first written as "any ordering name"; the old guard in `e8afed4` omits `stock`, so the text now lists the four names it refuses.
- Statements not proven are labeled: team-reported tests and the model download, `FEATURES` in Vercel, migration `003` on Neon, the kill switch (the team reports Vercel accepts an empty value), the cause of VAL-212.
- The statement "ordering is live in Production" rests on the live evidence of §10, not on a team statement. The statement "a signed-in ordering flow works on the hosted site" is **not made**.
- Statements of version 4.0 that no longer hold (ordering off; release steps; "not deployed" list; the two addenda) were replaced; version 4.0 is kept as `DEPLOYMENT_V4.md`.

## 14. Architecture Consistency Audit

| Deployment Element | Architecture Source | Classification | Result |
|---|---|---|---|
| Vercel CDN + one function + Neon | ARCHITECTURE_V3 §5.5, ADR-014 | CONSISTENT | PASS |
| Ordering module in the same function | ARCHITECTURE_V5 | CONSISTENT | PASS |
| No migration for iteration 3 | ARCHITECTURE_V5 | CONSISTENT (`migrations/` unchanged by iteration 3) | PASS |
| Photo recognition in the browser, model from the Hub | ADR-023 | CONSISTENT | PASS |
| Switches on in production after PRIOR-013 | ARCHITECTURE_V5 §15 | CONSISTENT; the decision is taken, the code follows it, Production shows it | PASS |
| Local Docker stack not deployed | ARCHITECTURE_V4 §19.3 | CONSISTENT | PASS |

## 15. Traceability Summary

1. **Decision:** PRIOR-013 (2026-12-01): all five switches on in Production.
2. **Code:** `src/shared/config.js` (lock removed, then production default = five on), `tests/ordering.test.js`, TEST-SEC-303, `scripts/smoke-test.js`, `post-deploy-smoke.yml`, `compose.yaml`, `package-lock.json`.
3. **Deployed:** `4088139` (pull request #32); CI `46826320229`; deployment `8218650280`; smoke `46826362874`.
4. **This round:** Production re-reads, smoke 11/11 twice, rebuild hash comparison, 813 tests on an identical tree, audit.
5. **Open:** the items of §4 (CI gate, skipped merge, team-reported checks).

## 16. Scope / Change Audit

> No unsupported scope or deployment expansion detected.

Changes made by this re-run:
- `artifacts/08_deployment/DEPLOYMENT.md` rewritten as v5.0 (v4.0 copied unchanged to `DEPLOYMENT_V4.md`).
- This report and the new evidence files `p08_iter3_release_*`.
- No change to code, tests, workflows, `vercel.json`, `compose.yaml`, the lockfile or any migration. No file was committed. A temporary git worktree used for the rebuild was removed.

## 17. Recommended Corrections

1. **VAL-212:** read why `9bada51` was not deployed; confirm every merge by its deployment record.
2. **VAL-204:** require `build-and-test` on `main`, or keep accepting the risk.
3. **VAL-205 / VAL-207:** record one signed-in ordering flow and one photo check on the hosted site; attach the `migrate:status` output.
4. **VAL-213:** none required (team-reported); record the result if the kill switch is used.
5. **VAL-206:** optional CI step for the QA browser suites; consider an `npm audit` step.

## 18. Advance Readiness

- Build functioning: **YES**
- Tests functioning: **YES**
- Deployment functioning: **YES** (`4088139`)
- Deployment verified: **YES**, including the five ordering switches, with the limits of VAL-205.

Result: **READY** to proceed.

## 19. Final Decision

**Result:** PASS_WITH_WARNINGS

### Conditions to Proceed
- P09 may start.
- P09 may say that Production runs iteration 3 **with ordering on**, citing `DEPLOYMENT.md` v5.0 §9; it must not claim that a signed-in ordering flow, the model download on the hosted site or the model's accuracy were verified (VAL-205).
- `DEPLOYMENT.md` keeps `READY_WITH_ASSUMPTIONS`.

### Conditions to Revalidate
- Any new Production deployment, or a change to `vercel.json`, `src/index.js`, the workflows or the Vercel/Neon configuration (including `FEATURES`).
- Enabling the required check (VAL-204), or learning why `9bada51` was skipped (VAL-212).
- A signed-in ordering flow or a model check on the hosted site, when someone records one.

## 20. Validator Integrity Statement

- **No source artifact was modified by the validation.** `DEPLOYMENT.md` was rewritten during generation, before this report; the one correction found during cross-checking (§13) is disclosed. No code was changed in this round.
- **No deployment decision was invented.** PRIOR-013 was decided by the team in chat on 2026-12-01. The target, domain, revision, hashes and variables come from the repository, the GitHub API and the live service. The cause of VAL-212 is stated as unknown.
- **No unsupported infrastructure was approved without being identified.** The Docker files are identified as local-only.
- **No secrets were reproduced.** The only credential-like string known is the demo database password already in `compose.yaml`; it is named, not copied.
- **No tests were accepted merely because a workflow step existed.** The suites were re-executed locally, on a tree identical to the deployed one (§6). GitHub's job logs were not readable, so the CI counts rest on the local runs.
- **No deployment was marked successful without adequate evidence.** The success applies to `4088139`, and ordering being live is shown by the live responses. The hosted signed-in flow and the model download are reported as not exercised.
- **Findings are evidence-based.** Team statements are reported as such (VAL-205, VAL-207).

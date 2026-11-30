# P08 Deployment Validation Report

## 1. Validation Metadata

- **Validator:** P08 Deployment Validator
- **Project:** VetCare (ai-mvp-pipeline), MVP, iteration 2 (SPRINT-002 scope)
- **Deployment Version:** `artifacts/08_deployment/DEPLOYMENT.md` v3.0
- **Validation Date:** 2026-11-30 (iteration 2). Earlier rounds are kept unchanged:
  - `DEPLOYMENT_VALIDATION.md` (2026-10-12, `BLOCKED`);
  - `DEPLOYMENT_VALIDATION_V2.md` (2026-10-14, `PASS_WITH_WARNINGS`).
- **Architecture Version / Source:**
  - `ARCHITECTURE_V3.md` §5.5 (deployment view, unchanged by iteration 2);
  - `ARCHITECTURE_V4.md` (iteration-2 delta: COMP-013, §4.2 speech services, §8.2 migration `002`, §19.3 local Docker stack).
- **Code Revision:**
  - Deployed and validated: `9251e2c` (`main`, Production since 2026-11-10T21:40:40Z).
  - Repository at validation time: `dev` `4820855`, plus the uncommitted P08 files (`DEPLOYMENT.md` v3.0, `DEPLOYMENT_V2.md`, this report, `evidence/p08_iter2_*`).
- **Test Source:**
  - `artifacts/07_qa/*_V2.md` (P07 round 3, `PASS_WITH_WARNINGS`, verified on `dev`);
  - the executions of this round on `9251e2c`.
- **Overall Result:** **PASS_WITH_WARNINGS**
- **Advance Condition:** Build + Tests + Deployment, all functioning and verified. **Satisfied for the deployed revision.**

## 2. Executive Summary

**Scope decision.** The team decided (2026-11-30) that this P08 moves no code: the iteration-2 functionality that the second MVP needs (voice and the assistant) is already in Production. The validation therefore asks whether `DEPLOYMENT.md` v3.0 correctly describes what is deployed, and whether that deployment is built, tested and verified.

**What is verified for `9251e2c`.**
- **GitHub:** CI run `42907160509` (every step green, browser E2E included); Production deployment `7695045969` (`success`); post-deploy smoke run `42907354304` (green). No Production deployment followed.
- **Client identity:** a clean local rebuild of `9251e2c` produces exactly the content-hashed client files that Production serves.
- **Test suites:**
  - on `9251e2c` itself: project suite 301/301 and QA suite 143/143 locally;
  - the current P07 QA suite against `9251e2c` passes 235/241. Each of the 6 failures maps to a change on `dev` that is not deployed.
- **Live checks:**
  - the smoke test, re-run by hand, passes 9/9;
  - the iteration-2 routes exist in Production and are guarded.

**Why not `PASS`.** The warnings do not invalidate the verified path:
- Production has two known dependency vulnerabilities that are already fixed on `dev` (VAL-101).
- CI is still not an enforced gate (VAL-102, carried from round 2).
- Production is older than the code P07 verified, and the repository documentation describes `dev` (VAL-103).
- Signed-in iteration-2 behavior in Production and migration `002` on Neon rest on team statements only (VAL-105).
- The automated smoke test does not cover iteration 2 (VAL-104).

No finding is critical or high.

**Independence limitation.** The same AI session produced `DEPLOYMENT.md` v3.0 and this report. To reduce that bias:
- The deciding evidence comes from systems other than the assistant: the GitHub REST API, the live HTTP service, the Vercel deployment records and a rebuild compared with the served bundle.
- The validator re-read Production and GitHub independently (`evidence/p08_iter2_validation_checks.txt`).
- Two inaccuracies of the first draft of `DEPLOYMENT.md` v3.0 were found and corrected before this report (§13).

## 3. Structural Validation

| Artifact / Area | Present | Valid | Executed / Verified | Notes |
|---|---|---|---|---|
| Workflow `ci.yml` | Yes | Yes (parses; `contents: read`; `ubuntu-24.04`; 9 steps; guard, build, project tests, Playwright, browser E2E, QA tests) | **Executed on GitHub:** run `42907160509` on the deployed commit, all steps `success` | Identical on `main` and `dev` |
| Workflow `post-deploy-smoke.yml` | Yes | Yes (parses; `contents: read`) | **Executed:** run `42907354304` on the Production deployment of `9251e2c`, `success` | Identical on `main` and `dev` |
| `vercel.json` | Yes | Yes | **Executed by Vercel:** deployment `success`; SMOKE-01/07/08/09 pass | Unchanged since round 2 |
| Docker | For deployment: no (by architecture). On `dev`: `Dockerfile`, `.dockerignore`, `compose.yaml` for a local demo | N/A for deployment | Not built or run (VAL-107) | Correctly scoped as local-only in `DEPLOYMENT.md` §6 and ARCHITECTURE_V4 §19.3 |
| `DEPLOYMENT.md` | Yes (v3.0) | Yes: the 15 required sections in order | Cross-checked against the repository, the GitHub API, the live service and a rebuild (§13) | v2.0 kept as `DEPLOYMENT_V2.md` |
| Environment configuration | Yes | Yes (§12) | Production variables confirmed by behavior (SMOKE-02/05/06) | Iteration 2 added no variable (verified by diff) |
| Deployment verification (`scripts/smoke-test.js` + route probes) | Yes | Yes | **Executed against Production:** smoke 9/9; probes of 9 iteration-2 routes return 401 | Probes are manual (VAL-104) |
| Deployment | Yes | Yes | **Executed:** Production deployment of `9251e2c`, `success` | §9 |

## 4. Findings

Status of the round-2 findings:
- VAL-001 is open, carried as VAL-102.
- VAL-002 is closed: the runner image and the `@v7` actions ran green for `00d58a8`, `349e1aa` and `9251e2c`.
- VAL-003 stays resolved (ARCHITECTURE_V3).
- VAL-004 stays resolved.
- VAL-005 and VAL-006 were closed by attestation in round 2.
- VAL-007 is carried as VAL-108.
- VAL-008 is unchanged; logs are still not public.

| ID | Severity | Category | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| VAL-101 | MEDIUM | Security | **Production runs dependencies with known vulnerabilities.** `npm audit --omit=dev` on the lockfile of `9251e2c`: body-parser 2.3.0 is **high** (GHSA-27r3-jxmh-p828, denial of service through trailing bytes after a compressed body); qs 6.16.0 is **moderate** (GHSA-6pq8-jhm2-2vcw, denial of service in `stringify`). Both are in Express's request path. `dev` has the fixed versions (0 vulnerabilities) but is not deployed. Exploitability for this app was not analyzed | `evidence/p08_iter2_npm_audit_deployed.txt`; `DEPLOYMENT.md` §12, P08-RISK-009 | Release the lockfile, alone or with `dev`, through the normal §8.2 procedure. It is a lockfile-only change: no migration and no code |
| VAL-102 | MEDIUM | Deployment Configuration Defect | **CI is still not an enforced gate** (round-2 VAL-001). `main`: `protection.enabled: false`, `required_status_checks.enforcement_level: off`. Every Production commit so far had green CI, but nothing enforces it | `evidence/p08_iter2_github_history.txt`, `p08_iter2_validation_checks.txt` | Repository admin: require `build-and-test` on `main` |
| VAL-103 | MEDIUM | Documentation / Release Consistency | **Production is older than the verified code, and the repository describes `dev`.** P07 verified `dev`. `docs/`, `UX_SPEC_V4` and the requirements v4.3 describe behavior that Production does not have: the V4 look, search by provider name (CR-P06-002), the DEF-103 rule and the pets fixes. `DEPLOYMENT.md` documents this correctly (P08-LIMIT-007, by team decision), so this is not a P08 documentation defect. It matters to users and to P09/P10 | `evidence/p08_iter2_qa_suite_on_deployed_revision.tap` (235/241, failures = these differences); `git log origin/main..origin/dev` | P09: state in user-facing documentation which revision Production runs, or release `dev`. P10: evaluate against the deployed behavior |
| VAL-104 | LOW | Verification Coverage | The automated smoke test has no iteration-2 check. The 401 probes of the new routes were run by hand and do not reach the database | `DEPLOYMENT.md` §7.3, §9; `p08_iter2_route_probes.txt` | Optional: add read-only route-existence checks to `scripts/smoke-test.js` in a later P08 |
| VAL-105 | LOW | Unsupported Assumption (documented) | Team-reported, not observed: migration `002` applied on Neon; manual tests (real speech, Firefox, Safari, mobile devices, screen reader, hosted app) passed. No record, versions or build identifier | `DEPLOYMENT.md` §9, P08-LIMIT-008; `TEST_ANALYSIS_REPORT_V2.md` §12 | Attach `npm run migrate:status` output (with no connection string) and a short record of the manual tests (date, browser, device, build) |
| VAL-106 | LOW | Test Integration | The 22-test P07 QA browser suite (`artifacts/07_qa/test_suites/e2e`) is not run by CI; only the project's `tests/e2e` is | `ci.yml`; `DEPLOYMENT.md` P08-LIMIT-009 | Optional: add a CI step with `--config artifacts/07_qa/test_suites/e2e/playwright.qa.config.js` |
| VAL-107 | INFO | Scope | `Dockerfile`, `.dockerignore` and `compose.yaml` (on `dev` since `1e70077`) are a local demo stack. They are documented as such and are not part of the deployment. P08 did not build or run them, and `DEPLOYMENT.md` makes no claim that they work | `DEPLOYMENT.md` §6; ARCHITECTURE_V4 §19.3 | None for P08 |
| VAL-108 | INFO | Unsupported Assumption (documented) | Rollback (Vercel Instant Rollback, Neon restore) is still not exercised. Migration `002` is additive, so a code rollback needs no schema rollback (not tested on Neon) | `DEPLOYMENT.md` §10 | None required |

## 5. Build Validation

### Build Definition
`npm run build` runs `vite build` in the client workspace, with output in `public/`.
- `ci.yml` runs it after `npm ci` and the database guard.
- On Vercel, `@vercel/static-build` runs the same script.

### Execution Evidence
- GitHub run `42907160509`, step "Build": `success`.
- Local clean `npm ci` + `npm run build` of `9251e2c` in a separate worktree:
  - result: `✓ built`, with `index-FliW_7gA.js` and `index-ut7iXz_W.css`;
  - Production serves the same two names (generation evidence and the validator's own re-read).

### Result
**PASS**

## 6. Test Validation

### Test Definition
The workflow runs, in order:
1. `npm test`;
2. `npm run test:e2e` (Playwright Chromium, after `npx playwright install --with-deps chromium`);
3. `node --test "artifacts/07_qa/test_suites/**/*.test.js"`.

A guard step fails the job if the test database is missing or in the C locale, so database tests cannot be skipped silently.

### Execution Evidence
- **GitHub run `42907160509` (`9251e2c`):** guard, project suite, Playwright install, browser E2E and QA suite all `success`. Job logs are not public, so the per-test counts on GitHub were not read.
- **Local on `9251e2c`** (Node 22, throwaway PostgreSQL 18, ICU es-CO): project suite **301/301**, QA suite **143/143**, 0 skipped.
- **Browser suite:** not re-run locally, because its configuration fixes ports 3000/5173, which are not used on this machine. The green GitHub step is the evidence.
- **The current P07 QA suite (241) against the code of `9251e2c`:** **235/241**. The 6 failures are not defects of the deployment; they are behavior added on `dev` after `9251e2c`:
  - TEST-VS-001 and TEST-AS-024 (CR-P06-002);
  - TEST-AS-018, -019 and -040 (DEF-103 decision);
  - TEST-UT-106, which expects the V4 phrase-by-phrase reading. Its protective part (prices and times spoken whole) passes on `9251e2c`.

### Result
**PASS** for the deployed revision's own test suites. The P07 iteration-2 results apply to `dev`, not to Production (VAL-103).

## 7. Docker Validation

### Configuration Review
- **Deployment:** none, by architecture (ARCHITECTURE_V3 §5.5). `DEPLOYMENT.md` §6 is consistent with this.
- **Local demo stack on `dev`:** `Dockerfile` (`node:22-bookworm-slim`, `npm ci`, `npm run dev:api`, exposes 3000/5173) and `compose.yaml` (database, migrate, seed, api, web). It is documented as local only.

### Image Build Result
NOT_APPLICABLE for the deployment. The local image was not built.

### Container Runtime Result
NOT_APPLICABLE.

### Findings
VAL-107 (INFO).

## 8. Workflow Validation

### Trigger and Execution Flow
- `ci.yml`: push to `main` and pull requests.
- `post-deploy-smoke.yml`: `deployment_status` (Production, `success`) and `workflow_dispatch`.

Both were observed for `9251e2c`. Since 2026-10-14 there have been 14 CI runs (10 green; the 4 red ones are on intermediate pull-request commits, and every merge commit on `main` is green) and 47 smoke runs (3 Production successes, 44 Preview skips by design).

### Build Stage
Covered in §5.

### Test Stage
Covered in §6. The browser suite added by `1d59b8a` runs in CI. The P07 QA browser suite does not (VAL-106).

### Packaging / Container Stage
Not applicable (Vercel builds the commit).

### Deployment Stage
Vercel Git integration. It runs in parallel with CI and is not gated (VAL-102).

### Verification Stage
Post-deploy smoke on Production: green for `9251e2c`. It has no iteration-2 check (VAL-104).

## 9. Deployment Validation

### Target
Vercel (client and function) and Neon (PostgreSQL), domain `https://vetcare-mvp.vercel.app`. This is unchanged and consistent with ARCHITECTURE_V3 §5.5.

### Deployment Procedure
`DEPLOYMENT.md` §8.2: pull request with green CI, manual migrations before merge, merge to `main`, smoke check. §8.3 records how iteration 2 actually went; §8.4 records how to release the current `dev`.

### Execution Evidence
- Deployment `7695045969`: `9251e2c`, Production, `success` at 2026-11-10T21:40:41Z.
- The validator's re-read shows it is still the latest Production deployment (the previous one is `349e1aa`).

### Result
**VERIFIED**

## 10. Deployment Verification

| Check | Result |
|---|---|
| `/api/health` | 200 `{"status":"ok"}` (generation run and validator re-read) |
| `/api/health/db` | 200, database ok (SMOKE-02 and validator re-read) |
| Smoke test, all 9 checks, `SMOKE_REQUIRE_ALL=1` | 9 passed, 0 failed, 0 skipped (by hand, 2026-11-30), plus GitHub run `42907354304` |
| Iteration-2 routes | 9 routes answer 401 `UNAUTHENTICATED` without a session; an unknown route answers 404, so the routes exist and are guarded |
| Client revision | Served asset names equal the rebuild of `9251e2c` |
| Iteration-2 client features | Present in the served bundle: assistant, speech recognition and synthesis, «Escuchar», pets, reschedule |
| Signed-in iteration-2 flows | Team-reported only (VAL-105) |

## 11. Security Validation

- **Secret handling:** the secret scan of `DEPLOYMENT.md`, the new evidence and the workflows found nothing. The workflows use no secrets. The probes and the smoke test sent no credentials (SMOKE-06 uses a fixed non-existent identity) and wrote no data.
- **Permissions:** `contents: read` in both workflows. Actions are pinned to major tags (P08-RISK-003, unchanged).
- **Sensitive logs:** the assistant logs no question (BR-050; verified on `dev` by TEST-AS-005; `9251e2c` passes the same test in the 235 of §6).
- **Exposed interfaces:** HTTPS only. The new routes require a session; the health endpoints return only `ok`.
- **Security-sensitive configuration:** dependency vulnerabilities in Production (VAL-101). Speech audio is handled by the browser vendor, not by VetCare (ARCHITECTURE_V4 §4.2), and `DEPLOYMENT.md` §12 documents it.

## 12. Environment and Configuration Audit

| Configuration Item | Expected | Present | Classification | Result |
|---|---|---|---|---|
| `APP_ORIGIN` (Vercel) | Public origin | Confirmed by SMOKE-05/06 | PUBLIC CONFIGURATION | PASS |
| `DATABASE_URL` (Vercel) | Pooled Neon string | Confirmed by SMOKE-02 | SECRET | PASS |
| `DATABASE_URL_UNPOOLED` | Held by DevOps only | Not in the repository or workflows | SECRET | PASS |
| `FEATURES` | Empty (ordering DEFERRED) | Not re-inspected (team-checked 2026-10-14) | PUBLIC CONFIGURATION | UNVERIFIED (documented) |
| `TEST_DATABASE_URL` (CI) | Service container | `ci.yml` | ENVIRONMENT-SPECIFIC | PASS |
| `VETCARE_E2E_SCHEMA` | Per-run schema | `playwright.config.js` | ENVIRONMENT-SPECIFIC | PASS (newly documented) |
| GitHub `SMOKE_BASE_URL`, `APP_ORIGIN` | Defined | Smoke run green with `SMOKE_REQUIRE_ALL` | PUBLIC CONFIGURATION | PASS |
| New variables in iteration 2 | None expected (ADR-022: no speech key) | None (`.env.example` and `config.js` unchanged `8c439b7`→`9251e2c`) | — | PASS |

## 13. Documentation Validation

`DEPLOYMENT.md` v3.0 was compared with the repository, the GitHub API, the live service and the rebuild:
- Revision, deployment id, run ids, dates, workflow steps, migration list, variables, probes and asset names match the evidence.
- The differences between Production and `dev` are listed, and the 235/241 run confirms them.
- **Corrected before this report (found during cross-checking):**
  1. The first draft listed «the restored account-type selector at sign-in» as missing in Production. It is not missing: Production (`9251e2c`) has the selector, which the V4 redesign removed on `dev` and the audit restored. The pets fixes, by contrast, do apply to Production's code; the list was corrected.
  2. Migration `002` was described as «two columns with defaults». It adds two nullable `removed_at` columns and two partial indexes.
  3. The four red CI runs were said to be «not merged» where applicable. Two of those commits are ancestors of `main`; each was followed by a green run before the merge. The wording was corrected in the document and in the evidence.
- No statement describes behavior that does not exist. The team-reported items are labeled as such.

## 14. Architecture Consistency Audit

| Deployment Element | Architecture Source | Classification | Result |
|---|---|---|---|
| Vercel CDN + one function + Neon | ARCHITECTURE_V3 §5.5, ADR-014 | CONSISTENT | PASS |
| `builds`/`routes` in `vercel.json` | ARCHITECTURE_V3 P05-CHG-001 | CONSISTENT | PASS |
| Iteration-2 modules in the same function | ARCHITECTURE_V4 §6 | CONSISTENT | PASS |
| Browser speech, no server service or key | ADR-022, V4 §4.2 | CONSISTENT | PASS |
| Migration `002` applied manually | V4 §8.2, P05-ASM-015 | CONSISTENT (application team-reported) | PASS_WITH_ASSUMPTION |
| Local Docker stack, not deployed | V4 §19.3 | CONSISTENT | PASS |
| No CI product named, GitHub Actions used | P08-ASSUMPTION-001 | ASSUMPTION (documented) | PASS |

## 15. Traceability Summary

The chain from source to running service:
1. **Architecture:** V3 §5.5 and V4.
2. **Code:** `9251e2c`.
3. **CI:** run `42907160509`, green, browser E2E included.
4. **Deployment:** Vercel deployment `7695045969`, Production, `success`.
5. **Smoke:** run `42907354304`, green.
6. **This round:** manual smoke 9/9, iteration-2 route probes, rebuild with identical client assets, local suites 301/301 and 143/143, and the P07 suite at 235/241 with every failure traced to a `dev`-only change.

P07 (iteration 2) traces to `dev`. Its relation to Production is quantified by that 235/241 run.

## 16. Scope / Change Audit

> No unsupported scope or deployment expansion detected.

- No workflow, `vercel.json`, Docker, test or application file was changed by this P08.
- The Docker files on `dev` predate this stage, are documented in ARCHITECTURE_V4 §19.3, and are correctly excluded from the deployment.

## 17. Recommended Corrections

1. **VAL-101:** release the updated lockfile (no code or migration needed).
2. **VAL-102:** require `build-and-test` on `main` (repository admin).
3. **VAL-103:** in P09, make visible that Production runs `9251e2c`; P10 should evaluate the deployed behavior. Alternatively, release `dev` and re-run P08.
4. **VAL-105 (recommended):** record the manual test details and the `migrate:status` output.

## 18. Advance Readiness

- Build functioning: **YES**
- Tests functioning: **YES**
- Deployment functioning: **YES**
- Deployment verified: **YES** (for `9251e2c`)

Result: **READY**

## 19. Final Decision

**Result:** PASS_WITH_WARNINGS

### Conditions to Proceed

- P09 may start.
- P09 must not describe `dev`-only behavior as available in Production without saying so (VAL-103).
- `DEPLOYMENT.md` keeps `READY_WITH_ASSUMPTIONS`.

### Conditions to Revalidate

- Any new Production deployment, in particular releasing `dev` or the lockfile (it closes VAL-101 and changes VAL-103).
- Enabling the required check (VAL-102).
- Any change to `vercel.json`, `src/index.js`, the workflows or the Vercel/Neon configuration.

## 20. Validator Integrity Statement

- **No source artifact was modified by the validation.** The corrections of §13 were made to `DEPLOYMENT.md` during generation, before this report, and are disclosed here.
- **No deployment decision was invented.** The target, domain, revision and variables come from the repository, the GitHub API and the live service. The decision not to move code is the team's.
- **No unsupported infrastructure was approved without being identified.** The Docker files are identified as local-only (VAL-107).
- **No secrets were reproduced.**
- **No tests were accepted merely because a workflow step existed.** The suites were re-executed locally on the deployed revision. Where a suite was not re-run (the browser suite), the report says so.
- **No deployment was marked successful without adequate evidence.** Deployment records, workflow runs, a direct smoke run, route probes and an asset comparison support it.
- **Findings are evidence-based.** Team statements are reported as such (VAL-105).

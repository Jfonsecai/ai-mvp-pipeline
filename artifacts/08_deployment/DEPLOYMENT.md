# Deployment Guide

## 1. Document Metadata

- **Version:** 3.0 (iteration 2, P08 run on 2026-11-30).
  - Version 2.0 (iteration 1, 2026-10-14) is kept unchanged as `DEPLOYMENT_V2.md`.
  - Version 1.0 (2026-10-12, `BLOCKED`) is in git history.
- **Stage:** P08 CI/CD Deployment.
- **Status:** READY_WITH_ASSUMPTIONS (see section 15).
- **Source Revision (deployed):** `9251e2c` (`main`, "Merge pull request #15 from Jfonsecai/dev").
  - Vercel deployed it to Production on 2026-11-10T21:40:40Z (deployment `7695045969`, state `success`).
  - It is the revision that this document describes and that section 9 verifies.
  - No Production deployment has happened since.
- **Not deployed:** `dev` at `4820855` (2026-11-30) is 8 commits ahead of `main`. On 2026-11-30 the team decided not to move code in this P08: it documents the deployed revision, and the differences are recorded as limitations (section 14, P08-LIMIT-007).
- **Architecture Source:**
  - `artifacts/05_architecture/ARCHITECTURE_V3.md` for the deployment view (§5.5, change P05-CHG-001), which iteration 2 did not change.
  - `ARCHITECTURE_V4.md` (iteration-2 delta) for components COMP-013+, migration `002` (§8.2), browser speech services (§4.2, ADR-022) and the local Docker stack (§19.3).
- **Test Source:**
  - `artifacts/07_qa/TEST_EXECUTION_REPORT_V2.md`, `TEST_ANALYSIS_REPORT_V2.md` (round 3, `PASS_WITH_WARNINGS`), `BUG_FIX_REPORT_V2.md`. These verified `dev`, not the deployed revision.
  - The executions of this run on the deployed revision (section 9).
- **Workflow:**
  - `.github/workflows/ci.yml` (P08-WF-001);
  - `.github/workflows/post-deploy-smoke.yml` (P08-WF-002);
  - `scripts/smoke-test.js` (P08-CHECK-001);
  - `vercel.json` (P08-DEPLOY-001).
  - These files are identical on `main` and `dev`.
- **Containerization:** none for the deployment (P08-DOCKER-001). Since `1e70077` (2026-11-19, on `dev` only), `Dockerfile`, `.dockerignore` and `compose.yaml` define a **local demo** stack that Vercel does not use (section 6).

Classification used below: FACT (supported by an artifact or by execution evidence), ASSUMPTION, DECISION, PROPOSAL, UNKNOWN.

**What changed since version 2.0.**
1. **Iteration 2 is in Production.** Three pull requests were merged into `main` after 2026-10-14: `00d58a8` and `349e1aa` (2026-10-14) and `9251e2c` (2026-11-10). Each push to `main` got a green CI run and a green post-deploy smoke run. The deployed client contains:
   - the assistant;
   - voice search;
   - spoken answers;
   - pet management;
   - rescheduling.

   The new iteration-2 API routes answer in Production (section 9).
2. **Migration `002_iteration2_removal.sql`** is on `main`. The team stated on 2026-11-29 that it is applied on Neon. This session did not access Neon, so the statement is team-reported (P08-LIMIT-008).
3. **CI runs the browser suite.** `ci.yml` gained two steps (commit `1d59b8a`): "Install Playwright Chromium" and "Tests (browser E2E)" (`npm run test:e2e`). `@playwright/test` became a dev dependency.
4. **P08-RISK-008 is closed.** The pinned runner `ubuntu-24.04` and the `@v7` actions have run green on GitHub for all three pushes to `main` since 2026-10-14.
5. **Production is older than the verified code.** `dev` holds changes verified by P07 that Production does not have: the V4 redesign, the pets screen fixes, CR-P06-002, the DEF-103 rule, and dependency updates that close a high-severity `npm audit` finding (section 14, P08-LIMIT-007).

## 2. Deployment Overview

**What is deployed.** FACT (ARCHITECTURE_V3 §5.5, ADR-014).
- The VetCare modular monolith:
  - a React single-page client, built by Vite into `public/`;
  - one Express application: `src/index.js` exports the app built in `src/application.js`, and all routes are under `/api`;
  - one PostgreSQL database.
- The iteration-2 components (COMP-013 assistant, the voice-search operation, pets, reschedule, working hours, offering removal) are modules of the same Express application. They are not new deployables.
- Speech recognition and synthesis run in the user's browser (Web Speech API, ADR-022). No server-side speech service exists.

**Where.**
- Vercel (Hobby plan) hosts the client (CDN) and the API (one Vercel Function). Neon (Free plan) hosts PostgreSQL. The accounts are managed by Fonseca.
- Production serves `https://vetcare-mvp.vercel.app`. Every deployment also gets a unique URL `https://vetcare-<id>-jfonsecais-projects.vercel.app`, which is protected by Vercel Authentication.
- FACT (TD-14; deployments observed through the GitHub API; HTTP).

**How it is packaged.** There is no image or container. Vercel builds the commit itself:
- `@vercel/static-build` runs `npm run build` and publishes `public/`;
- `@vercel/node` packages `src/index.js` as the function.

FACT (`vercel.json`).

**How the pipeline moves from source to deployment.**

```text
git push / pull request
   │
   ├─► GitHub Actions "CI" (P08-WF-001): npm ci → database guard → build → project tests
   │        → Playwright Chromium → browser E2E tests → QA tests
   │        └─ required-check gate on main: NOT ENFORCED (section 14, P08-RISK-002)
   │
   └─► Vercel Git integration: builds the same commit and deploys it
            (Production for main, Preview for every other branch)
                 │
                 └─► GitHub "deployment_status" event ─► "Post-deploy smoke test" (P08-WF-002):
                        scripts/smoke-test.js against https://vetcare-mvp.vercel.app (read-only, Production only)
```

**Timing.**
- CI and the Vercel deployment start in parallel from the same push. For `9251e2c`, CI ran 21:39:33–21:40:56Z and the Production deployment was created at 21:40:40Z.
- Database migrations are not part of this pipeline. They are applied by hand before the deployment that needs them (section 8).

## 3. Prerequisites

| Need | Detail | Status |
|---|---|---|
| Runtime | Node.js 22 (`.nvmrc` = 22; `engines.node` = `>=22`), npm 10+ | FACT |
| Repository | `Jfonsecai/ai-mvp-pipeline` on GitHub (`origin`), public | FACT |
| CI | GitHub Actions. CI also installs Chromium with `npx playwright install --with-deps chromium` for the browser suite | FACT (runs observed) |
| Hosting | A Vercel project connected to the repository, and a Neon project connected through the Vercel Marketplace | FACT |
| Permissions | Owner of the Vercel and Neon accounts (Fonseca); GitHub admin rights for branch protection and repository variables; DevOps role with the direct Neon connection string for migrations | FACT (TD-14, P05-ASM-015) |
| Secrets | None in the workflows. The Vercel and Neon credentials stay inside Vercel and Neon | FACT |
| Users' browsers (iteration 2) | Voice input needs a browser with `SpeechRecognition`/`webkitSpeechRecognition`, microphone permission and HTTPS; spoken answers need `speechSynthesis`. Production is HTTPS | ARCHITECTURE_V4 §4.2, ADR-022, P05-ASM-020 |

## 4. Architecture and Runtime Requirements

| Aspect | Requirement | Source |
|---|---|---|
| Components | Static client (COMP-001/002) on the Vercel CDN. The Express API (COMP-003 to COMP-010, COMP-012, COMP-013 and the iteration-2 modules) runs as one Vercel Function. PostgreSQL (COMP-011) on Neon | ARCHITECTURE_V3 §5.5, V4 §6 |
| Entry point | `src/index.js` default-exports the Express app created by `createApp` in `src/application.js`; there is no `listen()` on Vercel. It carries an unused `import express` so that Vercel recognizes the file (commit `599ead6`). `scripts/dev-server.js` is for local development only | `src/index.js` |
| Vercel configuration (P08-DEPLOY-001) | `builds`: `package.json` with `@vercel/static-build` (`distDir: public`) and `src/index.js` with `@vercel/node`. `routes`: `/api/(.*)` → `/src/index.js`, then the filesystem, then everything else → `/index.html` (SPA deep links). `builds` and `handle: filesystem` are legacy Vercel features that still work (P05-RISK-020) | `vercel.json`; SMOKE-01/07/08/09 |
| Ports | None on Vercel (HTTPS terminated by the platform). Local development: API 3000, Vite 5173 | `.env.example`, `client/vite.config.js` |
| Network | Browser to Vercel over HTTPS only. The function reaches Neon through the pooled endpoint (`DATABASE_URL`); migrations use the direct endpoint (`DATABASE_URL_UNPOOLED`). No CORS: client and API share one origin | ADR-014, CR-021, CR-024 |
| Persistence | Neon PostgreSQL only. Schema = migrations `001` and `002`. The function and the CDN hold no state; sessions live in the database. The assistant stores nothing (BR-050) | ARCHITECTURE_V3 §5.5, V4 §8.2 |
| External services | Vercel, Neon and GitHub. Outside the system boundary: the browser vendor's speech service, used by Chrome's speech recognition; VetCare never receives audio. The deployed revision loads no other third-party resource; the fonts, images and links of the V4 redesign exist only on `dev` | ARCHITECTURE_V4 §4.2, §19.2; deployed bundle (`evidence/p08_iter2_local_reproduction.txt`) |
| Database locale | A **non-C** UTF-8 locale; accent-insensitive search relies on it. CI checks it on its own database; the Neon locale was not inspected (UNKNOWN) | P07 F-06 |
| Database behavior | Neon scales to zero after 5 idle minutes, so the first request can take several seconds. The pool waits up to 15 s | P05-RISK-014 |
| Deployment Protection | Vercel Authentication protects the unique deployment URLs and Preview deployments. The public domain is not protected | observed 2026-10-14; `environment_url` of deployment `7695045969` is a unique URL |

## 5. Environment Configuration

Never put values in this document, in git or in a workflow file. Iteration 2 added no environment variable: `.env.example` and `src/shared/config.js` are unchanged between `8c439b7` and `9251e2c`.

| Variable / Secret | Type | Required | Purpose | Source / Owner |
|---|---|---|---|---|
| `APP_ORIGIN` | PUBLIC CONFIGURATION, environment-specific | **Yes** (the app refuses to start without it) | Only origin allowed for state-changing requests (CR-021); must equal the public URL. Working in Production (SMOKE-05, SMOKE-06) | Vercel project variable per environment; Fonseca |
| `DATABASE_URL` | SECRET | Yes | Pooled Neon connection string used by the function. Working (SMOKE-02) | Neon integration; Fonseca |
| `DATABASE_URL_UNPOOLED` | SECRET | Only for migrations | Direct connection string for `npm run migrate` | Neon; DevOps role; **never** in GitHub or Vercel build settings |
| `FEATURES` | PUBLIC CONFIGURATION | No (empty = production default) | Ordering release switches (ADR-017). Must stay empty in production: ordering (US-027 to US-033) is DEFERRED. The Vercel value was reported checked by the team on 2026-10-14 and was not re-inspected | Vercel project variable |
| `SESSION_IDLE_MINUTES` / `SESSION_ABSOLUTE_HOURS` | PUBLIC CONFIGURATION | No (defaults 60 / 12) | Session limits (AC-114) | Vercel project variables |
| `NODE_ENV` | PUBLIC CONFIGURATION | No | `production` hides driver messages in error logs. The value on Vercel is UNKNOWN | Vercel |
| `PORT` | PUBLIC CONFIGURATION | No | Local API server only | `.env.example` |
| `TEST_DATABASE_URL` | environment-specific | **Yes in CI and for any complete local run** | Throwaway database for the database tests. Set by `ci.yml`. `npm test` reads `.env`; `node --test` for the QA suite does not, so export it yourself | `ci.yml` / developer |
| `VETCARE_E2E_SCHEMA` | environment-specific | Set by `playwright.config.js` | Per-run schema of the browser suite, created and dropped by its global setup and teardown | `playwright.config.js` |
| GitHub variable `SMOKE_BASE_URL` | PUBLIC CONFIGURATION | Recommended (needed in practice) | Public domain for the smoke test, because the unique deployment URL is protected | GitHub > Settings > Variables; Fonseca |
| GitHub variable `APP_ORIGIN` | PUBLIC CONFIGURATION | **Yes** for the smoke workflow | Enables SMOKE-06; without it the workflow fails on purpose | GitHub > Settings > Variables |
| `BASE_URL`, `SMOKE_REQUIRE_ALL`, `SMOKE_CHECKS` | PUBLIC CONFIGURATION | `BASE_URL` yes, the others optional | Inputs of `scripts/smoke-test.js`: origin to check; `1` turns a skipped check into a failure; `api`/`static`/`all` | Workflow or the person running it |
| `VERCEL` | set by the platform | n/a | `npm run migrate` refuses to run when it is set | Vercel |

Not used and not created: Vercel or Neon API tokens, registry credentials, SSH keys, speech-service keys (ADR-022: no key).

## 6. Docker Configuration

**For the deployment: none. P08-DOCKER-001: NOT APPLICABLE**, unchanged from version 2.0. Vercel builds and runs the application itself and does not run user containers. Section 9 confirms that the target works without one.

**Local demo stack (exists on `dev` only, not deployed).** Commit `1e70077` (2026-11-19) added a local environment that ARCHITECTURE_V4 §19.3 documents:
- `Dockerfile`: `node:22-bookworm-slim`, `npm ci`, starts `npm run dev:api`, exposes 3000 and 5173.
- `.dockerignore`.
- `compose.yaml`: services `database` (`postgres:16-alpine`), `migrate`, `seed` (`scripts/seed-demo.js`), `api` and `web`.

What follows for this deployment:
- These files are not on `main`. Vercel does not use them.
- P08 neither built the image nor ran the stack, so this document makes no claim that they work.
- They are not a deployment target. Using a container in production would be an architecture change (a new ADR), not a P08 detail.

## 7. CI/CD Workflow

### 7.1 `ci.yml` (P08-WF-001), name "CI"

- **Triggers:** `push` to `main` and every `pull_request`.
- **Permissions:** `contents: read`.
- **Job:** one job, `build-and-test`, 15-minute limit, `runs-on: ubuntu-24.04`.
- **Concurrency:** a newer run of the same pull request cancels the older one. Every push keeps its own result.

Steps:
1. **Checkout:** `actions/checkout@v7`.
2. **Environment setup:**
   - `actions/setup-node@v7` with `node-version-file: .nvmrc` and the npm cache;
   - a `postgres:16` service container (`en_US.utf8`, `trust` authentication, reachable only from the runner) provides `TEST_DATABASE_URL`.
3. **Install:** `npm ci`.
4. **Database guard:** fails if `TEST_DATABASE_URL` is unset or unreachable, or if the locale does not fold `Ú` to `ú`.
5. **Build:** `npm run build`.
6. **Tests, project suite:** `npm test`, which is 301 tests on `9251e2c` (321 on `dev`).
7. **Install Playwright Chromium**, then **Tests (browser E2E):** `npm run test:e2e`. This runs the project's `tests/e2e`: 3 reschedule tests on `9251e2c`, and 14 on `dev`, which adds the view walkthrough.
8. **Tests, QA suite:** `node --test "artifacts/07_qa/test_suites/**/*.test.js"`. This is 143 tests on `9251e2c`; on `dev` it is 241, which adds the 98 iteration-2 tests of P07.

The P07 QA browser suite (`artifacts/07_qa/test_suites/e2e`, 22 tests on `dev`) has its own Playwright configuration and is **not** run by CI (P08-LIMIT-009).

The steps run in order, and the first failure stops the job. There is no deploy step, on purpose: the Vercel Git integration deploys.

**Executed on GitHub since 2026-10-14:**
- 14 CI runs: 10 green. The 4 red runs are pull-request runs on intermediate commits (`b439cd6`, `3132a08`, `ffe1bc6`, `f7c89c7`). Each was followed by a green run on a later commit before the merge, and every merge commit on `main` is green.
- The three pushes to `main` (`00d58a8`, `349e1aa`, `9251e2c`) are green.
- Run `42907160509` (`9251e2c`) executed every step successfully, browser E2E included (`evidence/p08_iter2_github_history.txt`).

### 7.2 `post-deploy-smoke.yml` (P08-WF-002), name "Post-deploy smoke test"

Unchanged since version 2.0.
- **Triggers:** `deployment_status`, and `workflow_dispatch` as a manual fallback.
- **When it runs:** automatically only for state `success` in environment `Production`.
- **What it runs:** it checks out the deployed commit and runs `scripts/smoke-test.js` with `SMOKE_REQUIRE_ALL=1`. `BASE_URL` is the manual input, else `vars.SMOKE_BASE_URL`, else `environment_url`.

**Executed since 2026-10-14:** 47 runs. Three succeeded, on the Production deployments of `00d58a8`, `349e1aa` and `9251e2c` (run `42907354304`). The other 44 were Preview deployments, skipped by design.

### 7.3 `scripts/smoke-test.js` (P08-CHECK-001)

Nine read-only checks, unchanged:
1. API health.
2. Database reachability.
3. Session endpoint and `no-store`.
4. Authentication guard.
5. Foreign-origin refusal.
6. Unknown-credentials sign-in (Argon2 and the database).
7. Client entry page.
8. Deep-link rewrite.
9. `/api` NOT_FOUND staying JSON.

It does **not** cover iteration-2 routes. Section 9 adds a manual, read-only probe of them, which is not automated (P08-LIMIT-010).

## 8. Deployment Procedure

### 8.1 One-time setup (requires the account owner): already done

Unchanged from version 2.0, §8.1:
- the repository is connected to Vercel (`main` deploys to Production, every other branch to Preview);
- Neon is connected (`DATABASE_URL` works);
- the repository variables `APP_ORIGIN` and `SMOKE_BASE_URL` are set (the smoke runs pass with `SMOKE_REQUIRE_ALL=1`).

**Still not done: the required status check.** The public GitHub API (2026-11-30) reports `protected: true` for `main`, but `protection.enabled: false` and `required_status_checks.enforcement_level: off`.

To repeat the setup on a new account:
1. Import the repository as one Vercel project.
2. Connect Neon through the Vercel Marketplace.
3. Set `APP_ORIGIN` and an empty `FEATURES` for each environment.
4. Apply migrations `001` and `002` (§8.2).
5. Set the two repository variables.

### 8.2 Each release

1. Open a pull request into `main`. CI must be green; Vercel creates a Preview deployment.
2. If the release adds a SQL file to `migrations/`, the DevOps role applies it to Neon **before** merging:
   ```bash
   DATABASE_URL_UNPOOLED=<direct connection string> npm run migrate:status   # lists applied / pending
   DATABASE_URL_UNPOOLED=<direct connection string> npm run migrate          # applies pending files, idempotent
   ```
   An applied file must never be edited (checksum check); fix forward. `npm run migrate` refuses to run on Vercel.
3. Merge to `main`. CI runs on `main`; Vercel deploys that commit to Production.
4. Check that the post-deploy smoke workflow ran and is green. If it did not start, run it by hand with `https://vetcare-mvp.vercel.app`. A Vercel status "Ready" alone is not a verification.
5. Iteration 2 and later: also probe the guarded routes as in `evidence/p08_iter2_route_probes.txt`, and run the team's manual check of voice and the assistant on a real device (P08-LIMIT-010).

No step deletes data, and the smoke test does not write.

### 8.3 Iteration-2 release as it happened (FACT from the GitHub API, plus a team statement)

- Migration `002_iteration2_removal.sql` is additive and compatible with older code (ARCHITECTURE_V4 §8.2).
- The team states that it applied the migration to Neon; this session did not see it (P08-LIMIT-008).
- The iteration-2 code reached Production through pull request #15 (`9251e2c`, 2026-11-10), with a green CI run and a green smoke run.

### 8.4 Releasing the current `dev` (not done; for when the team decides)

`dev` at `4820855` adds no migration over `main`: `migrations/` holds the same `001` and `002`. Releasing it is the §8.2 procedure without step 2. It also ships:
- the updated lockfile (closes P08-RISK-009);
- the V4 client;
- the fixes listed in P08-LIMIT-007.

After it, re-run this P08 against the new Production revision.

## 9. Deployment Verification

All executions of this run are from 2026-11-30, recorded in `artifacts/08_deployment/evidence/p08_iter2_*`.

| Check | How | Evidence |
|---|---|---|
| Deployed revision | GitHub deployment record, plus a local rebuild compared with what Production serves | Deployment `7695045969` = `9251e2c`, Production, `success` (2026-11-10T21:40:41Z); no later Production deployment. Production's entry page references `assets/index-FliW_7gA.js` and `assets/index-ut7iXz_W.css`. A clean `npm ci` + `npm run build` of `9251e2c` in a separate worktree produces the **same** content-hashed files. The client is traceable; the function rests on the deployment record (P08-RISK-006) |
| Build | CI step "Build"; local rebuild | GitHub run `42907160509`: success. Locally: `✓ built` (`p08_iter2_local_reproduction.txt`) |
| Tests on the deployed revision | CI steps; local re-run on a throwaway PostgreSQL 18 (ICU es-CO) | GitHub run `42907160509`: guard, project suite, browser E2E and QA suite all `success`. Locally on `9251e2c`: project suite **301/301**, QA suite **143/143**, 0 skipped. The browser suite was not re-run locally because its configuration uses ports 3000/5173; the CI run covers it |
| Iteration-2 tests of P07 on the deployed revision | The current QA suite (241 tests from `dev`) run against the code of `9251e2c` | **235/241.** The 6 failures are exactly the behavior that `dev` changed and Production does not have yet: TEST-VS-001, TEST-AS-024 (CR-P06-002, search by provider name); TEST-AS-018, -019, -040 (DEF-103 rule); TEST-UT-106 (expects the V4 phrase-by-phrase reading). Without that last expectation, TEST-UT-106 passes on `9251e2c`: prices and times are spoken whole, so DEF-101 is not in Production (`p08_iter2_qa_suite_on_deployed_revision.tap`, `p08_iter2_local_reproduction.txt`) |
| Deployment succeeded | Vercel deployment status | `success`, "Deployment has completed" |
| Application usable (automated) | `scripts/smoke-test.js` | GitHub run `42907354304` (success) after the deployment. By hand on 2026-11-30 against `https://vetcare-mvp.vercel.app` with `SMOKE_REQUIRE_ALL=1`: **9 passed, 0 failed, 0 skipped**, exit 0 (`p08_iter2_smoke_production.txt`) |
| Iteration-2 routes live and guarded | Requests without a session (read-only) | 9 iteration-2 routes (pets, working hours, offerings, owner/provider reschedule context and reschedule, search, voice search, assistant) answer **401 `UNAUTHENTICATED`**; an unknown route answers 404 `NOT_FOUND`. So the routes exist and the guards run first (`p08_iter2_route_probes.txt`). Database behavior behind them is not reached by these probes |
| Iteration-2 client features present | Text search in the deployed bundle | Assistant greeting, `SpeechRecognition`, `speechSynthesis`, «Escuchar», «Mis mascotas» and «Reprogramar» are present (`artifacts/07_qa/evidence/p07_iter2_round3_deployed_check.txt`) |
| Signed-in flows in Production (voice, assistant, pets, reschedule) and real devices | Team's manual tests | **Team-reported, 2026-11-30:** real speech, Firefox, Safari, mobile devices, a screen reader and the hosted application were tested and passed. No logs, screenshots or versions were provided, and the build tested was not stated. Not reproduced by this session (`TEST_ANALYSIS_REPORT_V2.md` §12) |
| Migration `002` on Neon | Team statement | **Team-reported** (2026-11-29). Not observed by this session |

**Not verified by recorded evidence:**
- `NODE_ENV` in the function;
- the Neon locale;
- the `FEATURES` value now;
- Instant Rollback;
- Preview deployments;
- the database side of the iteration-2 routes in Production (team-reported only).

## 10. Rollback / Recovery

- **Application:**
  - Vercel keeps previous deployments, and a previous one can be promoted again from the dashboard ("Instant Rollback"). This is an ASSUMPTION; it was never exercised.
  - Under git control: revert on `main` through a pull request. The pipeline rebuilds, redeploys and smoke-tests the result.
  - The previous Production revision is `349e1aa`.
- **Database:**
  - Migrations are forward-only, with no down scripts; a bad migration is fixed with a new corrective one.
  - Neon's point-in-time restore may help. It was not verified (ASSUMPTION).
- **Code and schema:**
  - Migration `002` is additive (two nullable `removed_at` columns and two partial indexes, ARCHITECTURE_V4 §8.2), so rolling the code back to an iteration-1 revision does not need a schema rollback. This was not tested on Neon.
  - Releasing `dev` needs no migration.
- **No automatic rollback.** A failed smoke test only reports.

## 11. Troubleshooting

| Symptom | Likely Cause | Verification | Action |
|---|---|---|---|
| Vercel shows Ready but the smoke test fails | Entry point or routes not built as expected | Failing check ID in the smoke job log | Check `vercel.json`, the default export and `import express` of `src/index.js`, and the function logs |
| Vercel deployment `failure` | Build or packaging error | `npx vercel inspect <deployment> --logs` | Fix on a branch; no smoke run for failed deployments is expected |
| CI fails at "Require the test database" | Service container unhealthy, or C locale | Job log | Keep the default `postgres` image locale |
| CI fails at "Install Playwright Chromium" or "Tests (browser E2E)" | Browser download failed, or a real browser regression | Job log; run `npm run test:e2e` locally on free ports | Re-run once for a download error; otherwise fix the regression |
| Local browser suite cannot start | Ports 3000/5173 in use (`main`'s config fixes them) | `netstat` | Free the ports, or on `dev` set `VETCARE_E2E_API_PORT` and `VETCARE_E2E_WEB_PORT` |
| Local `npm test` fails with `ECONNREFUSED` | `.env` `TEST_DATABASE_URL` points to a stopped PostgreSQL | `pg_isready` | Start a throwaway database (environment problem, not a defect) |
| Local QA suite reports many SKIP | `TEST_DATABASE_URL` not exported (`node --test` does not read `.env`) | TAP shows `SKIP TEST_DATABASE_URL is not set` | Export it |
| `/api/*` answers HTML or a login page in the smoke test | Unique deployment URL (protected) used | 302/HTML instead of JSON | Use the public domain (`SMOKE_BASE_URL`) |
| `/api/health/db` 500 | `DATABASE_URL` wrong, or Neon resuming | Function logs; retry after 15 s | Fix the variable in Vercel |
| `FORBIDDEN_ORIGIN` from the real site | `APP_ORIGIN` differs from the browser URL | Compare both | Set `APP_ORIGIN` to the exact public origin |
| Iteration-2 screens fail with a database error after a release | Migration `002` (or a later one) not applied to that Neon branch | `npm run migrate:status` with the direct string | Apply the pending migration (§8.2 step 2) |
| Voice button missing, or the microphone never starts | Browser without the Web Speech API, permission denied, or not HTTPS | The browser and its site permissions | Expected fallback: type the question (ADR-022, P05-ASM-020) |
| Production lacks something described in `docs/` or `UX_SPEC_V4` (V4 look, search by provider name, the DEF-103 rule) | `dev` is not released to `main` (P08-LIMIT-007) | `git log origin/main..origin/dev` | Expected until the team releases `dev` (§8.4) |
| First request after idle is slow | Neon scale-to-zero | The second request is fast | Open the app shortly before a demonstration |

## 12. Security Notes

- **No secret in the repository, the workflows or this document.** The repository is public. `.env` is git-ignored.
- **`DATABASE_URL_UNPOOLED`** is the most powerful credential. Do not store it in GitHub or in Vercel build settings.
- **CI database:** `trust` authentication is acceptable only for the per-run, runner-only container.
- **Permissions:** both workflows use `contents: read`. Actions are pinned to major tags (`@v7`), not to SHAs (P08-RISK-003).
- **Exposed interfaces:** HTTPS only. `/api/health` and `/api/health/db` are public and return only `ok`. Every iteration-2 route answered `UNAUTHENTICATED` without a session (§9).
- **Dependencies of the deployed revision (P08-RISK-009):** `npm audit --omit=dev` on the lockfile of `9251e2c` reports:
  - **body-parser 2.3.0, high** (GHSA-27r3-jxmh-p828: denial of service through trailing bytes after a compressed request body);
  - **qs 6.16.0, moderate** (GHSA-6pq8-jhm2-2vcw: denial of service in `qs.stringify` with `arrayFormat: 'comma'`).

  Both are in the server's request path through Express. `dev` has the fixed versions (body-parser 2.4.0, qs 6.17.1; 0 vulnerabilities), but they are not deployed. Exploitability in this application was not analyzed.
- **Speech:** audio never reaches VetCare. With Chrome, recognition is processed by the browser vendor (ARCHITECTURE_V4 §4.2, accepted under TD-11). The assistant stores no questions (BR-050; verified on `dev` by TEST-AS-005).
- **The smoke test and the route probes are read-only.** They sent no credentials (SMOKE-06 uses a fixed non-existent identity) and created no account or data.

## 13. Traceability

| Deployment Element | Source |
|---|---|
| Target Vercel + Neon, GitHub as source | TD-14, ADR-003, ADR-014, ARCHITECTURE_V3 §5.5; deployments by `vercel[bot]` |
| Single function, client in `public/` | P05-ASM-012, `src/index.js`, `vercel.json` (P08-DEPLOY-001); SMOKE-01/07/08 |
| Iteration-2 modules inside the same function | ARCHITECTURE_V4 §6 (COMP-013 and changed components); route probes |
| Speech in the browser, no server service | ADR-022, CR-027, ARCHITECTURE_V4 §4.2 |
| Migration `002` applied by hand | ARCHITECTURE_V4 §8.2, P05-ASM-015, `scripts/migrate.js`; team statement 2026-11-29 |
| Build `npm run build` | `package.json`, `ci.yml`, `@vercel/static-build` |
| Tests: `npm test`, `npm run test:e2e`, QA suite | `package.json`, `ci.yml`, `TEST_EXECUTION_REPORT_V2.md` |
| Browser E2E in CI | Commit `1d59b8a` (US-023 P06 validation) |
| Test database service and guard (P08-WF-001) | P07 W-4, F-06 |
| No Docker for deployment (P08-DOCKER-001); local stack only | ARCHITECTURE_V3 §5.5; ARCHITECTURE_V4 §19.3 |
| Environment variables | `.env.example`, `src/shared/config.js`, CR-021, CR-024, ADR-017 |
| Smoke checks SMOKE-01..09 (P08-CHECK-001) | `src/http/health.js`, API_SPEC_V1/V2 (`/session`), CR-006, CR-021, P05-ASM-012, ADR-006 |
| Post-deploy workflow (P08-WF-002) | `deployment_status` events, confirmed again for `9251e2c` |

Evidence for each round is in `artifacts/08_deployment/evidence/`:
- **Round 1 (2026-10-12):** `ci_local_emulation.txt`, `ci_guard_negative_tests.txt`, `local_migration_and_smoke.txt`, `p08_validation_rerun.txt`, `val003_004_006_fix_verification.txt`.
- **Round 2 (2026-10-14):** `p08_rerun_*.txt`, `manual_production_check_2026-10-14.md`.
- **Iteration 2 (2026-11-30):**
  - `p08_iter2_github_history.txt`: runs, deployments, protection;
  - `p08_iter2_local_reproduction.txt`: rebuild, asset match, suites on `9251e2c`;
  - `p08_iter2_qa_suite_on_deployed_revision.tap`;
  - `p08_iter2_smoke_production.txt`;
  - `p08_iter2_route_probes.txt`;
  - `p08_iter2_npm_audit_deployed.txt`.

## 14. Known Limitations and Assumptions

| ID | Type | Statement |
|---|---|---|
| P08-ASSUMPTION-001 | ASSUMPTION | GitHub Actions is the CI platform; the architecture names no CI product. It is in use and working |
| P08-ASSUMPTION-004 | ASSUMPTION | Vercel Instant Rollback and Neon restore work on the current plans. Not exercised |
| P08-RISK-002 | RISK, OPEN | **CI does not gate Production.** Branch protection on `main` is not enabled and `build-and-test` is not a required check (GitHub API, 2026-11-30). Vercel deploys in parallel with CI. Every Production commit so far had green CI, but nothing enforces it. Needs the repository admin |
| P08-RISK-003 | RISK | Actions are pinned to major tags, not SHAs |
| P08-RISK-004 | RISK | CI and Vercel each build the same commit; the link is the SHA. The client asset hashes match (§9) |
| P08-RISK-005 | RISK | `engines.node` is `>=22`; the Node version Vercel uses was not read from a build log |
| P08-RISK-006 | RISK, reduced | The API exposes no version; the function's revision rests on the deployment record |
| P08-RISK-008 | CLOSED | `ubuntu-24.04` and `@v7` actions ran green on GitHub for `00d58a8`, `349e1aa` and `9251e2c` |
| P08-RISK-009 | RISK, OPEN | **Known vulnerabilities in Production:** body-parser 2.3.0 (high, DoS) and qs 6.16.0 (moderate, DoS). Fixed on `dev` (lockfile, 2026-11-29), not deployed. Closes when `dev` (or the lockfile alone) is released |
| P08-LIMIT-002 | LIMITATION | Preview deployments are not smoke-tested |
| P08-LIMIT-003 | LIMITATION, reduced | UI coverage: CI runs the browser suite (3 tests on `9251e2c`); signed-in UI in Production rests on the team's manual tests (team-reported, no evidence in the repository) |
| P08-LIMIT-005 | LIMITATION | GitHub job logs and Vercel build logs are not publicly readable; only step conclusions were read |
| P08-LIMIT-007 | LIMITATION, team decision 2026-11-30 | **Production runs `9251e2c`, not the code verified by P07 (`dev`).** See the list below the table |
| P08-LIMIT-008 | LIMITATION | Team-reported, not observed by this session: migration `002` applied on Neon (2026-11-29); manual tests of real speech, Firefox, Safari, mobile devices, a screen reader and the hosted application, all passed (2026-11-30). No logs, screenshots or versions; the build tested was not stated |
| P08-LIMIT-009 | LIMITATION | The 22-test P07 QA browser suite is not run by CI (it has its own Playwright config; only the project's `tests/e2e` runs) |
| P08-LIMIT-010 | LIMITATION | The smoke test covers no iteration-2 route; the 401 probes of §9 are manual and do not reach the database |
| P08-CHANGE-004 | CHANGE LOG | Iteration 2 (this version): `DEPLOYMENT.md` 3.0 written for the deployed revision `9251e2c`; v2.0 kept as `DEPLOYMENT_V2.md`; evidence `p08_iter2_*`. No workflow, Vercel, Docker or application file changed |

**What `dev` has that Production does not (P08-LIMIT-007):**
- **The V4 visual redesign** and its external resources (ARCHITECTURE_V4 §19). Problems that came with it and were fixed on `dev` never reached Production:
  - DEF-101 and DEF-102;
  - the removal of the account-type selector at sign-in (Production has the selector);
  - the undefined `.chip` border.
- **Pets screen fixes of the 2026-11-29 audit.** These apply to Production's code too:
  - an empty age was sent as 0;
  - a removal error was not shown.
- **CR-P06-002:** search by provider name, in typed search, voice search and the assistant.
- **The DEF-103 rule** (BR-052 as written).
- **The updated lockfile** (P08-RISK-009). On `9251e2c` the P07 QA suite passes 235/241; the 6 failures are these differences (§9). The documentation on `dev` (`docs/`, `UX_SPEC_V4`) describes `dev`.

## 15. Deployment Status

**READY_WITH_ASSUMPTIONS**

Justification (P08 prompt, section 9), for the deployed revision `9251e2c`:
- **Build succeeds:** GitHub run `42907160509`, and a clean local rebuild whose client files are identical to what Production serves.
- **Required tests succeed:** on GitHub, the project suite, the browser E2E and the QA suite, with the database guard. Locally, 301/301 and 143/143.
- **Packaging:** not applicable (no container); the Vercel build succeeded.
- **Deployment succeeds:** deployment `7695045969`, Production, `success`.
- **Deployment verification succeeds:**
  - the smoke test passed 9/9 in the pipeline and again by hand on 2026-11-30;
  - the iteration-2 routes are live and guarded;
  - the iteration-2 client features are in the served bundle.
- **Configuration is known and reproducible:** sections 4, 5 and 8.

It is **not** `READY` because of:
- the unenforced CI gate (P08-RISK-002);
- the known vulnerabilities in the deployed lockfile (P08-RISK-009);
- Production being older than the code verified by P07, by team decision (P08-LIMIT-007);
- team-reported checks without evidence: migration `002` on Neon, the manual tests (P08-LIMIT-008);
- rollback never exercised (P08-ASSUMPTION-004);
- no automated iteration-2 smoke coverage (P08-LIMIT-010).

None of these invalidates the verified path for what is deployed.

**Advance to P09.** The project satisfies the condition to advance (build, tests and deployment functioning and verified for the deployed revision). P09 must document that Production runs `9251e2c` while the repository documents `dev`. It should state which behavior users actually get, or keep the P08-LIMIT-007 list visible.

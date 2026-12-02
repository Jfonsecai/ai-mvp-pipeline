# Deployment Guide

## 1. Document Metadata

- **Version:** 5.0 (iteration 3, P08 re-run on 2026-12-02 after the release).
  - Version 4.0 (iteration 3, P08 run on 2026-12-01, before the release) is kept unchanged as `DEPLOYMENT_V4.md`.
  - Version 3.0 (iteration 2, 2026-11-30) is `DEPLOYMENT_V3.md`. Version 2.0 (2026-10-14) is `DEPLOYMENT_V2.md`. Version 1.0 (2026-10-12, `BLOCKED`) is in git history.
- **Stage:** P08 CI/CD Deployment.
- **Status:** READY_WITH_ASSUMPTIONS (see section 15).
- **Source Revision (deployed):** `4088139` (`main`, "Merge pull request #32 from Jfonsecai/dev", merged 2026-12-02T06:39:10Z).
  - Vercel deployed it to Production at 2026-12-02T06:39:30Z (deployment `8218650280`, state `success`). UTC dates are used in this document; the team's local date was 2026-12-02 01:39.
  - It carries all of iteration 3: photo recognition (US-043 to US-046), the ordering module and screens (US-027 to US-033), the P07.3 fixes (DEF-201 to DEF-204), the lifted production lock, SMOKE-10/11, the lockfile fix, and the new default of `FEATURES` (section 5).
  - **The ordering switches are on in Production** (`GET /api/session` lists all five; section 9).
  - The tree of `4088139` is identical to the tree of the working copy used for the executions of this run (`git diff` is empty). The previous Production revision was `e8afed4`.
- **Not deployed:** nothing. The working tree has no uncommitted code changes. This run's documents and evidence are new files that the team commits.
- **Architecture Source:**
  - `artifacts/05_architecture/ARCHITECTURE_V3.md` for the deployment view (§5.5, change P05-CHG-001), unchanged since.
  - `ARCHITECTURE_V4.md` for iteration 2 (COMP-013, migration `002`, speech).
  - `ARCHITECTURE_V5.md` for iteration 3: ordering module, photo recognition in the browser (ADR-023), switches (§15). It adds **no migration** and no component to deploy.
- **Decision recorded:** PRIOR-013 (when the ordering switches may be on in Production) was decided by the team on 2026-12-01: **all five switches are on in Production** (`stock`, `orders`, `order_status`, `order_cancel_owner`, `order_cancel_provider`). It is now applied (section 9).
- **Test Source:** `artifacts/07_qa/TEST_EXECUTION_REPORT_V3.md`, `TEST_ANALYSIS_REPORT_V3.md`, `BUG_FIX_REPORT_V3.md` (round 3, `PASS_WITH_WARNINGS`), `test_execution_summary_v3.json`, and the executions of this run (section 9).
- **Workflow:**
  - `.github/workflows/ci.yml` (P08-WF-001, unchanged);
  - `.github/workflows/post-deploy-smoke.yml` (P08-WF-002, `SMOKE_EXPECT_ORDERING` added; it has now run on GitHub);
  - `scripts/smoke-test.js` (P08-CHECK-001, SMOKE-10 and SMOKE-11 added; now executed against Production);
  - `vercel.json` (P08-DEPLOY-001, unchanged).
- **Containerization:** none for the deployment (P08-DOCKER-001). `Dockerfile`, `.dockerignore` and `compose.yaml` are a **local demo** stack, also on `main` (section 6).

Classification used below: FACT (supported by an artifact or by execution evidence), ASSUMPTION, DECISION, PROPOSAL, UNKNOWN.

**What changed since version 4.0 (this re-run).**
1. **Iteration 3 is in Production with ordering switched on.** Production runs `4088139` (section 9). The post-deploy smoke test passed on GitHub (run `46826362874`), and a smoke run by hand with `SMOKE_EXPECT_ORDERING=1` passed **11 of 11**, including the sign-in check SMOKE-06 and SMOKE-11.
2. **Releasing the ordering no longer needs a Vercel variable.** In production an **unset** `FEATURES` now means all five switches on (`src/shared/config.js`, section 5). The three-step procedure of version 4.0 (merge, set `FEATURES`, redeploy) became one step: merge to `main`. Whether `FEATURES` is defined in Vercel was **not inspected** (this session cannot reach Vercel): unset, or set to the five names, gives the state observed in `/api/session`.
3. **The lockfile fix is released.** The deployed lockfile has cross-spawn 7.1.2 and react-router 7.18.7 (the versions of the `npm audit fix` of 2026-12-01).
4. **The P07.3 fixes are released.** The deployed client has the button «Hacer pedido» and no longer has «Confirmar pedido» (DEF-202).
5. **Process observation (P08-RISK-002):** CI and the Vercel deployment still run in parallel. For `4088139` the Production deployment and the post-deploy smoke finished at 06:39:45Z, about two minutes **before** CI finished (06:41:37Z). The deployment did not wait for CI.
6. **Carried unchanged:** the QA browser suites (63 tests) are not run by CI (P08-LIMIT-009); a 26.9 MB WebAssembly file is part of the client (section 4); the model is downloaded from Hugging Face.

## 2. Deployment Overview

**What is deployed.** FACT (ARCHITECTURE_V3 §5.5, ADR-014).
- The VetCare modular monolith:
  - a React single-page client, built by Vite into `public/`;
  - one Express application: `src/index.js` exports the app built in `src/application.js`, and all routes are under `/api`;
  - one PostgreSQL database.
- The ordering module is part of the same Express application. It is not a new deployable.
- **Photo recognition runs in the user's browser** (ADR-023): the client loads `@huggingface/transformers` on demand and downloads a CLIP model (about 154 MB, quantized) the first time a person uses «Revisar una foto». No photo is sent to VetCare and there is no server-side AI service.

**Where.**
- Vercel (Hobby plan) hosts the client (CDN) and the API (one Vercel Function). Neon (Free plan) hosts PostgreSQL. The accounts are managed by Fonseca.
- Production serves `https://vetcare-mvp.vercel.app`. Unique deployment URLs are protected by Vercel Authentication.
- The model files are served by Hugging Face, not by Vercel (section 4).

**How it is packaged.** No image or container. Vercel builds the commit itself: `@vercel/static-build` runs `npm run build` and publishes `public/`; `@vercel/node` packages `src/index.js` as the function. FACT (`vercel.json`).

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

**Timing.** CI and the Vercel deployment start in parallel from the same push. For `4088139`, CI started at 06:39:13Z and the Production deployment was created at 06:39:30Z; the post-deploy smoke test finished at 06:39:45Z and CI at 06:41:37Z, so the deployment was live and verified before CI finished (P08-RISK-002). Migrations are not part of this pipeline (section 8).

## 3. Prerequisites

| Need | Detail | Status |
|---|---|---|
| Runtime | Node.js 22 (`.nvmrc` = 22; `engines.node` = `>=22`), npm 10+ | FACT |
| Repository | `Jfonsecai/ai-mvp-pipeline` on GitHub (`origin`), public | FACT |
| CI | GitHub Actions; CI installs Chromium for the browser suite | FACT (runs observed) |
| Hosting | A Vercel project connected to the repository; a Neon project connected through the Vercel Marketplace | FACT |
| Permissions | Owner of the Vercel and Neon accounts (Fonseca): needed to change environment variables or to roll back in Vercel; **no longer needed to release ordering** (section 5). GitHub admin for branch protection and repository variables. DevOps role with the direct Neon string for migrations | FACT (TD-14, P05-ASM-015) |
| Secrets | None in the workflows | FACT |
| Users' browsers | Voice input: Web Speech API, microphone, HTTPS (iteration 2). **Photo recognition (iteration 3):** a browser with WebAssembly and enough memory for a ~154 MB model, a first-use download from Hugging Face, and internet access to it | ARCHITECTURE_V5 ADR-023; FACT for WebAssembly being served (section 9); the rest ASSUMPTION |

## 4. Architecture and Runtime Requirements

| Aspect | Requirement | Source |
|---|---|---|
| Components | Static client on the Vercel CDN. The Express API, now with the ordering module, as one Vercel Function. PostgreSQL on Neon | ARCHITECTURE_V3 §5.5, V5 |
| Entry point | `src/index.js` default-exports the Express app; unused `import express` kept so Vercel recognizes it. `scripts/dev-server.js` is for local development only | `src/index.js` |
| Vercel configuration (P08-DEPLOY-001) | `builds` (`@vercel/static-build` for `public/`, `@vercel/node` for `src/index.js`) and `routes` (`/api/(.*)` to the function, then the filesystem, then `/index.html`). Unchanged since version 3.0 | `vercel.json`; SMOKE-01/07/08/09 |
| Client size | Main bundle 433,799 bytes in Production (`index-DW5yKpFY.js`); `@huggingface/transformers` chunk ~544 kB, loaded on demand; `ort-wasm-simd-threaded.asyncify-*.wasm` **26.86 MB** (26,861,777 bytes), loaded on demand | `evidence/p08_iter3_release_live_checks.txt`, `p08_iter3_release_revision_check.txt` |
| Ports | None on Vercel. Local: API 3000, Vite 5173 | `.env.example` |
| Network | Browser to Vercel over HTTPS. The function reaches Neon through the pooled endpoint. **New:** the browser also reaches Hugging Face (model files) the first time it uses photo recognition. No CORS between client and API | ADR-014, CR-021, ADR-023 |
| Content-Security-Policy | The deployed entry page sends no CSP header and has no CSP meta tag, so nothing in the platform blocks the browser's request to Hugging Face. If the team adds a CSP later, it must allow the Hugging Face host and `wasm` execution | observed 2026-12-02 (`p08_iter3_release_live_checks.txt`) |
| Static asset caching | Vercel serves `/assets/*` (including the 26.9 MB wasm) with `Cache-Control: public, max-age=0, must-revalidate`; the browser revalidates it on each use instead of reusing it blindly. Whether this costs a 304 or a full download on each visit was not measured | observed (HEAD request) |
| Persistence | Neon PostgreSQL only. Schema = migrations `001`, `002`, `003`. Iteration 3 adds **no migration** | `migrations/` (`003` committed 2026-12-01, `137a2b5`), ARCHITECTURE_V5 |
| External services | Vercel, Neon, GitHub; the browser vendor's speech service (iteration 2); **Hugging Face Hub** (model download, iteration 3). VetCare receives neither audio nor photos | ARCHITECTURE_V4 §4.2, V5 ADR-023 |
| Database locale | Non-C UTF-8; Neon's was not inspected (UNKNOWN) | P07 F-06 |
| Database behavior | Neon scales to zero after 5 idle minutes; pool waits up to 15 s | P05-RISK-014 |
| Deployment Protection | Unique deployment URLs and Preview are protected; the public domain is not | observed |

## 5. Environment Configuration

Never put values in this document, in git or in a workflow file. Iteration 3 adds **no variable**; it changes the default of the existing `FEATURES`.

| Variable / Secret | Type | Required | Purpose | Source / Owner |
|---|---|---|---|---|
| `APP_ORIGIN` | PUBLIC CONFIGURATION | **Yes** | Only origin allowed for state-changing requests (CR-021). Working in Production | Vercel per environment; Fonseca |
| `DATABASE_URL` | SECRET | Yes | Pooled Neon string. Working (SMOKE-02) | Neon integration |
| `DATABASE_URL_UNPOOLED` | SECRET | Only for migrations | Direct string for `npm run migrate` | Neon; DevOps role; never in GitHub or Vercel build settings |
| **`FEATURES`** | PUBLIC CONFIGURATION | **No** (since 2026-12-02) | Release switches (ADR-017). **Unset in production = all five on** (`stock`, `orders`, `order_status`, `order_cancel_owner`, `order_cancel_provider`; PRIOR-013). A list (comma-separated) turns on only those names. **Empty (`FEATURES=`) turns every switch off**, which is the kill switch. Outside production, unset = none. An unknown name stops the application at start-up. **Do not define it in Vercel to release ordering.** The team reports (2026-12-02, no evidence given) that Vercel accepts an empty value and that the `FEATURES` setup in Vercel is correct; this session cannot see it | Vercel project variable; Fonseca. **Not inspected by this session** (it cannot reach Vercel); Production behaves as "all five on" (section 9) |
| `SESSION_IDLE_MINUTES` / `SESSION_ABSOLUTE_HOURS` | PUBLIC CONFIGURATION | No | Session limits | Vercel |
| `NODE_ENV` | PUBLIC CONFIGURATION | No | `production` hides driver messages; value on Vercel UNKNOWN | Vercel |
| `PORT` | PUBLIC CONFIGURATION | No | Local API only | `.env.example` |
| `TEST_DATABASE_URL` | environment-specific | **Yes in CI and for a complete local run** | Throwaway database for the database tests. `npm test` reads `.env`; `node --test` (QA suite) does not, so export it | `ci.yml` / developer |
| `VETCARE_E2E_SCHEMA` | environment-specific | Set by the Playwright configuration | Per-run schema of the browser suite | `playwright.config.js` |
| GitHub variable `SMOKE_BASE_URL` | PUBLIC CONFIGURATION | Needed in practice | Public domain for the smoke test | GitHub > Settings > Variables |
| GitHub variable `APP_ORIGIN` | PUBLIC CONFIGURATION | **Yes** | Enables SMOKE-06 and SMOKE-11 | GitHub > Settings > Variables |
| `BASE_URL`, `SMOKE_REQUIRE_ALL`, `SMOKE_CHECKS` | PUBLIC CONFIGURATION | `BASE_URL` yes | Inputs of the smoke script | Workflow / person running it |
| **`SMOKE_EXPECT_ORDERING`** | PUBLIC CONFIGURATION | Set to `1` by the post-deploy workflow | `1` makes SMOKE-10 and SMOKE-11 require the five switches to be on; otherwise they are skipped (and a skip fails the workflow because of `SMOKE_REQUIRE_ALL`). The workflow ran with it on the release of `4088139` and passed | `post-deploy-smoke.yml` |
| `VERCEL` | set by the platform | n/a | `npm run migrate` refuses to run when set | Vercel |

Not used and not created: Vercel or Neon API tokens, registry credentials, SSH keys, speech or AI service keys (the model is public and needs none).

## 6. Docker Configuration

**For the deployment: none. P08-DOCKER-001: NOT APPLICABLE**, unchanged. Vercel builds and runs the application itself and does not run user containers.

**Local demo stack (on `main` and `dev`, not deployed).** `Dockerfile` (`node:22-bookworm-slim`, `npm ci`, `CMD npm run dev:api`, ports 3000 and 5173), `.dockerignore`, and `compose.yaml` (services `database` on `postgres:16-alpine`, `migrate`, `seed`, `api`, `web`). Documented in ARCHITECTURE_V4 §19.3.
- **Changed in this run:** the `api` service of `compose.yaml` now sets `FEATURES=orders,stock,order_status,order_cancel_owner,order_cancel_provider`, so the local demo shows the same switches as the decision for Production. Only the YAML was checked (it parses); **the stack was not started**, so this document makes no claim that it works.
- It is not a deployment target. Using a container in production would be an architecture change (a new ADR).

## 7. CI/CD Workflow

### 7.1 `ci.yml` (P08-WF-001), name "CI"

Unchanged in this run.
- **Triggers:** `push` to `main` and every `pull_request`. **Permissions:** `contents: read`. **Job:** `build-and-test`, 15 minutes, `runs-on: ubuntu-24.04`.
- **Steps:** checkout (`actions/checkout@v7`), Node setup (`actions/setup-node@v7`, `.nvmrc`, npm cache) with a `postgres:16` service, `npm ci` (with `ONNXRUNTIME_NODE_INSTALL: skip`, so the native ONNX binary is not downloaded in CI), database guard, `npm run build`, `npm test`, Playwright Chromium install, `npm run test:e2e`, QA suite `node --test "artifacts/07_qa/test_suites/**/*.test.js"`.
- **Counts on the working tree (2026-12-02, the same tree as `4088139`):** project suite 414, project browser suite 14, QA node suite 322 (section 9). On the deployed commit `4088139` all CI steps concluded `success` (run `46826320229`: install, database guard, build, project tests, Playwright, browser E2E, QA suite); the job log with the counts is not public (P08-LIMIT-005).
- **Not run by CI (P08-LIMIT-009):** the QA browser suites, `playwright.qa.config.js` (22 tests) and `playwright.qa-iteration3.config.js` (41 tests). They need their own ports and, for iteration 3, a Vite alias that replaces the AI model with a scripted classifier.

### 7.2 `post-deploy-smoke.yml` (P08-WF-002)

- **Triggers:** `deployment_status` and `workflow_dispatch`. Automatic runs only for `success` in `Production`.
- **Since version 4.0:** it also sets `SMOKE_EXPECT_ORDERING: "1"` (with a comment), so a deployment is not reported verified while the decided switches are off.
- **Executed with the variable:** the run for `4088139` (`46826362874`, 06:39:37Z to 06:39:45Z) concluded `success`, so SMOKE-01 to SMOKE-11 passed on the first release that carries the check (the job log is not public; the step "Smoke test the deployed application" is `success`, P08-LIMIT-005). The run for the previous release `e8afed4` (`46775274342`) ran the old file.
- Runs on Preview deployments are skipped by design (for example `46822275064` for `e6d7e28`).

### 7.3 `scripts/smoke-test.js` (P08-CHECK-001)

Eleven read-only checks. SMOKE-01 to 09 are unchanged (API health, database, session, auth guard, foreign origin, unknown-credentials sign-in, entry page, deep link, `/api` JSON 404).

**Added in this run:**
- **SMOKE-10:** `GET /api/owner/orders` and `GET /api/provider/orders` without a session must answer 401 `UNAUTHENTICATED`. A 404 means `orders` is off. Needs `SMOKE_EXPECT_ORDERING=1`.
- **SMOKE-11:** the four write operations behind `stock`, `order_status`, `order_cancel_owner` and `order_cancel_provider` (availability, order status, owner cancel, provider cancel), called with the application origin and no session, must answer 401 `UNAUTHENTICATED`. Needs `SMOKE_EXPECT_ORDERING=1` and `APP_ORIGIN`.
- **Why it works without writing anything:** the guard checks the switch first (404 if off), then the session (401), then the role (`src/http/middleware.js`). The requests carry no session and the ids are a nil UUID, so nothing can be created or changed.
- **Executed locally in production mode** (`NODE_ENV=production`, scratch database migrated with `npm run migrate`; `evidence/p08_iter3_smoke_local_production_mode.txt`):
  - all five switches on: 8 passed, 0 failed, exit 0;
  - `FEATURES` empty: SMOKE-10 and SMOKE-11 fail, the other six pass;
  - without `order_status`: SMOKE-11 fails (first run; recorded with the earlier run that used a database without tables).
- **Executed against Production** (`p08_iter3_smoke_production_readonly.txt`, 2026-12-01, before the release): SMOKE-10 failed with 404 while the switches were off, so the check discriminates on the real platform.
- **Executed against Production after the release** (`p08_iter3_release_smoke_production.txt`, 2026-12-02T07:08Z, with `APP_ORIGIN`, `SMOKE_REQUIRE_ALL=1` and `SMOKE_EXPECT_ORDERING=1`): **11 passed, 0 failed, 0 skipped**, exit 0. SMOKE-06 sent one sign-in with unknown credentials (refused); nothing was created.

## 8. Deployment Procedure

### 8.1 One-time setup: already done

Unchanged: Vercel project, Neon, repository variables `APP_ORIGIN` and `SMOKE_BASE_URL`. **Still not done: the required status check.** GitHub API (2026-12-02): `protected: true`, `protection.enabled: false`, `required_status_checks.enforcement_level: off`.

### 8.2 Each release

1. Pull request into `main`; CI green; Vercel creates a Preview.
2. A new SQL file in `migrations/` is applied to Neon **before** merging (`npm run migrate:status`, `npm run migrate` with `DATABASE_URL_UNPOOLED`). Iteration 3 has none.
3. Merge to `main`. CI runs; Vercel deploys to Production.
4. Check that the post-deploy smoke workflow ran and is green. "Ready" in Vercel is not a verification.

### 8.3 Iteration-3 release as it happened

All times are UTC, from the GitHub REST API (`evidence/p08_iter3_release_github_history.txt`).

| When | What | Result |
|---|---|---|
| 2026-12-02 00:02 | Pull request #30 merged: `e8afed4`. Iteration 3 with the production lock still in the code | CI and smoke green; ordering off (documented in version 4.0) |
| 05:31 | Pull request #31 merged: `9bada51` (dev with the lock removed, SMOKE-10/11, lockfile, fixes) | CI run `46817716883` green. **No deployment record exists for `9bada51`**: Production stayed on `e8afed4` (read at 05:38Z). Its tree equals that of `41a48a8`, which had been deployed as a Preview. The cause is **unknown** (P08-RISK-015) |
| 06:05 | Commit `559444b` "Fix FEATURES" on `dev`: unset `FEATURES` = all five on in production | Tests 414/414 and 322/322 on the working tree |
| 06:39 | Pull request #32 merged: `4088139` | CI run `46826320229` green (finished 06:41:37Z). Vercel deployment `8218650280` `success` at 06:39:31Z. Post-deploy smoke run `46826362874` `success` at 06:39:45Z |
| 07:07 | Re-read of Production by this run | `/api/session` lists the five switches; ordering routes 401; smoke 11/11 (section 9) |

No migration was needed, and no environment variable was changed for the release of ordering (the production default of `FEATURES` carried it).

### 8.4 Releasing a change that turns a switch on or off

1. **Turn ordering on (done).** Release the code to `main`. With `FEATURES` unset in Vercel, all five switches are on. Do **not** define `FEATURES` just to turn them on.
2. **Turn ordering off without a code release (kill switch).** Set `FEATURES` in Vercel (Production) to an **empty** value and redeploy: every ordering operation answers 404 and its screens stay hidden. Orders already stored are kept. The team reports (2026-12-02, team-reported, not observed) that Vercel accepts an empty value; this session did not try it. If it ever does not, set a list that omits what must go off, for example only `stock`. Never use a name that is not one of the five: the application would not start.
3. **Turn ordering on again.** Delete the variable (or set the five names) and redeploy; Vercel applies a changed variable only to new deployments.
4. Confirm each change with `GET /api/session` (its `features` list) and the smoke test of section 9. With `SMOKE_EXPECT_ORDERING=1` the smoke test **fails** while a switch is off; that is expected during a kill-switch period and means the workflow will show red for deployments made then (P08-RISK-012).

No step deletes data; the smoke test does not write.

## 9. Deployment Verification

Executions of 2026-12-02, 07:05Z to 07:12Z, recorded in `artifacts/08_deployment/evidence/p08_iter3_release_*`.

| Check | How | Evidence |
|---|---|---|
| Deployed revision | GitHub deployment record, and a clean rebuild of the commit compared with what Production serves | Deployment `8218650280` = `4088139`, Production, `success` (06:39:31Z). Production's entry page references `assets/index-DW5yKpFY.js` and `assets/index-DdA9F50j.css`. A clean `npm ci` + `npm run build` of `4088139` in a separate worktree produces files with the **same SHA-256** as what Production serves, for the main bundle, the stylesheet and the 26.9 MB wasm file (`p08_iter3_release_revision_check.txt`). The client is traceable; the function rests on the deployment record (P08-RISK-006) |
| Ordering switches are on | `GET /api/session` without a cookie | `{"state":"none","features":["stock","orders","order_status","order_cancel_owner","order_cancel_provider"]}`, `Cache-Control: no-store` (`p08_iter3_release_live_checks.txt`) |
| Ordering routes are live and guarded | Requests without a session | `GET /api/owner/orders` and `/api/provider/orders` answer 401 `UNAUTHENTICATED` (they answered 404 on `e8afed4`). The four write operations (provider availability, order status, owner cancel, provider cancel) with the application origin and a nil UUID answer 401. An unknown `/api` path still answers JSON 404 |
| Application usable (automated) | `post-deploy-smoke.yml` | GitHub run `46826362874`, step "Smoke test the deployed application" `success`, finished 06:39:45Z, with `SMOKE_EXPECT_ORDERING=1` |
| Application usable (by hand) | `scripts/smoke-test.js` with `APP_ORIGIN`, `SMOKE_REQUIRE_ALL=1`, `SMOKE_EXPECT_ORDERING=1` | **11 passed, 0 failed, 0 skipped** (SMOKE-01 to SMOKE-11), exit 0 (`p08_iter3_release_smoke_production.txt`). SMOKE-06 sent one sign-in with unknown credentials; nothing was created |
| Iteration-3 client features present | Text search in the deployed main bundle | «Revisar una foto», «Hacer pedido», «Pedir producto», «Cancelar pedido», «Mis pedidos», «VetCare no procesa» (MSG-PAY-OUTSIDE) and the model name `Xenova/clip-vit-base-patch32` are present; the old button «Confirmar pedido» is gone (DEF-202 is in Production) |
| WebAssembly asset | HEAD request to the `ort-wasm` asset | 200, `application/wasm`, 26,861,777 bytes, served by Vercel, `Cache-Control: public, max-age=0, must-revalidate` |
| Headers | HEAD of the entry page | `Strict-Transport-Security` present; no `Content-Security-Policy` (section 4) |
| CI on the deployed commit | GitHub API | Run `46826320229` `success` (all steps), finished 06:41:37Z, after the deployment (P08-RISK-002) |
| Build | Local build of the working tree with `NODE_ENV` unset | `✓ built`; the files are `index-DW5yKpFY.js`, `index-DdA9F50j.css`, `ort-wasm-simd-threaded.asyncify-CxOG5pUO.wasm`, `transformers.web-BRo1KQtd.js`, the same names as Production (`p08_iter3_release_client_build.txt`). A first build from a shell that had `NODE_ENV=development` exported from `.env` produced a larger React development bundle; CI and Vercel do not set it, and the file records the difference |
| Tests on the working tree | Local, CI-equivalent, same tree as the deployed commit | Project suite **414/414**; QA node suite **322/322**; project browser **14/14**; QA browser iteration 3 **41/41** and iteration 2 **22/22**. 0 failed, 0 skipped. Total **813**, the same as P07 round 3 and version 4.0 |
| Production default of `FEATURES` | Tests inside the 414 and 322 | `tests/ordering.test.js` (production with `FEATURES` unset: five on; a list: those; empty: none; an unknown name throws; development and test: none) and TEST-SEC-303 |
| Dependencies | `npm audit --omit=dev` on the working tree; `npm ci` output of the clean worktree | **0 vulnerabilities** (`p08_iter3_release_npm_audit.txt`); the deployed lockfile has cross-spawn 7.1.2 and react-router(-dom) 7.18.7 |
| Migrations | `migrations/` contents | Only `001`, `002`, `003`. Whether Neon has `003` was not checked by this session; the team reports it applied and verified (team-reported 2026-12-02, P08-LIMIT-011) |
| Real model, devices, browsers, screen reader, hosted model download | Team's manual tests | **Team-reported, 2026-12-01 and 2026-12-02:** the CLIP model on real photos («muy bueno»), devices and browsers («bien»), US-031 screen reader, the model download on the hosted site. No logs, versions or build were given; **not reproduced by this session** (`TEST_ANALYSIS_REPORT_V3.md` §12). **The accuracy of the model was not measured** (EVAL-019) |

**Not verified by recorded evidence:**
- a signed-in ordering flow on the hosted site (it would create an account and an order in the production database, so this run did not do it);
- the model download from Hugging Face on the hosted site, and the real time and memory it takes (nothing was downloaded by this session);
- by this session: `FEATURES` in Vercel, migration `003` on Neon and the empty-value kill switch (all three reported as checked and correct by the team on 2026-12-02, without evidence); `NODE_ENV` in the function; the Neon locale;
- Instant Rollback; Preview deployments;
- why `9bada51` was not deployed (P08-RISK-015).

## 10. Rollback / Recovery

- **Application:** Vercel keeps previous deployments ("Instant Rollback", never exercised: ASSUMPTION). Under git control, revert on `main` through a pull request. The previous Production revision is `e8afed4`.
- **Rollback hazard (P08-RISK-011):** `e8afed4` and the revisions before the lock removal refuse to start in production when `FEATURES` contains `orders`, `order_status`, `order_cancel_owner` or `order_cancel_provider` (`stock` alone is accepted; `git show e8afed4:src/shared/config.js`). Rolling back to them is safe **only while `FEATURES` is unset** in Vercel (or empty). If someone defines `FEATURES` with ordering names (for instance to narrow the switches) and then rolls back to `e8afed4`, the whole `/api` fails at start-up. Clear `FEATURES` first.
- **Ordering only:** to remove the feature without touching code, use the kill switch of section 8.4.
- **Database:** migrations are forward-only. Iteration 3 has none, so the code can move between `e8afed4` and `4088139` without a schema change.
- **No automatic rollback.** A failed smoke test only reports.

## 11. Troubleshooting

| Symptom | Likely Cause | Verification | Action |
|---|---|---|---|
| Every `/api` call fails right after setting `FEATURES`, or after a rollback | `FEATURES` has an unknown name, or the deployed code is `e8afed4` or older (which refuses `orders`, `order_status`, `order_cancel_owner` and `order_cancel_provider` in production) | Function logs show "Ordering feature switches must remain disabled" or "unknown switch" | Use only the five exact names; with old code leave `FEATURES` unset or empty |
| Post-deploy smoke fails at SMOKE-10 or SMOKE-11 | A switch is off: `FEATURES` in Vercel is empty or lacks a name, or the variable was changed after the build and Production was not redeployed | The failing check text says which route answered 404; `GET /api/session` shows the `features` list | Delete `FEATURES` in Vercel (all five on) or add the missing name, and redeploy |
| Post-deploy smoke fails at SMOKE-11 only | One of `stock`, `order_status`, `order_cancel_owner`, `order_cancel_provider` is missing | Same | Add it, or delete `FEATURES` |
| «Revisar una foto» never finishes the first time | Model download blocked or slow (Hugging Face unreachable, school or company network, a CSP added later) | Browser network tab: requests to `huggingface.co`; console errors | Try another network; if a CSP exists, allow the host and WebAssembly. The screen offers the manual path (US-046) |
| Photo screen fails on an older phone | Not enough memory for the ~154 MB model, or no WebAssembly | Browser console | Expected fallback; type the breed or the problem |
| Vercel shows Ready but the smoke test fails | Entry point or routes not as expected | Failing check ID | Check `vercel.json` and `src/index.js` |
| Vercel deployment `failure` | Build or packaging error | `npx vercel inspect <deployment> --logs` | Fix on a branch |
| CI fails at "Require the test database" | Container unhealthy or C locale | Job log | Keep the default image locale |
| CI fails at the browser step | Download or a real regression | Job log; `npm run test:e2e` locally | Re-run once for a download; otherwise fix |
| Local QA suite reports many SKIP | `TEST_DATABASE_URL` not exported | TAP shows `SKIP TEST_DATABASE_URL is not set` | Export it. `TEST_DATABASE_URL` must point to a database that tests may create and drop in |
| Local smoke fails SMOKE-06 with 500 `UNEXPECTED` and log code `42P01` | The database has no tables (migrations not applied) | API log | `npm run migrate` against that database |
| Local QA browser suite for iteration 3 | Uses ports 5182/3302; the project suite uses 3301/5181 and rewrites the US-023 screenshots | `git status` shows changed PNGs | `git checkout -- artifacts/06_implementation/evidence/US-023/` |
| `FORBIDDEN_ORIGIN` from the real site | `APP_ORIGIN` differs from the browser URL | Compare | Set it to the exact public origin |
| First request after idle is slow | Neon scale-to-zero | Second request fast | Open the app before a demonstration |

## 12. Security Notes

- **No secret in the repository, the workflows or this document.** The repository is public.
- **`DATABASE_URL_UNPOOLED`** stays out of GitHub and Vercel build settings.
- **Permissions:** both workflows use `contents: read`; actions are pinned to major tags (P08-RISK-003).
- **Ordering in Production (PRIOR-013).** The switch guard is checked before the session and the role, so with a switch off an operation does not reveal that it exists (404). With the five switches on, **verified against Production on 2026-12-02**: the two order lists and the four write operations (availability, order status, owner cancel, provider cancel), called without a session, answer 401 `UNAUTHENTICATED` (`p08_iter3_release_live_checks.txt`); a foreign origin is refused (SMOKE-05). Role and ownership rules are covered by the 17 security tests of P07 (`iteration3-ordering-access.test.js`) and the 26 integration tests; they were run against the working tree, which has the same tree as the deployed commit, not against Production.
- **Dependencies, P08-RISK-010 (closed for the code):** on 2026-12-01 `npm audit --omit=dev` reported cross-spawn 7.0.6 (critical, command injection on Windows when spawning batch files, reached through `argon2` → `cross-env`) and react-router and react-router-dom 7.18.4 (high ×2: server-side rendering denial of service, and a prototype-pollution issue in a vendored deserializer; the application is a client-side single-page app and uses neither). `npm audit fix` raised them to cross-spawn 7.1.2 and react-router(-dom) 7.18.7 (and one more package, 2.7.2 to 2.7.3); the lockfile is the only file changed. **That lockfile is on `main` and Production was built from it** (`4088139`; a clean `npm ci` of that commit reports 0 vulnerabilities, and the audit of the working tree is in section 9). Advisories that appear after today can recur at any time, because nothing in the pipeline runs `npm audit`.
- **Photo privacy (ADR-023):** photos stay in the browser; nothing is uploaded to VetCare. The browser downloads the model from Hugging Face, so Hugging Face sees the download request (IP address, user agent), not the photos. This is a third-party dependency that the team should be aware of for the demonstration; availability of the Hub is outside VetCare's control.
- **Payments:** VetCare processes no payments (BR-019); the order form states it (MSG-PAY-OUTSIDE).
- **The smoke test is read-only** and sends no real credentials. This run created no account, order or data in Production.

## 13. Traceability

| Deployment Element | Source |
|---|---|
| Target Vercel + Neon, GitHub as source | TD-14, ADR-003, ADR-014, ARCHITECTURE_V3 §5.5 |
| Single function, client in `public/` | `src/index.js`, `vercel.json` (P08-DEPLOY-001); SMOKE-01/07/08 |
| Ordering module inside the same function | ARCHITECTURE_V5; route probes and SMOKE-10/11 |
| Release switches and their production rule | ADR-017, ARCHITECTURE_V5 §15, **PRIOR-013** (decided 2026-12-01 at P08), `src/shared/config.js` (production default: unset = all five on), `src/shared/features.js`, `src/http/middleware.js` |
| Lock lifted, default changed, tests rewritten | `tests/ordering.test.js`, TEST-SEC-303 in `iteration3-ordering-access.test.js` |
| Photo recognition in the browser; model from the Hub | ADR-023, TD-35 to TD-43, `client/src/photo/recognizer.js` |
| Client size and the wasm asset | `evidence/p08_iter3_release_client_build.txt`, `p08_iter3_release_live_checks.txt`, `p08_iter3_release_revision_check.txt` |
| Smoke checks SMOKE-10/11 (P08-CHECK-001) | `scripts/smoke-test.js`; `evidence/p08_iter3_smoke_local_production_mode.txt`; `p08_iter3_release_smoke_production.txt` |
| Post-deploy workflow variable | `.github/workflows/post-deploy-smoke.yml` (`SMOKE_EXPECT_ORDERING`) |
| No Docker for deployment; local stack | ARCHITECTURE_V3 §5.5, V4 §19.3; `compose.yaml` |
| Migrations manual, none new | P05-ASM-015, `migrations/`, ARCHITECTURE_V5 |
| Tests and build | `package.json`, `ci.yml`, `TEST_EXECUTION_REPORT_V3.md` |

Evidence of this run (re-run after the release), in `artifacts/08_deployment/evidence/`:
- `p08_iter3_release_github_history.txt`: deployments, statuses, workflow runs and job steps, pull request #32, branch protection;
- `p08_iter3_release_live_checks.txt`: Production session, route probes, bundle strings, wasm, headers;
- `p08_iter3_release_smoke_production.txt`: smoke test by hand, 11 of 11;
- `p08_iter3_release_revision_check.txt`: clean rebuild of `4088139` compared by SHA-256 with what Production serves;
- `p08_iter3_release_project_npm_test.txt`, `p08_iter3_release_qa_node.txt`, `p08_iter3_release_project_playwright.txt`, `p08_iter3_release_qa_browser_iteration3.txt`, `p08_iter3_release_qa_browser_iteration2.txt`;
- `p08_iter3_release_client_build.txt`, `p08_iter3_release_npm_audit.txt`;
- `p08_iter3_release_validation_checks.txt`: validator re-reads (written with the validation report).

Evidence of the P08 run before the release (version 4.0): `p08_iter3_*` without `release` in the name, including `p08_iter3_smoke_local_production_mode.txt` (SMOKE-10/11 in both directions, locally) and `p08_iter3_post_release_check.txt` (Production still on `e8afed4` at 03:22Z).

Earlier rounds: `ci_*`, `p08_rerun_*`, `p08_iter2_*` (unchanged).

## 14. Known Limitations and Assumptions

| ID | Type | Statement |
|---|---|---|
| P08-ASSUMPTION-001 | ASSUMPTION | GitHub Actions is the CI platform; it is in use and working |
| P08-ASSUMPTION-004 | ASSUMPTION | Vercel Instant Rollback and Neon restore work on the current plans. Not exercised |
| P08-ASSUMPTION-005 | ASSUMPTION | Hugging Face stays reachable and serves the model files to the browser, and the user's device can run a ~154 MB model. Team-reported tests passed (section 9); no evidence in the repository, and the hosted build's model download was **not exercised by this session** |
| P08-RISK-002 | RISK, OPEN (accepted by the team) | **CI does not gate Production.** Branch protection is off and `build-and-test` is not required (GitHub API, 2026-12-02, again at 07:07Z). Seen again on `4088139`: the Production deployment and its smoke run finished at 06:39:45Z, two minutes before CI finished at 06:41:37Z, and an earlier release (`a34ac5b`) reached Production with a failed CI. Needs the repository admin |
| P08-RISK-003 | RISK | Actions pinned to major tags, not SHAs |
| P08-RISK-004 | RISK | CI and Vercel each build the same commit; the link is the SHA. The client hashes match (section 9) |
| P08-RISK-005 | RISK | `engines.node` is `>=22`; the version Vercel uses was not read from a build log |
| P08-RISK-006 | RISK, reduced | The API exposes no version; the function's revision rests on the deployment record |
| P08-RISK-009 | CLOSED for the code | Production was deployed with the lockfile of 2026-11-29 (0 vulnerabilities then); superseded by P08-RISK-010 |
| P08-RISK-010 | CLOSED for the code | The three advisories of 2026-12-01 (cross-spawn critical, react-router high ×2) are fixed in the lockfile now on `main` and built into Production (`4088139`). New advisories can still appear; no step of the pipeline audits dependencies |
| P08-RISK-011 | RISK, reduced | Rolling back to `e8afed4` or older works only while `FEATURES` is unset or empty in Vercel (that code refuses four of the five names in production: all but `stock`). Setting `FEATURES` with ordering names and then rolling back breaks start-up. The procedure documents it (§8.4, §10); nothing enforces it. The release order problem of version 4.0 no longer exists: no variable has to be set |
| P08-RISK-012 | CLOSED, with a condition | The first release of this code passed the post-deploy smoke 11 of 11 (`46826362874`). If the kill switch is used (§8.4), every deployment made while a switch is off will show a red smoke run at SMOKE-10 or SMOKE-11 by design |
| P08-RISK-013 | RISK | The 26.9 MB wasm file and the ~154 MB model are heavy for phones and for slow networks; `Cache-Control: max-age=0, must-revalidate` on assets means the browser must revalidate. No performance measurement exists (P07 limitation) |
| P08-RISK-014 | RISK | The model host (Hugging Face) is a third party outside VetCare's control; an outage disables photo recognition, not the rest of the application |
| P08-RISK-015 | RISK, OPEN | **A merge to `main` does not always produce a Production deployment.** Pull request #31 (`9bada51`, 2026-12-02T05:31Z) has no deployment record on GitHub, and Production stayed on `e8afed4` until pull request #32. The tree of `9bada51` equals that of `41a48a8`, which had been deployed as a Preview. The cause was not determined (UNKNOWN: Vercel behavior or a project setting not visible to this session). After a merge, check `GET /api/session` or the deployments list; do not assume. This is why "Ready in Vercel" and a merged PR are not verification |
| P08-LIMIT-002 | LIMITATION | Preview deployments are not smoke-tested |
| P08-LIMIT-005 | LIMITATION | GitHub job logs and Vercel build logs are not publicly readable; only step conclusions were read |
| P08-LIMIT-008 | LIMITATION | Team-reported, not observed by this session: the manual tests of 2026-12-01 (real model, devices and browsers, screen reader), the model download on the hosted site, migration `002` (2026-11-29) and `003` (2026-12-02) on Neon, `FEATURES` in Vercel, and that Vercel accepts an empty `FEATURES` (all reported as checked and correct by the team on 2026-12-02) |
| P08-LIMIT-009 | LIMITATION | The QA browser suites (63 tests) are not run by CI |
| P08-LIMIT-010 | LIMITATION, reduced | The smoke test now covers ordering switches (SMOKE-10/11) but not iteration-2 routes, and none of the checks reach the database beyond SMOKE-02 and SMOKE-06 |
| P08-LIMIT-011 | LIMITATION | Migration `003_global_account_email.sql`: the team says it is applied on Neon and that it was checked (team-reported 2026-12-02). **Not verifiable by this session without the direct Neon string**; `npm run migrate:status` with it answers it. SMOKE-06 (sign-in with unknown credentials reaches the accounts table) and the 401/404 probes work either way, so they do not prove it |
| P08-LIMIT-012 | LIMITATION | Not run in this P08: the Docker stack (`docker compose up`), a **signed-in** ordering flow on the hosted site (it would create an account and an order in the production database), and the real model on the hosted site. Ordering is verified in Production only as far as switches, guards and the deployed client go |
| P08-CHANGE-005 | CHANGE LOG | Iteration 3, version 4.0 (now released): `src/shared/config.js` (production lock removed); `tests/ordering.test.js` and TEST-SEC-303 rewritten; `scripts/smoke-test.js` (SMOKE-10/11); `post-deploy-smoke.yml` (`SMOKE_EXPECT_ORDERING`); `compose.yaml` (`FEATURES`); `package-lock.json` (`npm audit fix`). `DEPLOYMENT_V3.md` keeps version 3.0 |
| P08-CHANGE-006 | CHANGE LOG | 2026-12-02, released as `4088139`: `src/shared/config.js` treats an unset `FEATURES` in production as all five switches on (an empty value is none); `tests/ordering.test.js` and TEST-SEC-303 follow; `.env.example`, README and `docs/` follow. No change in this re-run: it only observes and documents |

## 15. Deployment Status

**READY_WITH_ASSUMPTIONS**

Justification (P08 prompt, section 9):
- **Build succeeds:** CI run `46826320229` on the deployed commit `4088139`, and a clean `npm ci` + `npm run build` whose three client files have the same SHA-256 as what Production serves.
- **Required tests succeed:** all 813 tests pass on a working tree identical to the deployed commit, with 0 skipped (project 414, QA node 322, browser 14 + 41 + 22). On GitHub every CI step passed for `4088139`.
- **Packaging:** not applicable (no container); the Vercel build succeeded (deployment `8218650280`, `success`).
- **Deployment succeeds:** `4088139` is in Production, and ordering is on there (`/api/session`, route probes).
- **Deployment verification succeeds:** the post-deploy smoke test passed on GitHub (run `46826362874`) and a smoke run by hand against Production passed **11 of 11**, including SMOKE-10 and SMOKE-11, which discriminate between switch on and off (verified in both directions, before and after the release).
- **Configuration is known and reproducible:** sections 4, 5 and 8. No variable has to be set for the release of ordering.

It is **not** `READY` because assumptions and open risks remain; none invalidates the verified path:
- the hosted, signed-in ordering flow and the model download on the hosted site were not exercised by this session (P08-ASSUMPTION-005, P08-LIMIT-012); the team reports the model works;
- CI does not gate Production, and this release was live before CI finished (P08-RISK-002, accepted by the team);
- a merged pull request did not produce a Production deployment once (`9bada51`, P08-RISK-015), cause unknown;
- migration `003` on Neon, `FEATURES` in Vercel and the empty-value kill switch: the team reports them checked and correct (2026-12-02), this session did not observe them (P08-LIMIT-011, section 5);
- team-reported manual checks without evidence (P08-LIMIT-008); rollback never exercised (P08-ASSUMPTION-004);
- the QA browser suites (63 tests) are not in CI (P08-LIMIT-009); no step audits dependencies (P08-RISK-010).

**Advance to P09.** The project satisfies the condition to advance: build, tests and deployment are functioning and verified for revision `4088139`. P09 can now say that Production runs iteration 3 **with ordering on**, citing this document and the evidence of section 9, and must keep the assumptions above (in particular, that the model download and a signed-in ordering flow on the hosted site are team-reported, and that the model's accuracy was not measured).

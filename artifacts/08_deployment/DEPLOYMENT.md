# Deployment Guide

## 1. Document Metadata

- **Version:** 4.0 (iteration 3, P08 run on 2026-12-01).
  - Version 3.0 (iteration 2, 2026-11-30) is kept unchanged as `DEPLOYMENT_V3.md`.
  - Version 2.0 (2026-10-14) is `DEPLOYMENT_V2.md`. Version 1.0 (2026-10-12, `BLOCKED`) is in git history.
- **Stage:** P08 CI/CD Deployment.
- **Status:** READY_WITH_ASSUMPTIONS (see section 15).
- **Source Revision (deployed):** `e8afed4` (`main`, "Merge pull request #30 from Jfonsecai/dev").
  - Vercel deployed it to Production on 2026-12-02T00:02:01Z (deployment `8212262423`, state `success`). UTC dates are used in this document; the team's local date was 2026-12-01.
  - It carries iteration 3 as it stood at P06: photo recognition (US-043 to US-046) and the ordering screens (US-027 to US-033, except the last US-031 change below), with every ordering switch **off** (section 5).
- **Not deployed (this run's working state):**
  - `dev` at `08622d7` is 2 commits ahead of `main`: the final US-031 change (`client/src/pages/OwnerOrders.jsx`, `tests/ordering-cancel-owner.database.test.js`) and its P06 documents.
  - On top of `dev` there are **uncommitted changes**:
    - the four P07.3 fixes (DEF-201 to DEF-204: order form text, «Pedir producto» on «No disponible», the hidden file input of the photo button);
    - the P08 changes of this run (P08-CHANGE-005): the production lock on the ordering switches is lifted, smoke checks SMOKE-10 and SMOKE-11 are added, the post-deploy workflow sets `SMOKE_EXPECT_ORDERING`, `compose.yaml` follows, and the lockfile is updated for three new advisories;
    - the P07 and P08 documents and tests.
  - None of this runs in Production. The release that puts it there is section 8.4.
- **Architecture Source:**
  - `artifacts/05_architecture/ARCHITECTURE_V3.md` for the deployment view (§5.5, change P05-CHG-001), unchanged since.
  - `ARCHITECTURE_V4.md` for iteration 2 (COMP-013, migration `002`, speech).
  - `ARCHITECTURE_V5.md` for iteration 3: ordering module, photo recognition in the browser (ADR-023), switches (§15). It adds **no migration** and no component to deploy.
- **Decision recorded in this run:** PRIOR-013 (when the ordering switches may be on in Production) was decided by the team on 2026-12-01: **all five switches are on in Production** (`stock`, `orders`, `order_status`, `order_cancel_owner`, `order_cancel_provider`).
- **Test Source:** `artifacts/07_qa/TEST_EXECUTION_REPORT_V3.md`, `TEST_ANALYSIS_REPORT_V3.md`, `BUG_FIX_REPORT_V3.md` (round 3, `PASS_WITH_WARNINGS`), `test_execution_summary_v3.json`, and the executions of this run (section 9).
- **Workflow:**
  - `.github/workflows/ci.yml` (P08-WF-001, unchanged);
  - `.github/workflows/post-deploy-smoke.yml` (P08-WF-002, one variable added);
  - `scripts/smoke-test.js` (P08-CHECK-001, two checks added);
  - `vercel.json` (P08-DEPLOY-001, unchanged).
- **Containerization:** none for the deployment (P08-DOCKER-001). `Dockerfile`, `.dockerignore` and `compose.yaml` are a **local demo** stack, now on `main` too (section 6).

Classification used below: FACT (supported by an artifact or by execution evidence), ASSUMPTION, DECISION, PROPOSAL, UNKNOWN.

**What changed since version 3.0.**
1. **Iteration 3 is in Production, with ordering switched off.** Production runs `e8afed4` (section 9). Its client is byte-identical to a clean rebuild of that commit, it has the photo-recognition code and the ordering screens, and `/api/owner/orders` answers 404 as expected with the switches off.
2. **The production lock on the ordering switches was in the code.** `src/shared/config.js` refused to start in production when any ordering switch was set ("until the P08 decision"). PRIOR-013 is decided, so this run **removed that lock** and rewrote the two tests that pinned it (section 8.4 explains why the order of the release steps matters now).
3. **The smoke test can now verify the switches.** SMOKE-10 and SMOKE-11 (section 7.3) tell "switch on" from "switch off" without creating any data, because the guard checks the switch before the session.
4. **New dependency advisories.** `npm audit --omit=dev` on 2026-12-01 reported 3 (cross-spawn critical, react-router high ×2). `npm audit fix` changed the lockfile only (P08-RISK-010, section 12).
5. **Browser suites.** The QA browser suites (iteration 2: 22 tests, iteration 3: 41 tests) still do not run in CI (P08-LIMIT-009, now 63 tests).
6. **A 26.9 MB WebAssembly file is part of the client** (section 4). It is served by Vercel; the AI model itself is downloaded from outside Vercel.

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

**Timing.** CI and the Vercel deployment start in parallel from the same push. For `e8afed4`, CI started at 00:01:46Z and the Production deployment was created at 00:02:01Z. Migrations are not part of this pipeline (section 8).

## 3. Prerequisites

| Need | Detail | Status |
|---|---|---|
| Runtime | Node.js 22 (`.nvmrc` = 22; `engines.node` = `>=22`), npm 10+ | FACT |
| Repository | `Jfonsecai/ai-mvp-pipeline` on GitHub (`origin`), public | FACT |
| CI | GitHub Actions; CI installs Chromium for the browser suite | FACT (runs observed) |
| Hosting | A Vercel project connected to the repository; a Neon project connected through the Vercel Marketplace | FACT |
| Permissions | Owner of the Vercel and Neon accounts (Fonseca): **needed to set `FEATURES` in Vercel**. GitHub admin for branch protection and repository variables. DevOps role with the direct Neon string for migrations | FACT (TD-14, P05-ASM-015) |
| Secrets | None in the workflows | FACT |
| Users' browsers | Voice input: Web Speech API, microphone, HTTPS (iteration 2). **Photo recognition (iteration 3):** a browser with WebAssembly and enough memory for a ~154 MB model, a first-use download from Hugging Face, and internet access to it | ARCHITECTURE_V5 ADR-023; FACT for WebAssembly being served (section 9); the rest ASSUMPTION |

## 4. Architecture and Runtime Requirements

| Aspect | Requirement | Source |
|---|---|---|
| Components | Static client on the Vercel CDN. The Express API, now with the ordering module, as one Vercel Function. PostgreSQL on Neon | ARCHITECTURE_V3 §5.5, V5 |
| Entry point | `src/index.js` default-exports the Express app; unused `import express` kept so Vercel recognizes it. `scripts/dev-server.js` is for local development only | `src/index.js` |
| Vercel configuration (P08-DEPLOY-001) | `builds` (`@vercel/static-build` for `public/`, `@vercel/node` for `src/index.js`) and `routes` (`/api/(.*)` to the function, then the filesystem, then `/index.html`). Unchanged since version 3.0 | `vercel.json`; SMOKE-01/07/08/09 |
| Client size | Main bundle ~433 kB; `@huggingface/transformers` chunk ~544 kB, loaded on demand; `ort-wasm-simd-threaded.asyncify-*.wasm` **26.86 MB** (26,861,777 bytes), loaded on demand | `evidence/p08_iter3_client_build.txt`, `p08_iter3_deployed_revision_check.txt` |
| Ports | None on Vercel. Local: API 3000, Vite 5173 | `.env.example` |
| Network | Browser to Vercel over HTTPS. The function reaches Neon through the pooled endpoint. **New:** the browser also reaches Hugging Face (model files) the first time it uses photo recognition. No CORS between client and API | ADR-014, CR-021, ADR-023 |
| Content-Security-Policy | The deployed entry page sends no CSP header, so nothing in the platform blocks the browser's request to Hugging Face. If the team adds a CSP later, it must allow the Hugging Face host and `wasm` execution | observed 2026-12-02 (`p08_iter3_deployed_revision_check.txt`) |
| Static asset caching | Vercel serves `/assets/*` (including the 26.9 MB wasm) with `Cache-Control: public, max-age=0, must-revalidate`; the browser revalidates it on each use instead of reusing it blindly. Whether this costs a 304 or a full download on each visit was not measured | observed (HEAD request) |
| Persistence | Neon PostgreSQL only. Schema = migrations `001`, `002`, `003`. Iteration 3 adds **no migration** | `migrations/` (`003` committed 2026-12-01, `137a2b5`), ARCHITECTURE_V5 |
| External services | Vercel, Neon, GitHub; the browser vendor's speech service (iteration 2); **Hugging Face Hub** (model download, iteration 3). VetCare receives neither audio nor photos | ARCHITECTURE_V4 §4.2, V5 ADR-023 |
| Database locale | Non-C UTF-8; Neon's was not inspected (UNKNOWN) | P07 F-06 |
| Database behavior | Neon scales to zero after 5 idle minutes; pool waits up to 15 s | P05-RISK-014 |
| Deployment Protection | Unique deployment URLs and Preview are protected; the public domain is not | observed |

## 5. Environment Configuration

Never put values in this document, in git or in a workflow file. Iteration 3 adds **no variable**; it changes what the existing `FEATURES` may hold.

| Variable / Secret | Type | Required | Purpose | Source / Owner |
|---|---|---|---|---|
| `APP_ORIGIN` | PUBLIC CONFIGURATION | **Yes** | Only origin allowed for state-changing requests (CR-021). Working in Production | Vercel per environment; Fonseca |
| `DATABASE_URL` | SECRET | Yes | Pooled Neon string. Working (SMOKE-02) | Neon integration |
| `DATABASE_URL_UNPOOLED` | SECRET | Only for migrations | Direct string for `npm run migrate` | Neon; DevOps role; never in GitHub or Vercel build settings |
| **`FEATURES`** | PUBLIC CONFIGURATION | **Yes for the PRIOR-013 decision** | **Must be set in Production to `stock,orders,order_status,order_cancel_owner,order_cancel_provider`** (comma-separated, no other names: an unknown name stops the application at start-up). Empty or unset keeps every ordering operation answering 404 | Vercel project variable; Fonseca. **Not changed by this run** (this session cannot reach Vercel) |
| `SESSION_IDLE_MINUTES` / `SESSION_ABSOLUTE_HOURS` | PUBLIC CONFIGURATION | No | Session limits | Vercel |
| `NODE_ENV` | PUBLIC CONFIGURATION | No | `production` hides driver messages; value on Vercel UNKNOWN | Vercel |
| `PORT` | PUBLIC CONFIGURATION | No | Local API only | `.env.example` |
| `TEST_DATABASE_URL` | environment-specific | **Yes in CI and for a complete local run** | Throwaway database for the database tests. `npm test` reads `.env`; `node --test` (QA suite) does not, so export it | `ci.yml` / developer |
| `VETCARE_E2E_SCHEMA` | environment-specific | Set by the Playwright configuration | Per-run schema of the browser suite | `playwright.config.js` |
| GitHub variable `SMOKE_BASE_URL` | PUBLIC CONFIGURATION | Needed in practice | Public domain for the smoke test | GitHub > Settings > Variables |
| GitHub variable `APP_ORIGIN` | PUBLIC CONFIGURATION | **Yes** | Enables SMOKE-06 and SMOKE-11 | GitHub > Settings > Variables |
| `BASE_URL`, `SMOKE_REQUIRE_ALL`, `SMOKE_CHECKS` | PUBLIC CONFIGURATION | `BASE_URL` yes | Inputs of the smoke script | Workflow / person running it |
| **`SMOKE_EXPECT_ORDERING`** | PUBLIC CONFIGURATION | Set to `1` by the post-deploy workflow | `1` makes SMOKE-10 and SMOKE-11 require the five switches to be on; otherwise they are skipped (and a skip fails the workflow because of `SMOKE_REQUIRE_ALL`) | `post-deploy-smoke.yml` |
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
- **Counts on the working tree (2026-12-01):** project suite 414, project browser suite 14, QA node suite 322. On the deployed commit `e8afed4` the CI steps all concluded `success` (run `46775228403`); the job log with the counts is not public (P08-LIMIT-005).
- **Not run by CI (P08-LIMIT-009):** the QA browser suites, `playwright.qa.config.js` (22 tests) and `playwright.qa-iteration3.config.js` (41 tests). They need their own ports and, for iteration 3, a Vite alias that replaces the AI model with a scripted classifier.

### 7.2 `post-deploy-smoke.yml` (P08-WF-002)

- **Triggers:** `deployment_status` and `workflow_dispatch`. Automatic runs only for `success` in `Production`.
- **Changed in this run:** it now also sets `SMOKE_EXPECT_ORDERING: "1"` (with a comment). **This takes effect on the next Production deployment after the change is on `main`**; the first one that matters is the release of section 8.4. It will fail that run if `FEATURES` was not set in Vercel, which is the intended behavior: a deployment is not reported verified while the decided switches are off.
- **Executed:** the run for `e8afed4` (`46775274342`) succeeded. Runs on Preview deployments are skipped by design (for example `46783691923` for `08622d7`).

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
- **Executed against Production now** (`p08_iter3_smoke_production_readonly.txt`): SMOKE-10 fails with 404, as expected while the switches are off. This shows the check discriminates on the real platform.

## 8. Deployment Procedure

### 8.1 One-time setup: already done

Unchanged: Vercel project, Neon, repository variables `APP_ORIGIN` and `SMOKE_BASE_URL`. **Still not done: the required status check.** GitHub API (2026-12-02): `protected: true`, `protection.enabled: false`, `required_status_checks.enforcement_level: off`.

### 8.2 Each release

1. Pull request into `main`; CI green; Vercel creates a Preview.
2. A new SQL file in `migrations/` is applied to Neon **before** merging (`npm run migrate:status`, `npm run migrate` with `DATABASE_URL_UNPOOLED`). Iteration 3 has none.
3. Merge to `main`. CI runs; Vercel deploys to Production.
4. Check that the post-deploy smoke workflow ran and is green. "Ready" in Vercel is not a verification.

### 8.3 Iteration-3 release as it happened

The iteration-3 code (with the lock) reached Production through pull request #30 (`e8afed4`) with a green CI run and a green smoke run. No migration was needed.

### 8.4 Putting ordering live in Production (not done; requires the account owner)

**The order of these steps matters.** The code now in Production (`e8afed4`) still has the lock: if `FEATURES` contains an ordering name, the application **fails at start-up** and every `/api` request breaks. Therefore the code must be released before the variable is set.

1. Commit and merge the current `dev` working state to `main` through a pull request (P07.3 fixes, lock removal, SMOKE-10/11, lockfile). CI must be green. Vercel deploys it to Production. The post-deploy smoke will **fail at SMOKE-10** at this point, because `FEATURES` is still empty. That failure is expected for this one deployment.
2. In Vercel > Settings > Environment Variables, set `FEATURES` for **Production** to `stock,orders,order_status,order_cancel_owner,order_cancel_provider`. Set it for Preview too if Previews should show ordering (their `APP_ORIGIN` must also exist).
3. **Redeploy Production** (Vercel applies a changed variable only to new deployments). The post-deploy smoke runs again and must pass 11/11 (or run it by hand with `https://vetcare-mvp.vercel.app`).
4. Do the manual check in section 9 (signed-in ordering flow on the hosted site), because the smoke test only proves the switches are on and guarded.

**Switching ordering off again** (without a code release): clear or shorten `FEATURES` in Vercel and redeploy. Operations of a switch that is off answer 404 and its screens stay hidden. Orders already stored are kept.

No step deletes data; the smoke test does not write.

## 9. Deployment Verification

Executions of 2026-12-01 (UTC 2026-12-02), recorded in `artifacts/08_deployment/evidence/p08_iter3_*`.

| Check | How | Evidence |
|---|---|---|
| Deployed revision | GitHub deployment record, and a clean rebuild of the commit compared with what Production serves | Deployment `8212262423` = `e8afed4`, Production, `success`. Production's entry page references `assets/index-z5Mpbjwl.js` and `assets/index-lyHl6AeS.css`. A clean `npm ci` + `npm run build` of `e8afed4` in a separate worktree produces the **same** files (`p08_iter3_deployed_revision_check.txt`). The client is traceable; the function rests on the deployment record (P08-RISK-006) |
| Iteration-3 client features present | Text search in the deployed main bundle | «Revisar una foto», «Pedir producto», «Cancelar pedido», «Mis pedidos» and the model name `Xenova/clip-vit-base-patch32` are present. The bundle still has the old order-form button «Confirmar pedido» (DEF-202 fixed after this deployment) |
| WebAssembly asset | HEAD request to the `ort-wasm` asset | 200, `application/wasm`, 26,861,777 bytes, served by Vercel |
| Ordering switches are off now | SMOKE-10 against Production | Fails with 404 on `/api/owner/orders`, which is the expected state before section 8.4 |
| Application usable (automated) | `scripts/smoke-test.js` | GitHub run `46775274342` (success) after the deployment of `e8afed4`. By hand now: SMOKE-01 to 05, 07, 08, 09 pass; SMOKE-06 and SMOKE-11 skipped (no `APP_ORIGIN` given, so nothing was sent that could create data); SMOKE-10 fails as above (`p08_iter3_smoke_production_readonly.txt`) |
| Build | CI step; local build | CI run `46775228403` success. Locally on the working tree: `✓ built`, 26.86 MB wasm asset (`p08_iter3_client_build.txt`) |
| Tests on the working tree | Local, CI-equivalent | Project suite **414/414** (`p08_iter3_project_npm_test.txt`); QA node suite **322/322** (`p08_iter3_qa_node.txt`); project browser **14/14**; QA browser iteration 3 **41/41** and iteration 2 **22/22**; the node suites were repeated **after** the lockfile update with the same result (`*_after_lockfile.txt`). 0 skipped. Total 813, same as P07 round 3 |
| Lock lifted correctly | New and rewritten tests | `tests/ordering.test.js` (production accepts the five names, empty is off, an unknown name throws) and TEST-SEC-303 pass inside the 414 and 322 above |
| Dependencies | `npm audit --omit=dev` | Before: 3 vulnerabilities (1 critical, 2 high). After `npm audit fix` (lockfile only): **0** (`p08_iter3_npm_audit.txt`, `p08_iter3_npm_audit_after_fix.txt`, `p08_iter3_lockfile_audit_fix.diff`) |
| Migrations | `migrations/` contents; scratch database | Only `001`, `002`, `003`. The three apply cleanly to an empty database (used by the local smoke run). `003` was committed on 2026-12-01 (`137a2b5`); whether it is applied on Neon was **not checked** (P08-LIMIT-011) |
| Real model, devices, browsers, screen reader, the hosted application | Team's manual tests | **Team-reported, 2026-12-01:** the CLIP model on real photos («muy bueno»), devices and browsers («bien»), US-031 screen reader. No logs, versions or build were given; **not reproduced by this session** (`TEST_ANALYSIS_REPORT_V3.md` §12) |

**Not verified by recorded evidence:**
- the ordering flow on the hosted site (it is off);
- the model download from Hugging Face on the hosted site, and the real time and memory it takes (nothing was downloaded by this session);
- `FEATURES` as it is set in Vercel now;
- `NODE_ENV` in the function; the Neon locale; migration `003` on Neon;
- Instant Rollback; Preview deployments.

## 10. Rollback / Recovery

- **Application:** Vercel keeps previous deployments ("Instant Rollback", never exercised: ASSUMPTION). Under git control, revert on `main` through a pull request. The previous Production revision is `a34ac5b`.
- **Rollback hazard introduced by PRIOR-013:** once `FEATURES` holds ordering names, rolling back to `e8afed4` or earlier makes the application fail at start-up (that code still refuses them in production). **Before rolling back to any revision older than the lock removal, clear `FEATURES` in Vercel first** (or promote a deployment built after the change).
- **Ordering only:** to remove the feature without touching code, clear `FEATURES` and redeploy (section 8.4).
- **Database:** migrations are forward-only. Iteration 3 has none, so the code can move between `e8afed4` and the new revision without a schema change.
- **No automatic rollback.** A failed smoke test only reports.

## 11. Troubleshooting

| Symptom | Likely Cause | Verification | Action |
|---|---|---|---|
| Every `/api` call fails right after setting `FEATURES` | The deployed code is still the one with the production lock, or `FEATURES` has an unknown name | Function logs show "Ordering feature switches must remain disabled" or "unknown switch" | Release the new code first (§8.4 step 1), and use only the five exact names |
| Post-deploy smoke fails at SMOKE-10 or SMOKE-11 | A switch is missing from `FEATURES`, or the variable was set after the build and Production was not redeployed | The failing check text says which route answered 404 | Set `FEATURES` in Vercel for Production and redeploy |
| Post-deploy smoke fails at SMOKE-11 only | One of `stock`, `order_status`, `order_cancel_owner`, `order_cancel_provider` is missing | Same | Add it |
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
- **Ordering in Production (PRIOR-013).** The switch guard is checked before the session and the role, so with a switch off an operation does not reveal that it exists (404). With the switches on, every ordering operation without a session answers 401 (SMOKE-10/11, verified locally in production mode). Role and ownership rules are covered by the 17 security tests of P07 (`iteration3-ordering-access.test.js`) and the 26 integration tests; they were run against the working tree, not against Production.
- **Dependencies, P08-RISK-010:** on 2026-12-01 `npm audit --omit=dev` reported:
  - cross-spawn 7.0.6, critical (command injection on Windows when spawning batch files; reached through `argon2` → `cross-env`, not used by the running server);
  - react-router and react-router-dom 7.18.4, high ×2 (server-side rendering denial of service and a prototype-pollution issue in a vendored deserializer; the application is a client-side single-page app and uses neither server rendering nor that deserializer, so exploitability was assessed as not applicable but not tested).

  `npm audit fix` raised them to cross-spawn 7.1.2, react-router(-dom) 7.18.7 and one more package (2.7.2 to 2.7.3); the lockfile is the only file changed. All suites, the build and the browser tests were re-run afterwards (section 9). Production still runs the old lockfile until the release of §8.4. The advisories are from after 2026-11-29, when the earlier audit was clean, so this can recur at any time.
- **Photo privacy (ADR-023):** photos stay in the browser; nothing is uploaded to VetCare. The browser downloads the model from Hugging Face, so Hugging Face sees the download request (IP address, user agent), not the photos. This is a third-party dependency that the team should be aware of for the demonstration; availability of the Hub is outside VetCare's control.
- **Payments:** VetCare processes no payments (BR-019); the order form states it (MSG-PAY-OUTSIDE).
- **The smoke test is read-only** and sends no real credentials. This run created no account, order or data in Production.

## 13. Traceability

| Deployment Element | Source |
|---|---|
| Target Vercel + Neon, GitHub as source | TD-14, ADR-003, ADR-014, ARCHITECTURE_V3 §5.5 |
| Single function, client in `public/` | `src/index.js`, `vercel.json` (P08-DEPLOY-001); SMOKE-01/07/08 |
| Ordering module inside the same function | ARCHITECTURE_V5; route probes and SMOKE-10/11 |
| Release switches and their production rule | ADR-017, ARCHITECTURE_V5 §15, **PRIOR-013** (decided 2026-12-01 at P08), `src/shared/config.js`, `src/shared/features.js`, `src/http/middleware.js` |
| Lock lifted and tests rewritten | `tests/ordering.test.js`, TEST-SEC-303 in `iteration3-ordering-access.test.js` |
| Photo recognition in the browser; model from the Hub | ADR-023, TD-35 to TD-43, `client/src/photo/recognizer.js` |
| Client size and the wasm asset | `evidence/p08_iter3_client_build.txt`, `p08_iter3_deployed_revision_check.txt` |
| Smoke checks SMOKE-10/11 (P08-CHECK-001) | `scripts/smoke-test.js`; `evidence/p08_iter3_smoke_local_production_mode.txt` |
| Post-deploy workflow variable | `.github/workflows/post-deploy-smoke.yml` (`SMOKE_EXPECT_ORDERING`) |
| No Docker for deployment; local stack | ARCHITECTURE_V3 §5.5, V4 §19.3; `compose.yaml` |
| Migrations manual, none new | P05-ASM-015, `migrations/`, ARCHITECTURE_V5 |
| Tests and build | `package.json`, `ci.yml`, `TEST_EXECUTION_REPORT_V3.md` |

Evidence of this run, in `artifacts/08_deployment/evidence/`:
- `p08_iter3_smoke_local_production_mode.txt`
- `p08_iter3_smoke_production_readonly.txt`
- `p08_iter3_deployed_revision_check.txt`
- `p08_iter3_github_history.txt`
- `p08_iter3_project_npm_test.txt`, `p08_iter3_project_npm_test_after_lockfile.txt`
- `p08_iter3_qa_node.txt`, `p08_iter3_qa_node_after_lockfile.txt`
- `p08_iter3_validation_checks.txt`
- `p08_iter3_client_build.txt`
- `p08_iter3_project_playwright.txt`
- `p08_iter3_qa_browser_iteration3.txt`
- `p08_iter3_qa_browser_iteration2.txt`
- `p08_iter3_npm_audit.txt`, `p08_iter3_npm_audit_after_fix.txt`, `p08_iter3_lockfile_audit_fix.diff`

Earlier rounds: `ci_*`, `p08_rerun_*`, `p08_iter2_*` (unchanged).

## 14. Known Limitations and Assumptions

| ID | Type | Statement |
|---|---|---|
| P08-ASSUMPTION-001 | ASSUMPTION | GitHub Actions is the CI platform; it is in use and working |
| P08-ASSUMPTION-004 | ASSUMPTION | Vercel Instant Rollback and Neon restore work on the current plans. Not exercised |
| P08-ASSUMPTION-005 | ASSUMPTION | Hugging Face stays reachable and serves the model files from the browser, and the user's device can run a ~154 MB model. Team-reported tests passed (section 9); no evidence in the repository, and the hosted build was not tested |
| P08-RISK-002 | RISK, OPEN | **CI does not gate Production.** Branch protection is off and `build-and-test` is not required (GitHub API, 2026-12-02). Needs the repository admin |
| P08-RISK-003 | RISK | Actions pinned to major tags, not SHAs |
| P08-RISK-004 | RISK | CI and Vercel each build the same commit; the link is the SHA. The client hashes match (section 9) |
| P08-RISK-005 | RISK | `engines.node` is `>=22`; the version Vercel uses was not read from a build log |
| P08-RISK-006 | RISK, reduced | The API exposes no version; the function's revision rests on the deployment record |
| P08-RISK-009 | CLOSED for the code | Production (`e8afed4`) was deployed with the lockfile of 2026-11-29 (0 vulnerabilities then) |
| P08-RISK-010 | RISK, OPEN until release | The lockfile now has 3 advisories that appeared after 2026-11-29; the fix is in the working tree only (section 12). Production runs the unfixed lockfile until §8.4 step 1 |
| P08-RISK-011 | RISK, OPEN | **The release order can break Production.** Setting `FEATURES` before the new code is deployed stops the application at start-up; rolling back to the old code with `FEATURES` set does the same (§8.4, §10). The procedure documents it; nothing enforces it |
| P08-RISK-012 | RISK, OPEN | **The first Production deployment of §8.4 step 1 will show a failed post-deploy smoke (SMOKE-10)** until `FEATURES` is set and Production is redeployed. The failure is expected, but it means that a red smoke run is not by itself a sign of breakage for that one release |
| P08-RISK-013 | RISK | The 26.9 MB wasm file and the ~154 MB model are heavy for phones and for slow networks; `Cache-Control: max-age=0, must-revalidate` on assets means the browser must revalidate. No performance measurement exists (P07 limitation) |
| P08-RISK-014 | RISK | The model host (Hugging Face) is a third party outside VetCare's control; an outage disables photo recognition, not the rest of the application |
| P08-LIMIT-002 | LIMITATION | Preview deployments are not smoke-tested |
| P08-LIMIT-005 | LIMITATION | GitHub job logs and Vercel build logs are not publicly readable; only step conclusions were read |
| P08-LIMIT-008 | LIMITATION | Team-reported, not observed by this session: the manual tests of 2026-12-01 (real model, devices and browsers, screen reader), and migration `002` on Neon (2026-11-29) |
| P08-LIMIT-009 | LIMITATION | The QA browser suites (63 tests) are not run by CI |
| P08-LIMIT-010 | LIMITATION, reduced | The smoke test now covers ordering switches (SMOKE-10/11) but not iteration-2 routes, and none of the checks reach the database beyond SMOKE-02 and SMOKE-06 |
| P08-LIMIT-011 | LIMITATION | Migration `003_global_account_email.sql` (2026-12-01): whether Neon has it was not checked; `npm run migrate:status` with the direct string answers it |
| P08-LIMIT-012 | LIMITATION | Not run in this P08: the Docker stack (`docker compose up`), the hosted ordering flow, and the real model. The compose change is YAML-checked only |
| P08-CHANGE-005 | CHANGE LOG | Iteration 3 (this version): `src/shared/config.js` (production lock removed); `tests/ordering.test.js` and TEST-SEC-303 rewritten; `scripts/smoke-test.js` (SMOKE-10/11); `post-deploy-smoke.yml` (`SMOKE_EXPECT_ORDERING`); `compose.yaml` (`FEATURES`); `package-lock.json` (`npm audit fix`). Application behavior changes only for the production switch rule. `DEPLOYMENT_V3.md` keeps version 3.0 |

## 15. Deployment Status

**READY_WITH_ASSUMPTIONS**

Justification (P08 prompt, section 9):
- **Build succeeds:** CI run `46775228403` on the deployed commit, and a clean local build whose client files are identical to what Production serves; the working tree also builds.
- **Required tests succeed:** all 813 tests pass on the working tree with 0 skipped (project 414, QA node 322, browser 14 + 41 + 22), after the lockfile update. On GitHub the CI steps passed for `e8afed4`.
- **Packaging:** not applicable (no container); the Vercel build succeeded.
- **Deployment succeeds:** `e8afed4` is in Production (`success`), verified by the smoke test in the pipeline.
- **Deployment verification succeeds** for what is deployed. The new checks, SMOKE-10 and SMOKE-11, were verified locally in both directions and fail against Production, which is correct while the switches are off.
- **Configuration is known and reproducible:** sections 4, 5 and 8.

It is **not** `READY` because:
- **PRIOR-013 is decided but not applied.** Ordering is not live: the new code is uncommitted and not deployed, and `FEATURES` is not set in Vercel. This session cannot do either; section 8.4 is the procedure, and the order of its steps matters (P08-RISK-011).
- the hosted ordering flow and the model download on the hosted site have not been exercised (P08-ASSUMPTION-005);
- the unenforced CI gate (P08-RISK-002);
- three new dependency advisories, fixed only in the working tree (P08-RISK-010);
- team-reported checks without evidence (P08-LIMIT-008), migration `003` on Neon unchecked (P08-LIMIT-011);
- rollback never exercised (P08-ASSUMPTION-004).

None of these invalidates the verified path for the deployed revision.

**Advance to P09.** The project satisfies the condition to advance for the deployed revision. P09 must state that **Production today runs iteration 3 with ordering switched off**, and that the ordering is live only after the steps of §8.4. It should not describe ordering as available to users before then.

## Addendum 2026-12-02 (team statements and a re-read of Production)

- **Team-reported, not observed by this session:**
  - migration `003` is applied on Neon (closes P08-LIMIT-011 as team-reported);
  - the model download works on the hosted site (P08-ASSUMPTION-005, team-reported, no evidence);
  - the team does not want to pursue the required CI check: P08-RISK-002 is accepted by the team and stays open as a risk.
- **Team statement "it is already deployed with the features":** **not confirmed** by this session's re-read at 2026-12-02T03:22Z (`evidence/p08_iter3_post_release_check.txt`).
  - `origin/main` is still `e8afed4`; the latest Production deployment is still `8212262423` (`e8afed4`); the served client is still `index-z5Mpbjwl.js`.
  - `GET /api/owner/orders` and `/api/provider/orders` still answer 404, so the ordering switches are off. SMOKE-10 fails against Production.
  - A deployment of `dev` (`fa9bc71`, 03:19Z) exists as Preview only (its smoke run was skipped by design).
  - If the release was done in a way this session cannot see (a different domain, Vercel-only deploy), it was not on `https://vetcare-mvp.vercel.app`. Status stays as in section 15 until the release of §8.4 is observed.

## Addendum 2026-12-02 (second): the production default of `FEATURES` changed

At the team's request, `src/shared/config.js` now treats an **unset** `FEATURES` in production as **all five ordering switches on** (PRIOR-013). A list still turns on only the named switches, an empty value (`FEATURES=`) turns all of them off (kill switch), and outside production an unset value still means none. Tests changed with it (`tests/ordering.test.js` and TEST-SEC-303); both node suites pass (414/414 and 322/322, run 2026-12-02), and the API run in production mode shows the five features with `FEATURES` unset and none with `FEATURES=`.

Effect on this document: the three-step sequence of §8.4 (merge, set `FEATURES`, redeploy) is **reduced to one step: release this code to `main`**. Do not define `FEATURES` in Vercel. Rolling back to `e8afed4` still requires leaving `FEATURES` unset, because that code refuses ordering switches at start-up (P08-RISK-011). P08-RISK-012 (the first smoke run red at SMOKE-10) no longer applies, as the first deployment of this code should already pass 11 of 11. These changes are **not yet released**; the observation of 2026-12-02 (switches off in Production) stands until they are.

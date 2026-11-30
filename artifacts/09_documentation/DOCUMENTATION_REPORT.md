# Documentation Report

## 1. Document Metadata

- **Version:** 2.0 (iteration 2, 2026-11-30). Version 1.2 (iteration 1, 2026-10-14) is kept unchanged as `DOCUMENTATION_REPORT_V1.md`.
- **Stage:** P09 — Documentation
- **Status:** READY_WITH_ASSUMPTIONS
- **Generated From:**
  - repository source and configuration (`dev`);
  - artifacts P00–P08 of both iterations;
  - their validation reports;
  - executions made by this stage on 2026-11-30 (`evidence/p09_iter2_checks.txt`).
- **Validation Dependency:** every upstream stage is `PASS_WITH_WARNINGS`:
  - P00 `CONTEXT_VALIDATION_V2.md`;
  - P01 `PRODUCT_VISION_VALIDATION_V3.md`;
  - P02 `REQUIREMENTS_VALIDATION_V4.md`;
  - P03 `PRIORITIZATION_VALIDATION_V3.md`;
  - P04 `UX_SPEC_VALIDATION_V4.md`;
  - P05 `ARCHITECTURE_VALIDATION_V4.md`;
  - P06: all 35 story validations in `IMPLEMENTATION_INDEX.md`;
  - P07 `TEST_ANALYSIS_REPORT_V2.md`, round 3;
  - P08 `DEPLOYMENT_VALIDATION_V3.md`.

  No stage is `FAIL` or `BLOCKED`.
- **Implementation Reference:**
  - **Documented code:** `dev` at `288aecc` (2026-11-30, "P08 second iteration"; same code as `4820855`, it only adds the P08 documents), plus this stage's uncommitted documentation changes.
  - **Production:** runs `9251e2c` (`main`, deployed 2026-11-10). The documentation states every user-visible difference.

## 2. Documentation Summary

Spanish documentation, in the language of the project's documentation, for three groups of readers:
- developers who did not take part in the project;
- the evaluators of the course;
- users of the two roles (pet owner and provider).

**What iteration 2 changed:**
- README and the coverage now include iteration 2: voice search, the assistant, «Escuchar», and the completed management workflows.
- DATA_MODEL documents migration `002`.
- ARCHITECTURE documents the `pets` and `assistant` modules and the voice layer.
- SETUP, TESTING and USER_GUIDE were brought up to date with P07, P08 and this stage's own executions.

**Central decision of this version.** The documentation describes the code of the repository, as the P09 prompt requires, because it is what readers set up and run. Production runs an older revision by team decision (P08 VAL-103). So:
- every place where a user would see something different in Production carries an «En producción» note;
- `KNOWN_LIMITATIONS.md` has a dedicated section, «Producción frente a este repositorio».

## 3. Documentation Inventory

| ID | File | Purpose | Primary Sources | Status |
|---|---|---|---|---|
| P09-DOC-001 | README.md | Entry point; the 15 sections required by the P09 prompt | P00/P01 (V4, V5), manifests, code, P07/P08, this stage's runs | COMPLETE |
| P09-DOC-002 | docs/SETUP.md | Install, configure, run (also on other ports), migrations, build, deployment and smoke check | manifests, `.env.example`, scripts, `client/vite.config.js`, workflows, `vercel.json`, P08 v3.0 | COMPLETE |
| P09-DOC-003 | docs/ARCHITECTURE.md | Implemented structure, external services, local Docker stack, deployed version | `src/`, `client/src/`, `src/modules/index.js`, migrations, ARCHITECTURE_V3/V4, P08 | COMPLETE |
| P09-DOC-004 | docs/API.md | The 35 registered routes and their access rules | route registrations, guards, API_SPEC_V2 | COMPLETE |
| P09-DOC-005 | docs/DATA_MODEL.md | Tables, logical removal (`002`), bookkeeping table | migrations `001`, `002`, `src/db/migrator.js`, modules | COMPLETE |
| P09-DOC-006 | docs/USER_GUIDE.md | Owner and provider journeys, with Production notes | `client/src/App.jsx`, pages, voice components, API | COMPLETE |
| P09-DOC-007 | docs/TESTING.md | Commands, suites, ports and results (P09, P08, P07 and history) | `package.json`, tests, QA suites, Playwright configs, executions | COMPLETE |
| P09-DOC-008 | docs/REQUIREMENTS_COVERAGE.md | 13 MVP capabilities with status in the repository and in Production | P01 V4 and V5, REQUIREMENTS_V4 v4.3, code, P08 §9 | COMPLETE |
| P09-DOC-009 | docs/KNOWN_LIMITATIONS.md | Production vs repository, deferred and excluded scope, voice limits, unspecified behavior, deployment limits | P01, P05–P08, code | COMPLETE |
| P09-DOC-010 | docs/FRONTEND.md | Screens and routes of the client | `client/src/` | COMPLETE (written by the team on 2026-11-19; P09 added a version note) |
| P09-DOC-011 | docs/FRONTEND_AUDIT.md | Frontend audit of the V4 redesign | UX_SPEC_V4, client | COMPLETE (team document, dated 2026-11-19; not re-audited) |
| P09-DOC-012 | docs/DEMO_DATA.md | Local Docker demo stack and demo accounts | `compose.yaml`, `scripts/seed-demo.js` | COMPLETE (team document; commands not executed by P09) |

P09-DOC-010 to P09-DOC-012 are **additional documents** outside the P09 set. The team created them with the V4 redesign, and they cover the client and the local demo, which the required set covers only briefly. P09 keeps them, links them from the README and records them here (P09 prompt §7).

## 4. Implementation Evidence Summary

| Area | Evidence Examined | Notes |
|---|---|---|
| Stack and commands | `package.json`, `client/package.json`, lockfile, `.nvmrc` | Express ^5.3.0, pg, argon2; React ^19.3.0, react-router-dom ^7.18.4, Vite ^8.3.4; Node ≥22 |
| Configuration | `.env.example`, `src/shared/config.js`, scripts, `client/vite.config.js`, `compose.yaml` | 8 application variables. Smoke, test and demo variables are documented separately |
| Server | `src/application.js`, `src/modules/index.js` (9 routers), `src/modules/*` | A script compares the 35 registered routes with docs/API.md: identical |
| Client | `client/src/App.jsx` (24 route entries), `pages/`, `voice/` | `/about` exists only on `dev`, not in Production |
| Data | `migrations/001_initial_schema.sql`, `002_iteration2_removal.sql`, `src/db/migrator.js` | Executed on a fresh database: 8 product tables, `schema_migration`, and `removed_at` on `pet` and `offering` |
| Tests | `tests/`, `tests/e2e/`, `artifacts/07_qa/test_suites/` | Executed: 321/321, 241/241, 14/14 |
| Deployment | `vercel.json`, workflows, `DEPLOYMENT.md` v3.0, `DEPLOYMENT_VALIDATION_V3.md`, P08 evidence | Production = `9251e2c`. The differences from `dev` come from git comparison and P08's QA run on `9251e2c` (235/241) |

## 5. Capability Coverage

| ID | Capability | Source | Implementation Status | Evidence | Documented In |
|---|---|---|---|---|---|
| P09-COV-001 | Search and filter by species (also by provider name) | P01-MVP-001; US-016/017; AC-038 v4.3 | IMPLEMENTED (Production: without the provider name) | `src/modules/search/offerings.js`; `tests/search-provider-name.database.test.js` | README, COVERAGE, USER_GUIDE, API |
| P09-COV-002 | Booking, also at home | P01-MVP-002; US-019/020 | IMPLEMENTED | `scheduling/booking.js`, `slots.js`; `BookAppointment.jsx` | README, USER_GUIDE |
| P09-COV-003 | Provider catalog: create, edit, remove | P01-MVP-003; US-010–015 | IMPLEMENTED | `catalog/offerings.js`; catalog pages | README, USER_GUIDE, API |
| P09-COV-004 | Pet management | P01-MVP-005; US-001, US-004–007 | IMPLEMENTED (Production: without the two 2026-11-29 fixes) | `pets/owner-pet.js`; `OwnerPets.jsx` | README, USER_GUIDE |
| P09-COV-005 | Accounts and authentication | P01-MVP-006; US-001–003, US-034 | IMPLEMENTED | `identity/`; `SignIn.jsx` | README, USER_GUIDE |
| P09-COV-006 | Appointment management (list, cancel, reschedule; both roles) | P01-MVP-007; US-021–026 | IMPLEMENTED | `scheduling/`; `tests/e2e/reschedule-*` | README, USER_GUIDE, API |
| P09-COV-007 | Provider profile | P01-MVP-008; US-008/018 | IMPLEMENTED | `provider/profile.js`, `search/provider-profile.js` | README, USER_GUIDE |
| P09-COV-008 | Product ordering | P01-MVP-009; US-027–033 | NOT_IMPLEMENTED (deferred, P01-OOS-016) | Table `product_order` only | README, KNOWN_LIMITATIONS |
| P09-COV-009 | Provider working hours | P01-MVP-010; US-009 | IMPLEMENTED | `provider/working-hours.js` | README, USER_GUIDE |
| P09-COV-010 | Voice search | P01-MVP-011; US-035 | IMPLEMENTED (browser-dependent) | `voice/VoiceInputButton.jsx`, `speech.js`; `search/voice-phrase.js` | README, USER_GUIDE, KNOWN_LIMITATIONS |
| P09-COV-011 | VetCare Assistant | P01-MVP-012; US-036–041 | IMPLEMENTED (Production: previous name rule and no provider-name search) | `src/modules/assistant/`; `OwnerAssistant.jsx` | README, USER_GUIDE, KNOWN_LIMITATIONS |
| P09-COV-012 | Completion of the iteration-1 workflows | P01-MVP-013 | IMPLEMENTED | Covered by COV-003, -004 and -006 | COVERAGE |
| P09-COV-013 | «Escuchar» (optional) | P01-MVP-014; US-042 | IMPLEMENTED (spoken wording differs from the UX templates, INFO-104) | `voice/ListenButton.jsx` | README, USER_GUIDE |

## 6. Verification Log

| ID | Statement or Instruction | Location | Method | Level | Result |
|---|---|---|---|---|---|
| P09-VERIFY-101 | `npm run migrate:status`, `npm run migrate` (idempotent; refused with `VERCEL`) | README, SETUP, DATA_MODEL | Executed on a fresh throwaway database | VERIFIED_BY_EXECUTION | As documented |
| P09-VERIFY-102 | `npm run build` | README, SETUP | Executed | VERIFIED_BY_EXECUTION | Passed |
| P09-VERIFY-103 | `npm run dev:api` (also with `PORT`) | README, SETUP | Executed with `PORT=3301`; `/api/health` and `/api/health/db` returned 200 | VERIFIED_BY_EXECUTION | As documented |
| P09-VERIFY-104 | `npm run dev:client` on 5173 | README, SETUP | Same Vite server started by the browser suite on another port; an attempt at `npm run dev:client -- --port 5181` opened 5173, which is how the «no sirve» note in SETUP was found | VERIFIED_BY_EXECUTION (Vite), VERIFIED_BY_INSPECTION (port 5173 fixed in `vite.config.js`) | Documented, including the other-port form |
| P09-VERIFY-105 | `npm test`, QA suite, `npm run test:e2e` and their results | README, TESTING, COVERAGE | Executed | VERIFIED_BY_EXECUTION | 321/321, 241/241, 14/14 |
| P09-VERIFY-106 | QA browser suite, 22/22 | TESTING | P07 execution (`artifacts/07_qa/evidence/p07_iter2_after_fix_e2e_qa.txt`); the client has not changed since | VERIFIED_BY_ARTIFACT | Not re-run in P09 |
| P09-VERIFY-107 | API routes and access rules | API | Script comparison of `src/` registrations with the table (35 = 35), plus guard inspection | VERIFIED_BY_EXECUTION (comparison), VERIFIED_BY_INSPECTION (access) | Identical |
| P09-VERIFY-108 | Variables | SETUP, README | `.env.example`, `config.js`, scripts | VERIFIED_BY_INSPECTION | Names only, no values |
| P09-VERIFY-109 | Client routes and journeys | USER_GUIDE, FRONTEND | `App.jsx`, pages; the 14 browser tests run every view | VERIFIED_BY_INSPECTION and partly VERIFIED_BY_EXECUTION | Route parameter names corrected (`:offeringId`) |
| P09-VERIFY-110 | Production statements (revision, features, differences) | README, KNOWN_LIMITATIONS, USER_GUIDE, ARCHITECTURE, SETUP, COVERAGE | P08 v3.0 evidence; `git` comparison of `origin/main` and `dev` (client routes, API routes, files, `ProviderPublicProfile.jsx`) | VERIFIED_BY_ARTIFACT and VERIFIED_BY_INSPECTION | One draft error corrected (P09-DISC-107) |
| P09-VERIFY-111 | Links and repository paths in README and docs | all | Script (166 checked) | VERIFIED_BY_EXECUTION | 0 broken |
| P09-VERIFY-112 | Docker demo commands and demo accounts | SETUP, DEMO_DATA, ARCHITECTURE | Inspection of `compose.yaml`, `Dockerfile`, `seed-demo.js`; **not executed** | VERIFIED_BY_INSPECTION | Marked as not executed in SETUP |
| P09-VERIFY-113 | Team-reported tests: real voice, browsers, devices, screen reader, hosted app; migration `002` on Neon | README, KNOWN_LIMITATIONS, COVERAGE | Team statements recorded by P07 and P08 | UNVERIFIED (labeled «reporta el equipo, sin evidencia») | Visible in every place it appears |

## 7. Discrepancies

Iteration-1 discrepancies P09-DISC-001 to P09-DISC-006 are in `DOCUMENTATION_REPORT_V1.md`. Their status now:
- **DISC-001** (ordering) is still open as NOT_IMPLEMENTED and is now explicitly deferred (P01-OOS-016).
- **DISC-002** (manual appointment changes) is closed: implemented in iteration 2.
- **DISC-003 to DISC-005** (health endpoints, `/estado-tecnico`, `schema_migration`) are unchanged.
- **DISC-006** stays resolved.

| ID | Type | Description | Artifact Source | Code Evidence | Documentation Treatment | Decision Required |
|---|---|---|---|---|---|---|
| P09-DISC-101 | DEVIATION (release state) | Production does not run the documented code. `dev` has changes that are not deployed: the V4 redesign, CR-P06-002, the DEF-103 rule, the pets fixes and the updated lockfile | P08 `DEPLOYMENT.md` v3.0 P08-LIMIT-007; VAL-103 | `git log origin/main..origin/dev`; P08 QA run on `9251e2c` (235/241) | KNOWN_LIMITATIONS first section; «En producción» notes in USER_GUIDE, README, COVERAGE, ARCHITECTURE, API, FRONTEND | Yes: when to release `dev` (team) |
| P09-DISC-102 | UNSPECIFIED_BEHAVIOR | `/about` («Acerca de nosotros») has no requirement or UX screen | — (team decision 2026-11-29 to keep it) | `client/src/pages/AboutUs.jsx`; `App.jsx` | Listed under unspecified behavior; marked `dev`-only | No (decided) |
| P09-DISC-103 | UNSPECIFIED_BEHAVIOR | Third-party resources in the browser (Google Fonts, Unsplash, WhatsApp, Gmail, Maps links) | ARCHITECTURE_V4 §19.2 (documented after the fact) | `identity.css`, `demo-images.js`, `ProviderPublicProfile.jsx` | ARCHITECTURE table; KNOWN_LIMITATIONS; `dev`-only | No (decided 2026-11-29) |
| P09-DISC-104 | UNSPECIFIED_BEHAVIOR | The demo seed inserts `product_order` rows although ordering is deferred | P01-OOS-016 | `scripts/seed-demo.js` | KNOWN_LIMITATIONS, DEMO_DATA | No (decided 2026-11-29) |
| P09-DISC-105 | PARTIALLY_IMPLEMENTED | Spoken wording of «Escuchar» differs from the UX templates; the required data is spoken | UX_SPEC_V3 templates; US-042 | `ListenButton.jsx` texts; P07 INFO-104 | COVERAGE, KNOWN_LIMITATIONS | Optional |
| P09-DISC-106 | DEVIATION (known limit) | The assistant drops periods, so «Dr. Huesos» is not found | BR-052, AC-038 | `assistant/intents.js` `normalize`; `US-016_..._V2.md` W-01 | KNOWN_LIMITATIONS | Optional |
| P09-DISC-107 | — (found and corrected during this stage) | The first draft of USER_GUIDE said Production shows the provider's contact data «as text». Production renders phone and e-mail as `tel:`/`mailto:` links | — | `origin/main:client/src/pages/ProviderPublicProfile.jsx` lines 89–91 | Corrected before this report | No |

## 8. Known Limitations

| ID | Limitation | Origin | Documented In |
|---|---|---|---|
| P09-LIMIT-101 | Production runs `9251e2c`, older than the documented code (list of differences) | P08 P08-LIMIT-007 | KNOWN_LIMITATIONS, README |
| P09-LIMIT-102 | Production dependencies with known vulnerabilities (body-parser high, qs moderate) | P08 P08-RISK-009 | KNOWN_LIMITATIONS, README |
| P09-LIMIT-103 | Product ordering not implemented (deferred) | P01-MVP-009, P01-OOS-016 | KNOWN_LIMITATIONS, COVERAGE |
| P09-LIMIT-104 | Voice depends on the browser (target: Chrome desktop and Android); Chrome's recognition audio is processed by the browser vendor | ADR-022, P01-ASSUMPTION-028 | KNOWN_LIMITATIONS, USER_GUIDE |
| P09-LIMIT-105 | Automated voice tests use fakes. Real voice, Firefox, Safari, devices, screen reader and the hosted app are team-reported only | P07 §12, P08 P08-LIMIT-008 | KNOWN_LIMITATIONS, README, COVERAGE |
| P09-LIMIT-106 | CI is not an enforced gate; rollback and Preview are not verified; the smoke test has no iteration-2 check; the QA browser suite is not in CI | P08 P08-RISK-002, LIMIT-002/009/010 | KNOWN_LIMITATIONS |
| P09-LIMIT-107 | Iteration-2 exclusions (no actions by voice, no generative AI, no provider voice, nothing stored, Spanish only) | P01-OOS-011–015 | KNOWN_LIMITATIONS, README |

## 9. Documentation Gaps

| ID | Gap | Reason | Impact |
|---|---|---|---|
| P09-GAP-101 | The Docker demo stack (`docker compose up --build`) was not executed | Docker belongs to the user's machine and was not touched in this session | DEMO_DATA rests on inspection; SETUP says so |
| P09-GAP-102 | `FRONTEND_AUDIT.md` (2026-11-19) was not re-audited | Out of the required set; team document | It may lag behind later fixes (the chip border, the sign-in selector); it is dated |
| P09-GAP-103 | Nothing documents what Production looks like screen by screen; only the differences are listed | The documentation describes the repository (P09 rule) | Readers of the live site rely on the «En producción» notes |

## 10. Documentation Assumptions

| ID | Assumption | Impact | Validation Needed |
|---|---|---|---|
| P09-ASSUMPTION-101 | The team-reported manual tests and migration `002` on Neon are as stated | Production statements about signed-in iteration-2 flows depend on them | A short record of the manual tests and a `migrate:status` output (P08 VAL-105) |
| P09-ASSUMPTION-102 | The QA browser result of P07 (22/22) still holds | The client did not change after P07 (the only later code change is server-side, in `intents.js`) | Re-run before the next release |

## 11. Open Questions

| ID | Question | Affected Area | Priority |
|---|---|---|---|
| P09-QUESTION-101 | When will `dev` (or at least the lockfile) be released to Production? Until then the documentation must keep the «En producción» notes | Release, security | HIGH |
| P09-QUESTION-102 | Will the repository admin make `build-and-test` a required check on `main`? (carried from iteration 1) | Deployment | MEDIUM |
| P09-QUESTION-103 | Should `/about`, the health endpoints, `/estado-tecnico` and `schema_migration` be represented in the product artifacts? (carried) | Traceability | LOW |

## 12. Documentation Risks

| ID | Risk | Impact | Mitigation Consideration |
|---|---|---|---|
| P09-RISK-101 | The «En producción» notes become wrong the moment `dev` is released | Readers would be told features are missing when they are not | On release, remove the notes and the KNOWN_LIMITATIONS section, and re-run P08 and P09 |
| P09-RISK-102 | `docs/DEMO_DATA.md` shows the passwords of fictitious demo accounts | Low: they exist only in the local Docker database `vetcare_demo` (the seed refuses any other target) and are already in `SignIn.jsx` in demo mode. Not a secret of any real environment | Never seed these accounts into a shared or hosted database |
| P09-RISK-103 | Historical results (P06, P07 round 1, iteration-1 runs) remain in TESTING | Readers may mix them up with current results | Each block is dated; the current results come first |

## 13. Scope Summary

### Documented as Implemented

- Accounts;
- search with the species filter, and provider-name search on `dev`;
- voice search;
- the assistant;
- «Escuchar»;
- booking;
- appointment management;
- pet management;
- the provider catalog;
- the provider's profile and working hours.

### Documented as Partial

None as a capability. Partial aspects are recorded as limitations or discrepancies:
- the «Escuchar» wording (P09-DISC-105);
- dotted names in the assistant (P09-DISC-106);
- the Production differences (P09-DISC-101).

### Documented as Not Implemented

Product ordering, which is deferred.

### Future and Out of Scope

- **Future:** ordering, deferred and not cancelled. Nothing else is defined.
- **Out of scope in iteration 1:** payments, notifications, real-time tracking, reviews, provider verification, other cities, administration, and clinic staff or capacity.
- **Out of scope in iteration 2:** actions by voice or through the assistant, generative AI and paid speech services, voice for providers, storing audio or conversations, other languages, wake words and continuous listening.

### Pending Decisions

- When to release `dev`.
- Whether to make the CI check required.
- Whether to formalize the unspecified technical items.

## 14. Traceability Summary

| What | Derived from |
|---|---|
| Purpose, scope boundaries and exclusions | P00/P01 (`PRODUCT_VISION_V4.md`, `PRODUCT_VISION_V5_ITERATION2.md`) |
| Capability statuses | The source modules and client routes of the repository, mapped to P01-MVP-001..014 and the story IDs of REQUIREMENTS_V4 v4.3 |
| Commands, variables, routes, tables and the test commands | Manifests, `.env.example`, scripts, route registrations and migrations. Every command was executed except Docker |
| Test results | This stage's executions; P07 is cited only for the QA browser suite |
| Production facts | P08 v3.0 and its evidence |

Each discrepancy cites its artifact and its code evidence. Historical results are dated and kept apart from current ones.

## 15. Documentation Status

**READY_WITH_ASSUMPTIONS**

- All required documents exist and match the implementation of the repository.
- Commands were executed. Routes, variables and tables were checked against the code by script and by inspection.
- Every difference with Production is stated.

What keeps it from `READY`:
- the team-reported items (P09-ASSUMPTION-101);
- the Docker demo, which was not executed (P09-GAP-101);
- the documentation describes code that is not the deployed one, a state that depends on a pending team decision (P09-QUESTION-101).

## Generation Metadata

Generated by:
P09 — Documentation Prompt

Prompt Version:
1.0 (report version 2.0, iteration 2)

Status:
READY_WITH_ASSUMPTIONS

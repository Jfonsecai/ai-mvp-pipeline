# P09 Documentation Validation Report

## 1. Validation Metadata

- **Validator:** P09 Documentation Validator
- **Project:** VetCare (ai-mvp-pipeline), iteration 2
- **Documentation Report Version:** `DOCUMENTATION_REPORT.md` 2.0 (2026-11-30)
- **Validation Date:** 2026-11-30. Earlier rounds are kept unchanged: `DOCUMENTATION_VALIDATION.md` (round 1) and `DOCUMENTATION_VALIDATION_V2.md` (iteration 1, round 2).
- **Implementation Reference:**
  - documented code: `dev` `288aecc` (same code as `4820855`; it adds the P08 documents), plus the uncommitted P09 documents;
  - Production: `9251e2c`.
- **Upstream Validation Status:** P00 to P08 are all `PASS_WITH_WARNINGS`, including the 35 P06 story validations. None is `FAIL` or `BLOCKED`.
- **Execution Performed:** PARTIAL. Executed: build, migrations, local API, the three node and browser suites, scripted route and link checks. Not executed: Docker demo.
- **Overall Result:** **PASS_WITH_WARNINGS**

## 2. Executive Summary

The documentation matches the implementation of the repository in every material respect:
- every command it gives was executed, except the Docker demo, which is visibly marked;
- the API table equals the 35 registered routes;
- the tables, variables and client routes exist;
- the test results equal this stage's executions (321/321, 241/241, 14/14).

The main risk is not a documentation error but a release state: Production runs `9251e2c`. The documentation reports this openly, as a discrepancy (P09-DISC-101), as a dedicated section of KNOWN_LIMITATIONS and as «En producción» notes. The validator checked a sample of those notes against `origin/main`, and they are accurate.

The result is not `PASS` because of the warnings below:
- statements about Production use rest on team reports;
- the Docker demo was not executed;
- the additional `FRONTEND_AUDIT.md` was not re-audited;
- generation and validation were done by the same session.

**Independence limitation.** The same AI session generated and validated. To reduce the bias:
- the validator re-derived facts with scripts and `git show origin/main:` reads instead of trusting the report (`evidence/p09_iter2_validation_checks.txt`);
- it re-checked a claim that looked suspicious: Production's search code mentions `public_name`, but only to display the name, not to filter, so the documentation is right.

## 3. Validation Environment and Limitations

**Environment:** Windows, Node 22.19, throwaway PostgreSQL 18 (ICU es-CO) on port 54330, Chromium (Playwright 1.65.0); servers on ports 3301 and 5181.

**Not executed:**
- the Docker demo (Docker belongs to the user's machine);
- the QA browser suite, whose result is cited from P07;
- any sign-in on Production. Production statements rest on P08 evidence and on team reports, so claims about signed-in behavior in Production are only as strong as those sources.

## 4. Structural Validation

| Document | Required | Present | Valid | Notes |
|---|---|---|---|---|
| README.md | Yes | Yes | Yes | 15 sections in the required order; Team and License from the artifacts and `LICENSE` |
| docs/SETUP.md | Yes | Yes | Yes | Includes the other-port form and the execution record |
| docs/ARCHITECTURE.md | Yes | Yes | Yes | Describes what exists, with no proposals |
| docs/API.md | Yes (API exists) | Yes | Yes | 35 = 35 |
| docs/DATA_MODEL.md | Yes (data persisted) | Yes | Yes | Migrations `001` and `002` |
| docs/USER_GUIDE.md | Yes (UI exists) | Yes | Yes | Both roles; Production notes |
| docs/TESTING.md | Yes (tests exist) | Yes | Yes | Current results first; history dated |
| docs/REQUIREMENTS_COVERAGE.md | Yes | Yes | Yes | All 13 MVP capabilities |
| docs/KNOWN_LIMITATIONS.md | Yes | Yes | Yes | — |
| DOCUMENTATION_REPORT.md | Yes | Yes | Yes | 15 sections and generation metadata |

Additional documents `FRONTEND.md`, `FRONTEND_AUDIT.md` and `DEMO_DATA.md` are recorded in the report (P09-DOC-010 to -012) with the reason they exist.

## 5. Findings

| ID | Severity | Category | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| VAL-101 | MEDIUM | Release consistency (documented) | Readers of the live site get the description of a newer version, corrected by notes. Every difference the validator found is stated, but the notes are a manual layer that will become wrong when `dev` is released | P09-DISC-101; `git log origin/main..origin/dev`; P08 VAL-103 | On release, remove the «En producción» notes and re-run P08/P09; or release now |
| VAL-102 | LOW | Unverified content (marked) | Docker demo commands and the demo data counts in `DEMO_DATA.md` were not executed. A visible note now says so | `docs/DEMO_DATA.md`; SETUP | Run once and record the output |
| VAL-103 | LOW | Stale additional document | `FRONTEND_AUDIT.md` (2026-11-19) predates later fixes (the sign-in selector, the chip border) and was not re-audited | P09-GAP-102 | Add a dated note or refresh it |
| VAL-104 | LOW | Unverifiable claims (labeled) | Team-reported tests (real voice, browsers, devices, screen reader, hosted app) and migration `002` on Neon appear in README, COVERAGE and KNOWN_LIMITATIONS, always labeled as team reports without evidence | P09-VERIFY-113 | Attach a short record (P08 VAL-105) |
| VAL-105 | INFO | Process | Generation and validation were done by the same session | §2 | A person who did not write the documents should read the README and USER_GUIDE once |

There are no `CRITICAL` or `HIGH` findings.

## 6. Claim Accuracy Audit

### Coverage

**Audited exhaustively:**
- API routes, by script;
- relative links and repository paths: 166, by script;
- the variables of `.env.example`;
- migration tables and columns, by execution;
- every command in README and SETUP, by execution except Docker;
- test result figures, against the logs.

**Sampled:**
- 13 behavior claims, listed below;
- 9 «En producción» claims, against `origin/main`.

### Results

| ID | Claim | Location | Verified Against | Classification | Result |
|---|---|---|---|---|---|
| C-01 | Vite port 5173 is fixed (`strictPort`) | SETUP | `client/vite.config.js` | ACCURATE | PASS |
| C-02 | `npm run dev:client -- --port N` does not reach Vite | SETUP | `package.json` (`dev:client` nests `npm run dev --workspace client`); observed in execution | ACCURATE | PASS |
| C-03 | The assistant lists at most 5 items | USER_GUIDE, README | `answers.js` `MAX_ITEMS = 5` | ACCURATE | PASS |
| C-04 | The assistant drops periods («Dr. Huesos») | KNOWN_LIMITATIONS | `intents.js` `normalize` | ACCURATE | PASS |
| C-05 | `doctor`/`doctora` are generic; `centro` is not (`dev`) | KNOWN_LIMITATIONS | `intents.js` | ACCURATE | PASS |
| C-06 | Production ignores «centro» (previous rule) | KNOWN_LIMITATIONS | `origin/main:src/modules/assistant/intents.js` | ACCURATE | PASS |
| C-07 | Production has the account-type selector at sign-in | KNOWN_LIMITATIONS, COVERAGE | `origin/main:client/src/pages/SignIn.jsx` | ACCURATE | PASS |
| C-08 | Production has no `/about` | USER_GUIDE, FRONTEND | `origin/main:client/src/App.jsx` | ACCURATE | PASS |
| C-09 | Production search matches only the offering name | API, USER_GUIDE, COVERAGE | `origin/main:src/modules/search/offerings.js`: `WHERE` filters on `o.name`; `public_name` is only selected for display | ACCURATE | PASS |
| C-10 | Production shows phone and e-mail as `tel:`/`mailto:` links | USER_GUIDE | `origin/main:ProviderPublicProfile.jsx` | ACCURATE (after the correction recorded as P09-DISC-107) | PASS |
| C-11 | The mute choice is remembered on the device | USER_GUIDE | `speech.js` uses `localStorage` (BR-049) | ACCURATE | PASS |
| C-12 | The assistant stores nothing, checked by TEST-AS-005 | DATA_MODEL | Test exists and passed (241/241) | ACCURATE | PASS |
| C-13 | Migration `002` adds `removed_at` to `pet` and `offering` and two partial indexes | DATA_MODEL | Migration file; execution | ACCURATE | PASS |
| C-14 | 35 routes in code and docs; the same in Production | API | Script; P08 route comparison | ACCURATE | PASS |
| C-15 | Voice targets Chrome desktop and Android; other browsers use text | KNOWN_LIMITATIONS | ADR-022 | ACCURATE (sourced to the artifact) | PASS |

## 7. Setup and Run Reproducibility

| Step | Documented Instruction | Method | Outcome | Cause if Failed | Result |
|---|---|---|---|---|---|
| Install | `npm ci` | Not re-run (dependencies present; executed in P08 on a clean worktree of `9251e2c` and in earlier rounds) | — | — | PASS by prior execution |
| Configure | `.env` from `.env.example`; `APP_ORIGIN` | Inspection | Variables exist | — | PASS |
| Migrate | `npm run migrate:status`, `npm run migrate` | Executed on a fresh database | Applied `001` and `002`; idempotent; refused with `VERCEL` | — | PASS |
| Build | `npm run build` | Executed | Built | — | PASS |
| Run API | `npm run dev:api` (also `PORT=…`) | Executed on 3301 | Health 200, database 200 | — | PASS |
| Run client | `npm run dev:client` (5173) / other-port form | Executed through the browser suite (5181) | Served; 14/14 tests | The documented warning about `dev:client -- --port` was confirmed by execution | PASS |
| Tests | `npm test`, QA suite, `npm run test:e2e` | Executed | 321/321, 241/241, 14/14 | — | PASS |
| Docker demo | `docker compose up --build` | Not executed | — | Out of the session's scope | UNVERIFIED (marked) |

## 8. Capability and Status Audit

| Capability | Source | Documented Status | Actual Status | Evidence | Classification | Result |
|---|---|---|---|---|---|---|
| P01-MVP-001 search | US-016/017 | IMPLEMENTED (Production: no provider name) | Same | code; TEST-VS-001 passes on `dev`, fails on `9251e2c` | ACCURATE | PASS |
| P01-MVP-002 booking | US-019/020 | IMPLEMENTED | Same | code; tests | ACCURATE | PASS |
| P01-MVP-003 catalog | US-010–015 | IMPLEMENTED | Same | routes; TEST-CM-* | ACCURATE | PASS |
| P01-MVP-005 pets | US-004–007 | IMPLEMENTED | Same | routes; TEST-PET-*; E2E | ACCURATE | PASS |
| P01-MVP-006 accounts | US-001–003, 034 | IMPLEMENTED | Same | code | ACCURATE | PASS |
| P01-MVP-007 appointments | US-021–026 | IMPLEMENTED | Same | routes; TEST-CH-*; E2E | ACCURATE | PASS |
| P01-MVP-008 profile | US-008/018 | IMPLEMENTED | Same | code | ACCURATE | PASS |
| P01-MVP-009 ordering | US-027–033 | NOT_IMPLEMENTED (deferred) | No routes or pages | registry; client | ACCURATE | PASS |
| P01-MVP-010 hours | US-009 | IMPLEMENTED | Same | code | ACCURATE | PASS |
| P01-MVP-011 voice search | US-035 | IMPLEMENTED (browser-dependent) | Same | code; TEST-VS-*; E2E-101..103 | ACCURATE | PASS |
| P01-MVP-012 assistant | US-036–041 | IMPLEMENTED | Same | code; TEST-AS-*; E2E-110..116 | ACCURATE | PASS |
| P01-MVP-013 completion | — | IMPLEMENTED | Same | as above | ACCURATE | PASS |
| P01-MVP-014 «Escuchar» | US-042 | IMPLEMENTED (wording differs) | Same | `ListenButton.jsx`; E2E-120..122 | ACCURATE | PASS |

## 9. Scope Fidelity Audit

- **Ordering:** only as not implemented or deferred.
- **Exclusions:** the iteration-1 exclusions and P01-OOS-011 to -016 are listed only as exclusions.
- **Unspecified behavior** is labeled as such and not promoted to MVP:
  - `/about`;
  - the health endpoints;
  - `/estado-tecnico`;
  - `schema_migration`;
  - the external browser resources;
  - the demo orders.
- **Future scope** is stated as undefined except for deferred ordering.

## 10. Discrepancy Audit

| Discrepancy | Type | Artifact Source | Code Evidence | Classification | Result |
|---|---|---|---|---|---|
| P09-DISC-101 Production ≠ documented code | DEVIATION (release state) | P08 LIMIT-007 | git comparison; 235/241 | Correctly typed and evidenced | PASS |
| P09-DISC-102 `/about` | UNSPECIFIED_BEHAVIOR | none | `AboutUs.jsx` | Correct | PASS |
| P09-DISC-103 browser third-party resources | UNSPECIFIED_BEHAVIOR | V4 §19.2 (after the fact) | `identity.css`, `demo-images.js` | Correct | PASS |
| P09-DISC-104 demo orders | UNSPECIFIED_BEHAVIOR | P01-OOS-016 | `seed-demo.js` | Correct | PASS |
| P09-DISC-105 «Escuchar» wording | PARTIALLY_IMPLEMENTED | UX templates | `ListenButton.jsx` | Correct | PASS |
| P09-DISC-106 dotted names | DEVIATION | BR-052 | `normalize` | Correct | PASS |
| Iteration-1 DISC-001..006 | — | V1 report | — | Status carried correctly (DISC-002 closed by iteration 2) | PASS |
| **Found by the validator:** none additional | — | — | Inventories of routes, tables, variables and scripts reconciled | — | — |

## 11. Fabrication Audit

> No fabricated or unsupported content detected.

Every figure was traced to a log, a script output or an artifact: 35 routes, 24 client route entries, 321, 241, 14, 22, 235/241, coverage, and the dates and commits. Team-reported items are labeled as such.

## 12. Sensitive Information Audit

> No sensitive information detected in the documentation.

- **Secret scan:** no connection string with a password, no token and no key in README, docs or the report.
- **Observation:** `docs/DEMO_DATA.md` lists the passwords of fictitious demo accounts. They are not secrets of any real environment:
  - they exist only in the local Docker database `vetcare_demo` (`seed-demo.js` refuses any other target and requires `NODE_ENV=development` and `DEMO_SEED=true`);
  - the same values are in the source code (`SignIn.jsx`, demo mode only).

  Recorded as P09-RISK-102.

## 13. Test Claims Audit

| Claim | Location | Source of Evidence | Result |
|---|---|---|---|
| 321/321, 241/241, 14/14 (2026-11-30) | README, TESTING, COVERAGE | P09 execution logs (`evidence/p09_iter2_checks.txt`) | PASS |
| QA browser suite 22/22 | TESTING | P07 evidence; not re-run, and stated so | PASS |
| `9251e2c`: 301/301, 143/143, 235/241 | TESTING, KNOWN_LIMITATIONS | P08 evidence | PASS |
| Coverage 99.16 % line, 95.38 % branch (round 3) | TESTING | P07 round-3 evidence | PASS |
| Historical results (2026-11-29, -19, -10, 10-14) | TESTING | Dated, with their artifacts | PASS |

## 14. Documentation Report Audit

The report has the 15 required sections and the generation metadata. Its inventory, coverage and discrepancies agree with the documents.

The declared status, `READY_WITH_ASSUMPTIONS`, is justified by:
- the team-reported items;
- the Docker demo not being executed;
- the open release question.

The draft error that was corrected (P09-DISC-107) is disclosed.

## 15. Out-of-Stage Content Audit

> No out-of-stage modifications detected.

- `git status` shows changes only to README, `docs/` and `artifacts/09_documentation/`. The P08 files were committed by the team as `288aecc` during this stage. No source code, test or earlier-stage artifact changed.
- Files that P09 runs touched and then restored: the US-023 screenshots, restored with `git checkout`; and `public/`, which is git-ignored and rebuilt.

## 16. Traceability Audit

| Documentation Element | Expected Source | Classification | Result |
|---|---|---|---|
| Purpose and scope | P01 V4/V5 | TRACED | PASS |
| Capability statuses | code + P01-MVP IDs + story IDs | TRACED | PASS |
| Commands, variables, routes, tables | manifests, `.env.example`, route registrations, migrations | TRACED | PASS |
| Test results | P09 logs; P07/P08 evidence | TRACED | PASS |
| Production statements | P08 v3.0; `origin/main` | TRACED | PASS |
| Team | `PROJECT_CONTEXT_V4.md`, `PRIORITIZATION_V1.md` | TRACED | PASS |
| License | `LICENSE` (MIT) | TRACED | PASS |

## 17. Usability Observations

- The README leads with what exists and says up front that Production is older.
- The guide's «En producción» notes sit next to the step they affect.
- TESTING is long because it keeps dated history. Current results come first.

## 18. Observations Outside Documentation Scope

- **Production dependencies:** they carry known vulnerabilities (P08 VAL-101).
- **CI:** it is not a required check (P08 VAL-102).
- **A port the user had asked to avoid was used:**
  - During the generation's local run, `npm run dev:client -- --port 5181` opened Vite on port 5173, which the user had asked not to use.
  - The process was stopped after about two minutes. Port 5173 was free at the time, so nothing else was affected.
  - The documentation now warns about this form of the command.

## 19. Recommended Corrections

1. Release `dev` (or at least the lockfile), then remove the Production notes and re-run P08/P09 (VAL-101).
2. Optional: execute the Docker demo once and record it (VAL-102); date or refresh `FRONTEND_AUDIT.md` (VAL-103).

## 20. Final Decision

**Result:** PASS_WITH_WARNINGS

**Documentation matches implementation:** YES, for the repository code. Production is described as differences from it, which the validator found accurate in every sampled case.

### Conditions to Proceed

- P10 may evaluate.
- It must evaluate Production's behavior from P08 and the «En producción» notes, not assume Production equals `dev`.

### Conditions to Revalidate

- Any release to Production.
- Any change to commands, routes, migrations or variables.
- Execution of the Docker demo.

## 21. Validator Integrity Statement

- No source code or earlier-stage artifact was modified by this validation.
- No secret was reproduced. The demo passwords were already in the documentation and in the source code, and are not secrets.
- No claim was accepted only because the report stated it. The figures and the Production claims were re-derived from logs, scripts and `origin/main`.
- Team statements are reported as statements.
- Findings are evidence-based. The same session produced the documentation (VAL-105).

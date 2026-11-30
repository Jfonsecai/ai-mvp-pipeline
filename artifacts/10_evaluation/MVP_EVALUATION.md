# MVP Final Evaluation

**Issue 3: iteration 2, 2026-11-30.**
- Issue 2 (iteration 1, 2026-10-14, verdict `NEEDS_ITERATION`) is kept unchanged as `MVP_EVALUATION_V2.md` and `eval_metrics_v2.json`.
- Issue 1 is on the `evaluation` branch.
- Finding IDs `EVAL-001` to `EVAL-011` are kept with their history; new findings start at `EVAL-012`.

## 1. Executive Summary

- **Overall verdict:** NEEDS_ITERATION. Narrow scope: a release step, not new development.
- **Current MVP maturity:** PARTIALLY_VERIFIED.
  - **Code verified in the repository:** `dev` `12b2e56`.
    - The iteration-2 scope is complete.
    - The scope is verified by automated tests, including browser tests.
  - **Running in Production:** `9251e2c`, which is older.
    - It has every iteration-2 capability.
    - It lacks the corrections and decisions made after 2026-11-10.
    - It carries a known high-severity dependency vulnerability.

**Main demonstrated strengths:**
- **Scope.** 12 of the 13 MVP capabilities are implemented and verified. The 13th, product ordering, was deferred by the team (TD-29). The four gaps of iteration 1 are closed: pets, catalog maintenance, appointment changes and ordering, the last one as an explicit deferral (EVAL-002 to EVAL-005).
- **Iteration-2 features delivered:**
  - voice search;
  - the VetCare Assistant (voice or text, read-only, answers read aloud);
  - «Escuchar».
- **Tests.** 598 automated tests pass on the repository code: 321 project, 241 QA, 14 project browser and 22 QA browser. Line coverage of the server is 99.16 %, and 75 of 75 in-scope iteration-2 acceptance criteria have passing evidence.
- **Defect checks.** Three defects found by P07 are resolved, and a mutation check detected 6 of 6 injected faults.
- **Production verified:**
  - **Deployment:** green CI on the deployed commit; the client served has the same content-hashed file names as a rebuild of `9251e2c`.
  - **Smoke test:** 9 of 9, re-run by this evaluator.
  - **Iteration-2 routes:** live and guarded.

**Most important limitations and risks:**
- Production has not been updated since 2026-11-10. It lacks:
  - CR-P06-002 (search by provider name, required by AC-038 v4.3);
  - the DEF-103 rule;
  - the pets fixes;
  - the V4 redesign.

  It keeps body-parser 2.3.0 (high, denial of service) and qs 6.16.0 (moderate). The team chose on 2026-11-30 not to release in this cycle.
- Real speech, other browsers, devices, a screen reader and signed-in use of Production are **team-reported only**, without any record. This was the planned mitigation of P01-RISK-015.
- CI is still not a required check on `main`.
- No real-user or business data exists.

**What the verdict establishes and what it does not:**
- **It establishes:** iteration 2 is functionally complete and well verified in the repository, and Production serves the iteration-2 capabilities.
- **It does not establish:** that the verified build is what users get, that Production is free of known vulnerabilities, or anything about adoption or product value.
- **What changes it:** releasing `dev` (or at least its lockfile) and re-running P08 would remove the two HIGH findings that hold the verdict.

## 2. Evaluation Scope and Evidence

### Evaluation baseline

| Source | What it sets |
|---|---|
| `artifacts/00_context/PROJECT_CONTEXT_V4.md` | Project context |
| `artifacts/01_discovery/PRODUCT_VISION_V4.md` | Capabilities P01-MVP-001 to -010 (without the retired -004); success criteria P01-SUCCESS-001 to -008 |
| `PRODUCT_VISION_V5_ITERATION2.md` | P01-MVP-011 to -014; P01-SUCCESS-009 to -011; exclusions P01-OOS-011 to -016; TD-21 to TD-30. TD-29 defers ordering and says EVAL-002 is to be closed in P10 as "explicitly deferred" |
| `artifacts/02_requirements/REQUIREMENTS_V4.md` v4.3 | Includes CR-P06-002 (AC-038 extended to the provider name) |
| `ARCHITECTURE_V3.md` (deployment view) and `ARCHITECTURE_V4.md` (iteration-2 delta) | Architecture |

### Sources inspected

| Stage | Sources |
|---|---|
| Implementation | `IMPLEMENTATION_INDEX.md`: 35 stories, all P06 `PASS_WITH_WARNINGS`; the iteration-2 increment logs and validations; the code (`src/modules/`, `client/src/`) |
| QA | `TEST_EXECUTION_REPORT_V2.md`, `TEST_ANALYSIS_REPORT_V2.md` (round 3, `PASS_WITH_WARNINGS`), `BUG_FIX_REPORT_V2.md`, `test_execution_summary_v2.json`, `artifacts/07_qa/evidence/p07_iter2_*` |
| Deployment | `DEPLOYMENT.md` v3.0 (`READY_WITH_ASSUMPTIONS`), `DEPLOYMENT_VALIDATION_V3.md` (`PASS_WITH_WARNINGS`), `artifacts/08_deployment/evidence/p08_iter2_*` |
| Documentation | `README.md`, `docs/`, `DOCUMENTATION_REPORT.md` 2.0 (`READY_WITH_ASSUMPTIONS`), `DOCUMENTATION_VALIDATION_V3.md` (`PASS_WITH_WARNINGS`), `artifacts/09_documentation/evidence/p09_iter2_*` |
| This evaluation's own checks (2026-11-30T08:15Z) | `evidence/p10_iter2_live_checks.txt`: GitHub deployments and branch settings, served asset names, the smoke test (9/9), iteration-2 route probes |

### Missing or inaccessible sources

- The Vercel and Neon dashboards: the migration state on Neon, rollback, the Node version, `NODE_ENV` and variable values.
- GitHub job logs and Vercel build logs, which are not public.
- Any record of the team's manual tests.

### Evaluation limitations

- The evaluator did not sign in to Production and created no account there. Signed-in behavior in Production comes from P08's comparison and from team statements.
- The voice paths were verified with deterministic fakes of the browser speech APIs. Real recognition and real voices were not observed.
- P07 to P10 were produced by the same AI session. This evaluation relies on external evidence (GitHub API, live HTTP, executions and `git` comparisons) rather than on those reports' conclusions.

## 3. Requirements and Feature Assessment

What the statuses mean:
- **VERIFIED:** implemented in the repository and covered by passing automated tests at API level and, where marked, in the browser.
- **For voice:** VetCare's behavior around the browser speech APIs is verified. The browser's own recognition is outside the system boundary (ARCHITECTURE_V4 §4.2).
- **The «Production» column:** comes from P08 §9: the current QA suite run against `9251e2c` passes 235/241, and the 6 failures are these differences.

| ID | Capability | Status (repository) | Browser-level evidence | Production (`9251e2c`) | Evidence |
|---|---|---|---|---|---|
| P01-MVP-001 | Search and species filter; provider-name search (AC-038 v4.3) | VERIFIED | E2E-030/031/032 | PARTIALLY_VERIFIED: no provider-name search (TEST-VS-001 fails there) | `search/offerings.js`; `tests/search-provider-name.database.test.js` |
| P01-MVP-002 | Booking, also at home | VERIFIED (API, P06) | Booking screen rendered in the view walk; no automated click-through of a booking | VERIFIED | `scheduling/booking.js`, `slots.js`; booking integration tests |
| P01-MVP-003 | Provider catalog (create, edit, remove) | VERIFIED | E2E-020 | VERIFIED | TEST-CM-*; `catalog/offerings.js` |
| P01-MVP-005 | Pet management | VERIFIED | E2E-001/002 | VERIFIED; without the two 2026-11-29 fixes | TEST-PET-*; `pets/owner-pet.js` |
| P01-MVP-006 | Accounts and authentication | VERIFIED | Sign-in tests in the view walk | VERIFIED (Argon2 path: SMOKE-06) | `identity/` |
| P01-MVP-007 | Appointment management, both roles | VERIFIED | E2E-010/011/012; reschedule specs | VERIFIED | TEST-CH-*; `scheduling/` |
| P01-MVP-008 | Provider public profile | VERIFIED | E2E-032 | VERIFIED | `provider/profile.js` |
| P01-MVP-009 | Product ordering | NOT_IMPLEMENTED (deferred, P01-OOS-016, TD-29) | — | NOT_IMPLEMENTED | No routes or pages |
| P01-MVP-010 | Working hours | VERIFIED | View walk | VERIFIED | `provider/working-hours.js` |
| P01-MVP-011 | Voice search | VERIFIED (simulated speech) | E2E-101/102/103 | VERIFIED; no provider-name search | TEST-VS-*; `voice-phrase.js` |
| P01-MVP-012 | VetCare Assistant | VERIFIED (simulated speech) | E2E-110 to E2E-116 | PARTIALLY_VERIFIED: previous name rule (TEST-AS-018/019/040 fail there) and no provider-name search (TEST-AS-024) | TEST-AS-*; `src/modules/assistant/` |
| P01-MVP-013 | Completion of iteration-1 workflows | VERIFIED | As MVP-003, -005 and -007 | VERIFIED | — |
| P01-MVP-014 | «Escuchar» (optional) | VERIFIED (wording differs from the UX templates, INFO-104) | E2E-120/121/122 | VERIFIED | `voice/ListenButton.jsx` |

**Totals:**

| Version | Verified | Partially verified | Not verified | Not implemented | Total |
|---|---|---|---|---|---|
| Repository | 12 | 0 | 0 | 1 | 13 |
| Production | 10 | 2 | 0 | 1 | 13 |

**Acceptance criteria.** 75 of the 75 iteration-2 criteria in scope have passing evidence. AC-085 is verified at data level only, because it concerns orders (P07 round 3).

**Incomplete or unverified:**
- ordering (deferred);
- a booking clicked through the booking screen, which was never automated;
- real speech, which is team-reported.

## 4. Functional and Technical Quality

### Test results

| Suite | Result on the repository (`dev`) | Run by / date |
|---|---|---|
| Project (`npm test`) | 321/321 | P09, 2026-11-30 |
| QA (node) | 241/241, 0 todo | P09, 2026-11-30 |
| Project browser (`tests/e2e`) | 14/14 | P09, 2026-11-30 |
| QA browser | 22/22 | P07, 2026-11-30; the client has not changed since |
| Coverage of `src/**` | 99.16 % line, 95.38 % branch, 97.87 % function | P07 round 3 |
| Mutation check | 6/6 detected | P07 |

**On the deployed revision `9251e2c`:**
- GitHub run `42907160509`: green, all steps, browser E2E included.
- Locally: 301/301 and 143/143.
- The current QA suite: 235/241, with the 6 failures explained above.

### Defects and their status

| Defect | Severity | Status |
|---|---|---|
| DEF-101: spoken answers cut inside prices and times | MAJOR | Resolved on `dev`. It was introduced by the V4 redesign, so it never reached Production. The protective part of TEST-UT-106 passes on `9251e2c` |
| DEF-102: greeting without example questions | MINOR | Resolved on `dev`; never in Production |
| DEF-103: provider-name rule | MINOR | Resolved on `dev` by team decision (BR-052 as written). Production keeps the previous rule |

There is no unresolved BLOCKER or CRITICAL defect. P07 is `PASS_WITH_WARNINGS`.

### Security, reliability, maintainability, compatibility

**Security:**
- **Covered:** access control, the origin guard, no logging or storage of assistant questions (TEST-AS-005), and no secrets in the repository.
- **Production:** `npm audit --omit=dev` reports body-parser 2.3.0 **high** (GHSA-27r3-jxmh-p828) and qs 6.16.0 moderate. `dev` has 0 vulnerabilities, but `dev` is not deployed (EVAL-013).
- **Speech:** Chrome sends recognition audio to the browser vendor. This is accepted under TD-11 and P01-ASSUMPTION-028.

**Reliability:**
- Smoke checks pass, and the iteration-2 routes answer.
- No uptime, latency or error-rate measurement exists.
- Neon scales to zero.

**Maintainability:**
- Modular structure; the assistant has a rule table with unit tests.
- The documentation matches the code: 35 routes, the links and the variables were checked by script.
- Weakness: the V4 visual layer hard-codes values (`identity.css`; CR-012 amended).

**Compatibility:**
- Target browsers: Chrome desktop and Chrome Android (ADR-022, NFR-003).
- Only Chromium was automated. Firefox, Safari and devices are team-reported.

### Measurement gaps

- No load or performance measurement.
- No accessibility audit beyond keyboard and focus checks in the browser tests. The screen-reader result is team-reported.
- No record of real-voice tests.
- No user data.

## 5. Deployment and Operational Readiness

**Actual deployment status: deployed and operation verified at smoke level; Production runs `9251e2c`.** This evaluator corroborated it on 2026-11-30T08:15Z:
- **Latest Production deployment:** `7695045969` for `9251e2c` (2026-11-10). The `main` head is `9251e2c` and the `dev` head is `12b2e56`.
- **Checks on `9251e2c`:** `build-and-test` and `smoke` both succeeded.
- **Client served:** `index-FliW_7gA.js` and `index-ut7iXz_W.css`, the same names as P08's rebuild of `9251e2c`.
- **Smoke test:** 9/9, 0 skipped.
- **Iteration-2 routes:** `/api/owner/pets`, `/api/assistant/messages`, `/api/search/voice` and `/api/provider/working-hours` answer 401 `UNAUTHENTICATED` without a session.

**Automation and reproducibility:**
- **CI:** runs install, a database guard, the build, the project suite, browser E2E and the QA suite.
- **Smoke:** a post-deploy smoke test runs on every Production deployment. All three Production pushes since 2026-10-14 had green CI and green smoke.
- **Reproducibility:** a clean rebuild reproduced the served client exactly.
- **Setup commands:** re-executed by P09, including migrations on a fresh database.

**Outstanding prerequisites:**
- release `dev`, or at least its lockfile, then re-run P08 (EVAL-012, EVAL-013);
- make `build-and-test` required on `main` (EVAL-007);
- record that migration `002` is applied on Neon and record the manual checks (EVAL-014);
- exercise one rollback (EVAL-011).

A deployment that passes its smoke test is not production readiness for real users, and is not presented as such.

## 6. Documentation and Traceability

- **Completeness and accuracy:**
  - P09 2.0 is `READY_WITH_ASSUMPTIONS`; its validation is `PASS_WITH_WARNINGS`.
  - The documentation describes the repository code and states every Production difference with «En producción» notes.
  - P09's validator sampled those notes against `origin/main` and found them accurate.
  - Every setup and test command except the Docker demo was executed.
- **Traceability:**
  - **Requirements:** capabilities map to P01-MVP IDs, stories and acceptance criteria; P07 maps every in-scope iteration-2 criterion to tests.
  - **Defects:** they trace to stories, commits and regression tests.
  - **Deployment:** traces to ADRs and evidence.
- **Inconsistencies between artifacts:**
  - The requirements (v4.3, CR-P06-002) and the decided DEF-103 rule hold on `dev` but not in Production. This is documented and intentional, pending release (P08 VAL-103, P09-DISC-101).
  - `FRONTEND_AUDIT.md` (2026-11-19) predates later fixes (P09 VAL-103).

## 7. Success Criteria and Outcome Assessment

There are 11 approved criteria: P01-SUCCESS-001 to -008 (V4) and -009 to -011 (V5). V5 states that -001, -002 and -006 are now expected to be fully met. The original criteria are unchanged.

| ID | Criterion (short) | Evidence | Status |
|---|---|---|---|
| P01-SUCCESS-001 | Owner signs up with a pet, then adds, edits and removes pets | TEST-PET-*, E2E-001/002 | MET |
| P01-SUCCESS-002 | Provider signs up, completes profile and hours, publishes and **updates** services and products | TEST-CM-*, E2E-020; profile and hours tests | MET |
| P01-SUCCESS-003 | Search across Bogotá, species filter, provider details and type | search tests; E2E-030/032 | MET |
| P01-SUCCESS-004 | Book a 1-hour slot within hours, independent-vet rule, address for home visits | booking integration tests (P06, P07); slot rules | MET (API level; see -007) |
| P01-SUCCESS-005 | Both roles create an account and sign in to their own interface | identity tests; view walk with role checks | MET |
| P01-SUCCESS-006 | Either party cancels or reschedules; the provider sees its appointments in one place | TEST-CH-*, E2E-010/011/012 | MET |
| P01-SUCCESS-007 | From "my pet needs a service" to a booked appointment without outside channels | Each step is tested (search and profile in the browser; booking through the API); no single recorded walk-through; team-reported manual check | PARTIALLY_MET |
| P01-SUCCESS-008 | Order a product to an address; the provider sees the order | Not implemented; deferred by TD-29 (P01-OOS-016) | NOT_MET (deferred) |
| P01-SUCCESS-009 | Find a service or product using only the voice, species applied | E2E-101 with simulated recognition; TEST-VS-*; real voice team-reported | PARTIALLY_MET |
| P01-SUCCESS-010 | The assistant answers INT-01 to INT-06 correctly with current data, shows text **and reads it aloud**, with a helpful fallback | TEST-AS-* (all intents, fallback); E2E-110 to E2E-116 with simulated synthesis; real voices team-reported | PARTIALLY_MET |
| P01-SUCCESS-011 | Without speech support or permission, typing still works for search and the assistant | E2E-103, E2E-115, E2E-122 (no-support paths) | MET |

**Totals:** 7 met, 3 partially met, 1 not met (deferred), 0 unmeasured.

The «partially met» criteria are not failures. The behavior is verified, but the part that needs a real user (a real voice, or a recorded end-to-end walk) rests only on team statements.

**By category:**
- **Demonstrated outcomes:** PARTIALLY_VERIFIED. As above.
- **Operational outcomes:** PARTIALLY_VERIFIED. Production is deployed and smoke-verified. There is no uptime, latency or error-rate data, and Production runs an older build.
- **User and business outcomes:** DATA_UNAVAILABLE. To assess them, collect after launch: completed bookings, how often voice search and the assistant are used versus typed search, assistant fallback rate, and returning users.

## 8. Risks and Prioritized Recommendations

**New and open findings:**

| Finding ID | Description | Priority | Evidence / gap | Expected benefit | Suggested next action | Related |
|---|---|---|---|---|---|---|
| EVAL-012 | Production runs `9251e2c`, not the verified code. Missing there: provider-name search (AC-038 v4.3), the DEF-103 rule, the pets fixes and the V4 redesign | HIGH | P08 §9 (235/241 on `9251e2c`), P08-LIMIT-007, VAL-103; `p10_iter2_live_checks.txt` | Users get the verified build; the documentation's Production notes can be removed | Open a pull request `dev` → `main` (no migration needed), merge with green CI, check the post-deploy smoke, then re-run P08 and P09 | CR-P06-002, DEF-103, US-016, US-037, US-004–007 |
| EVAL-013 | Known vulnerabilities in Production dependencies: body-parser 2.3.0 high (DoS), qs 6.16.0 moderate | HIGH | `artifacts/08_deployment/evidence/p08_iter2_npm_audit_deployed.txt`; P08 VAL-101 | Removes a known DoS exposure of the public API | Release the lockfile, alone or with EVAL-012 | P08-RISK-009 |
| EVAL-007 | CI is not a required check on `main`; Vercel deploys in parallel | MEDIUM | GitHub branch API (protection off, 2026-11-30) | Prevents a failing commit from reaching Production | Repository admin requires `build-and-test` on `main` | P08-RISK-002 |
| EVAL-014 | The real-voice, browser, device, screen-reader and hosted tests, and migration `002` on Neon, exist only as team statements. P01-RISK-015 planned recorded manual evidence of the voice path | MEDIUM | P07 §12, P08-LIMIT-008, P09-ASSUMPTION-101 | Turns attestations into evidence. Needed to call P01-SUCCESS-009/010 fully met | Write a short dated record (browser and version, device, steps, result); attach the `npm run migrate:status` output | P01-RISK-015, P01-SUCCESS-009/010 |
| EVAL-008 | No automated booking click-through, and no recorded end-to-end walk from need to appointment | LOW (reduced: browser suites now exist) | Browser specs create appointments through the API | Closes P01-SUCCESS-007 | Add one browser test: search → profile → book → «Mis citas» | P01-SUCCESS-007, US-019 |
| EVAL-015 | The QA browser suite (22) is not in CI; the smoke test has no iteration-2 check | LOW | `ci.yml`; P08-LIMIT-009/010 | Regression safety for voice and assistant screens on every change | Add a CI step for the QA browser config; add read-only route checks to the smoke script | — |
| EVAL-016 | Known assistant limits: dotted names («Dr. Huesos»), and «Escuchar» wording differs from the UX templates | LOW | US-016 V2 W-01; P07 INFO-104, INFO-105 | Better answers for real provider names | Keep periods inside names when matching; align the spoken templates or amend UX | BR-052, US-042 |
| EVAL-011 | Rollback never exercised; migrations have no down step | LOW | `DEPLOYMENT.md` §10 | Confidence to recover | Exercise one Vercel rollback | — |
| EVAL-017 | The Docker demo stack was never executed by the pipeline, and `FRONTEND_AUDIT.md` is stale | LOW | P09 GAP-101/102 | Trustworthy demo instructions | Run the stack once and record it; date or refresh the audit | — |
| EVAL-006 | No real-user or business data | LOW | — | Evidence of value | Collect the metrics listed in §7 after launch | — |

**Findings resolved or closed since issue 2:**

| Finding ID | Resolution |
|---|---|
| EVAL-002 | Ordering. **CLOSED as explicitly deferred** by team decision TD-29 (P01-OOS-016); it stays a known gap (P01-SUCCESS-008) |
| EVAL-003 | Pets. **RESOLVED**: US-004 to US-007 implemented and verified |
| EVAL-004 | Appointment changes. **RESOLVED**: US-022, US-023, US-025, US-026 |
| EVAL-005 | Catalog maintenance. **RESOLVED**: US-011, US-012, US-014, US-015 |
| EVAL-009 | Pinned CI environment. **RESOLVED**: green runs on `ubuntu-24.04` and `@v7` for three Production pushes |
| EVAL-001, EVAL-010 | Resolved in issue 2 |

## 9. Next Evaluation Steps

Evidence that would resolve the remaining uncertainty:
1. After releasing `dev`:
   - the Production deployment record;
   - the green smoke test;
   - the current QA suite passing against the deployed commit;
   - `npm audit` at 0 on the deployed lockfile.
2. A dated record of the manual tests (real voice in Chrome desktop and Android, other browsers, the screen reader) and `migrate:status` from Neon.
3. One automated booking click-through.
4. The required check enabled on `main`.
5. After real use: the usage metrics in §7.

**Conditions for reassessment:** EVAL-012 and EVAL-013 closed by a verified release. On that evidence the verdict is expected to move to `READY_FOR_NEXT_STAGE`, unless the release itself reveals a problem.

## 10. Final Verdict

**Final verdict: NEEDS_ITERATION**

**Justification:**
- **Since issue 2:** iteration 2 met its approved scope. The four capability gaps of iteration 1 are closed or explicitly deferred, the voice and assistant features exist, and the evidence is strong: 598 automated tests, browser coverage of every view, 75/75 acceptance criteria, no open defect and a working deployment. The reason for issue 2's verdict, incomplete scope, no longer applies.
- **What holds the verdict now:** the delivery state. The build that P07 to P09 verified is not the build users get. Production also carries a **known high-severity vulnerability** whose fix is already in the repository. Both are HIGH findings (EVAL-012, EVAL-013) that should be addressed before the project proceeds as planned. The team's 2026-11-30 decision to document rather than release is respected and recorded, but it does not remove the risk.
- **Why not `BLOCKED`:** there is no BLOCKER or CRITICAL defect, P07 to P09 are `PASS_WITH_WARNINGS`, and the evaluation could be completed.
- **Why not `READY_FOR_NEXT_STAGE`:** that would understate a known vulnerability on the public site and the gap between the verified and the deployed build.

This verdict does not say the project failed. It says the work is done and verified, and that one release, with no new development and no migration, separates it from a delivered state that matches its evidence. It makes no claim about adoption or business value.

## 11. Incomplete evaluation tasks

- Signed-in verification of Production by the evaluator. No account was created on the production database; signed-in behavior there rests on P08's code comparison and team statements.
- Inspection of the Vercel and Neon dashboards: migration state, variables, rollback.
- Real-voice and multi-browser checks. Only team statements are available.
- User and business outcome assessment. No data exists.

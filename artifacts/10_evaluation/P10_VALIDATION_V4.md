# P10 Validation Report — Iteration 3, re-run after the release

Validator: P10 Validator (independent MVP evaluation validation), prompt version 2.0. Date: 2026-12-02 (live data of 2026-12-02T07:50Z).

Validated outputs:
- `artifacts/10_evaluation/MVP_EVALUATION.md`, issue 5;
- `artifacts/10_evaluation/eval_metrics.json`, issue 5.

The validations of issues 2, 3 and 4 are kept unchanged as `P10_VALIDATION.md`, `P10_VALIDATION_V2.md` and `P10_VALIDATION_V3.md`. Mechanical checks are recorded in `evidence/p10_iter3r_validation_checks.txt`: 176 checks, 176 OK (after a script error of the checker itself, a wrong column index in the success-criteria table, was fixed; the outputs were not changed for it).

## 1. Validation Summary

- **Overall validation status:** PASS_WITH_WARNINGS.
- **Main findings:**
  - Both outputs exist, are readable and follow the required structure; issue 4 is archived unchanged as `MVP_EVALUATION_V4.md` and `eval_metrics_v4.json`.
  - The JSON parses, its sums are consistent, and it agrees with the report on the verdict, every total, every open finding and its priority (checked by script).
  - The significant conclusions trace to evidence that the validator re-obtained from outside the report: the GitHub API, live HTTP, the bundle hash, a local build, five test suites, the smoke script and `npm audit` on both lockfiles.
  - The evaluation keeps the approved targets and IDs of the 15 success criteria and the 16 capabilities. It does not count the signed-in ordering flow as observed, it does not count the team-reported checks as evidence, and it states that no accuracy figure exists.
  - One wording point was corrected before this validation was closed (VAL-401). The warnings are disclosed judgment calls and the same-session limit.
- **Trust:** the evaluation can be relied on as a representation of the available evidence.
- **Limits of this review:**
  - the validator did not sign in to Production and cannot see the Vercel and Neon dashboards;
  - the validator belongs to the same AI session as the evaluator, and the suites ran on the same machine and database as P08 and P09.

## 2. Artifact Integrity

| Output | Exists | Readable | Format |
|---|---|---|---|
| `MVP_EVALUATION.md` | Yes | Yes | Sections 1 to 10 of the P10 prompt in order, plus §11 Incomplete evaluation tasks. Revision note at the top; issue 4 archived as `MVP_EVALUATION_V4.md` |
| `eval_metrics.json` | Yes | Yes | Valid JSON. It follows the prompt's guide structure, with justified extra fields (production split, per-suite re-run results, ID lists). Unknown values are absent or labeled `TEAM_REPORTED`, `NOT_RUN` or `DATA_UNAVAILABLE`, never zero. Issue 4 archived as `eval_metrics_v4.json` |

## 3. Evidence and Traceability Audit

### Verified

The validator checked these claims against evidence outside the report:
- **Production state:** `origin/main` = `4088139`; latest Production deployment `8218650280` = `4088139` (created 2026-12-02T06:39:30Z, status `success` 06:39:31Z); `/api/session` lists the five switches; `/api/owner/orders`, `/api/provider/orders` and `/api/products/x/order-context` answer 401 (`evidence/p10_iter3r_live_checks.txt`).
- **Checks on `4088139`:** `smoke` success (06:39:37Z to 06:39:45Z) and `build-and-test` success (06:39:16Z to 06:41:37Z): the deployment and its smoke finished before CI did.
- **Revision identity:** the code and configuration diff between `4088139` and `686d6b3` is empty; the served main bundle has sha256 `9aa8bdbe…12e9`; this validator's own local build produced `index-DW5yKpFY.js` with the same sha256 and 433 799 bytes.
- **Smoke by the evaluator:** 11 passed, 0 failed, 0 skipped, with `APP_ORIGIN`, `SMOKE_REQUIRE_ALL=1` and `SMOKE_EXPECT_ORDERING=1`.
- **Tests:** 414, 322, 14, 41 and 22 passed with 0 failed and 0 skipped in the output files (parsed by script); total 813 equals the JSON and P07 round 3.
- **Dependencies:** `npm audit --omit=dev --package-lock-only` on the lockfiles of `4088139` and `HEAD`: 0 vulnerabilities each.
- **Branch protection and the skipped merge:** `required_status_checks.enforcement_level` is `off`; `deployments?sha=9bada51` returns `[]`.
- **Defects, IDs and cross-references:** DEF-201 to DEF-204 exist in `test_execution_summary_v3.json`; every P08 and P09 ID cited (`VAL-2xx`, `P08-RISK-0xx`, `P09-DISC/LIMIT/GAP-2xx`) exists in the P08 and P09 documents; every evidence path in the JSON and the report exists.
- **CI contents:** `ci.yml` has install, database guard, build, project suite, browser E2E and the QA node suite, as the report says; the two QA browser configs are not in it.

### Partially verified

- **Team statements** (real model, devices, browsers, screen reader, hosted model download, migration `003`, `FEATURES` in Vercel, empty `FEATURES=`, signed-in Production use). The report labels each one and counts none as evidence.
- **Photo capabilities in Production.** The client equals the clean rebuild; the hosted behavior was not observed. The report marks them `PARTIALLY_VERIFIED` there.
- **Ordering in Production.** Switches and guards are observed and the code is identical to the tested code; no order was placed on the hosted site. The report marks it `PARTIALLY_VERIFIED` and says why.

### Not verified

None of the report's significant claims is unsupported.

### Contradicted

None. The team's «ya está desplegada con las funcionalidades», contradicted by the observation in issue 4, is now confirmed for the code and the switches; the report says so.

## 4. Requirements and Success Criteria Audit

- **Omitted requirements:** none. The 16 capabilities are listed (`P01-MVP-001` to `-017`, without the retired `-004`, with ordering `-009` brought back by `-018`). All 15 success-criterion IDs are in the table.
- **Statuses:**
  - Repository counts (14 verified, 2 partially verified; 10 met, 5 partially met) are unchanged from issue 4 and agree with the tables, counted by script.
  - Production counts changed: capabilities 12 verified and 4 partially verified (ordering moved from `NOT_ACTIVE`); success criteria 7 met and 8 partially met (P01-SUCCESS-008 moved from `NOT_MET`). Both agree with the report tables and the JSON.
- **Targets:** not altered.
- **Judgment calls, disclosed:**
  - Ordering and P01-SUCCESS-008 are `PARTIALLY_*` in Production although the switches are on and the code is the tested code. This is conservative: the iteration's headline feature has not been observed in a signed-in order on the hosted site. It is consistent with how the photo capabilities and criteria are treated (VAL-402).
  - P01-SUCCESS-012 and -013 are `PARTIALLY_MET` because the model was scripted; -014 and -015 are met in the repository and partial in Production (no hosted run).
- **Ambiguity:** `P01-MVP-009` and `-018` describe one capability; the report counts it once and says so.

## 5. Metrics and JSON Audit

- **Parsing:** OK; all required top-level fields present.
- **Sums:** requirements 14+2+0+0 = 16; production 12+4+0+0+0 = 16; success criteria 10+5+0+0 = 15; production 7+8+0+0 = 15; tests 813; finding lists match the counts (0 HIGH, 4 MEDIUM, 7 LOW).
- **Consistency with the report:** verdict, totals and each open finding's priority match (checked by script); the three closed findings (EVAL-018, EVAL-012, EVAL-013) appear as closed in the report and in the JSON.
- **Unavailable measurements:** user and business outcomes are `DATA_UNAVAILABLE` with notes; no invented usage, accuracy, load-time or uptime figure (a script check finds no accuracy percentage in the report); coverage of the client is stated as not measured; coverage of `src/**` is cited from P07 and labeled as not re-measured.
- **Minor point:** `tests_passed` (813) now equals the evaluator's own re-run of all five suites, with per-suite sources.

## 6. Verdict Assessment

- **Proposed by P10:** READY_FOR_NEXT_STAGE.
- **Justified:** yes.
  - **What supports it:** the HIGH and the two MEDIUM findings that held issue 4 (EVAL-018, EVAL-012, EVAL-013) are closed with evidence the validator re-obtained (deployment record, bundle hash, switches, 401 probes, smoke 11 of 11, 0 audit findings); 813 of 813 tests; no BLOCKER, CRITICAL or HIGH finding; P07, P08 and P09 are `PASS_WITH_WARNINGS`.
  - **What stays open, disclosed:** EVAL-007, EVAL-014, EVAL-019, EVAL-021 (MEDIUM) and seven LOW findings. They are verification and process gaps; none is evidence that the delivered code is defective.
  - **Why not `NEEDS_ITERATION`:** nothing observed contradicts the delivered state; the open items need evidence from the team, not new development.
  - **Why not `BLOCKED`:** there is no BLOCKER or CRITICAL defect and the evaluation was completed.
- **Alternative view:** a stricter reader could hold `NEEDS_ITERATION` until one signed-in order is recorded on the hosted site, since ordering is the iteration's core. The report discloses the gap in §1, §3, §5, §7 and EVAL-014, and states what would change the verdict. The validator accepts the verdict because the code is identical to the tested code, the guards and the database path are observed live, and the prompt defines `READY_FOR_NEXT_STAGE` as not implying production readiness.
- **Recommended verdict:** unchanged.
- **The report:** does not imply production readiness for real users, quality of the real model, adoption or business value.
- **Unresolved issues affecting readiness:** none above MEDIUM.

## 7. Findings and Required Corrections

| ID | Severity | File / section | Issue | Evidence | Correction |
|---|---|---|---|---|---|
| VAL-401 | MINOR | `MVP_EVALUATION.md` §3 (ordering row) | The row said «401 on the five routes probed». This evaluation probed three routes; P08 probed six (two reads and four writes) | `p10_iter3r_live_checks.txt`; `p08_iter3_release_live_checks.txt` | **Corrected** on the same day: «401 on the three routes probed here and on six probed by P08». The conclusion does not change |
| VAL-402 | INFO | `MVP_EVALUATION.md` §3 and §7 (ordering and P01-SUCCESS-008 in Production) | `PARTIALLY_*` in Production although the switches are on. A conservative judgment, consistent with the photo capabilities | §3, §7, EVAL-014 | None |
| VAL-403 | INFO | `MVP_EVALUATION.md` §8 (EVAL-021) | EVAL-021 is MEDIUM, as P08 VAL-212 rates it. The cause is unreadable without Vercel's dashboard; the release was completed by the next pull request | P08 VAL-212, P08-RISK-015 | None; read Vercel's deployment list for `9bada51` |
| VAL-404 | INFO | whole evaluation | P07 to P10 and this validation were produced by the same AI session, and the suites ran on the same machine and database as P08 and P09. Mitigated by external evidence (GitHub API, live HTTP, bundle hash, audit) and scripted checks | §2 | A human reader who did not write them should review §1, §5 and §10 |
| VAL-405 | INFO | `MVP_EVALUATION.md` §5 (EVAL-007) | CI finishing after the deployment is read from check-run timestamps; the job logs are private | `p10_iter3r_live_checks.txt` | None |
| VAL-406 | INFO | `eval_metrics.json` `deployment` | `team_statement_deployed_with_ordering` is `CONFIRMED_FOR_CODE_AND_SWITCHES`: confirmed by observation of the deployment, the switches and the guards, not of a signed-in use | §5 | None |

There is no BLOCKER and no MAJOR finding.

## 8. Final Validation Decision

**PASS_WITH_WARNINGS**

The evaluation is consistent, traceable and honest about what was not observed. Its verdict follows from closed findings and an open list with no HIGH or BLOCKER. The one minor wording defect was corrected; the warnings are disclosed judgment calls and the same-session limitation. None of them alters the assessment.

## 9. Handoff

The evaluation is acceptable as the final P10 output for iteration 3.

Remaining limitations, all disclosed in the report:
- the real model, devices, browsers, screen reader, the hosted model download, migration `003`, `FEATURES` in Vercel, the empty-`FEATURES` kill switch and any signed-in Production use are team-reported or not run;
- no order was placed on the hosted site;
- the dashboards were not inspected, and the cause of the skipped deployment for `9bada51` is unknown;
- there is no user data and no measurement of model accuracy or load time.

Evidence the team can add without new development: one recorded signed-in order on the hosted site with an agreed test account, the dated manual-test record, the required check on `main` (or its recorded acceptance), and Vercel's explanation for `9bada51`.

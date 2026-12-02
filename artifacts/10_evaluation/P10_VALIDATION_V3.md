# P10 Validation Report — Iteration 3

Validator: P10 Validator (independent MVP evaluation validation), prompt version 2.0. Date: 2026-12-01 (live data of 2026-12-02T04:07Z).

Validated outputs:
- `artifacts/10_evaluation/MVP_EVALUATION.md`, issue 4;
- `artifacts/10_evaluation/eval_metrics.json`, issue 4.

The validations of issue 2 and issue 3 are kept unchanged as `P10_VALIDATION.md` and `P10_VALIDATION_V2.md`. Mechanical checks are recorded in `evidence/p10_iter3_validation_checks.txt`: 95 checks, 95 OK (after the two corrections in VAL-301 and VAL-302).

## 1. Validation Summary

- **Overall validation status:** PASS_WITH_WARNINGS.
- **Main findings:**
  - Both outputs exist, are readable and follow the required structure.
  - The JSON parses, its sums are consistent, and it agrees with the report on the verdict, every total and every finding priority (checked by script).
  - The significant conclusions trace to evidence that the validator re-obtained from outside the report: GitHub API, live HTTP, two test suites and the lockfile.
  - The evaluation keeps the approved targets and IDs of the 15 success criteria and the 16 capabilities. It does not count ordering as delivered while Production has it switched off, and it does not accept the team's «already deployed» over the observation.
  - Two small defects of the report were found and corrected before this validation was closed (VAL-301, VAL-302). The warnings are disclosed judgment calls and the same-session limit.
- **Trust:** the evaluation can be relied on as a representation of the available evidence.
- **Limits of this review:**
  - the validator did not sign in to Production and cannot see the Vercel and Neon dashboards;
  - the three browser suites were not re-run (they ran in P08 and P09 on the same application code);
  - the validator belongs to the same AI session as the evaluator, and the node suites were re-run on the same machine and database as P09.

## 2. Artifact Integrity

| Output | Exists | Readable | Format |
|---|---|---|---|
| `MVP_EVALUATION.md` | Yes | Yes | Sections 1 to 10 of the P10 prompt in order, plus §11 Incomplete evaluation tasks. Revision note at the top; issue 3 archived as `MVP_EVALUATION_V3.md` |
| `eval_metrics.json` | Yes | Yes | Valid JSON. It follows the prompt's guide structure, with justified extra fields (production split, re-run results, ID lists). Unknown values are absent or labeled `TEAM_REPORTED` or `NOT_CONFIRMED`, never zero. Issue 3 archived as `eval_metrics_v3.json` |

## 3. Evidence and Traceability Audit

### Verified

The validator checked these claims against evidence outside the report:
- **Production state:** `origin/main` = `e8afed4`; latest Production deployment `8212262423` = `e8afed4` (2026-12-02T00:02:01Z); `/api/owner/orders`, `/api/provider/orders` and `/api/products/x/order-context` answer 404; `/api/session` returns `features: []` (`evidence/p10_iter3_live_checks.txt`, an external source).
- **Checks on `e8afed4`:** `build-and-test` and `smoke` succeeded (GitHub check-runs API).
- **Smoke by the evaluator:** 8 passed, 0 failed, 3 skipped, with the skipped ones explained by the script's own header.
- **Tests:** 414/414 and 322/322 in the evaluator's own output files; 813 = 322 + 414 + 41 + 22 + 14 and coverage 99.22 / 95.69 / 98.01, 44 criteria and the nine model-dependent ones equal `test_execution_summary_v3.json`; mutation 14 of 17.
- **Dependencies:** `body-parser 2.4.0` and `qs 6.17.1` in the Production lockfile; cross-spawn 7.0.6 and react-router 7.18.4, the versions P08's audit flagged. The repository lockfile audit gives 0 (this run). The report's wording was corrected so that it says «versions read, matched to P08's audit» and not «audited» (VAL-302).
- **Code differences:** `git diff --stat e8afed4 HEAD -- client src` lists exactly five files (`global.css`, `OrderProduct.jsx`, `OwnerOrders.jsx`, `OwnerSearch.jsx`, `config.js`).
- **Defects:** DEF-201 to DEF-204 and the three INFO and TEST items match `test_execution_summary_v3.json`. The report's wording of DEF-202 was corrected to the summary's (VAL-301).
- **Privacy test:** `photo.iteration3.spec.js` has TEST-E2E-356 (no request carries an image) and TEST-E2E-354, -355, -366 (model cannot load, no WebAssembly).
- **Branch protection:** `main` is protected but `required_status_checks.enforcement_level` is `off`; `a34ac5b` has a failed CI push run and a Production deployment.

### Partially verified

- **Team statements** (real model, devices, browsers, screen reader, hosted model download, migration `003`, signed-in Production use). The report labels each one and does not count anything as fully met because of them.
- **Photo capabilities in Production.** The client equals P08's rebuild; the hosted behavior was not observed. The report marks them `PARTIALLY_VERIFIED` there.
- **Browser results.** 14, 22 and 41 browser tests are cited from P09 and P08, not re-run. The report says so in §2, §4 and §11.

### Not verified

None of the report's significant claims is unsupported.

### Contradicted

- **The team's «already deployed with the features»** is contradicted by the observation, and the report presents it as such (§1, §5, EVAL-018). This is the finding of the evaluation, not an error in it.

## 4. Requirements and Success Criteria Audit

- **Omitted requirements:** none. The 16 capabilities are listed (`P01-MVP-001` to `-017`, without the retired `-004`, with ordering `-009` brought back by `-018`). All 15 success-criterion IDs exist in the visions (V4, V5, V6).
- **Statuses:**
  - Ordering is VERIFIED in the repository (21 criteria with tests) and NOT_ACTIVE in Production: this keeps the implementation and the release state apart.
  - P01-MVP-015 and -016 are PARTIALLY_VERIFIED because their value depends on the real model, which is team-reported; -017 is VERIFIED as a behavior because accuracy is not a criterion (TD-39). The validator agrees with this reading.
- **Targets:** not altered. P01-SUCCESS-008 is MET only in the repository and NOT_MET in Production, with both columns shown.
- **Judgment calls, disclosed:**
  - P01-SUCCESS-012 and -013 are PARTIALLY_MET because the model was scripted. Conservative and consistent with the treatment of voice in issue 3.
  - P01-SUCCESS-014 and -015 are MET in the repository on browser tests and PARTIALLY_MET in Production because no hosted run was observed (VAL-303).
- **Ambiguity:** `P01-MVP-009` and `-018` describe one capability; the report counts it once and says so.

## 5. Metrics and JSON Audit

- **Parsing:** OK.
- **Sums:** requirements 14+2+0+0 = 16; production 12+3+0+0+1 = 16; success criteria 10+5+0+0 = 15; production 7+7+1 = 15; tests 813; finding lists match the counts (1 HIGH, 5 MEDIUM, 7 LOW).
- **Consistency with the report:** verdict, totals and each open finding's priority match (checked by script).
- **Unavailable measurements:** user and business outcomes are `DATA_UNAVAILABLE` with notes; no invented usage, accuracy, load-time or uptime figure; coverage of the client is stated as not measured; the model's accuracy and load time are listed as gaps (EVAL-019).
- **Minor point:** `tests_passed` (813) is P07's total; the evaluator's own re-run (736) is a separate field, and the browser suites are labeled as not re-run (VAL-304).

## 6. Verdict Assessment

- **Proposed by P10:** NEEDS_ITERATION.
- **Justified:** yes.
  - **What supports it:** EVAL-018 (HIGH), a decided and promised core feature that users cannot use, evidenced by the live site, the deployments API and `main`; plus EVAL-012 and EVAL-013 (MEDIUM), which the same release closes.
  - **Why not `READY_FOR_NEXT_STAGE`:** it would present ordering as delivered, against the observation.
  - **Why not `BLOCKED`:** no BLOCKER or CRITICAL defect; P07 to P09 are `PASS_WITH_WARNINGS`; the evaluation was completed.
- **Alternative view:** the finding could be read as «the team has not yet pressed the button», which makes the verdict a matter of one action. The report says exactly that (§10: a narrow verdict, no new development, no migration) and gives the order of the release.
- **Recommended verdict:** unchanged.
- **The report:**
  - does not imply production readiness, quality of the real model, adoption or business value;
  - states the condition for reassessment (EVAL-018 closed by a verified release, with the smoke at 11 of 11).
- **Unresolved issues affecting readiness:** EVAL-018, EVAL-012, EVAL-013. The release-order hazard (the deployed startup lock) is disclosed in §4 and §5.

## 7. Findings and Required Corrections

| ID | Severity | File / section | Issue | Evidence | Correction |
|---|---|---|---|---|---|
| VAL-301 | MINOR | `MVP_EVALUATION.md` §4 (defects table); finding IDs | DEF-202 was described as «order form field messages»; the summary says button text «Confirmar pedido» instead of «Hacer pedido» and the quantity message. Also the finding numbering skipped `EVAL-020` | `test_execution_summary_v3.json`; script check of IDs 1 to 20 | **Corrected** on the same day: wording fixed; `EVAL-021` renumbered to `EVAL-020` in the report and the JSON; the «resolved» row now lists the IDs in full |
| VAL-302 | MINOR | `MVP_EVALUATION.md` §2, §4, EVAL-013 | The report said the Production lockfile was «audited»; the evaluator read the package versions in `e8afed4:package-lock.json` and matched them to P08's audit, without running `npm audit` on that lockfile | The checking command output (versions); `p08_iter3_npm_audit.txt` | **Corrected**: the wording now says «versions read and matched to P08's audit». The conclusion does not change |
| VAL-303 | INFO | `MVP_EVALUATION.md` §7 (P01-SUCCESS-014, -015 in Production) | PARTIALLY_MET in Production because no hosted run was observed, although the client equals the rebuild. Conservative, consistent with the photo capabilities | §3, P08 | None |
| VAL-304 | INFO | `eval_metrics.json` `testing` | `tests_passed` is P07's 813 (some by P08 and P09); the evaluator re-ran 736. Both are separate fields with sources | `rerun_by_evaluation` | None |
| VAL-305 | INFO | whole evaluation | P07 to P10 and this validation were produced by the same AI session, and the node suites were re-run on the same machine and database as P09. Mitigated by external evidence and scripted checks | §2 | A human reader who did not write them should review §1, §5 and §10 |
| VAL-306 | INFO | `MVP_EVALUATION.md` §5, EVAL-018 | If the release was made outside the `vetcare-mvp.vercel.app` project, the evaluation cannot see it. The report discloses this | §5, §11 | None; the team should state where it was released, if so |
| VAL-307 | INFO | `MVP_EVALUATION.md` §5 (EVAL-007) | The report says a failed-CI commit reached Production. The evidence is the run list and the deployments API; the cause of the failure is not readable (logs are private) | `p10_iter3_live_checks.txt` | None |

There is no BLOCKER and no MAJOR finding.

## 8. Final Validation Decision

**PASS_WITH_WARNINGS**

The evaluation is consistent, traceable and honest about missing data and about a statement it could not confirm. Its verdict follows from an evidenced HIGH finding. The two minor defects were corrected; the warnings are disclosed judgment calls and the same-session limitation. None of them alters the assessment.

## 9. Handoff

The evaluation is acceptable as the final P10 output for iteration 3.

Remaining limitations, all disclosed in the report:
- the real model, devices, browsers, screen reader, the hosted model download, migration `003` and signed-in Production use are team-reported;
- the dashboards were not inspected, and the browser suites were not re-run;
- there is no user data.

When the team releases the ordering switches, the expected path is:
1. merge to `main`, set `FEATURES`, redeploy, and run the smoke test with `SMOKE_EXPECT_ORDERING=1` (11 of 11);
2. re-run P08, then P09 (to remove the «apagado en producción» notes);
3. re-run P10, which is expected to reassess the verdict per the report's §9 condition.

# P10 Validation Report — Iteration 2

Validator: P10 Validator (independent MVP evaluation validation), prompt version 2.0. Date: 2026-11-30.

Validated outputs:
- `artifacts/10_evaluation/MVP_EVALUATION.md`, issue 3;
- `artifacts/10_evaluation/eval_metrics.json`, issue 3.

The validation of issue 2 is kept unchanged as `P10_VALIDATION.md`. Mechanical checks are recorded in `evidence/p10_iter2_validation_checks.txt`: 28 checks, 28 OK.

## 1. Validation Summary

- **Overall validation status:** PASS_WITH_WARNINGS.
- **Main findings:**
  - Both outputs exist, are readable and follow the required structure.
  - The JSON parses, its sums are internally consistent, and it agrees with the report on the verdict, every total and every finding priority.
  - The significant conclusions trace to identifiable evidence.
  - The evaluation keeps the approved targets and the IDs of the success criteria. It does not count deferred ordering as met. It labels team statements as such.
  - The warnings concern judgment calls that the report discloses, and the fact that the same AI session produced P07 to P10.
- **Trust:** the evaluation can be relied on as a representation of the available evidence.
- **Limits of this review:**
  - the validator did not sign in to Production;
  - the Vercel and Neon dashboards are not accessible;
  - the validator belongs to the same session as the evaluator.

## 2. Artifact Integrity

| Output | Exists | Readable | Format |
|---|---|---|---|
| `MVP_EVALUATION.md` | Yes | Yes | Sections 1 to 10 of the P10 prompt in order, plus §11 Incomplete evaluation tasks. Revision note at the top |
| `eval_metrics.json` | Yes | Yes | Valid JSON. It follows the prompt's guide structure, with justified extra fields (production split, deployed-revision tests, ID lists). Unknown values are absent rather than zero |

## 3. Evidence and Traceability Audit

### Verified

The validator checked these claims independently against the evidence:

- **Production:**
  - deployment `7695045969` = `9251e2c`, with no later Production deployment;
  - the `main` and `dev` heads;
  - protection off;
  - the served assets equal the P08 rebuild;
  - smoke 9/9;
  - four iteration-2 routes answer 401 (`evidence/p10_iter2_live_checks.txt`, an external source).
- **Tests on the repository:** 598 passing = 321 + 241 + 14 (P09 logs) + 22 (P07 evidence). Coverage 99.16 / 95.38 / 97.87 and 75/75 acceptance criteria (`test_execution_summary_v2.json`).
- **Tests on `9251e2c`:** 235/241, and each failure is a `dev`-only change (P08 TAP and the reproduction notes).
- **Vulnerabilities:** body-parser high and qs moderate in the deployed lockfile (`p08_iter2_npm_audit_deployed.txt`).
- **Success criteria:** 11 approved criteria; their IDs exist in `PRODUCT_VISION_V4.md` (001 to 008) and `PRODUCT_VISION_V5_ITERATION2.md` (009 to 011). The unit of 13 capabilities equals `docs/REQUIREMENTS_COVERAGE.md`.
- **Ordering:** TD-29 defers it and states that EVAL-002 is to be closed in P10 as "explicitly deferred". The report does exactly that and keeps P01-SUCCESS-008 as NOT_MET.

### Partially verified

- **Team statements.** Signed-in Production behavior, real speech, other browsers, devices, the screen reader and migration `002` on Neon rest on team statements. The report labels them everywhere and does not use them to count anything as fully met.
- **Booking (P01-MVP-002, P01-SUCCESS-004).** «VERIFIED» and «MET» rest on API-level and P06 evidence. The browser walk only opens the booking screen. The report says so and uses that gap to keep P01-SUCCESS-007 partial and to justify EVAL-008.

### Not verified

None of the report's significant claims is unsupported.

### Contradicted

None found.

## 4. Requirements and Success Criteria Audit

- **Omitted requirements:** none. The 13 current capabilities are listed. The retired P01-MVP-004 is excluded, as in the vision.
- **Statuses:**
  - consistent with the code and the tests;
  - the production column is consistent with the 235/241 run: P01-MVP-001 and -012 are partial because of TEST-VS-001, TEST-AS-018/019/040 and TEST-AS-024;
  - the MVP-011 failure on `9251e2c` (TEST-VS-001 through the voice path) is correctly treated as the provider-name difference, not as a voice-search failure.
- **Targets:** not altered. V5's statement that P01-SUCCESS-001, -002 and -006 are "now expected to be fully met" is applied as written.
- **Judgment calls, disclosed:**
  - P01-SUCCESS-009 and -010 are PARTIALLY_MET because the voice was simulated. This is conservative but consistent with P01-RISK-015, which planned recorded manual evidence of the voice path.
  - P01-SUCCESS-004 is MET at API level while -007 is PARTIALLY_MET (VAL-101 below).

## 5. Metrics and JSON Audit

- **Parsing:** OK.
- **Sums:** requirements 12+0+0+1 = 13; production 10+2+0+1 = 13; success criteria 7+3+1+0 = 11; tests 598; finding lists match the counts (2 HIGH, 2 MEDIUM, 6 LOW).
- **Consistency with the report:** the verdict, the totals and each open finding's priority match (checked by script).
- **Unavailable measurements:** user and business outcomes are `DATA_UNAVAILABLE` with notes. No invented usage, performance or uptime figure. Client coverage is stated as not measured.
- **Minor point:** `tests_passed` (598) combines P09 executions with the P07 browser run. Both `source` fields and the report say so (VAL-104).

## 6. Verdict Assessment

- **Proposed by P10:** NEEDS_ITERATION.
- **Justified:** yes, at the stricter end of the defensible range.
  - **What supports it:** two HIGH findings, both evidenced:
    - EVAL-013: a known high-severity DoS advisory in the dependencies of the public Production site;
    - EVAL-012: the deployed build differs from the verified one, and the difference covers an amended acceptance criterion (AC-038 v4.3) and a decided business rule (DEF-103).
  - The P10 prompt defines `NEEDS_ITERATION` as the verdict when such issues "should be addressed before proceeding as planned".
- **Alternative view:** `READY_FOR_NEXT_STAGE` could be argued, because the iteration-2 scope is complete and no defect is open. The report addresses this explicitly (§10). The validator agrees that the security advisory on the live site makes the stricter verdict the more accurate one.
- **Recommended verdict:** unchanged.
- **The report:**
  - does not imply production readiness or business value;
  - states that the verdict comes from delivery state, not scope;
  - gives a concrete condition to move to `READY_FOR_NEXT_STAGE` (release and re-run P08).
- **Unresolved issues affecting readiness:** EVAL-012 and EVAL-013. There is no BLOCKER or CRITICAL defect, and P07 is `PASS_WITH_WARNINGS`; both are addressed in §4 and §10.

## 7. Findings and Required Corrections

| ID | Severity | File / section | Issue | Evidence | Correction |
|---|---|---|---|---|---|
| VAL-101 | MINOR | `MVP_EVALUATION.md` §7 (P01-SUCCESS-004) | MET rests on API-level booking tests. No browser test completes a booking. The report discloses this in the row and in EVAL-008 | `tests/e2e/frontend-coverage.spec.js` only opens `/owner/services/:id/book`; the QA browser specs book through the API | None required. Optionally write «MET (API level)» in the JSON note as well |
| VAL-102 | MINOR | `MVP_EVALUATION.md` §1 | «Byte-identical by content hash» is slightly stronger than the evidence. What was compared is the content-hashed file names. Vite derives them from content, so a match is strong evidence but not a byte comparison | `p10_iter2_live_checks.txt`; P08 reproduction | Corrected in the report on the same day, after this finding: it now reads «same content-hashed file names» |
| VAL-103 | INFO | whole evaluation | P07 to P10 and this validation were produced by the same AI session. Mitigated by external evidence and scripted checks | §1 | A human reader who did not write them should review §1 and §10 |
| VAL-104 | INFO | `eval_metrics.json` `testing.tests_passed` | 598 mixes the executions of two stages on the same day; disclosed | `source` fields | None |
| VAL-105 | INFO | `MVP_EVALUATION.md` §7 | The PARTIALLY_MET ratings of P01-SUCCESS-009/010 are a conservative interpretation, disclosed and tied to P01-RISK-015 | Vision V5 §8 | None |

There is no BLOCKER and no MAJOR finding.

## 8. Final Validation Decision

**PASS_WITH_WARNINGS**

The evaluation is consistent, traceable and honest about missing data. Its verdict follows from evidenced HIGH findings. The warnings are minor wording and disclosed interpretation points, plus the same-session limitation. None of them alters the assessment.

## 9. Handoff

The evaluation is acceptable as the final P10 output for iteration 2.

Remaining limitations, all disclosed in the report:
- signed-in Production behavior and real-voice and multi-device results are team-reported;
- the dashboards were not inspected;
- there is no user data.

When the team releases `dev` (or its lockfile), the expected path is:
1. re-run P08;
2. re-run P09, to remove the «En producción» notes;
3. re-run P10, which is expected to reassess the verdict, per the report's §9 condition.

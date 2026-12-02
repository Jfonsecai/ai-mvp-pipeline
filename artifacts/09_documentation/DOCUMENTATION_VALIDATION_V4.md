# P09 Documentation Validation Report

## 1. Validation Metadata

- **Validator:** P09 Documentation Validator
- **Project:** VetCare (ai-mvp-pipeline), iteration 3
- **Documentation Report Version:** `DOCUMENTATION_REPORT.md` 3.0 (2026-12-01)
- **Validation Date:** 2026-12-01 (Production re-read at 2026-12-02 03:34 UTC). Earlier rounds are kept unchanged: `DOCUMENTATION_VALIDATION.md`, `_V2.md` (iteration 1) and `_V3.md` (iteration 2).
- **Implementation Reference:**
  - documented code: `dev` `fa9bc71`, plus the uncommitted P08 and P09 documents;
  - Production: `e8afed4` (`origin/main` still `e8afed4` at the re-read).
- **Upstream Validation Status:** P00 to P08 are all `PASS_WITH_WARNINGS` or better, including the 11 iteration-3 P06 story validations. None is `FAIL` or `BLOCKED`.
- **Execution Performed:** PARTIAL. Executed by the generation step (and relied on here as evidence files): migrations, build, `npm test`, QA node suite, the project browser suite, the local API in production mode. Executed by this validation: scripted route, command, path, link, variable and secret checks, and a read-only re-read of Production (`evidence/p09_iter3_validation_checks.txt`). Not executed: the Docker demo; the two QA browser suites (cited from P08).
- **Overall Result:** **PASS_WITH_WARNINGS**

## 2. Executive Summary

The documentation matches the repository in every material respect:
- the API table equals the 43 registered routes (37 rows; six rows list two methods);
- every `npm run` command in the documents exists in `package.json`; every environment variable exists in code or configuration;
- every repository path in backticks exists;
- the test counts in the documents (414, 322, 14) equal the output files of the generation step;
- the five switch names, the model id, the file limits and the three thresholds equal the code;
- the secret scan found nothing.

The main risk is not an error in the text but the **release state**: Production is `e8afed4` with the ordering switches off, although the team said it was already deployed. The documentation reports this openly in the README, in KNOWN_LIMITATIONS and in each affected guide, and the validation's re-read of Production confirms it (Section 6).

The validation found one error in the generation step's own report (a wrong route count for the client) and corrected it. It also notes this validation's independence limit (Section 3).

## 3. Validation Environment and Limitations

- Same AI session and repository as the generation step: **the validation is not independent in the strict sense**. It uses different checks (scripted, against code and Production) and reads the documents as a reader would, but it cannot rule out a shared blind spot.
- Not executed: `docker compose up` (the documents mark it); the QA browser suites 22/22 and 41/41 (executed by P08 the same day on the same code; no code changed since, `git diff --stat` of `client/` and `src/` shows no new changes after `fa9bc71`).
- No access to GitHub Actions logs or to the Vercel and Neon consoles. Statements about `FEATURES` in Vercel, migration `003` on Neon, the model download on the hosted site, devices, browsers, screen reader and the real model are team-reported and **cannot be verified** here.

## 4. Structural Validation

| Check | Result |
|---|---|
| README has the 15 required sections in order (title and description as the first, then 14 headings: Propósito … Equipo y licencia) | PASS |
| `DOCUMENTATION_REPORT.md` has the 15 required sections and Generation Metadata, in order | PASS |
| Required documents present: SETUP, ARCHITECTURE, API, DATA_MODEL, USER_GUIDE, TESTING, REQUIREMENTS_COVERAGE, KNOWN_LIMITATIONS | PASS |
| Additional documents (FRONTEND, DEMO_DATA, FRONTEND_AUDIT) recorded in the inventory | PASS |
| Relative links between documents resolve | PASS (the README link to this report resolved once it was written) |
| Previous report archived (`DOCUMENTATION_REPORT_V2.md`) | PASS |
| No source code or earlier-stage artifact changed by P09 | PASS (`git diff --name-only` outside `README.md`, `docs/`, `artifacts/` is empty; the modified P08 files are P08's own addenda) |

## 5. Findings

| ID | Severity | Finding | Status |
|---|---|---|---|
| P09-VAL-201 | Medium | Report §4 said the client has «22 routes»; `App.jsx` has 29 `<Route>` elements (27 screens, `/not-found`, catch-all) | CORRECTED during validation |
| P09-VAL-202 | Medium (state, not text) | Production does not have the ordering features active; the team's «already deployed» is unconfirmed (`GET /api/owner/orders` → 404, `/api/session` → `features: []`, `origin/main` = `e8afed4`) | OPEN; documented as such |
| P09-VAL-203 | Low | `docs/DEMO_DATA.md` lists the demo password `VetCareDemo2026!`; it is a local-demo value that is also in `scripts/seed-demo.js` and `compose.yaml` | OPEN; accepted risk, kept from earlier rounds (report P09-RISK-202) |
| P09-VAL-204 | Low | `.env.example` carries a stale comment about the production default of `FEATURES`; P09 cannot edit it | CLOSED 2026-12-01: the user asked for the update and the comment in `.env.example` now says the default is empty and Production uses all five after the release |
| P09-VAL-205 | Low | The QA browser results (22 and 41) are cited, not re-run by P09 | OPEN; labeled in TESTING and README |
| P09-VAL-206 | Info | The 44th `router.*` grep hit is a code sample in `src/modules/README.md`, not a route | NO ACTION |

## 6. Claim Accuracy Audit

| Claim | Where | Method | Result |
|---|---|---|---|
| 43 routes | API, ARCHITECTURE, README | Count per source file: 2+1+7+5+7+4+2+2+10+2+1 = 43; every code path appears in `docs/API.md` | ACCURATE |
| Routes per module (7 ordering routes, availability in catalog) | API | `ordering.js` 7; `offerings.js` 7 (incl. availability) | ACCURATE |
| Guard order switch → session → role | API, DEPLOYMENT | `middleware.js`; P08 smoke results | ACCURATE (inspection) |
| Five switch names | README, SETUP, API | `src/shared/enums.js` lines 14–18 | ACCURATE |
| Model `Xenova/clip-vit-base-patch32`, 10 MB, 512 px | README, ARCHITECTURE, LIMITATIONS | `recognizer.js` lines 12–14 | ACCURATE |
| Thresholds 0.35 / 0.25 / 0.40 | FRONTEND, LIMITATIONS | `labels.js` lines 1–3 | ACCURATE |
| 414 / 322 / 14 | README, TESTING, COVERAGE | Evidence files of the generation step | ACCURATE |
| Production `e8afed4`, ordering off | README, LIMITATIONS, SETUP, API, GUIDE | Re-read 2026-12-02 03:34Z: `/api/health` 200; `/api/owner/orders` 404; `/api/products/x/order-context` 404; `/api/session` `features: []`; `origin/main` `e8afed4…` | ACCURATE |
| «Sign-in has no account-type selector» | GUIDE, FRONTEND | `SignIn.jsx`, API_SPEC_V2 | ACCURATE (artifact conflict registered, DISC-201) |
| Migrations `001`–`003`, `account_email_uq` | DATA_MODEL, SETUP | `migrations/`, migration run on a scratch database | ACCURATE |
| Client routes named in the guide (`/owner/orders`, `/provider/orders`, `/owner/products/:productId/order`, `/owner/pets/photo-check`) | GUIDE, FRONTEND | `App.jsx` lines 232–244 | ACCURATE (the two ordering routes depend on `features` in the session) |

No inaccurate claim remains.

## 7. Setup and Run Reproducibility

- Install, build, migrate, test and run commands were executed by the generation step on 2026-12-01 and recorded; the documents do not give a command that was not run, except `docker compose up`, which is marked as **not verified**.
- The three-step activation of the ordering switches (merge, set `FEATURES`, redeploy) is documented consistently in SETUP, KNOWN_LIMITATIONS and the P08 document; the warning that setting `FEATURES` on the current production code stops the app at start-up is accurate (the deployed `config.js` still has the lock).
- `.env.example` is complete for the variables the documents mention (`APP_ORIGIN`, `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `FEATURES`, `PORT`, `SESSION_*`).

## 8. Capability and Status Audit

- P09-COV-001 to -016: the statuses agree with the code and with P07 round 3. COV-008 is IMPLEMENTED in the repository and not available in Production; that is a state, correctly separated from implementation.
- Nine acceptance criteria that depend on the real model are marked as covered by a simulated classifier only; the team's «real model works» is labeled as team-reported. This is the correct level of claim.
- No capability is marked implemented that the code does not contain, and none is hidden.

## 9. Scope Fidelity

Out-of-scope items from P01 (iterations 1, 2 and 3: P01-OOS-017 to -022) are listed as excluded and are not described as features. No future feature is documented as present. The sentence «VetCare no procesa pagos» appears only in the repository's order form text, not as a claim about Production (P09 corrected an earlier error here).

## 10. Discrepancy Audit

The register in the report is complete against what the validator found: P09-DISC-201 to -207. The validator found no new discrepancy beyond P09-VAL-201 (a documentation error, not a code/artifact discrepancy). DISC-202 (release state) is the one that requires a decision.

## 11. Fabrication Audit

- No invented route, variable, command, table, screen, button text or number was found. Button texts of the guide were compared with `pages/` and `photo/`.
- Test counts and thresholds come from files, not memory.
- The earlier fabricated AC ranges of the photo stories (found by the generator) were corrected against `product_backlog_requirements_v5.json` before this validation.

## 12. Sensitive Information Audit

- No connection string, token, key or private address in README, `docs/`, or the P09 artifacts (scan pattern set: URI with credentials, API keys, `npg_`, `sk-`, private-key headers).
- The demo password in DEMO_DATA is a documented local-demo value, not a secret of Production (P09-VAL-203).
- The Neon and Vercel names appear only as services, never with project identifiers or credentials.

## 13. Test Claims Audit

| Claim | Evidence | Result |
|---|---|---|
| `npm test` 414/414 | `p09_iter3_npm_test.txt` | CONFIRMED |
| QA node 322/322, 0 todo | `p09_iter3_qa_node.txt` | CONFIRMED |
| Project browser 14/14 | `p09_iter3_project_playwright.txt` | CONFIRMED |
| QA browser 22/22 and 41/41 | P08 evidence files (not re-run) | ACCEPTED, labeled as P08's |
| 813 total, mutation 14 of 17 | P07 round 3 | ACCEPTED, labeled as P07's |
| Photo tests use a simulated classifier | QA test files | CONFIRMED |

The documents do not claim coverage beyond what the runs and P07 show.

## 14. Documentation Report Audit

The report is complete and consistent with the documents: inventory (12 rows), 16 coverage rows, 20 verification rows, 7 discrepancies, limitations, gaps, assumptions, questions and risks. The one error (client route count) was corrected. Its status, READY_WITH_ASSUMPTIONS, is justified by the unverified items.

## 15. Out-of-Stage Content Audit

No deployment instruction beyond what P08 documents, no architecture proposal, no new requirement and no test plan was added. The documentation describes; it does not decide. The activation order is quoted from P08.

## 16. Traceability Audit

Each capability row cites a P01 id, stories and acceptance criteria that exist in `product_backlog_requirements_v5.json`. The documents' pipeline-traceability table names the current versions of every stage's artifact (REQUIREMENTS_V5, ARCHITECTURE_V3–V5, QA V3, DEPLOYMENT v4.0, this validation V4).

## 17. Usability Observations

- A new reader finds, in the README's first screen, what the project is and that ordering is off in Production.
- The Spanish text is consistent; technical identifiers keep their English names.
- The guide marks the ordering steps with the same «no disponible hoy en producción» phrase each time, which is easy to remove after the release.

## 18. Observations Outside Documentation Scope

- Production is behind the repository in five code files and the lockfile (P08). Not a documentation matter.
- The P06 implementation index still lists US-028 as `READY_FOR_VALIDATION` although its validation is `PASS_WITH_WARNINGS`. Minor, outside P09.
- The CI does not gate the deployment and does not run the QA browser suites (accepted by the team).

## 19. Recommended Corrections

1. After the release, re-run P09 (or edit the «apagado en producción» notes) so the documents describe the active state.
2. ~~Update the comment in `.env.example` about `FEATURES` (P09-DISC-203)~~ done after the validation.
3. Optionally align the sign-in text of `REQUIREMENTS_V5.md` EPIC-001 (P09-DISC-201).
4. Optionally remove the demo password from `docs/DEMO_DATA.md`.

None blocks the documentation.

## 20. Final Decision

**PASS_WITH_WARNINGS**

- The documentation is accurate and complete for the repository, and honest about Production.
- Warnings: the release state (Production lacks the active ordering switches); the Docker demo and the QA browser suites were not re-executed in this stage; the real-model and device results are team-reported; the validation is not independent in the strict sense.

## 21. Validator Integrity Statement

The validator did not modify source code, upstream artifacts or any document other than the single error it reported (the client route count in `DOCUMENTATION_REPORT.md`). It did not upgrade the team's unverified statements to evidence, and it did not treat the team's «already deployed» as true when the observation said otherwise. All results above come from the evidence files listed in Section 1 or from the stated re-read of Production.

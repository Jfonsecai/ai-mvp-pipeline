# P09 Documentation Validation Report

## 1. Validation Metadata

- **Validator:** P09 Documentation Validator
- **Project:** VetCare (ai-mvp-pipeline), iteration 3, **re-run after the release**
- **Documentation Report Version:** `DOCUMENTATION_REPORT.md` 4.0 (2026-12-02)
- **Validation Date:** 2026-12-02 (executions from 07:23Z). Earlier rounds are kept unchanged: `DOCUMENTATION_VALIDATION.md`, `_V2.md` (iteration 1), `_V3.md` (iteration 2) and `_V4.md` (iteration 3, before the release).
- **Implementation Reference:**
  - documented code: `dev` at `c3df8ec`, whose code and configuration are identical to the deployed commit `4088139` (`git diff` outside `artifacts/`, `docs/` and `README.md` is empty);
  - Production: `4088139` (`main` head), deployment `8218650280`, ordering on.
- **Upstream Validation Status:** P00 to P08 are all `PASS_WITH_WARNINGS` or better; P08 is now `DEPLOYMENT_VALIDATION_V5.md` (`PASS_WITH_WARNINGS`). None is `FAIL` or `BLOCKED`.
- **Execution Performed:** PARTIAL. Executed by the generation step (relied on here as evidence files): migrations on a scratch database, build, `npm test`, QA node suite, the project browser suite, **both QA browser suites**, the local API in production mode with `FEATURES` unset, empty and a list, and a read-only re-read of Production. Executed by this validation: scripted route, command, path, link, variable, secret and stale-phrase checks (`evidence/p09_iter3r_validation_checks.txt`). Not executed: the Docker demo.
- **Overall Result:** **PASS_WITH_WARNINGS**

## 2. Executive Summary

The documentation matches the repository and Production in every material respect:
- the API table equals the 43 registered routes (37 rows, 43 method mentions);
- every `npm run` command in the documents exists in `package.json` (the root or the `client` workspace); every environment variable exists in code or configuration;
- every repository path in backticks exists (the shortened test paths in `TESTING.md` resolve under `artifacts/07_qa/test_suites/`);
- the test counts in the documents (414, 322, 14, 22, 41) equal the output files of the generation step;
- the five switch names, the model id, the file limits, the three thresholds and the production default of `FEATURES` equal the code;
- the secret scan found nothing;
- **the statement that ordering is on in Production is true**: Production re-read by the generation step and again by this validation (`/api/session` lists the five switches, the order routes answer 401, the served main bundle has the same SHA-256 as the clean rebuild recorded by P08).

The main change since the previous round is the release state. Version 3.0 said «apagado en producción» in README and in most documents; none of those phrases remains as a claim about the present (the remaining mentions of `e8afed4` are the rollback hazard, which is accurate).

The generation step found and corrected one contradiction inside its own earlier output: the README still said that sign-in chooses the account type (DISC-208). This validation confirmed the fix by search.

## 3. Validation Environment and Limitations

- Same AI session and repository as the generation step: **the validation is not independent in the strict sense**. It uses different checks (scripted, against code and Production) and reads the documents as a reader would, but it cannot rule out a shared blind spot.
- Not executed: `docker compose up` (the documents mark it as not verified).
- No access to GitHub Actions logs or to the Vercel and Neon consoles. Statements about `FEATURES` in Vercel, that Vercel accepts an empty value, migration `003` on Neon, the model download on the hosted site, devices, browsers, screen reader and the real model are team-reported and **cannot be verified** here; the documents label them so.
- Nothing was done on the hosted site that writes data: no account, order or photo model download. The documents say so.

## 4. Structural Validation

| Check | Result |
|---|---|
| README has the 15 required sections in order (title and description first, then the 14 headings from «Propósito y problema» to «Equipo y licencia») | PASS |
| `DOCUMENTATION_REPORT.md` has the 15 required sections and Generation Metadata, in order | PASS |
| Required documents present: SETUP, ARCHITECTURE, API, DATA_MODEL, USER_GUIDE, TESTING, REQUIREMENTS_COVERAGE, KNOWN_LIMITATIONS | PASS |
| Additional documents (FRONTEND, DEMO_DATA, FRONTEND_AUDIT) recorded in the inventory | PASS |
| Relative links between documents resolve | PASS (the README link to this report resolved once it was written; see the final run of the checks) |
| Previous report archived (`DOCUMENTATION_REPORT_V3.md`) | PASS |
| No source code or earlier-stage artifact changed by P09 | PASS (`git diff --name-only` outside `README.md`, `docs/` and `artifacts/` is empty; no tracked file under `artifacts/` other than `DOCUMENTATION_REPORT.md` was modified) |

## 5. Findings

Status of the findings of `DOCUMENTATION_VALIDATION_V4.md`:
- P09-VAL-201 (client route count): corrected then, still 29 `<Route>` elements.
- **P09-VAL-202 (release state): CLOSED.** The documents describe the active ordering and Production confirms it.
- P09-VAL-203 (demo password): continues.
- P09-VAL-204 (`.env.example` comment): closed then; the comment was updated again on 2026-12-02 for the new default.
- **P09-VAL-205 (QA browser results cited, not re-run): CLOSED.** This stage re-ran both suites (22/22 and 41/41).
- P09-VAL-206: no action.

| ID | Severity | Finding | Status |
|---|---|---|---|
| P09-VAL-301 | Medium | The README said «inicio de sesión eligiendo el tipo de cuenta», but the code has no selector (since migration `003`). Version 3.0 of the report claimed the sign-in text had been corrected, and only three other documents were | CORRECTED by the generation step (P09-DISC-208); confirmed by search in this validation |
| P09-VAL-302 | Low | `docs/DEMO_DATA.md` lists the demo password `VetCareDemo2026!`; it is a local-demo value that is also in `scripts/seed-demo.js` and `compose.yaml` | OPEN; accepted risk, kept from earlier rounds (report P09-RISK-202) |
| P09-VAL-303 | Low | **A signed-in order, the model download and the model's accuracy were not tested on the hosted site.** The documents say «activo en producción» for ordering, and state in the same place that the complete flow was not run there | OPEN; documented in README, SETUP, LIMITATIONS, USER_GUIDE, COVERAGE (P09-LIMIT-204) |
| P09-VAL-304 | Medium (process, not text) | A merge to `main` (`9bada51`) produced no Production deployment, for an unknown reason. The documents tell the reader to confirm each merge by its deployment record and do not guess a cause | OPEN; documented (README, SETUP, LIMITATIONS; report P09-QUESTION-203) |
| P09-VAL-305 | Info | The stale-phrase scan (`apagad`, `no disponible hoy`, `falta aplicar`, `casi idéntico`, `e8afed4`) leaves seven lines in README and docs, all legitimate: the rollback hazard of the old code, and the sentence «apagar los pedidos» of the kill switch | NO ACTION |
| P09-VAL-306 | Info | The documents state facts about Production at a point in time (2026-12-02). A later deployment, rollback or use of the kill switch makes them stale | OPEN; report P09-RISK-204 |

## 6. Claim Accuracy Audit

| Claim | Where | Method | Result |
|---|---|---|---|
| 43 routes | API, ARCHITECTURE, README | Count per source file: 2+1+7+5+7+4+2+2+10+2+1 = 43 (`p09_iter3r_validation_checks.txt`); `docs/API.md` has 37 rows with 43 method mentions | ACCURATE |
| Routes per module (7 ordering routes, availability in catalog) | API | `ordering.js` 7; `offerings.js` 7 (incl. availability) | ACCURATE |
| Guard order switch → session → role | API, DEPLOYMENT | `middleware.js`; P08 smoke and probes (401 with the switch on, 404 off) | ACCURATE |
| Five switch names | README, SETUP, API | `src/shared/enums.js` | ACCURATE |
| Production default of `FEATURES`: unset = five on; list = those; empty = none | README, SETUP, API, LIMITATIONS | `src/shared/config.js` line 45; the three API runs of the generation step (`p09_iter3r_checks.txt`) | ACCURATE |
| Model `Xenova/clip-vit-base-patch32`, 10 MB, 512 px | README, ARCHITECTURE, LIMITATIONS | `recognizer.js` lines 12–14 | ACCURATE |
| Thresholds 0.35 / 0.25 / 0.40 | FRONTEND, LIMITATIONS | `labels.js` lines 1–3 | ACCURATE |
| 414 / 322 / 14 / 22 / 41 | README, TESTING, COVERAGE | Evidence files of this round | ACCURATE |
| Production `4088139`, ordering on, smoke 11/11, client identical by hash | README, LIMITATIONS, SETUP, API, GUIDE, ARCHITECTURE, COVERAGE | Re-read by the generation step (07:27Z) and by P08 (07:07Z, 07:14Z): latest Production deployment `8218650280` = `4088139`; `/api/session` lists five features; routes 401; main bundle SHA-256 equals the P08 rebuild | ACCURATE |
| Production and the repository have the same code | README, LIMITATIONS, ARCHITECTURE | `git diff --stat 4088139 HEAD` outside documents is empty | ACCURATE |
| «Hacer pedido» present and «Confirmar pedido» absent in Production | LIMITATIONS | Bundle search (generation step and P08) | ACCURATE |
| «Sign-in has no account-type selector» | README, GUIDE, FRONTEND | `SignIn.jsx`, API_SPEC_V2 | ACCURATE (artifact conflict registered, DISC-201) |
| Migrations `001`–`003`, `account_email_uq` | DATA_MODEL, SETUP | `migrations/`, migration run on a scratch database | ACCURATE |
| Client routes named in the guide (`/owner/orders`, `/provider/orders`, `/owner/products/:productId/order`, `/owner/pets/photo-check`) | GUIDE, FRONTEND | `App.jsx` | ACCURATE (the two ordering routes depend on `features` in the session) |
| Old code (`e8afed4`) refuses `orders`, `order_status`, `order_cancel_owner`, `order_cancel_provider` in production, not `stock` | SETUP, LIMITATIONS | `git show e8afed4:src/shared/config.js` (P08 validation checks §10) | ACCURATE |
| Pull request #31 (`9bada51`) has no deployment | README, SETUP, LIMITATIONS | GitHub deployments API returns `[]` for its sha (P08) | ACCURATE |

No inaccurate claim remains.

## 7. Setup and Run Reproducibility

- Install, build, migrate, test and run commands were executed by the generation step on 2026-12-02 and recorded; the documents do not give a command that was not run, except `docker compose up`, which is marked as **not verified**.
- The rewritten activation section is consistent across SETUP, KNOWN_LIMITATIONS, API and the P08 document: publishing the code is enough; defining `FEATURES` is optional; the old code does not start if it lists ordering names.
- A reader who follows the build section gets the right result: `TESTING.md` now warns that `npm run build` must not run with `NODE_ENV=development` exported (it produced a 724 kB development bundle during P08; the P09 build ran with the variable unset).
- `.env.example` is complete for the variables the documents mention.

## 8. Capability and Status Audit

- P09-COV-001 to -016: the statuses agree with the code and with P07 round 3. COV-008 is IMPLEMENTED and on in Production; its «En producción» cell says what was observed and what was not.
- Nine acceptance criteria that depend on the real model are marked as covered by a simulated classifier only; the team's «real model works» is labeled as team-reported. This is the correct level of claim.
- No capability is marked implemented that the code does not contain, and none is hidden.

## 9. Scope Fidelity

Out-of-scope items from P01 (iterations 1, 2 and 3: P01-OOS-017 to -022) are listed as excluded and are not described as features. No future feature is documented as present. «VetCare no procesa pagos» is attributed to the order form text, which is now in Production, and no payment feature is claimed.

## 10. Discrepancy Audit

The register in the report is complete against what the validator found: P09-DISC-201 to -209. DISC-202 (release state) is closed by observation. The validator found no new discrepancy beyond P09-VAL-301, which the generation step had already registered as DISC-208.

## 11. Fabrication Audit

- No invented route, variable, command, table, screen, button text or number was found. Button texts of the guide were compared with `pages/` and `photo/`.
- Test counts, hashes, deployment ids and thresholds come from files and API responses, not memory.
- The statements about what the team reported are attributed to the team and dated, not presented as observations.

## 12. Sensitive Information Audit

- No connection string, token, key or private address in README, `docs/`, or the P09 artifacts (scan pattern set: URI with credentials, API keys, `npg_`, `sk-`, private-key headers): 0 matches.
- The demo password in DEMO_DATA is a documented local-demo value, not a secret of Production (P09-VAL-302).
- The Neon and Vercel names appear only as services, never with project identifiers or credentials. The Vercel deployment URLs with hashes do not appear in the documents.

## 13. Test Claims Audit

| Claim | Evidence | Result |
|---|---|---|
| `npm test` 414/414 | `p09_iter3r_npm_test.txt` | CONFIRMED |
| QA node 322/322, 0 todo | `p09_iter3r_qa_node.txt` | CONFIRMED |
| Project browser 14/14 | `p09_iter3r_project_playwright.txt` | CONFIRMED |
| QA browser 22/22 and 41/41 | `p09_iter3r_qa_browser_iteration2.txt`, `_iteration3.txt` | CONFIRMED (re-run by this stage) |
| Build passes, 26.86 MB wasm | `p09_iter3r_build.txt` | CONFIRMED |
| 813 total, mutation 14 of 17 | Sum of the five runs; P07 round 3 for the mutation check | CONFIRMED / ACCEPTED, labeled as P07's |
| Photo tests use a simulated classifier | QA test files | CONFIRMED |

The documents do not claim coverage beyond what the runs and P07 show.

## 14. Documentation Report Audit

The report is complete and consistent with the documents: inventory (12 rows), 16 coverage rows, 22 verification rows, 9 discrepancies, limitations, gaps, assumptions, questions and risks. The sections that changed from 3.0 (metadata, summary, coverage row 008, verification log, discrepancies, limitations, assumptions, questions, risks, scope, status) were each compared with the evidence. Its status, READY_WITH_ASSUMPTIONS, is justified by the unverified items.

## 15. Out-of-Stage Content Audit

No deployment instruction beyond what P08 documents, no architecture proposal, no new requirement and no test plan was added. The documentation describes; it does not decide. The kill-switch and rollback instructions are quoted from P08.

## 16. Traceability Audit

Each capability row cites a P01 id, stories and acceptance criteria that exist in `product_backlog_requirements_v5.json`. The documents' pipeline-traceability table names the current versions of every stage's artifact, and the README index points to `DEPLOYMENT_VALIDATION_V5.md` and this report.

## 17. Usability Observations

- A new reader finds, in the README's first screen, what the project is, that ordering is active in Production, and what was not verified there.
- The Spanish text is consistent; technical identifiers keep their English names.
- The «Pedidos» steps of the guide now say «activo en producción», which keeps them honest if the switches are turned off later (report P09-RISK-204).

## 18. Observations Outside Documentation Scope

- CI does not gate the deployment; the latest release was live and smoke-tested before CI finished (accepted by the team, P08-RISK-002).
- A merge to `main` produced no deployment (P08-RISK-015).
- The P06 implementation index still lists US-028 as `READY_FOR_VALIDATION` although its validation is `PASS_WITH_WARNINGS`. Minor, outside P09.

## 19. Recommended Corrections

1. Optionally align the sign-in text of `REQUIREMENTS_V5.md` EPIC-001 (P09-DISC-201) and the switches text of `ARCHITECTURE_V5.md` §15 (P09-DISC-209).
2. Optionally remove the demo password from `docs/DEMO_DATA.md`.
3. If someone records a signed-in order or a model check on the hosted site, add the date and the device to the README and LIMITATIONS and re-run this stage.

None blocks the documentation.

## 20. Final Decision

**PASS_WITH_WARNINGS**

- The documentation is accurate and complete, and says what Production is: the same code as the repository, with ordering on.
- Warnings: the Docker demo was not re-executed; the signed-in order and the model download on the hosted site were not tested; the real-model, device and Neon/Vercel configuration results are team-reported; a merge once produced no deployment (cause unknown); the validation is not independent in the strict sense.

## 21. Validator Integrity Statement

The validator did not modify source code, upstream artifacts or any document. It did not upgrade the team's unverified statements to evidence, and it recorded that the team's earlier «already deployed» statement, which the observation had contradicted at 03:22Z, was confirmed by the observation after 06:39Z. All results above come from the evidence files listed in Section 1 or from the stated re-reads of Production.

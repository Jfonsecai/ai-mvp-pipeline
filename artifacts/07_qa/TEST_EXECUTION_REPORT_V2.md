# P07.1 — Test Execution Report (iteration 2)

**Stage:** P07.1 Automated Test Suite Generation
**Date:** 2026-11-30
**Completion status:** `READY_WITH_LIMITATIONS` (tests created and executed; 5 tests fail and document suspected defects for P07.2; real speech engines and the hosted runtime are outside what this run could test)
**Previous report:** `TEST_EXECUTION_REPORT.md` (iteration 1, 2026-10-12), kept unchanged as history.

> **Snapshot note:** this report records the state at the end of P07.1, before P07.3. The analysis is in `TEST_ANALYSIS_REPORT_V2.md` and the corrections in `BUG_FIX_REPORT_V2.md`.

> This status describes completion of P07.1 only. It is **not** a quality-gate verdict; P07.2 decides that.

## 1. Inputs and how they were resolved

The prompt names unversioned artifacts. The latest version of each was used.

| Prompt input | File actually used |
|---|---|
| `prompts/system/SYSTEM_PROMPT.md` | same |
| `REQUIREMENTS.md` | `artifacts/02_requirements/REQUIREMENTS_V4.md` v4.3 (includes CR-P06-001 and CR-P06-002) |
| `PRIORITIZATION.md` / `product_backlog.json` | `PRIORITIZATION_V3.md`; `product_backlog_priori_v3.json` v3.4 (source of the acceptance criteria) |
| `ARCHITECTURE.md` / `ARCHITECTURE_VALIDATION.md` | `ARCHITECTURE_V4.md` (with the §19 addendum) / `ARCHITECTURE_VALIDATION_V4.md` |
| API contract | `artifacts/05_architecture/API_SPEC_V2.yaml` |
| `UX_SPEC.md` / validation | `UX_SPEC_V3.md` (iteration-2 screens, answer templates, messages) and `UX_SPEC_V4.md` (V4 layer and the 2026-11-29 decisions); `UX_SPEC_VALIDATION_V4.md` |
| `IMPLEMENTATION_INDEX.md` and P06 reports | `artifacts/06_implementation/...` (all stories PASS_WITH_WARNINGS as of 2026-11-29) |

## 2. Scope tested

**Iteration 2 (20 stories):** US-004, US-005, US-006, US-007, US-011, US-012, US-014, US-015, US-022, US-023, US-025, US-026, US-035, US-036, US-037, US-038, US-039, US-040, US-041, US-042.

**Also covered:**
- AC-038 as amended by CR-P06-002 (search by provider name).
- The iteration-1 criteria that could not be checked before: AC-056 (provider reschedule seen by the owner) and the owner- and provider-cancelled forms of AC-087 and AC-088.
- Regression of the 15 iteration-1 stories: the 143 iteration-1 QA tests and the project's own suite.

**Not in scope:** US-027 to US-033 (ordering and stock, DEFERRED). The suite only checks that their routes, documented in API_SPEC_V2, are not served (TEST-CT-120).

**Approach.**
- **API tests:** black-box over HTTP against the real composed application (every module of `src/modules/index.js`), on a real PostgreSQL schema built from `migrations/`, with a controllable clock.
- **Browser tests (new in iteration 2):** Playwright drives the real client (Vite) and the real API on an isolated schema.
- **Voice in the browser:** headless Chromium has no microphone and no audible voice. The browser's speech recognition and synthesis are replaced by deterministic fakes injected before the app loads. What is tested is the application's behavior around those APIs (texts, states, language, stop and cancel, the remembered choice), not the quality of real recognition or speech.
- **Where expected values come from:** REQUIREMENTS_V4, API_SPEC_V2 and the UX texts (UX_SPEC_V3 answer templates and messages), not the implementation's output.

## 3. Test files created

All under `artifacts/07_qa/test_suites/`. No existing test file was modified and no production code was changed in P07.1.

| File | Type | Tests | Stories |
|---|---|---:|---|
| `integration/pets-management.integration.test.js` | integration | 13 | US-004 to US-007 |
| `integration/catalog-maintenance.integration.test.js` | integration | 12 | US-011, US-012, US-014, US-015 |
| `integration/appointment-changes.integration.test.js` | integration | 15 | US-022, US-023, US-025, US-026; AC-056, AC-087, AC-088 |
| `integration/voice-and-assistant.integration.test.js` | integration | 35 | US-035 to US-040; AC-038 (CR-P06-002) |
| `security/iteration2-access-and-robustness.test.js` | security | 8 | all iteration-2 endpoints |
| `contract/api-contract-iteration2.test.js` | contract | 6 | all iteration-2 endpoints vs `API_SPEC_V2.yaml` |
| `unit/speech.unit.test.js` | unit | 8 | US-035, US-036, US-041, US-042 (`client/src/voice/speech.js`) |
| **Node test runner, new** | | **97** | |
| `e2e/management.e2e.spec.js` | browser | 9 | US-004 to US-007, US-011, US-012, US-015, US-016, US-018, US-022, US-025, US-026 |
| `e2e/voice-and-assistant.e2e.spec.js` | browser | 13 | US-035, US-036, US-040, US-041, US-042 |
| `e2e/playwright.qa.config.js`, `qa-global-setup.js`, `qa-global-teardown.js`, `qa-helpers.js` | support | — | QA browser stack on ports 3301/5181, own schema, speech fakes |

Test ids appear in every test title:
- `TEST-PET-0nn`: pets.
- `TEST-CM-0nn`: catalog maintenance.
- `TEST-CH-0nn`: appointment changes.
- `TEST-VS-0nn`: voice search and search by provider name.
- `TEST-AS-0nn`: assistant.
- `TEST-SEC-1nn`: security.
- `TEST-CT-1nn`: contract.
- `TEST-UT-1nn`: unit.
- `TEST-E2E-0nn` and `TEST-E2E-1nn`: browser.

## 4. Commands executed and actual results

Environment: `evidence/p07_iter2_environment.txt`:
- Node 22.19.0 on Windows 10.
- Throwaway PostgreSQL 18.4 with ICU es-CO.
- Playwright 1.65.0 Chromium, installed on 2026-11-30 with the user's approval. Chromium was not installed before this run.
- History of the project browser suite (`docs/TESTING.md`): its 3 reschedule tests ran during P06 of US-023 (2026-11-10). Its 11 view-coverage tests (`frontend-coverage.spec.js`, added on 2026-11-19) had no recorded run.

`TEST_DATABASE_URL` pointed to the throwaway database for every command.

| # | Command | Result | Evidence |
|---|---|---|---|
| 1 | `node --test "artifacts/07_qa/test_suites/**/*.test.js"` (whole QA suite) | **240 tests: 237 pass, 3 fail, 0 skipped**, 53 suites | `evidence/p07_iter2_qa_suite_run.tap` |
| 2 | same, before the new files were added (iteration-1 QA suite on today's code) | 143 / 143 pass | (run during authoring) |
| 3 | `node --test "tests/*.test.js"` (project suite) | **321 / 321 pass**, 0 skipped | `evidence/p07_iter2_existing_suite_run.txt` |
| 4 | `npx playwright test` (project browser suite, `tests/e2e`, ports 3301/5181) | **14 / 14 pass** (first recorded run of the 11 view-coverage tests) | `evidence/p07_iter2_e2e_existing.txt` |
| 5 | `npx playwright test --config artifacts/07_qa/test_suites/e2e/playwright.qa.config.js` (twice) | **22 tests: 20 pass, 2 fail**, identical in both runs | `evidence/p07_iter2_e2e_qa.txt` |
| 6 | `node --experimental-test-coverage --test-coverage-include="src/**" --test <QA suite> "tests/*.test.js"` | 561 tests, 558 pass, 3 fail; `src/**` **99.16 % lines, 95.48 % branches, 97.90 % functions** | `evidence/p07_iter2_coverage_combined.txt` |
| 7 | same, QA suite alone | `src/**` 97.18 % lines, 91.55 % branches, 96.00 % functions | `evidence/p07_iter2_coverage_qa_suite.txt` |
| 8 | `npm run build` | exit 0 | `evidence/p07_iter2_client_build.txt` |

**Coverage notes.**
- The client is not part of `src/**`.
- A first coverage run that also included `client/src/voice/speech.js` reported it at 51 %. The figure is not reliable: the unit tests import fresh copies of the module (one per fake `window`), and coverage does not attribute those copies to the file. It is therefore not reported as a measurement.

**Tests I corrected during authoring.** In each case the test was wrong, not the product:
- An update test used the product-availability endpoint, which belongs to US-033 (DEFERRED, not served).
- A booking was made after the fake clock had been moved past its slot.
- A setup booked outside the hours just given to the provider.
- A helper's default parameter put an owner session into the "anonymous" probes.
- Browser tests sharing one schema saw each other's providers. Names are now unique per test.
- I expected the "Detener lectura" button to be disabled when idle, but COMP-UX-026 hides it.
- A race read the reschedule week before it had loaded. It failed once in four runs and was corrected; the two later full runs were identical.
- A BR-044 expectation for «busco busco» was removed, because the rule does not say whether a repeated filler at the start is removed once or twice.

## 5. Failing tests: what P07.2 must analyse

| Test | Result | Observed | Expected (source) |
|---|---|---|---|
| `TEST-AS-018` | FAIL | «¿Cuál es el horario de Patitas?» → hours of «Clínica Patitas» only | Both «Clínica Patitas» and «Clínica Patitas Norte» listed, «be more specific» (BR-052 «partial match on its public name», AC-134) |
| `TEST-AS-019` | FAIL | «…horario de Clínica Patitas Norte?» → hours of «Clínica Patitas Norte» only | Both listed: the question contains both full names (ARCHITECTURE_V4 §4 row 4: «every active provider whose normalized public name is contained») |
| `TEST-AS-040` | FAIL | «¿Dónde queda Centro?» → «No encontré esa veterinaria.» | «Clínica Centro»'s contact (ARCHITECTURE_V4 ignores only `clinica`, `veterinaria`, `veterinario`, `vet`; the code also ignores `centro` and articles) |
| `TEST-E2E-110` | FAIL | The answer «… — Perro — $ 45.000 — …» is spoken as two utterances, «… 45.» and «000 pesos …» | «45.000 pesos» spoken in one piece (AC-149; P04-ASM-032) |
| `TEST-E2E-111` | FAIL | Greeting «Hola, ¿en qué puedo ayudarte? Puedes preguntarme por veterinarias, servicios, precios, horarios o tus citas.» | A greeting that includes example questions (AC-148; UX_SPEC_V3 MSG-AST-GREETING) |

Notes for the analysis (facts gathered, not conclusions):
- **AS-018 / AS-019 / AS-040.**
  - The implementation (`src/modules/assistant/intents.js`, `matchProviders`) requires every distinctive word of a provider's name to appear in the question.
  - It also keeps only the most specific match.
  - It treats `centro`, `la`, `el`, `de`, `del`, `los`, `las` and `y` as generic.
  - ARCHITECTURE_V4 states the token rule but neither the «most specific» rule nor those generic words. The P06.3 log of US-036 to US-041 records the «most specific» rule.
  - BR-052 says «partial match».
- **E2E-110.**
  - `speak()` in `client/src/voice/speech.js` cuts the text with `/[^,.;:!?]+[,.;:!?]?/g` whenever a caller asks for pauses. Only the assistant asks for them.
  - The same expression applied to «lunes de 8:00 a. m. a 12:00 p. m.» gives «lunes de 8:», «00 a.», «m.», «a 12:», «00 p.», «m.» (checked with Node).
- **E2E-111.**
  - P06.4 of US-040 recorded «greeting with examples» as PASS on 2026-11-09.
  - The greeting text was replaced by commit `1e70077` (2026-11-19, V4 interface).

## 6. Traceability: acceptance criteria to tests

`✔` = verified by a passing test. `✘` = covered by a failing test (section 5). «e2e (existing)» = the project's own `tests/e2e`.

| Story | Criteria | Verified by | Result |
|---|---|---|---|
| US-004 | AC-014 | PET-001, CT-101, E2E-001 | ✔ |
| | AC-015 | PET-002, E2E-001 (empty age indicated in the browser, nothing added) | ✔ |
| | AC-078; BR-032; BR-037 | PET-003; PET-004 | ✔ |
| US-005 | AC-016 | PET-010, E2E-001 | ✔ |
| | AC-017 | PET-011 (API), E2E-002 (empty state «No tienes mascotas registradas») | ✔ |
| | AC-018 | PET-010, PET-022, PET-033, SEC-102 | ✔ |
| US-006 | AC-019; AC-020 | PET-020, E2E-001; PET-021 | ✔ |
| US-007 | AC-021 | PET-030, E2E-002 (browser confirmation, dismiss keeps the pet) | ✔ |
| | AC-022; BR-004; BR-005 | PET-031 | ✔ |
| | AC-079; BR-034; BR-035; EDGE-011 | PET-032, E2E-002 | ✔ |
| US-011 | AC-030; P04-ASM-036 | CM-001, CM-004, CT-102, E2E-020 | ✔ |
| | AC-031 | CM-003, CM-012, SEC-102 | ✔ |
| | BR-006, BR-007 | CM-002 | ✔ |
| US-012 | AC-032 | CM-010, E2E-020 (confirmation text «Sus citas próximas se cancelarán.») | ✔ |
| | AC-083; EDGE-012 | CM-011 | ✔ |
| US-014 | AC-035 | CM-020, CM-021, CT-102 | ✔ |
| | AC-036 | CM-022, CM-012 | ✔ |
| US-015 | AC-037 | CM-030, E2E-020 | ✔ |
| | AC-085; EDGE-019 | CM-031 (data level: ordering is DEFERRED) | ✔ (data level) |
| US-016 | AC-038 (CR-P06-002) | VS-001, E2E-030 | ✔ |
| | AC-040 | E2E-031 (message «No encontramos resultados») | ✔ |
| US-021 / US-024 | AC-056 | CH-030, E2E-012 | ✔ |
| | AC-087, AC-088 (owner- and provider-cancelled) | CH-001, CH-020, E2E-010, E2E-011 | ✔ |
| US-022 | AC-057 | CH-001, E2E-010 | ✔ |
| | AC-058; BR-013 | CH-002 | ✔ |
| | AC-059; EDGE-010 | CH-003, CT-110 | ✔ |
| US-023 | AC-060 | CH-010, e2e (existing) reschedule-submit | ✔ |
| | AC-061; BR-018; EDGE-009 | CH-011, CH-012, e2e (existing) reschedule-slots | ✔ |
| | AC-062 | CH-013 | ✔ |
| | BR-013 under concurrency | CH-014 | ✔ |
| US-025 | AC-065 | CH-020, E2E-011 | ✔ |
| | AC-066 | CH-021 | ✔ |
| US-026 | AC-067; BR-011 | CH-030, CH-031, E2E-012 | ✔ |
| | AC-068 | CH-032 | ✔ |
| US-035 | AC-115; AC-117 | VS-010, E2E-101, UT-110 | ✔ |
| | AC-116 | E2E-102 (listening state, stop) | ✔ |
| | AC-118 | E2E-101 | ✔ |
| | AC-119 | VS-011 | ✔ |
| | AC-120; EDGE-036 | VS-012, E2E-102 | ✔ |
| | AC-121; AC-123; EDGE-034; EDGE-035 | E2E-102, UT-111 | ✔ |
| | AC-122; EDGE-033 | E2E-103, UT-104 | ✔ |
| | AC-159; BR-053; EDGE-047 | VS-013 | ✔ |
| | BR-042; BR-043; EDGE-037; BR-044 | VS-010, VS-011, VS-014, VS-015 | ✔ |
| | BR-041; BR-050 | VS-017, SEC-101, SEC-102; VS-018 | ✔ |
| US-036 | AC-124; AC-125 | E2E-110 (these parts pass before the failing step) | ✔ |
| | AC-126 | E2E-114 | ✔ |
| | AC-127; BR-050 | AS-005, E2E-113 | ✔ |
| | AC-128; BR-041 | AS-004, SEC-102, E2E-116 | ✔ |
| | AC-129; BR-045 | AS-003, E2E-114 | ✔ |
| US-037 | AC-130; AC-131; AC-160; BR-054 | AS-010, AS-011, AS-012 | ✔ |
| | AC-132; EDGE-045 | AS-013, AS-014 | ✔ |
| | AC-133 | AS-015 | ✔ |
| | AC-134; EDGE-042; BR-052 | AS-016 (name shared by two providers) | ✔ |
| | | AS-018, AS-019, AS-040 | ✘ |
| | AC-135; EDGE-040 | AS-017 | ✔ |
| US-038 | AC-136; AC-138; AC-139; BR-047 | AS-020, AS-022 | ✔ |
| | AC-137; BR-008 | AS-021 | ✔ |
| | AC-140 | AS-023 | ✔ |
| | BR-042 (CR-P06-002) | AS-024 | ✔ |
| US-039 | AC-141; AC-143; AC-144; BR-048 | AS-030, AS-031 | ✔ |
| | AC-142; EDGE-041 | AS-032 | ✔ |
| US-040 | AC-145 | AS-001 | ✔ |
| | AC-146; AC-147; EDGE-039; EDGE-046 | AS-002 | ✔ |
| | AC-148 | E2E-111 | ✘ |
| US-041 | AC-149 | UT-102 (Spanish, es-CO) ✔; E2E-110 (price spoken in two pieces) ✘ | ✘ |
| | AC-150; AC-153 | E2E-112, UT-103 | ✔ |
| | AC-151; AC-152; BR-049 | E2E-113, E2E-110, UT-105 | ✔ |
| | AC-154; EDGE-043 | E2E-115, UT-104 | ✔ |
| US-042 | AC-155; AC-157 | E2E-120 | ✔ |
| | AC-156 | E2E-121 | ✔ |
| | AC-158 | E2E-122, UT-104 | ✔ |
| Cross-cutting | CTR-001 / API_SPEC_V2 (responses, errors, routes) | CT-101 to CT-104, CT-110, CT-120 | ✔ |
| | AC-013 (no session; other account type) | SEC-101, SEC-102 | ✔ |
| | CR-021 origin | SEC-103 | ✔ |
| | CR-005 (DEF-001 regression on the new inputs) | SEC-110 | ✔ |
| | Identifiers, mass assignment, injection and wildcards, IDOR | SEC-111 to SEC-114 | ✔ |

## 7. Tests passed, failed, skipped, not executed

| Measure | Value | Source |
|---|---:|---|
| QA suite (node): total | 240 (143 iteration 1 + 97 new) | command 1 |
| QA suite (node): passed / failed / skipped | 237 / 3 / 0 | command 1 |
| QA browser suite: passed / failed | 20 / 2 | command 5 |
| Project suite | 321 / 321 | command 3 |
| Project browser suite | 14 / 14 | command 4 |
| Coverage `src/**` (both node suites) | 99.16 % line, 95.48 % branch | command 6 |
| Client code coverage | not measured | section 4 |

## 8. Known gaps, limitations and risks

1. **Real speech.**
   - Recognition and synthesis are fakes in the browser tests. Real recognition quality, real voices and microphone prompts, and Android or iOS devices were not tested. The P06 reports already list them for P08.
2. **Browsers.** Only Chromium. Firefox and Safari (which have different speech support) were not run.
3. **Accessibility.**
   - Keyboard use is covered only by the existing reschedule test.
   - No screen-reader pass and no visual review were made.
4. **Hosted runtime.** Vercel and Neon were not exercised. All runs used local PostgreSQL 18.
5. **Non-functional.** Performance and response times were not measured; no thresholds exist.
6. **Ordering is deferred.** AC-085 is verified at the data level with orders inserted directly. Its routes are checked as not served.
7. **Clock.**
   - The API tests use a fixed clock.
   - The browser tests use the real clock and book «tomorrow» in Bogotá. They were run once after Bogotá midnight, which caught the race noted in section 4.
8. **Test-database prerequisite.** Without `TEST_DATABASE_URL` the database-backed tests are skipped (not passed). The local `.env` points to a database on port 5434 that was not running, so `npm test` without overriding it gives 103 `ECONNREFUSED` failures (environment).
9. **Side effect of the project's browser suite.** The reschedule specs in `tests/e2e` write screenshots into `artifacts/06_implementation/evidence/US-023/` on every run, modifying tracked P06 evidence. They were restored with `git checkout` after each run.
10. **CI runs this suite.** `.github/workflows/ci.yml` runs `node --test "artifacts/07_qa/test_suites/**/*.test.js"`, so tests that stay failing would make CI fail.

## 9. Defects and observations for P07.2

| Candidate | Type (suggested) | Evidence |
|---|---|---|
| Assistant reads prices and times in fragments | suspected implementation defect (voice output) | TEST-E2E-110, section 5 |
| Assistant greeting without example questions | suspected implementation defect (regression of AC-148) | TEST-E2E-111 |
| Provider-name matching differs between BR-052, ARCHITECTURE_V4 and the code | suspected requirement/architecture conflict plus deviation | TEST-AS-018, TEST-AS-019, TEST-AS-040 |
| Project browser tests overwrite tracked P06 screenshots | test-tooling observation | section 8, item 9 |
| `.env` test database not running | environment | section 8, item 8 |
| BR-044 is ambiguous for a repeated leading filler («busco busco») | requirement ambiguity (INFO) | section 4 |

## 10. How to re-run

From the repository root, with a throwaway PostgreSQL (UTF-8, non-C collation such as ICU es-CO) in `TEST_DATABASE_URL`:

```sh
node --test "artifacts/07_qa/test_suites/**/*.test.js"
npm test
npx playwright install chromium   # once
npx playwright test --config artifacts/07_qa/test_suites/e2e/playwright.qa.config.js
VETCARE_E2E_WEB_PORT=5181 VETCARE_E2E_API_PORT=3301 npx playwright test   # project suite; restore artifacts/06_implementation/evidence/US-023 afterwards
```

## Addendum 2026-11-30 — round 3

**DEF-103 resolved.**
- The team chose BR-052 as written; the code and ARCHITECTURE_V4 were aligned in P07.3 round 3.
- TEST-AS-018, TEST-AS-019 and TEST-AS-040 are no longer `todo`.
- TEST-AS-013 and TEST-AS-015 now ask about «Clínica Centro».
- The QA node suite passes **241 / 241**, and the project suite **321 / 321**.

**Team-reported tests (§8).** The team stated that it tested, and passed, the following:
- real speech;
- Firefox;
- Safari;
- mobile and real devices;
- a screen reader;
- the hosted application.

These tests were not executed by this session and no evidence was provided. They are recorded as team-reported in `TEST_ANALYSIS_REPORT_V2.md` §12.

**Deployment (§8, item on the hosted runtime).**
- The iteration-2 features are deployed.
- The deployed build is older than the code tested here; see `evidence/p07_iter2_round3_deployed_check.txt`.

# P07.2 — Test Execution Analysis & Coverage Audit (iteration 2)

**Stage:** P07.2 · **Date:** 2026-11-30 · **Previous report:** `TEST_ANALYSIS_REPORT.md` (iteration 1, final verdict PASS_WITH_WARNINGS), kept unchanged as history.
**Machine-readable summary:** `test_execution_summary_v2.json`.

## 1. Executive summary and verdict

**Round 1 verdict: `FAIL`.** Round 2 (after P07.3) is in §11.

The iteration-2 scope (20 stories) was exercised end to end through the API, against the real application and PostgreSQL. Its screens were also exercised in a real browser by an automated suite. Before, only the reschedule screen had automated browser tests (P06 of US-023). Almost every acceptance criterion has passing evidence, and nothing from iteration 1 regressed:
- 143/143 iteration-1 QA tests pass.
- The project suite passes 321/321.
- The project browser suite passes 14/14.

Three findings remain, all in the assistant:
- **DEF-101 (MAJOR, confirmed).** Spoken answers are cut at every dot, comma and colon, including those inside prices and times. «$ 45.000» is spoken as «45.» and «000 pesos»; «8:00 a. m.» as «8:», «00 a.», «m.». This breaks AC-149 (and P04-ASM-032) for every price and every opening-hours answer. It was introduced on 2026-11-19, after P06 validated US-041.
- **DEF-102 (MINOR, confirmed).** The greeting no longer includes example questions (AC-148). It was also changed on 2026-11-19, after P06 validated it.
- **DEF-103 (MINOR, conflict).** Matching a provider's name in a question follows neither BR-052 nor ARCHITECTURE_V4 exactly. The two artifacts also disagree with each other. This needs a team decision, not a code fix.

A confirmed MAJOR defect in a P0 story (US-041) and failing tests mean the planned scope cannot be approved in this round. Handoff to P07.3: DEF-101, DEF-102. Decision request to the team: DEF-103.

## 2. Scope reviewed and evidence sources

**Scope:**
- US-004 to US-007, US-011, US-012, US-014, US-015, US-022, US-023, US-025, US-026, US-035 to US-042.
- AC-038 as amended by CR-P06-002.
- The iteration-1 criteria that were untestable before: AC-056, and the cancellation forms of AC-087 and AC-088.

**Evidence sources:**
- `TEST_EXECUTION_REPORT_V2.md`.
- The new test files (read in full).
- `evidence/p07_iter2_*`: suite runs, browser runs, coverage, build, environment.
- `evidence/p07_iter2_mutation_check.txt`, produced by this stage.
- The production code behind each failure.
- REQUIREMENTS_V4 v4.3, API_SPEC_V2, ARCHITECTURE_V4, UX_SPEC_V3, UX_SPEC_V4, and the P06 reports.

**Missing inputs:** none. The prompt's unversioned names were resolved to the latest versions (P07.1 report §1).

**Independence limitation:** P07.1 and P07.2 ran in the same AI session. P07.2 re-read the failures in the code, reproduced DEF-101 outside the browser, and ran a mutation check. It is not a separate human review.

## 3. Test execution results

| Suite | Command | Total | Pass | Fail | Skipped | Evidence |
|---|---|---:|---:|---:|---:|---|
| QA suite (node) | `node --test "artifacts/07_qa/test_suites/**/*.test.js"` | 240 | 237 | 3 | 0 | `p07_iter2_qa_suite_run.tap` |
| Project suite | `node --test "tests/*.test.js"` | 321 | 321 | 0 | 0 | `p07_iter2_existing_suite_run.txt` |
| QA browser suite | `npx playwright test --config artifacts/07_qa/test_suites/e2e/playwright.qa.config.js` | 22 | 20 | 2 | 0 | `p07_iter2_e2e_qa.txt` |
| Project browser suite | `npx playwright test` (ports 3301/5181) | 14 | 14 | 0 | 0 | `p07_iter2_e2e_existing.txt` |
| Client build | `npm run build` | — | exit 0 | — | — | `p07_iter2_client_build.txt` |

**How each failed test was classified.**

| Test | Classification | Why |
|---|---|---|
| TEST-E2E-110 | Implementation defect (DEF-101) | The test expects one utterance containing «45.000 pesos». The fake synthesis records «… 45.» and «000 pesos …» as separate utterances. The same split is reproduced with Node, without a browser. |
| TEST-E2E-111 | Implementation defect (DEF-102) | The displayed greeting has no example questions. |
| TEST-AS-018, TEST-AS-019, TEST-AS-040 | Requirement/architecture conflict (DEF-103) | They encode the requirement and architecture texts. The code follows a third, undocumented rule. |

**Not flaky.** The browser suite gave identical results in two consecutive full runs. One earlier failure of TEST-E2E-012 was a test race (corrected in P07.1, §4 of that report), not a product defect.

## 4. Coverage results

Measured with Node's `--experimental-test-coverage`, restricted to `src/**`, as in iteration 1. No threshold applies: none is defined in an approved artifact.

| Run | Line % | Branch % | Function % | Evidence |
|---|---:|---:|---:|---|
| QA suite alone | 97.18 | 91.55 | 96.00 | `p07_iter2_coverage_qa_suite.txt` |
| QA suite + project suite | 99.16 | 95.48 | 97.90 | `p07_iter2_coverage_combined.txt` |

The run included the 3 failing tests.

The client (`client/src`) is outside `src/**`:
- Its voice module is unit-tested (8 tests), but no reliable percentage was obtained (P07.1 §4).
- The screens are covered behaviorally by the 36 browser tests, without a coverage measurement.

**Mutation check** (`p07_iter2_mutation_check.txt`): 6 faults were injected one at a time into production code. Each one makes at least one new test fail, beyond the three that already fail without any mutation.

| Mutant | Detected by |
|---|---|
| Cancel allowed at the exact start time | TEST-CH-003 |
| Removing a pet cancels its past appointments | TEST-PET-032 |
| Offerings sorted by highest price | TEST-AS-020, TEST-AS-022 |
| «perro» read as cat | TEST-VS-010, TEST-VS-014 |
| Any provider updates any service | TEST-CM-003 |
| An action request answered as help | TEST-AS-003 |

Every file was restored, and `git diff` of `src/` showed only the pre-existing CR-P06-002 change.

## 5. Independent validation of the P07.1 artifacts

- **Expected values** come from the approved texts, not from the code's output:
  - assistant sentences from UX_SPEC_V3 SCR-UX-018;
  - voice messages from UX_SPEC_V3 MSG-VOICE-*;
  - outcome codes from API_SPEC_V2;
  - rules from REQUIREMENTS_V4.

  Where the approved texts disagree (BR-052), the tests say so in their comments instead of choosing silently.
- **The 8 test-authoring corrections** listed by P07.1 were each re-read. Every one was a wrong test (a deferred endpoint, clock, shared data, a hidden button, a race), not a product behavior made to pass.
- **The browser fakes** replace only the browser's speech engines. Every request still reaches the real API and database. The fakes cannot hide a defect in VetCare's text or logic: DEF-101 was found through them.
- **The P07.1 counts match the evidence files:** 240/237/3, 321/321, 22/20/2, 14/14.

## 6. Findings

| ID | Severity | Type | Summary | Evidence | Affected | Status |
|---|---|---|---|---|---|---|
| DEF-101 | **MAJOR** | implementation defect (regression) | Spoken assistant answers are cut inside numbers and abbreviations, so prices and times are read in fragments | TEST-E2E-110; Node reproduction (below) | `client/src/voice/speech.js` `speak()`; US-041 AC-149, P04-ASM-032; also the spoken hours of AC-132 | OPEN → P07.3 |
| DEF-102 | MINOR | implementation defect (regression) | The assistant greeting has no example questions | TEST-E2E-111 | `client/src/pages/OwnerAssistant.jsx` `GREETING`; US-040 AC-148; UX_SPEC_V3 MSG-AST-GREETING | OPEN → P07.3 |
| DEF-103 | MINOR | requirement/architecture conflict + undocumented implementation rule | Provider-name matching differs between BR-052, ARCHITECTURE_V4 §4 and the code | TEST-AS-018, TEST-AS-019, TEST-AS-040 | `src/modules/assistant/intents.js` `matchProviders`; US-037 AC-134; BR-052 | OPEN → team decision |
| INFO-101 | INFO | test tooling | The project's reschedule browser tests overwrite tracked P06 screenshots (`artifacts/06_implementation/evidence/US-023/*.png`) on every run | P07.1 §8 item 9 | `tests/e2e/reschedule-*.spec.js` | Recommendation |
| INFO-102 | INFO | environment | The local `.env` test database (port 5434) was not running; `npm test` with it gives 103 `ECONNREFUSED` | P07.1 §8 item 8 | local setup | Recommendation |
| INFO-103 | INFO | requirement ambiguity | BR-044 does not say whether a repeated leading filler («busco busco …») is removed once or repeatedly | P07.1 §4 | BR-044 | Recorded |
| INFO-104 | INFO | known, carried | «Escuchar» wording differs from the UX templates, though all the data required by AC-155 and AC-156 is spoken (TEST-E2E-120, -121) | US-042 validation F-02 | US-042 | Open in P06 |
| INFO-105 | INFO | known, carried | The assistant removes dots from the question, so «Dr. Huesos» is not found | US-016 V2 W-01 | US-037, US-038 | Open in P06 |

### DEF-101: details

**Observed.** With voice replies on, the answer «Encontré 1 resultado para «vacunación …». Te muestro 1: Vacunación … — Perro — 45.000 pesos — Clínica …» is spoken as five utterances. Two of them are «Vacunación … — Perro — 45.» and «000 pesos — Clínica ….».

Applying the same expression to an opening-hours answer gives the following (Node, no browser):

```text
'lunes de 8:' | '00 a.' | 'm.' | 'a 12:' | '00 p.' | 'm.'
```

**Expected.**
- AC-149: the answer is read aloud.
- P04-ASM-032: prices are spoken as «[n] pesos»; otherwise the spoken text is the displayed text.
- A speech engine given «45.» and then «000 pesos» says «cuarenta y cinco» and then «cero cero cero pesos» (or similar). For «8:» and «00 a.» it does not say a time.

**Cause (confirmed).** When the caller asks for pause callbacks (`onPause`), `speak()` builds its segments with `/[^,.;:!?]+[,.;:!?]?/g`. That expression cuts at every punctuation mark, including the thousands dot of a price, the colon of a time and the dots of «a. m.». Only the assistant passes `onPause`, so «Escuchar» (US-042) is not affected.

**Origin.** The segmentation was added by commit `ea8882d` (2026-11-19). The P06.4 validation of US-041 (2026-11-09) predates it.

**Why MAJOR.** Every answer with a price (US-038) or with opening hours (US-037) is read wrongly by voice. Voice output is how the assistant serves owners who listen rather than read (P0 story; NFR-006).

### DEF-102: details

**Observed.** The first message reads «Hola, ¿en qué puedo ayudarte? Puedes preguntarme por veterinarias, servicios, precios, horarios o tus citas.»

**Expected.**
- AC-148: a short greeting that includes example questions.
- The approved wording, UX_SPEC_V3 MSG-AST-GREETING: «Hola, soy el asistente de VetCare. Puedes preguntarme, por ejemplo: «¿Qué veterinarias hay?», «¿Quién ofrece vacunación para gatos?», «¿Cuánto cuesta una consulta?», «¿Cuál es el horario de [veterinaria]?» o «¿Cuándo es mi próxima cita?».»

**Origin.** The text was replaced by commit `1e70077` (2026-11-19). P06.4 recorded «greeting with examples» as PASS on 2026-11-09. UX_SPEC_V4 does not change the greeting text (it only says the automatic greeting needs no extra button).

### DEF-103: details

There are three different rules for «a provider is named in the question»:

| Source | Rule | «¿Cuál es el horario de Patitas?» (Clínica Patitas, Clínica Patitas Norte) | «…de Clínica Patitas Norte?» | «¿Dónde queda Centro?» (Clínica Centro) |
|---|---|---|---|---|
| BR-052 (requirement) | «case- and accent-insensitive partial match on its public name»; several matches → list them | both | both (each name is a partial match) | found |
| ARCHITECTURE_V4 §4 row 4 | name contained in the question, or all name words of 3+ letters except `clinica`, `veterinaria`, `veterinario`, `vet` appear; several → `several_matches` | Clínica Patitas only | both | found |
| Code (`intents.js`) | the architecture rule, plus «only the most specific match» (recorded in the P06.3 log of US-036 to US-041), plus more ignored words (`centro`, `la`, `el`, `de`, `del`, `los`, `las`, `y`) | Clínica Patitas only | Clínica Patitas Norte only | **not found** |

**Impact.**
- An owner who types a partial name may get one provider's data without being told another provider also matches.
- A provider whose distinctive word is one of the extra ignored words (for example «Clínica Centro») cannot be found by that word.
- No wrong data is shown about the provider that is found.

**Why it is not fixed in P07.3.** P07.3 must not change requirements or architecture to make a test pass. Here the two approved texts disagree, so any code change would pick one of them. The team must decide which rule is intended; then the artifacts and, if needed, the code follow.

## 7. Traceability, untested criteria

The full criterion-by-criterion table is in `TEST_EXECUTION_REPORT_V2.md` §6. Summary:

| | Count |
|---|---:|
| Iteration-2 acceptance criteria in scope (US-004 to US-042 as listed) | 75 |
| With passing evidence | 72 |
| Failing | AC-148 (DEF-102), AC-149 (DEF-101) |
| Partially failing | AC-134 (DEF-103): the shared-word case passes, the partial-name cases fail |
| Verified at data level only | AC-085 (ordering DEFERRED) |
| Iteration-1 gaps closed in this run | AC-056 (TEST-CH-030, E2E-012); owner/provider-cancelled AC-087, AC-088 (TEST-CH-001, CH-020, E2E-010, E2E-011); UI halves of AC-040 (E2E-031) |

**Not tested:**
- real speech engines and devices;
- Firefox and Safari;
- a screen-reader pass;
- the hosted runtime;
- performance.

## 8. Limitations and risks

1. **Speech in the browser tests is faked.** Passing voice tests prove VetCare's behavior around the browser APIs, not real recognition or voice quality. A real-device check stays a P08 item, as the P06 reports record.
2. **CI runs the QA suite** (`.github/workflows/ci.yml`). Any test left failing makes CI fail. DEF-103 must therefore be handled without leaving plain failing tests while the decision is pending (see P07.3).
3. **Iteration-2 code is not deployed.** `main` and production run older code. Nothing in this report describes the deployed application.
4. **Same session.** P07.1, P07.2 and P07.3 are run by the same AI session; no human review is implied.

## 9. Required next actions

1. **P07.3:** correct DEF-101 and DEF-102 with regression tests, then re-run everything.
2. **Team:** decide the provider-name rule (DEF-103). The options are BR-052 as written, ARCHITECTURE_V4 as written, or the current code made official. Then align the artifacts, and the code if needed.
3. **Optional (INFO-101, INFO-102):**
   - write the reschedule screenshots outside the tracked P06 evidence;
   - document or start the local test database of `.env`.

## 10. History

| Round | Date | Verdict | Open defects |
|---|---|---|---|
| Iteration 1, final | 2026-10-12 | PASS_WITH_WARNINGS | none (DEF-001 resolved) |
| Iteration 2, round 1 | 2026-11-30 | **FAIL** | DEF-101 (MAJOR), DEF-102 (MINOR), DEF-103 (MINOR, conflict) |

## 11. Round 2 — reassessment after P07.3

**Verdict: `PASS_WITH_WARNINGS`.**

### What was re-checked (not taken from the patch report)

- **The diff of the two production files.**
  - `speech.js`: the segmentation expression only.
  - `OwnerAssistant.jsx`: the greeting constant only.
  - No other production file changed in P07.3.
- **The new regression test TEST-UT-106 failed against the unmodified code.** The run printed the original fragments, «… 45.» | «000 pesos …» | «lunes de 8:» | «00 a.» | «m.». It passes after the change.
- **TEST-E2E-110 and TEST-E2E-111**, failing in round 1 (`p07_iter2_e2e_qa.txt`), pass in `p07_iter2_after_fix_e2e_qa.txt`.
- **The three DEF-103 tests** appear in `p07_iter2_after_fix_qa_suite_run.tap` as `not ok … # TODO DEF-103 …`: they ran, they still fail, and they are reported as TODO. They are **not** counted as passing.

### Results

| Suite | Total | Pass | Fail | Todo | Evidence |
|---|---:|---:|---:|---:|---|
| QA suite (node) | 241 | 238 | 0 | 3 | `p07_iter2_after_fix_qa_suite_run.tap` |
| Project suite | 321 | 321 | 0 | 0 | `p07_iter2_after_fix_existing_suite_run.txt` |
| QA browser suite | 22 | 22 | 0 | 0 | `p07_iter2_after_fix_e2e_qa.txt` |
| Project browser suite | 14 | 14 | 0 | 0 | `p07_iter2_after_fix_e2e_existing.txt` |
| Coverage `src/**` (both node suites) | 562 | 559 | 0 | 3 | `p07_iter2_after_fix_coverage_combined.txt`: 99.16 % line, 95.48 % branch, 97.90 % function |
| Client build | | exit 0 | | | `p07_iter2_after_fix_client_build.txt` |

### Findings after round 2

| ID | Severity | Status |
|---|---|---|
| DEF-101 | MAJOR | **RESOLVED** (P07.3, verified) |
| DEF-102 | MINOR | **RESOLVED** (P07.3, verified) |
| DEF-103 | MINOR | **OPEN**: conflict between BR-052 and ARCHITECTURE_V4, plus an undocumented rule in the code. It awaits a team decision; tests TEST-AS-018, TEST-AS-019 and TEST-AS-040 are TODO. |
| INFO-101 to INFO-105 | INFO | Unchanged (§6) |

### Acceptance criteria

72 of 75 had passing evidence in round 1; after round 2, 74 of 75 do:
- AC-148 and AC-149 now pass.
- AC-134 stays partially verified (DEF-103).
- AC-085 remains verified at data level.

### Why `PASS_WITH_WARNINGS`

- The essential requirements of the planned iteration-2 scope are verified, through the API and in the browser.
- No BLOCKER, CRITICAL or MAJOR defect remains open.

The warnings that keep this from a `PASS`:
- DEF-103 (MINOR, decision pending);
- speech verified only with fakes;
- Chromium only;
- no screen-reader pass;
- the hosted runtime not exercised: iteration-2 code is not deployed;
- the same AI session did P07.1 to P07.3.

### Handoff

- **P08** may proceed, subject to the pipeline's release criteria. It should include a real-device check of voice input and of a spoken assistant answer with a price.
- **Team:** decide DEF-103.

### History (continued)

| Round | Date | Verdict | Open defects |
|---|---|---|---|
| Iteration 2, round 2 | 2026-11-30 | **PASS_WITH_WARNINGS** | DEF-103 (MINOR, decision pending) |

## 12. Round 3 — DEF-103 decision, team-reported tests and deployment (2026-11-30)

### DEF-103

- The team chose **BR-052 as written**: every provider whose name partially matches is listed.
- P07.3 aligned the code and ARCHITECTURE_V4 §4 row 4 (`BUG_FIX_REPORT_V2.md`, round 3).
- P07.2 re-checked the result independently by re-running both node suites and coverage:
  - QA suite: **241 / 241 pass, 0 todo** (`evidence/p07_iter2_round3_qa_suite_run.tap`);
  - project suite: **321 / 321 pass** (`evidence/p07_iter2_round3_existing_suite_run.txt`);
  - coverage of `src/**`: **99.16 % line, 95.38 % branch, 97.87 % function** (`evidence/p07_iter2_round3_coverage_combined.txt`).
- TEST-AS-013 and TEST-AS-015 now use «Clínica Centro». Under the decided rule, a question naming «Clínica Patitas» also lists «Clínica Patitas Norte». The criteria they check (AC-132, AC-133) did not change.
- **AC-134 is now fully verified, so all 75 acceptance criteria in scope have passing evidence.** AC-085 is still verified at data level only.

### Tests reported by the team

Round 2 listed areas that the P07 AI session could not test. On 2026-11-30 the team stated that it tested them and that they passed. They are recorded here as **team-reported**:

| Area | Team report | Evidence in the repository |
|---|---|---|
| Real speech recognition and real voices (microphone, speech synthesis) | Tested, passed | None (team statement) |
| Firefox | Tested, passed | None (team statement) |
| Safari | Tested, passed | None (team statement) |
| Mobile and real devices | Tested, passed | None (team statement) |
| Screen reader | Tested, passed | None (team statement) |
| Hosted application (Vercel + Neon) | Tested, passed | Partial, see below |

**What these entries do and do not show.**
- These tests were not executed or observed by this session.
- No logs, screenshots, device list, browser versions or test cases were provided, so they cannot be traced to individual acceptance criteria.
- The team did not say which build it tested. The deployed build and the local `dev` code differ (next section).

### Deployment

The team stated that the iteration-2 code is deployed. A read-only check (`evidence/p07_iter2_round3_deployed_check.txt`) confirms part of this:
- `https://vetcare-mvp.vercel.app` responds and `/api/health` returns 200.
- The deployed client contains the iteration-2 features: assistant, voice input, spoken answers, pets and reschedule.

What the deployed build lacks:
- **It is not the code tested in this P07.** It predates the V4 redesign of 2026-11-19, consistent with `main` at `9251e2c`.
- Everything on local `dev` since then is not deployed: the V4 redesign, the 2026-11-29 audit fixes, CR-P06-002, the DEF-101/DEF-102 fixes and the DEF-103 rule.
- DEF-101 and DEF-102 were introduced by the V4 commits, so they are not in the deployed version either.

### Findings after round 3

| ID | Severity | Status |
|---|---|---|
| DEF-101 | MAJOR | RESOLVED (round 2) |
| DEF-102 | MINOR | RESOLVED (round 2) |
| DEF-103 | MINOR | **RESOLVED** (round 3, team decision: BR-052 as written) |
| INFO-101 to INFO-105 | INFO | Unchanged |

### Verdict: `PASS_WITH_WARNINGS`

No defect is open. The warnings that remain:
- The real-speech, Firefox, Safari, device, screen-reader and hosted tests are team-reported, with no evidence in the repository.
- The deployed build is older than the code verified here. Production will only match these results once `dev` is merged into `main` and deployed; that remains P08 work, deferred by the team.
- INFO-101 to INFO-105 are open.
- The same AI session did P07.1 to P07.3.

### History (continued)

| Round | Date | Verdict | Open defects |
|---|---|---|---|
| Iteration 2, round 3 | 2026-11-30 | **PASS_WITH_WARNINGS** | none |

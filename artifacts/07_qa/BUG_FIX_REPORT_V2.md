# P07.3 — Bug Fix Report (iteration 2)

**Stage:** P07.3 · **Date:** 2026-11-30 · **Input:** `TEST_ANALYSIS_REPORT_V2.md` round 1 (FAIL) and `test_execution_summary_v2.json`.
**Previous report:** `BUG_FIX_REPORT.md` (iteration 1, DEF-001), kept unchanged as history.

| Defect | Severity | Final status |
|---|---|---|
| DEF-101 | MAJOR | `FIXED_AND_VERIFIED` |
| DEF-102 | MINOR | `FIXED_AND_VERIFIED` |
| DEF-103 | MINOR | `BLOCKED` in round 2; **`FIXED_AND_VERIFIED` in round 3** after the team chose BR-052 as written (see the end of this report) |

Changes in production code:

| File | Change |
|---|---|
| `client/src/voice/speech.js` | +5 / -1 |
| `client/src/pages/OwnerAssistant.jsx` | 1 line replaced, 1 comment line added |

There was no change to dependencies, configuration, schema, API contract, requirements or architecture.

---

## DEF-101 — Spoken assistant answers are cut inside prices and times

### Defect information

| | |
|---|---|
| Summary | With voice replies on, the assistant reads «$ 45.000» as «45.» and «000 pesos», and «8:00 a. m.» as «8:», «00 a.», «m.» |
| Severity | MAJOR |
| Related | US-041 AC-149; P04-ASM-032; spoken hours of US-037 AC-132 |
| Affected | `client/src/voice/speech.js` (`speak`), used by `client/src/pages/OwnerAssistant.jsx` |

### Root cause analysis

- **Observed** (TEST-E2E-110, the fake synthesis records each utterance): «… — Perro — 45.» | «000 pesos — Clínica …».
- **Expected:** «45.000 pesos» spoken as one piece, the rest equal to the displayed text (P04-ASM-032).

**Five whys.**
1. Why two pieces? Because `speak()` builds one utterance per segment.
2. Why is a segment cut there? Because the expression `/[^,.;:!?]+[,.;:!?]?/g` ends a segment at every `.`, `,`, `;`, `:`, `!` or `?`.
3. Why does that matter only for the assistant? Because the segmentation is applied only when the caller passes `onPause`, and only the assistant does (to animate the «speaking» indicator between phrases).
4. Why was it not caught? The segmentation arrived with commit `ea8882d` (2026-11-19), after the P06.4 validation of US-041 (2026-11-09). No test spoke a price through the assistant.
5. **Confirmed root cause:** the pause expression does not distinguish punctuation that ends a phrase from punctuation inside numbers («45.000», «8:00») and abbreviations («a. m.»).

### Correction

The text is split only where a phrase ends:

| After | Split when followed by |
|---|---|
| `,` `;` `:` | a space |
| `.` `!` `?` `…` | a space and the start of a new sentence: a capital letter, a digit, `¿`, `¡`, `«` or `"` |

```js
const PHRASE_BREAK = /(?<=[,;:])\s+|(?<=[.!?…])\s+(?=[\p{Lu}\d¿¡«"])/u;
const segments = onPause ? text.split(PHRASE_BREAK).map((part) => part.trim()).filter(Boolean) : [text];
```

- The pauses between phrases, their lengths (`punctuationPause`) and the reading without `onPause` («Escuchar», US-042) are unchanged.
- Known residue: an abbreviation followed by a capitalized name («Dr. Huesos») still gets a short pause after «Dr.». The words are all spoken; only the rhythm changes.

### Regression and verification

| Test | Before the correction | After |
|---|---|---|
| `TEST-UT-106` (new, `unit/speech.unit.test.js`): an answer with a price and four times is spoken phrase by phrase; «45.000 pesos», «8:00 a. m.», «12:00 p. m.», «2:00 p. m.», «6:00 p. m.» each in one utterance; the utterances joined equal the text | **FAIL** (reproduced: «… 45.» \| «000 pesos …» \| «lunes de 8:» \| «00 a.» \| «m.» …) | PASS |
| `TEST-E2E-110` (browser, from P07.1) | **FAIL** (`p07_iter2_e2e_qa.txt`) | PASS (`p07_iter2_after_fix_e2e_qa.txt`) |
| Other speech tests (UT-101 to UT-105, UT-110 to UT-112, E2E-112 to E2E-115, E2E-120 to E2E-122) | PASS | PASS |

## DEF-102 — The assistant greeting has no example questions

### Defect information

| | |
|---|---|
| Summary | The first message is «Hola, ¿en qué puedo ayudarte? Puedes preguntarme por veterinarias, servicios, precios, horarios o tus citas.», which has no example questions |
| Severity | MINOR |
| Related | US-040 AC-148; UX_SPEC_V3 MSG-AST-GREETING |
| Affected | `client/src/pages/OwnerAssistant.jsx` (`GREETING`) |

### Root cause analysis

**Expected.** AC-148 says the conversation «starts with a short greeting that includes example questions». The wording is fixed by UX_SPEC_V3 MSG-AST-GREETING.

**Confirmed root cause:**
- The constant was replaced by commit `1e70077` (2026-11-19, V4 interface).
- P06.4 had recorded «greeting with examples» as PASS on 2026-11-09.
- UX_SPEC_V4 does not change the greeting text (it only says the automatic greeting needs no extra button), so the approved wording is still the V3 one.

### Correction

`GREETING` is the approved MSG-AST-GREETING text again:

> «Hola, soy el asistente de VetCare. Puedes preguntarme, por ejemplo: «¿Qué veterinarias hay?», «¿Quién ofrece vacunación para gatos?», «¿Cuánto cuesta una consulta?», «¿Cuál es el horario de [veterinaria]?» o «¿Cuándo es mi próxima cita?».»

**Not changed: the spoken greeting** (`SPOKEN_GREETING`, «Hola, ¿en qué puedo ayudarte?»):
- The automatic spoken greeting is a V4 addition that UX_SPEC_V4 acknowledges.
- AC-148 is about the displayed greeting.
- Changing what is spoken was not needed to correct the defect. The team may want the spoken greeting to match the new displayed one; that is recorded, not done.

### Regression and verification

| Test | Before | After |
|---|---|---|
| `TEST-E2E-111` (browser, from P07.1): the first message contains «¿Qué veterinarias hay?» | **FAIL** (`p07_iter2_e2e_qa.txt`) | PASS |
| Project browser suite (includes `/owner/assistant` on desktop and a 390 px mobile width, with a horizontal-overflow check) | PASS | PASS: the longer greeting does not overflow |

## DEF-103 — Provider-name matching: conflict between approved artifacts

| | |
|---|---|
| Severity | MINOR |
| Related | US-037 AC-134; BR-052; ARCHITECTURE_V4 §4 row 4 |
| Affected | `src/modules/assistant/intents.js` (`matchProviders`) |
| Evidence | TEST-AS-018, TEST-AS-019, TEST-AS-040; `TEST_ANALYSIS_REPORT_V2.md` §6 |
| Final status | **`BLOCKED`**: needs a team decision |

**Why it was not corrected.**
- BR-052 («partial match») and ARCHITECTURE_V4 (all distinctive words) give different answers for the same question.
- The code follows a third variant: the most specific match wins, and more words are ignored (`centro`, articles).
- P07.3 may not change requirements or architecture to make a test pass, and must not pick one approved text over the other on its own.

**What was done.**
- No production code changed.
- The three tests were marked `todo` with the reason «DEF-103 … awaiting a team decision» (`{ todo }` in `node:test`): they still run and appear in every report as TODO, but they do not fail the run.
- CI runs this suite (`.github/workflows/ci.yml`). Leaving them as plain failures would have blocked every push for a question that only the team can answer.

**Next step for the team.** Choose one rule, then align BR-052 and ARCHITECTURE_V4 §4 (and the code, if needed). Remove `todo` from the three tests and adjust them to the decision. The options:
- (a) BR-052 as written: every partial match is listed;
- (b) ARCHITECTURE_V4 as written: the token rule, several matches listed;
- (c) the current code: the most specific match wins, with the extra ignored words.

## Commands executed after the corrections and actual results

| Command | Result | Evidence |
|---|---|---|
| `node --test "artifacts/07_qa/test_suites/**/*.test.js"` | **241 tests: 238 pass, 0 fail, 0 skipped, 3 todo** | `evidence/p07_iter2_after_fix_qa_suite_run.tap` |
| `node --test "tests/*.test.js"` | **321 / 321 pass** | `evidence/p07_iter2_after_fix_existing_suite_run.txt` |
| QA browser suite (`--config artifacts/07_qa/test_suites/e2e/playwright.qa.config.js`) | **22 / 22 pass** | `evidence/p07_iter2_after_fix_e2e_qa.txt` |
| Project browser suite (`npx playwright test`, ports 3301/5181) | **14 / 14 pass** | `evidence/p07_iter2_after_fix_e2e_existing.txt` |
| Coverage, both node suites, `src/**` | 562 tests, 559 pass, 0 fail, 3 todo; **99.16 % line, 95.48 % branch, 97.90 % function** | `evidence/p07_iter2_after_fix_coverage_combined.txt` |
| `npm run build` | exit 0 | `evidence/p07_iter2_after_fix_client_build.txt` |

**Notes on these runs.**
- The coverage of `src/**` is unchanged because both corrections are in the client.
- After each run of the project browser suite, the P06 screenshots it rewrites were restored with `git checkout` (INFO-101).
- No test schema remained in the throwaway database.

**Remaining limitations.**
- **Real speech:** the corrections were verified with the deterministic speech fakes and in Node, not with a real voice. Listening to an assistant answer with a price on a real device remains a P08 check.
- **Same session:** no separate human review was made.

## Handoff

Back to P07.2 for the round-2 reassessment (`TEST_ANALYSIS_REPORT_V2.md` §11). DEF-103 remains open until the team decides.

---

## Round 3 — DEF-103 resolved after the team decision (2026-11-30)

**Decision.** On 2026-11-30 the team chose option (a): **BR-052 as written**. A provider is identified by a partial match on its public name, and every provider that matches is listed (up to 5) so the owner chooses. BR-052, AC-134 and EDGE-042 are unchanged; ARCHITECTURE_V4 §4 row 4 and the code were aligned to them.

| | |
|---|---|
| Final status | **`FIXED_AND_VERIFIED`** |
| Production code | `src/modules/assistant/intents.js`: `matchProviders` and the list of generic name words |
| Architecture | ARCHITECTURE_V4 §4 row 4 reworded; change log entry of 2026-11-30 |

**The rule now in the code.**
- A provider matches when its whole normalized name appears in the question as whole words, **or** when at least one distinctive word of its name appears as a word of the question.
- A distinctive word has 3 or more letters and is not a generic word. Generic words: `clinica`, `veterinaria`, `veterinario`, `vet`, `doctor`, `doctora`, and the function words `del`, `los`, `las`, `con`, `por`, `para`, `una`, `unos`, `unas`.
- Every match is returned. The "most specific name wins" scoring was removed, and `centro` is no longer ignored.
- `doctor`/`doctora` were added because, under a partial match, a question such as «¿Dónde queda el doctor Pérez?» would otherwise list every provider whose name starts with «Doctor».

**Consequence the team accepted with option (a).** When one provider's name contains another's («Clínica Patitas» and «Clínica Patitas Norte»), any question naming either one lists both, and the owner picks from the list. A direct single answer for those two is no longer possible.

**Tests changed.**
- `tests/assistant.test.js`: the BR-052 test now expects `several_matches` for «patitas norte» and «Clínica Patitas». It adds cases for one distinctive word («Huesos»), «Centro», and generic words that never match.
- QA suite: `todo` removed from TEST-AS-018, TEST-AS-019 and TEST-AS-040. TEST-AS-019 now also checks the two listed rows.
- TEST-AS-013 and TEST-AS-015 asked for a single-provider answer about «Clínica Patitas», which the decided rule no longer gives. They now ask about «Clínica Centro», which got hours (Monday 8–12, Tuesday 14–18) and a full public profile in the test world. What they check (AC-132, AC-133) is unchanged.

**Commands and results (round 3).** Throwaway PostgreSQL 18 on port 54330.

| Command | Result | Evidence |
|---|---|---|
| `node --test "artifacts/07_qa/test_suites/**/*.test.js"` | **241 / 241 pass, 0 todo** | `evidence/p07_iter2_round3_qa_suite_run.tap` |
| `npm test` | **321 / 321 pass** | `evidence/p07_iter2_round3_existing_suite_run.txt` |
| Coverage, both node suites, `src/**` | 562 / 562 pass; **99.16 % line, 95.38 % branch, 97.87 % function** | `evidence/p07_iter2_round3_coverage_combined.txt` |

The browser suites were not re-run in round 3. The change is server-only, in the assistant's question classification, and no browser test asks about a provider by name. The client did not change since round 2 (22/22 and 14/14).

## Handoff (round 3)

Back to P07.2 (`TEST_ANALYSIS_REPORT_V2.md` §12). No defect remains open.

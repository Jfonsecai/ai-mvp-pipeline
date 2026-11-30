# US-036 to US-041 Implementation Validation Report — VetCare Assistant

## 8.1 Metadata

| Field | Value |
|---|---|
| Prompt | `P06.4_US_validation.md` (quick validation, deadline 2026-11-10) |
| HUs | US-036, US-037, US-038, US-039, US-040, US-041 (SPRINT-002) |
| Validation date | 2026-11-09 |
| Log | `US-036_TO_US-041_IMPLEMENTATION_LOG.md` |
| Commit validated | `e35b3f6` (+ F-01 fix in this validation's follow-up commit) |
| **Final status** | **PASS_WITH_WARNINGS** for each of the six stories |

## 8.2 Executive Summary

Every acceptance criterion from AC-124 to AC-154 and AC-160 has evidence: 10 unit tests on the rules and templates, 6 PostgreSQL tests of the endpoint, and a 12-step browser walk-through with simulated speech recognition and synthesis. One low wording defect was found (F-01) and fixed. Warnings: real speech on devices is not evidenced yet; AC-153 is verified by inspection only.

## 8.3 Scope and Limitations

Inspected: `src/modules/assistant/*`, read functions added to provider and catalog modules, the appointment-history fix, `OwnerAssistant.jsx`, `App.jsx`, styles, tests and evidence. Re-run: `npm test` (205/205) with PostgreSQL 16. No microphone or real voices in the sandbox.

## 8.4 Acceptance Criteria Validation Matrix

| Story | AC | Result | Evidence / note |
|---|---|---|---|
| US-036 | AC-124, AC-125, AC-126, AC-127, AC-128, AC-129 | PASS | Browser rows 1, 2, 5, 11; DB tests 5, 6; code: no state on the server, conversation only in React state |
| US-037 | AC-130, AC-131, AC-132, AC-133, AC-134, AC-135, AC-160 | PASS | DB tests 1, 2; unit tests 2, 6, 7; browser row 7 |
| US-038 | AC-136, AC-137, AC-138, AC-139, AC-140 | PASS | DB test 3; unit test 8; browser row 2 |
| US-039 | AC-141, AC-142, AC-143, AC-144 | PASS | DB test 4 (cancelled, past and other owner excluded); unit test 9; browser row 6 |
| US-040 | AC-145, AC-146, AC-147, AC-148 | PASS | Unit tests 1, 4; DB test 5; browser rows 1, 9, 10 |
| US-041 | AC-149, AC-150, AC-151, AC-152, AC-154 | PASS | Browser rows 3, 4, 9, 12; captured utterance `lang: es-CO`, prices as pesos |
| US-041 | AC-153 | PASS (inspection) | `ask()` calls `stopSpeaking()` before sending; not exercised in the browser script |

## 8.5 Business Rules, Edge Cases, Dependencies

BR-045 verified by the unchanged appointment count; BR-047 order and limit by unit and DB tests; BR-048 by DB test 4; BR-049 by the remembered *"Voz desactivada"* after leaving and returning; BR-052 including the most-specific-name rule; BR-054 by DB test 1. DEP-019, DEP-020, DEP-021 satisfied. CR-028 (read-only) and CR-030 (Spanish text only in `AssistantAnswer`) hold.

## 8.6 Test Results

`npm test` 205/205; QA suite 143/143; assistant tests 16/16 (+1 assertion for F-01); browser 12/12.

## 8.7 Conformance

ARCHITECTURE_V4 v4.1 and UX_SPEC_V3 v3.1 respected; the endpoint matches `API_SPEC_V2` (`AssistantAnswer`). DEV-I2-003 (zero-provider sentence) is an addition outside the UX table, acceptable.

## 8.8 Security, Integrity, Regression

Owner-only; same-origin rule; input limits; no body logging. The appointment-history fix (CR-029) restores correct behavior for future removals; its regression test is due with US-007/US-012 (tracked).

## 8.9 Findings Register

| ID | Severity | Description | Status |
|---|---|---|---|
| F-01 | LOW | When the BR-053 retry produced the results, the offerings sentence repeated the species ("…«alimento para gato adulto» para gatos"). | FIXED (suffix omitted when `retried`; unit assertion added) |
| F-02 | LOW | AC-153 verified only by code inspection. | OPEN (acceptable) |
| F-03 | LOW | Real-device voice question and spoken answer not evidenced. | OPEN — P08 |
| F-04 | INFO | Regression test for history with removed pet/service pending (US-007/US-012). | OPEN |

## 8.10 Log Consistency

The log matches the code; §5.3 and §5.4 record the defects found during implementation.

## 8.11–8.12 Readiness and Final Status

**PASS_WITH_WARNINGS** for US-036, US-037, US-038, US-039, US-040 and US-041. The P0 voice scope (US-035, US-036, US-038, US-040, US-041) is complete; P1 pet management (US-004 to US-007) can start.

## 8.13 Retest Guidance

After deployment: on Chrome desktop and Android, ask one question by voice and listen to the answer; record the question, the displayed answer and whether it was read aloud in Spanish.

## 8.14 Addendum (2026-11-29) — US-038 and search by provider name

From commit `ea8882d` (2026-11-19) until 2026-11-29, the assistant's offering answers did not match provider names, while the typed search did. That broke the «same matching» part of BR-042 and FR-045. CR-P06-002 made the shared search always match the provider name.

Evidence: `tests/search-provider-name.database.test.js`. «¿Qué servicios ofrece Clínica Patitas?» returns an `offerings` answer with that clinic's two services. With the previous code, this test fails.

Known limit, recorded and not changed: the assistant removes periods before searching, so «¿Qué servicios ofrece Dr. Huesos?» searches «Dr Huesos» and finds nothing (`US-016_IMPLEMENTATION_VALIDATION_V2.md`, W-01). The status of this report does not change.

## 8.15 Addendum (2026-11-30) — findings of P07 (iteration 2)

P07 tested these stories in a browser with the speech APIs simulated (`artifacts/07_qa/TEST_ANALYSIS_REPORT_V2.md`). It found two regressions introduced after this validation, both corrected in P07.3 (`artifacts/07_qa/BUG_FIX_REPORT_V2.md`):
- **DEF-101 (US-041, AC-149, MAJOR):** since commit `ea8882d` (2026-11-19), spoken answers were cut inside prices and times («45.» + «000 pesos»). Corrected in `client/src/voice/speech.js`. Regression tests TEST-UT-106 and TEST-E2E-110.
- **DEF-102 (US-040, AC-148, MINOR):** since commit `1e70077` (2026-11-19), the greeting had no example questions. The UX_SPEC_V3 text was restored in `OwnerAssistant.jsx`. Regression test TEST-E2E-111.

Still open:
- **DEF-103 (US-037, AC-134, MINOR):** the «most specific name wins» rule of this implementation, and the extra ignored words (`centro`, articles), are not in ARCHITECTURE_V4. ARCHITECTURE_V4 itself differs from BR-052. A team decision is pending.

The status of this report does not change.

## 8.16 Addendum (2026-11-30) — DEF-103 decided: provider names follow BR-052

The team chose BR-052 as written. P07.3 round 3 changed `matchProviders` in `src/modules/assistant/intents.js`:
- **Matching.** Every provider whose whole name, or at least one distinctive name word, appears in the question is a match. With several matches the assistant lists them (AC-134).
- **Removed.** The «most specific name wins» rule of this implementation is gone, and `centro` is no longer ignored.
- **Generic words.** `doctor` and `doctora` were added to the generic words.
- **Docs.** ARCHITECTURE_V4 §4 row 4 was reworded and §19.5 added.
- **Behavior change for US-037.** With «Clínica Patitas» and «Clínica Patitas Norte», a question naming either one now lists both.
- **Tests.** `tests/assistant.test.js` was updated. The QA suite passes 241/241 and the project suite 321/321 (`artifacts/07_qa/BUG_FIX_REPORT_V2.md`, round 3).

The status of this report does not change.

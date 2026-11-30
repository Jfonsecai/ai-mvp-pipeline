# US-042 Implementation Validation

## 1. Metadata

| Field | Value |
|---|---|
| Phase / prompt | P06 — Implementation / `P06.4_US_validation.md` v1.0 |
| Validation date | 2026-11-29 |
| HU | US-042 — Listen to a provider's profile or an appointment |
| Backlog source | `artifacts/03_planning/product_backlog_priori_v3.json` v3.2 (CONDITIONAL) |
| Implementation log | `artifacts/06_implementation/increments/US-042_IMPLEMENTATION_LOG.md` (retroactive) |
| Requirements / criteria | FR-050, NFR-006, NFR-008 · AC-155, AC-156, AC-157, AC-158 |
| Rules / edge cases / dependencies | BR-049, BR-051 · EDGE-043 · DEP-001, DEP-022 |
| Foundation validation | PASS_WITH_WARNINGS |
| Implementation status (P06.3) | READY_WITH_LIMITATIONS |
| **Final validation status** | **PASS_WITH_WARNINGS** |

## 2. Executive Summary

The four criteria pass in a browser walk-through on an isolated stack, with `speechSynthesis.speak` and `cancel` intercepted to record the exact text, language and stop calls, and with the API removed to check the fallback. No defect was found and no code was changed. Warnings: the spoken wording differs from the UX template and reads abbreviations and the phone number literally (F-01, F-02); there is no automated test (F-03); the story was built while still CONDITIONAL in the backlog (F-04); real audio on a device was not heard (F-05).

## 3. Validation Scope and Limitations

HU-level validation, not P07. **Executed:** browser checks on `/owner/providers/:id` and `/owner/appointments` (isolated API :3300, Vite :5180, throwaway schema), regression suite and build. **Not executed:** listening to real audio (the speak calls were intercepted, so the content and language were verified, not the voice quality); Android/Safari; screen-reader interaction with the toggle.

## 4. Acceptance Criteria Validation Matrix

| Criterion | Expected behavior | Implementation evidence | Verification | Result | Evidence | Findings |
|---|---|---|---|---|---|---|
| AC-155 | On a provider's profile, «Escuchar» reads in Spanish the name, type, address (if any), phone and number of offerings | `profileSpeech`, `ListenButton` | Browser, intercepted `speak` | PASS | Text: «Proveedor Clínica Prueba. Clínica veterinaria. Dirección: Calle 5 numeral 10-20. Teléfono: 3001234567. Tiene 2 ofertas publicadas.», `lang` `es-CO`; the page shows «Servicios (1)» and «Productos (1)». | F-01, F-02 |
| AC-156 | On an appointment, «Escuchar» reads date, time, service, provider, pet, modality and status | `appointmentSpeech` | Browser | PASS | Scheduled card: «Cita programada. Fecha: jue, 3 dic 2026. Hora: 10:00 a. m. a 11:00 a. m.. Servicio: Consulta general. Proveedor: Clínica Prueba. Mascota: Rocky. Modalidad: En la clínica.»; a cancelled card says «Cita cancelada…». | F-01 |
| AC-157 | Stop or leaving the screen stops the reading | Toggle; unmount cleanup | Browser | PASS | While reading the label is «Detener» and `aria-pressed="true"`; clicking it calls `cancel()` and restores «Escuchar». Leaving through the app navigation during a reading called `cancel()` on both screens. | — |
| AC-158 | Without voice output, the «Escuchar» control is not shown | `synthesisSupported()` guard | Browser with `speechSynthesis` and `SpeechSynthesisUtterance` removed, screens re-rendered | PASS | 0 «Escuchar» buttons on «Mis citas» (3 cards) and on the profile; the rest of each page renders. | — |

## 5. Business Rules, Edge Cases, and Dependencies

| Item | Expected | Evidence | Result |
|---|---|---|---|
| BR-049 | Stop ends only the current reading; a new one replaces the previous | Browser: «Detener» stopped only that card and the next card could be read. Code inspection: one active card via `readingId`, and `speak` cancels any utterance in progress (starting a second card while the first is still reading was not exercised) | PASS |
| BR-051 | Text always shown with spoken output | Every spoken item is displayed on the card or profile | PASS |
| EDGE-043 / NFR-006 | No voice controls without support | AC-158 | PASS |
| NFR-008 | Spanish (Colombia) | `lang: es-CO` on every utterance | PASS |
| DEP-001 / DEP-022 | Signed-in owner; US-041, US-018, US-021 available | Pages and voice helpers present and validated | Satisfied |

## 6. Test and Verification Results

| Check | Command / procedure | Result | Notes |
|---|---|---|---|
| Regression suite | `npm test` with a throwaway PostgreSQL 18 | PASSED | 307/307 (includes the pets tests added the same day) |
| Client build | `npm run build` | PASSED | — |
| Browser walk-through | DOM-driven, `speak`/`cancel` intercepted | PASSED | §4 |
| Automated tests for US-042 | — | NOT_RUN | None exist (F-03) |
| Real audio on a device | — | NOT_RUN | F-05 |

## 7. Architecture, UX, and Integration Conformance

Architecture: conforms to COMP-014 / ADR-022 (synthesis only in the browser; no request carries audio or the summary). UX: the button and its states match COMP-UX-027 (V4 renders it as a secondary button; the spec says tertiary — cosmetic). The spoken text follows a «Campo: valor» pattern instead of the SCR-UX-005/SCR-UX-007 sentence templates; the content is the same (F-02).

## 8. Security, Data Integrity, and Regression Findings

No data leaves the browser for this feature. The shared `toSpeech` change (`#` → «numeral») also affects the assistant's spoken answers; no test covers `toSpeech` (client helper), so that effect was checked only by reading the code (it changes pronunciation, not the displayed text). No regression found in the suite.

## 9. Findings Register

| ID | Severity | Title | Evidence | Action | Status |
|---|---|---|---|---|---|
| F-01 | LOW (warning) | Literal reading of formats | «jue», «dic», «a. m..» (double period), phone read as one number | Speak full weekday/month names, «de la mañana», and group the phone digits | Open |
| F-02 | LOW (warning) | Wording differs from the UX templates | §4 texts vs. SCR-UX-005/SCR-UX-007 templates | Align the text or record the V4 wording in the UX spec | Open |
| F-03 | LOW (warning) | No automated test | No test references `ListenButton` or the summary builders | Export the builders and unit-test them; E2E with a stubbed `speechSynthesis` | Open |
| F-04 | INFO | Built while CONDITIONAL | Backlog v3.2: CONDITIONAL, `sprint: null` | Team records the scope decision in the backlog | Open |
| F-05 | INFO (warning) | Real audio unverified | Speak calls intercepted | Listen on Chrome desktop and Android in P07/P08 | Open |
| F-06 | INFO | Toggle accessibility | `aria-pressed` plus a changing label («Escuchar»/«Detener») can be announced twice | Keep one of the two signals; check with a screen reader | Open |

No mandatory correction.

## 10. Implementation Log Consistency

The retroactive log matches the repository (files, behavior and the absence of tests). Status READY_WITH_LIMITATIONS is consistent.

## 11. Readiness Decision

US-042 can be considered validated with warnings: all four criteria pass, rules hold, no defect. Whether it counts as delivered scope depends on the team's decision on its CONDITIONAL status (F-04).

## 12. Final Status

**PASS_WITH_WARNINGS**

## 13. Corrective Actions and Retest Guidance

None mandatory. After changing a summary, retest by intercepting `speechSynthesis.speak` on both screens and comparing the text with §4.

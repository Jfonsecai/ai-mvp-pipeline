# US-042 Implementation Log

## 1. Metadata and Traceability

| Field | Value |
|---|---|
| Phase / prompt | P06 — Implementation / `P06.3_US_implementation.md` v1.0 (**retroactive record**, see §1.1) |
| Execution date | Code: 2026-11-09 (commit `986fd4a`, David Guerrero); cards reworked 2026-11-19 (`1e70077`, `ea8882d`). This log: 2026-11-29 |
| HU | US-042 — Listen to a provider's profile or an appointment |
| Epic | EPIC-009 |
| Backlog source | `artifacts/03_planning/product_backlog_priori_v3.json` v3.2 (item `US-042`) |
| Backlog status | **CONDITIONAL** (`iteration_2_status: CONDITIONAL`, P3, no sprint, RELEASE-002, 2 story points, developer Jhonier) |
| Requirements | FR-050, NFR-006, NFR-008 |
| Acceptance criteria | AC-155, AC-156, AC-157, AC-158 |
| Business rules | BR-049, BR-051 |
| Edge cases | EDGE-043 |
| Backlog dependencies | DEP-001, DEP-022 (spoken answers US-041, profile US-018, appointments US-021) |
| Architecture | `ARCHITECTURE_V4.md` COMP-014 Voice I/O (browser Web Speech API only, ADR-022; no audio reaches VetCare) |
| UX | `UX_SPEC_V3.md` COMP-UX-027 Listen Button; SCR-UX-005 and SCR-UX-007 «Escuchar» texts; `UX_SPEC_V4.md` (visual layer) |
| Foundation validation | PASS_WITH_WARNINGS |
| Implementation status | **READY_WITH_LIMITATIONS** |

### 1.1 Why this log is retroactive

US-042 was implemented on 2026-11-09 (commit `986fd4a`) without a P06.3 log or an index row. The loose-ends audit of 2026-11-29 found the gap; this log was reconstructed that day from the commit and the current repository. It claims no check from implementation time.

**Input conflicts recorded.**

1. The backlog keeps US-042 as **CONDITIONAL** with no sprint: it was optional in iteration 2 «if capacity remains» (TD-30). It was nevertheless built. Whether it counts as delivered scope is a team decision; the backlog was not changed here.
2. P06.3 §2 names iteration-1 artifacts; the iteration-2 versions were used.

## 2. Story Summary and Scope

**In scope.** An «Escuchar» button that reads aloud, in Spanish (`es-CO`), a summary of the provider's public profile (SCR-UX-005) and of each appointment card in «Mis citas» (SCR-UX-007); while reading, the button turns into «Detener»; leaving the screen stops the reading; without voice output support the button is not rendered.

**Excluded.** Voice input and the assistant's spoken answers (US-035, US-041: reused, not changed except the shared `toSpeech` helper); provider-side screens (the story is for pet owners).

## 3. Readiness Assessment

Could proceed: DEP-022's prerequisites existed (`speak`/`stopSpeaking`/`synthesisSupported` from US-041; the profile page US-018; the appointments page US-021). The CONDITIONAL status is a planning matter, not a technical blocker.

## 4. Technical Implementation Plan (reconstructed)

1. A reusable `ListenButton` on top of COMP-014.
2. Summary builders on the two screens, from data already displayed.
3. One reading at a time on the appointments list (controlled active card).

## 5. Implemented Changes

| File | Change | Criteria |
|---|---|---|
| `client/src/voice/ListenButton.jsx` (new) | Renders nothing when `synthesisSupported()` is false; toggles «Escuchar» / «Detener» (`aria-pressed`); calls `speak(toSpeech(text))`; stops on click and on unmount (`useEffect` cleanup → `stopSpeaking`) | AC-155..AC-158 |
| `client/src/voice/speech.js` | `toSpeech` also reads `#` as «numeral» (addresses such as «Calle 5 # 10-20»); shared with the assistant | AC-155 |
| `client/src/pages/ProviderPublicProfile.jsx` | `profileSpeech`: name, provider type, address and phone when present, number of published offerings; button in the header | AC-155 |
| `client/src/pages/OwnerAppointments.jsx` | `appointmentSpeech`: status, date, time range, service, provider, pet, modality; one button per card; `readingId` keeps a single active card | AC-156, AC-157 |
| `client/src/design-system/global.css` (later `identity.css`) | Button style | — |

## 6. Acceptance Criteria Coverage

| Criterion | State | Note |
|---|---|---|
| AC-155 | IMPLEMENTED | Profile summary. |
| AC-156 | IMPLEMENTED | Appointment summary (all seven items). |
| AC-157 | IMPLEMENTED | «Detener» and unmount cleanup. |
| AC-158 | IMPLEMENTED | Button not rendered without `speechSynthesis` / `SpeechSynthesisUtterance`. |

## 7. Business Rules, Edge Cases, and Dependencies

| Item | Treatment |
|---|---|
| BR-049 | Stopping ends only the current reading; starting another one cancels the previous (`speak` cancels any utterance in progress). The mute preference applies to the assistant's automatic replies; «Escuchar» is an explicit request. |
| BR-051 | The summary repeats data already shown as text on the screen. |
| EDGE-043 / NFR-006 | No control without voice output. |
| NFR-008 | Utterances use `es-CO`, falling back to another Spanish voice (P05-ASM-021). |
| DEP-001 / DEP-022 | Satisfied. |

## 8. Tests and Verification Results

No automated test was added (the client has no component tests). On 2026-11-29: full suite 301/301 with a database and `npm run build` PASSED; the P06.4 browser checks are in the validation report.

## 9. Repository Changes

Commit `986fd4a` (5 files, +70/−5). No server, contract or schema change.

## 10. Architecture Conformance and Deviations

Conforms to COMP-014/ADR-022: synthesis runs in the browser and nothing is sent to the API. No deviation.

## 11. Assumptions, Risks, and Outstanding Work

| Item | Kind | Next action |
|---|---|---|
| Built while CONDITIONAL, no sprint | Planning / traceability | Team records the decision in the backlog. |
| No automated tests; real speech not heard on a device | Unverified behavior | P07 / P08 device check. |
| Summary wording differs from the UX template | UX | See validation F-02. |

## 12. Final Implementation Status

**READY_WITH_LIMITATIONS** — complete; limited by the missing automation and the planning status.

## 13. Handoff to P06.4

Verify the four criteria in a browser: the exact text passed to `speechSynthesis.speak` on both screens and its language, the Detener toggle, cancellation when leaving the screen, and the absence of the button when the API is missing.

## 14. Addendum (2026-11-29, after P06.4)

P06.4 (`US-042_IMPLEMENTATION_VALIDATION.md`): **PASS_WITH_WARNINGS**; no code change.

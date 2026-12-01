# US-046 — Implementation validation

## 1. Metadata

| Field | Value |
|---|---|
| Phase | P06 — Implementation validation |
| Date | 2026-12-01 |
| HU | US-046 — Check a photo of my pet for something visible |
| Criteria | AC-177 to AC-183 |
| Implementation log | `artifacts/06_implementation/increments/US-046_IMPLEMENTATION_LOG.md` |
| **Validation status** | **PASS_WITH_WARNINGS** |

**Important limitation:** deterministic score-group tests verify the decision mapping, not the general model's reliability on real photos. The feature is not clinically validated and must not be presented as a diagnostic.

## 2. Acceptance criteria

| Criterion | Expected behavior | Evidence | Result |
|---|---|---|---|
| AC-177 | A pet-owner photo leads to exactly one of the two allowed indications. | The recognizer exposes only `visible`, `nothing_visible`, or `unclear`; deterministic tests cover visible and nothing-visible outcomes. | PASS_WITH_WARNINGS |
| AC-178 | Every indication has the exact notice and a veterinarian-search link. | The result card uses the exact BR-058 notice and links to `/owner/home?q=consulta`. | PASS_WITH_WARNINGS |
| AC-179 | No diagnosis, condition, cause, severity, treatment, medicine, dose, or assurance that care is unnecessary. | The model returns only a status; the page maps it to the fixed UX messages and never displays prompts or scores. | PASS |
| AC-180 | The nothing-visible message advises consulting a veterinarian if changes are noticed or the pet seems unwell. | The exact `MSG-CHECK-NOTHING` text is used. | PASS |
| AC-181 | Unclear or low-confidence photos show no indication and ask for a clearer photo, with notice and veterinarian link. | A dominant unclear group or below-threshold result returns only `unclear`; deterministic tests cover both paths. The result card includes the unclear message, notice, and actions. | PASS_WITH_WARNINGS |
| AC-182 | The feature is not offered to providers or visitors. | Browser smoke with mocked sessions: provider route redirects to the unavailable-account page; visitor route redirects to sign-in. Entry is only in the owner pets page. | PASS |
| AC-183 | Photo is not stored or sent to the platform. | The page passes the selected file only to the client-side recognizer; no API call or persistent storage is added. Preview object URL is revoked when cleared/unmounted. | PASS |

## 3. Verification

| Check | Result | Evidence |
|---|---|---|
| Full suite | PASSED WITH SKIPS | `npm test`; 405 tests, 275 passed, 0 failed, 130 skipped due to missing `TEST_DATABASE_URL`. |
| Focused photo tests | PASSED | `node --test tests/photo-search.test.js`; 15 passed, 0 failed. |
| Production build | PASSED WITH WARNING | `npm run build`; 85 modules transformed. Existing lazy model chunk warning (>500 kB) and large ONNX WASM asset remain. |
| Browser route/capability smoke | PARTIAL | Owner entry/navigation and role restrictions passed. Unsupported state hid the entry and displayed the specified unavailable message/back link. Full result interaction was not exercised. |
| Keyboard / screen-reader checks | NOT RUN | Required follow-up before final sign-off. |
| Real-photo inference / mobile performance | NOT RUN | Required P07 sampling; no clinical accuracy or speed claim is made. |

## 4. Readiness decision

**PASS_WITH_WARNINGS.** Implementation and deterministic decision tests are present. Complete a browser/accessibility pass and evaluate supported-device first-load behavior with a small real-photo sample. The user-facing text must remain exactly within the approved non-diagnostic messages.

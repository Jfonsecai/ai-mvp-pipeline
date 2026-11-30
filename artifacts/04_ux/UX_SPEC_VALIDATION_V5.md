# UX Specification Validation Report — Iteration 3 Delta

## 7.1 Metadata

| Field | Value |
|---|---|
| Validator | P04 UX Validator (prompt v2.0), report 5.0 |
| Artifact validated | `UX_SPEC_V5.md` v5.0 (delta over V4, V3 and V2) |
| Validation date | 2026-11-30 |
| Inputs inspected | `REQUIREMENTS_V5.md` (text of AC-161 to AC-183, BR-055 to BR-060, EDGE-048 to EDGE-056); `PRIORITIZATION_V4.md` v4.4; `UX_SPEC_V2.md` (ordering screens SCR-UX-015 to -017, COMP-UX-020, FLOW-UX-015 to -018), `UX_SPEC_V3.md`, `UX_SPEC_V4.md`; `client/src/design-system/tokens.css` and `identity.css`; the current client screens |
| **Decision** | **PASS_WITH_WARNINGS** |

**Method.** These checks were scripted:
- every token referenced in V5 is defined in `tokens.css` or `identity.css`: 17 tokens, all defined;
- every COMP-UX and SCR-UX ID referenced exists in V2 to V5;
- every acceptance criterion from AC-161 to AC-183 is cited;
- MSG-CHECK-NOTICE is identical to the notice text of BR-058;
- no visible-issue message contains medical vocabulary.

Each photo-story acceptance criterion was also read against the screen text that implements it.

**Corrections found during this validation and applied before this report:**
- AC-172 (privacy of the photo search) was not cited. Privacy statements were added to SCR-UX-004 and FLOW-UX-029.
- A new FLOW-UX-032 duplicated the existing V2 ordering flows. It was replaced by references to FLOW-UX-015 to -018.

**Independence notice:** the same AI produced and validated the specification.

## 7.2 Executive Summary

The delta is complete for the 11 committed stories:
- **Photo stories:** they get a full specification:
  - one shared photo button and preview;
  - the search integration, mirroring the V3 voice pattern;
  - the breed helper in the two registration forms;
  - a new, deliberately sober visible-issue screen.
- **Ordering stories:** they reuse the never-rendered V2 design, adapted to the V4 visual layer and to a five-item navigation.
- **Medical limits:** they are reproduced word for word, and the screen allows no other text.
- **Design system:** no new token, color or font.

**Warnings (none blocking):**
- the V2 → V4 visual mapping for the ordering screens is described generically (P04-VAL-101);
- *"Buscar un veterinario"* depends on offerings named *"consulta"* existing (P04-VAL-102);
- five navigation items on a 390 px bottom bar is unverified (P04-VAL-103).

## 7.3 Criterion Results

| Criterion | Result | Severity | Evidence / notes |
|---|---|---|---|
| Input integrity and upstream consistency | PASS | — | All inputs available; no contradiction found between the screen texts and AC-161 to AC-183 |
| Structural completeness | PASS | — | All sections of the P04 structure present as a delta (§1 to §13); earlier specs explicitly kept in force |
| Scope control | PASS | — | Only the 11 committed stories. One extra, the photo tip, is labeled PROPOSAL (P04-PROP-010). The visible-issue check is not added to the navigation (P04-ASM-041) |
| UX objectives and principles | PASS | — | Derived from FR-051 to FR-055, NFR-009, NFR-010 and BR-056 to BR-059 |
| Visual direction | PASS | — | V4 unchanged; no new color or font |
| Design tokens | PASS | — | 17 tokens referenced, all defined (scripted); no new token |
| Shared component library | PASS | — | COMP-UX-028 to -030 complete (purpose, anatomy, behavior, states, accessibility, tokens) |
| Information architecture and navigation | WARN | LOW | Access boundaries explicit (owner only; add, not edit). Five-item bottom bar is an assumption (P04-VAL-103) |
| Screen specifications | PASS | — | SCR-UX-004, -002, -020, -019, -022 specified with sequences, messages and states |
| Ordering reuse | WARN | LOW | V2 screens reused; the token mapping to the V4 classes is generic (P04-VAL-101) |
| User flows | PASS | — | FLOW-UX-029 to -031 with main path, alternatives and errors; ordering uses V2 FLOW-UX-015 to -018 |
| Acceptance-criteria traceability | PASS | — | AC-161 to AC-183 all cited and consistent (see the table below) |
| Medical-content safety | PASS | — | Notice equals BR-058; no medical words; neutral style for both indications (P04-ASM-043); only listed texts allowed |
| Accessibility | PASS | — | Labeled buttons, `aria-live` for analyzing and results, image alternative, 14 px minimum, control height |
| No premature technical design | PASS | — | No API, schema or code. The recognition contract states what the client needs, not how it is built |

### Acceptance criteria checked one by one (photo stories)

| AC | Where | Consistent |
|---|---|---|
| AC-161 to AC-166 | §8.2, FLOW-UX-030 (preview and analyzing; fill and helper; edit; not recognized / other species; species first; unavailable; only text saved) | Yes |
| AC-167 to AC-172 | §8.1, FLOW-UX-029 (arena; edit; not recognized; unavailable; cancel; privacy) | Yes, after the AC-172 correction |
| AC-173 to AC-176 | §8.1 B.2, FLOW-UX-029 (dog food, cat food, dog treats, unclear species) | Yes |
| AC-177 to AC-183 | §8.4, §8.5, COMP-UX-030, FLOW-UX-031 (one indication; notice and link; forbidden content; "nothing visible" advice; unclear photo; owners only; privacy) | Yes |

## 7.4 Findings

| ID | Severity | Location | Finding | Recommendation |
|---|---|---|---|---|
| P04-VAL-101 | LOW | §8.6 | The ordering screens are V2 designs whose V2 tokens were restyled by V4. The delta says to use "the V4 class of the equivalent component" without listing them | P06: build the ordering screens with the existing V4 card, button, badge and dialog classes; the reviewer checks them against the V4 screens |
| P04-VAL-102 | LOW | §8.4 B.3, P04-ASM-040 | *"Buscar un veterinario"* searches *"consulta"*. With no offering named like that, the owner lands on an empty result | Acceptable, because the V2 no-results state offers typing. Optionally, the team may choose another text |
| P04-VAL-103 | LOW | §6.2, P04-ASM-042 | Five items in the owner and provider mobile bottom bars at 390 px are unverified | P07: add the 390 px check of the browser suite with the ordering switches on |
| P04-VAL-104 | INFO | §8.1 B.2 | The photo search runs as soon as the text is filled. BR-056 says a result "is shown before it is used". The text is shown in the box and in the result line at the same moment it is searched, which matches AC-167 and the voice precedent (AC-115, AC-117) | None |

No HIGH or MEDIUM finding.

## 7.5 Coverage Summary

| Item | Coverage |
|---|---|
| FR-051 to FR-055, NFR-009, NFR-010 | Covered by screens, flows and components |
| FR-032 to FR-038 | Covered by the V2 screens and flows, now rendered |
| US-027 to US-033 and US-043 to US-046 | All 11 committed stories traced to screens (§11) |

## 7.6 Visual-System Assessment

- **Consistency:** consistent with V4. The photo button reuses the voice button style; the result card uses the V4 card and mint surface.
- **New values:** no raw color or new token. The only sizes stated outside tokens are 64 px for the thumbnail in the search bar and about a third of the card width on SCR-UX-022, both layout dimensions of an image.

## 7.7 Required Corrections and Recommendations

No correction is required before P05. Recommendations: P04-VAL-101 to -103, for P06 and P07.

## 7.8 Readiness for P05

**Ready.** P05 receives a clear recognition contract (§12), covering:
- per use, either a result or "not recognized";
- the categories and texts of BR-055;
- the breed lists;
- the two indications and the "unclear" state.

P05 also receives the decisions it must make: the threshold and the indication choice. Nothing about the photo goes to the API.

## 7.9 Final Recommendation

**PASS_WITH_WARNINGS.** P05 can proceed as a delta for the photo stories.

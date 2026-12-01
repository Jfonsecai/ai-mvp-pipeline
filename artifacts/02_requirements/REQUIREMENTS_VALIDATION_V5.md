# P02 Requirements Validation Report

## 1. Validation Metadata

- **Validator:** P02 Requirements Validator
- **Project:** VetCare
- **Requirements Version:** `REQUIREMENTS_V5.md` v5.0 and `product_backlog_requirements_v5.json` v5.0 (iteration 3 delta)
- **Validation Date:** 2026-11-30
- **Upstream:** `PRODUCT_VISION_V6_ITERATION3.md`, validated by `PRODUCT_VISION_VALIDATION_V4.md` (PASS_WITH_WARNINGS)
- **Previous report:** `REQUIREMENTS_VALIDATION_V4.md` (v4.0), kept unchanged
- **Scope of this validation:** the v5.0 delta. It covers EPIC-010, FR-051 to FR-055, NFR-009, NFR-010, US-043 to US-046, AC-161 to AC-183, BR-055 to BR-060, EDGE-048 to EDGE-056, DEP-027 to DEP-030, P02-ASM-022 to -026, the iteration 3 status of US-027 to US-033, and the integrity of everything kept from v4.3.
- **Overall Result:** **PASS_WITH_WARNINGS**

## 2. Executive Summary

The delta is complete, testable and traceable. A scripted check (31 checks, 31 OK) confirms the following:
- **IDs:** every ID is defined exactly once, and the sequences are continuous (FR-055, NFR-010, BR-060, EDGE-056, US-046, AC-183).
- **References:** every reference in the new stories and rows exists.
- **Markdown and JSON agree:** they contain the same 183 acceptance criteria, and the same criteria per story.
- **Ordering stories:** the 7 are marked committed, and their text is unchanged.
- **Nothing lost from v4.3:** the only v4.3 lines that changed are the metadata, status counts and scope-summary lines that a new version must update.
- **Technology-neutral:** no technology name appears in the new requirement text.

The new requirements turn the P01 safeguards into binding rules:
- photos never stored or sent (NFR-009);
- suggestion-only results (BR-056);
- a typed fallback (NFR-010);
- the two-indication, non-diagnostic visible-issue check, with the "nothing visible" case also pointing to a veterinarian, which closes P01 VAL-001 (BR-058, BR-059, AC-177 to AC-183).

**Why PASS_WITH_WARNINGS:**
1. Two behaviors depend on parameters deliberately left to P05: the confidence threshold and how the visible-issue check picks its indication (VAL-001).
2. US-045 depends on the control introduced by US-044, and no story dependency says so (VAL-002).
3. The P01 feasibility assumption (the model trial) still conditions the photo stories.

None blocks P03.

**Independence notice:** the same AI session generated and validated this version. The checks that decide the result are scripted (`p02_check`).

## 3. Structural Validation

| Area | Present | Valid | Notes |
|---|---|---|---|
| Metadata, legend, integration table (v5.0) | Yes | Yes | Source, validation dependency, previous versions, companion JSON |
| Overview: scope summary, status, classification, iteration 3 scope (§2.5) | Yes | Yes | Counts match the definitions (55 FR: 20 Core, 35 Supporting) |
| Epics | Yes | Yes | EPIC-010 with its P01 elements |
| FR / NFR tables | Yes | Yes | FR-051 to FR-055, NFR-009, NFR-010 |
| User stories | Yes | Yes | Same template as v4.0 (epic, requirements, story, scope, status, iteration, trace, ACs, BR, EDGE, DEP, open questions) |
| Business rules, edge cases, dependencies | Yes | Yes | BR-055 to BR-060, EDGE-048 to EDGE-056, DEP-027 to DEP-030 |
| Assumptions and open questions | Yes | Yes | P02-ASM-022 to -026 CONFIRMED (TD-19); no new question |
| Traceability | Yes | Yes | Four v5.0 rows |
| Status and change log | Yes | Yes | v4.3 → v5.0 log; no v4.3 text changed |
| Companion JSON | Yes | Yes | 46 items, 10 epics, `iteration_3_status` (35 DONE, 11 COMMITTED), planning fields null |

## 4. Functional Requirements Audit

| Requirement ID | Clarity | Atomicity | Testability | Traceability | Result |
|---|---|---|---|---|---|
| FR-051 Photo input | Clear | One capability (capture or choose, preview, analyzing state, cancel) | Yes (AC-161, AC-167, AC-171, AC-177) | P01-MVP-015 to -017; TD-38, TD-40 | PASS |
| FR-052 Search by photo | Clear | One capability, with the species rule for food | Yes (AC-167 to AC-176) | P01-MVP-015; BR-042; P02-ASM-022 | PASS |
| FR-053 Photo not recognized | Clear | Yes | Yes, against a stand-in whose confidence is controlled; the real threshold is open (VAL-001) | TD-37; P02-ASM-025 | PASS_WITH_WARNING |
| FR-054 Breed suggestion | Clear (species first, list, editable, never changes the species) | Yes | Yes (AC-161 to AC-166) | P01-MVP-016; FR-005, BR-037 | PASS |
| FR-055 Visible-issue check | Clear; limits delegated to BR-058 and BR-059 | Yes | Yes for the texts, link and limits; the choice of indication is open (VAL-001) | P01-MVP-017; TD-39 | PASS_WITH_WARNING |

## 5. Non-Functional Requirements Audit

| Requirement ID | Relevance | Clarity | Verifiability | Traceability | Result |
|---|---|---|---|---|---|
| NFR-009 Privacy (photos) | High (TD-36) | Clear: nothing stored or sent; only the resulting text is used | Verifiable by observing requests and stored data (AC-166, AC-172, AC-183) | TD-36; P01-OOS-017 | PASS |
| NFR-010 Fallback (photos) | High (TD-38) | Clear | Verifiable (AC-165, AC-170) | TD-38; P01-SUCCESS-015 | PASS |

## 6. Epic Audit

EPIC-010 is coherent: one theme, photo input producing suggestions. It is MVP_CORE because search by photo is Core, with the other two capabilities Supporting, the same pattern as EPIC-009.

## 7. User Story Audit

| Story ID | Atomicity | User Value | Requirement Link | Scope | Result |
|---|---|---|---|---|---|
| US-043 | One goal (breed from photo at registration) | Clear | FR-051, FR-053, FR-054, FR-001, FR-005 | MVP_SUPPORTING | PASS |
| US-044 | One goal (search by photo of a product) | Clear | FR-051 to FR-053, FR-017, FR-018 | MVP_CORE | PASS |
| US-045 | One goal (pet food, with species) | Clear | Same as US-044 | MVP_CORE | PASS_WITH_WARNING (VAL-002) |
| US-046 | One goal (minimal visible-issue check) | A nudge toward booking; honestly framed | FR-051, FR-053, FR-055 | MVP_SUPPORTING | PASS |
| US-027 to US-033 | Unchanged from v4.3 | — | Unchanged | Unchanged | PASS (status change only) |

## 8. Acceptance Criteria Audit

| Story ID | Criteria Present | Testable | Relevant Cases Covered | Result |
|---|---|---|---|---|
| US-043 | AC-161 to AC-166 | Yes | Happy path, edit, not recognized or wrong species, species missing, unavailable, privacy | PASS |
| US-044 | AC-167 to AC-172 | Yes | Happy path with an equivalence check against typed search, edit, not recognized, unavailable, cancel, privacy | PASS |
| US-045 | AC-173 to AC-176 | Yes | Dog food, cat food, dog treats, species unclear | PASS_WITH_WARNING: the not-recognized, unavailable, cancel and privacy cases come only from US-044's criteria (VAL-002) |
| US-046 | AC-177 to AC-183 | Yes | Two indications, notice and link, forbidden content, the "nothing visible" wording (P01 VAL-001), no clear pet, access control, privacy | PASS |

## 9. Business Rules, Edge Cases and Dependencies

**Business rules (BR-055 to BR-060):**
- They are specific: a closed category list with Spanish search texts, the breed lists via P02-ASM-023, the fixed notice text, and an explicit list of forbidden content.
- BR-055 sets the species filter only for food and treats; litter does not set it. That is a defensible product choice (fewer wrong filters), noted as INFO (VAL-006).

**Edge cases (EDGE-048 to EDGE-056)** cover:
- nothing recognizable;
- unclear species;
- the wrong species;
- mixed breed;
- species not yet chosen;
- the function unavailable;
- cancel or leave;
- bad file;
- no clear pet.

**Dependencies (DEP-027 to DEP-030)** are functional and correct. The sequence skips DEP-023 to DEP-026 because they belong to P03.

## 10. MVP Scope Audit

| Item | Source | Assessment |
|---|---|---|
| New scope | P01-MVP-015 to -017 | Every new requirement traces to these |
| Ordering | P01-MVP-018 | Promoted without text changes |
| Exclusions | P01-OOS-017 to -022 | Added to "Not included" |
| Earlier exclusion on external AI | — | Marked amended, not deleted |

No scope expansion was detected: no profile photos, no provider photo features, no brand recognition, no diagnosis.

## 11. Assumption and Open Question Audit

P02-ASM-022 to -026 are recorded as CONFIRMED under the standing rule TD-19, consistent with v4.0 practice:
- **P02-ASM-023 (breed lists):** a concrete product decision and therefore reviewable by the team. The breed field stays free text, so the lists cannot block a breed the owner types.
- **P02-ASM-025 and -026:** they deliberately leave parameters to P05 (VAL-001).

No open question was added. P01-QUESTION-033 and P01-ASSUMPTION-002 are carried unchanged.

## 12. Traceability Audit

Each new FR, NFR, BR and story traces to a P01 capability, need, success criterion and decision:
- P01-SUCCESS-012 traces to US-044 and US-045.
- P01-SUCCESS-013 traces to US-043.
- P01-SUCCESS-014 traces to US-046.
- P01-SUCCESS-015 traces to all four.
- P01-SUCCESS-008 traces to the ordering row.

The JSON `traceability.p01_elements` of the ordering items gains P01-MVP-018, CR-033 and TD-41.

## 13. Cross-Artifact Consistency

| Check | Result |
|---|---|
| ID continuation against the registers of the repository | Consistent (no collision; DEP-023 to DEP-026 left to P03) |
| Ordering stories against API_SPEC (IF-027 to IF-032), UX_SPEC screens and ADR-017 | Unaffected, because their text is unchanged |
| BR-046 and AC-147 (the assistant gives no medical advice) | Unchanged and explicitly referenced by BR-059 |
| Same search for typed, voice and photo input | BR-042 reused by FR-052; AC-167 and AC-173 require equal results |

## 14. Premature Technical Specification Audit

No technology is named in the new FRs, NFRs, BRs or stories (checked by script). Three minor technical touches appear, none of which constrains P05's design:
- P02-ASM-024 names common image formats.
- P02-ASM-024 allows reducing a photo before analysis.
- P02-ASM-025 refers to the model trial of TD-42.

Recorded as INFO (VAL-005).

## 15. Planning Boundary Audit

- **Planning fields:** priority, points, sprint, release and developers are null in the JSON.
- **The one priority statement:** §2.5 notes "US-046 lowest priority", quoting team decision TD-42 the same way v4.0 recorded CONDITIONAL from TD-30. P03 owns the actual plan. INFO (VAL-004).

## 16. Findings Matrix

| Finding ID | Severity | Category | Description | Evidence | Recommended Correction |
|---|---|---|---|---|---|
| VAL-001 | MEDIUM | Testability / open parameter | The confidence threshold (P02-ASM-025) and the way the visible-issue check chooses its indication (P02-ASM-026) are left to P05. The observable behavior is fully specified, but acceptance tests can only be run against a stand-in whose output is controlled | FR-053, FR-055; AC-163, AC-169, AC-177, AC-181 | P05: define both and record them. P07: test with a deterministic stand-in and report real-photo samples separately (P01-RISK-021) |
| VAL-002 | LOW | Story dependency | US-045 uses the photo-search control and cases of US-044 (not recognized, unavailable, cancel, privacy) without a story-level dependency | US-045 criteria; DEP-029 covers only the shared input | P03: plan US-044 before or together with US-045 |
| VAL-003 | LOW | Upstream assumption | All photo stories still depend on P01-ASSUMPTION-031 (model trial) | P01 VAL-002; §12 of v5.0 | P03: schedule the trial first (TD-42); P05: record its result |
| VAL-004 | INFO | Planning boundary | §2.5 quotes TD-42's "lowest priority" for US-046 | §2.5 | None; P03 decides |
| VAL-005 | INFO | Technical detail in assumptions | Image formats, photo reduction and the model trial are mentioned in assumptions, not in requirements | P02-ASM-024, -025 | None |
| VAL-006 | INFO | Product choice | Litter, a cat product, does not set the species filter; only food and treats do | BR-055 | The team may revisit this; no change needed |

## 17. Requirements Readiness for P03

**Ready:**
- the 4 new stories and 7 promoted stories are DEFINED;
- there is no REQUIRES_DECISION item and no blocking question.

**Inputs for P03:**
- TD-42 (priority order and the model trial first);
- VAL-002 (US-044 before or with US-045);
- the team's draft assignment in `ITERATION3_STORY_DRAFT.md`.

## 18. Final Decision

**Result:** PASS_WITH_WARNINGS

**Conditions to proceed:**
- P03 may plan iteration 3 from v5.0.

**Conditions to revalidate:**
- the model trial fails;
- the team changes the category or breed lists;
- the scope of the visible-issue check changes.

## 19. Auditor Integrity Statement

- The requirements were not modified by this validation.
- Findings are based on the artifacts and on scripted checks of IDs, references, JSON/Markdown agreement and v4.3 integrity.
- The same AI session generated v5.0 (see §2).

## Addendum (2026-11-30) — TD-43

After this validation the team decided (TD-43) that the model trial is **not** a prerequisite. `REQUIREMENTS_V5.md` was updated accordingly:
- P02-ASM-025: the threshold is set during implementation.
- §12: the model is checked during implementation and in P07.

Effect on this report:
- **VAL-003** now reads: the photo stories depend on P01-ASSUMPTION-031, verified during implementation and in P07, with NFR-010 as the fallback. No trial has to be scheduled.
- **VAL-005:** the mention of the trial in P02-ASM-025 is gone.
- **Conditions to revalidate:** "the model trial fails" becomes "the photo functions do not work acceptably when checked".
- **Result:** unchanged, PASS_WITH_WARNINGS.

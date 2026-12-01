# P01 Product Vision Validation Report

## 1. Validation Metadata

- **Validator:** P01 Product Discovery Validator
- **Report Version:** 5.0. It validates the iteration 3 addendum. The earlier reports are kept unchanged: `PRODUCT_VISION_VALIDATION_V3.md` for V4. The V5 addendum was not validated: its §11 made that optional.
- **Project:** VetCare
- **Product Vision Version:** 6.0 (`PRODUCT_VISION_V6_ITERATION3.md`, a delta addendum to V4 and V5)
- **Validation Date:** 2026-11-30
- **P00 Validation Status:**
  - P00 was not re-run, by design (§11 of the addendum, as in iteration 2).
  - The last P00 validation is `CONTEXT_VALIDATION_V2.md` (PASS_WITH_WARNINGS).
  - The new needs come from a team request (CR-033), not from P00.
- **Overall Result:** **PASS_WITH_WARNINGS**

**Inputs reviewed:**
- `PRODUCT_VISION_V6_ITERATION3.md`
- `PRODUCT_VISION_V4.md` and `PRODUCT_VISION_V5_ITERATION2.md`, the base in force
- `REQUIREMENTS_V4.md` v4.3: FR-005, BR-037, US-001, US-004, US-027 to US-033, AC-147
- `MVP_EVALUATION.md` issue 3: EVAL-002
- `API_SPEC_V2.yaml` (IF-027 to IF-032) and `ARCHITECTURE_V2.md` (ADR-017), to check that ordering is already designed
- The ID registers across `artifacts/`, to check that the numbering is continued
- `ITERATION3_STORY_DRAFT.md`, the team's draft

## 2. Executive Summary

The addendum is a clear, small and traceable delta:
- **What it adds:** three photo-based owner capabilities (search by photo, breed suggestion, a minimal visible-issue check) and the promotion of the already-specified ordering stories.
- **What it leaves alone:** the base vision.
- **Changes to earlier statements:** the two it makes (amending P01-OOS-012 and lifting the ordering deferral) are stated explicitly in §9, not resolved silently.
- **Scope limits:** they are concrete. No photo storage, no training, no cost, no medical content.
- **Success criteria:** they are behavioral and verifiable. The addendum honestly excludes recognition quality from them, because it cannot be measured in this iteration.

**Why PASS_WITH_WARNINGS:**
1. **The visible-issue check.** Its usefulness is limited by design, and owners may misread it (VAL-001). The safeguards are strong, but the product risk remains and depends on later stages applying them faithfully.
2. **Model feasibility.** The photo capabilities rest on an untested assumption that the model can run acceptably on the target devices (VAL-002). The addendum makes a trial a precondition.
3. **Time.** Eleven stories in about two days is a planning risk (VAL-003).

None of these prevents P02 from starting.

**Independence notice:** the same AI session drafted and validated this addendum. A team member should read §5, §6 and §7 before P02.

## 3. Structural Validation

| Section | Present | Valid | Notes |
|---|---|---|---|
| Document Metadata | Yes | Yes | Base artifacts, change request, ID continuation table, note on the CR-series collision |
| Product Vision Statement | Inherited (V4) | Yes | Unchanged; the addendum does not alter the vision |
| Problem Definition | Yes (§3, refinement) | Yes | Three new frictions, plus the open ordering capability |
| Target Users | Inherited (V4) | Yes | Pet owners only, for the photo features (TD-40) |
| Jobs To Be Done | Inherited; implied by the needs | Yes, with a note | No new JTBD IDs; the needs carry the jobs (VAL-006) |
| Value Proposition | Inherited; implied by the needs | Yes, with a note | VAL-006 |
| Core Product Experience | Yes (§5, per capability) | Yes | The photo becomes a third input next to typing and voice |
| MVP Definition | Yes (§5) | Yes | MVP-015 core, -016 and -017 supporting, -018 status change |
| Product Principles | Inherited, plus TD-36 to TD-39 | Yes | Suggestion-only, no storage, graceful fallback, non-diagnosis |
| Success Criteria | Yes (§8) | Yes | P01-SUCCESS-012 to -015; -008 back in evaluation |
| Product Assumptions | Yes | Yes | P01-ASSUMPTION-031 to -034 |
| Open Product Questions | None new | Yes | TD-19 standing rule: no blocking questions |
| Product Risks | Yes | Yes | P01-RISK-017 to -021 |
| Scope Summary | Yes (§5, §6, §9) | Yes | In scope, out of scope, changes |
| Traceability Summary | Yes (§10) | Yes | Need, decisions and expected P02 output |
| Product Vision Status | Yes | Yes | READY_WITH_ASSUMPTIONS, which matches the open assumptions |

## 4. Findings

| ID | Severity | Category | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| VAL-001 | MEDIUM | Product risk / value | P01-MVP-017 offers an indication whose reliability the addendum itself says cannot support any medical conclusion. Its value is mainly to route the owner to a veterinarian. An owner could still read «no identificamos nada visible» as reassurance | §5.3; TD-39; P01-RISK-019; P01-OOS-019 | P02: make the notice, the booking link and the forbidden content binding business rules. P04: word the «nothing visible» outcome so it does not reassure (for example, always recommend consulting if in doubt). P10: do not report the check as detecting injuries |
| VAL-002 | MEDIUM | Assumption / feasibility | All three photo capabilities depend on P01-ASSUMPTION-031: that a browser-run model downloads and runs acceptably on Chrome desktop and Android. This is unverified | §8; TD-42 (trial) | Run the trial before P06 for US-043 to US-046 and record its result in P05. If it fails, hide the controls (TD-38) or cut the capabilities through a documented decision |
| VAL-003 | LOW | Planning risk | 4 new stories and 7 promoted ones in about two days | P01-RISK-020; TD-42 | P03: plan with explicit cut lines (the visible-issue check first, then pet food) |
| VAL-004 | LOW | Premature specification (controlled) | TD-35 names the kind of technology (a pre-trained model in the browser). This is the same pattern as TD-22 for voice in V5: recorded for P05, with P02 instructed to stay technology-neutral | §7, §11 | P02 must not carry the technology into the FRs |
| VAL-005 | LOW | Source of needs | P01-NEED-015 to -017 come from a team request, not from P00 research or user evidence | CR-033; P00 not re-run | Treat them as team-confirmed (TD-19). P10 should not claim user demand for them |
| VAL-006 | LOW | Completeness | No explicit new JTBD or value-proposition entries; the needs imply them. This is consistent with the V5 addendum | §4 | Optional: add JTBD and value lines in a later full P01 |
| VAL-007 | INFO | Traceability | The CR-series collision of iteration 2 (CR-027 both a change request and a constraint) is identified, and a rule is set: change request CR-033, constraints from CR-034 | §1 | P05 must follow it |

## 5. Problem Validation

### P00 Problem

Finding and booking veterinary services and pet products in one place. It is unchanged.

### P01 Problem

The addendum refines the problem with three frictions inside the same journey:
- breed unknown at registration;
- products without a known name;
- uncertainty about something visible on the pet.

It also completes ordering.

### Consistency

Consistent. Each friction is a step of the existing owner journey (registration, search, decide whether to book). None introduces a new user, market or goal.

### Findings

VAL-005.

## 6. User Validation

| User | P00 Source | P01 Representation | Classification | Result |
|---|---|---|---|---|
| Pet owner | PROJECT_CONTEXT (owners) | Sole user of the photo features (TD-40) | CONSISTENT | PASS |
| Provider | PROJECT_CONTEXT (providers) | No photo features (P01-OOS-020); receives and handles orders (US-028, US-030, US-032, US-033) | CONSISTENT | PASS |

## 7. User Need Validation

| Need | Source | Classification | Result |
|---|---|---|---|
| P01-NEED-015 Breed without knowing it | CR-033; FR-005 and BR-037 make breed mandatory | TEAM_DECISION, plausible | PASS (VAL-005) |
| P01-NEED-016 Product or food without knowing its name | CR-033 | TEAM_DECISION, plausible | PASS (VAL-005) |
| P01-NEED-017 Whether something visible needs a vet | CR-033 | TEAM_DECISION; sensitive | PASS_WITH_WARNING (VAL-001) |
| Ordering needs (V4) | P01-VALUE-005 | CONFIRMED (V4) | PASS |

## 8. JTBD Validation

| JTBD | User | Source | Classification | Result |
|---|---|---|---|---|
| Inherited from V4 (find, book, manage, order) | Owner, provider | V4 | CONSISTENT | PASS |
| Implied: "register my pet quickly"; "buy the same product again"; "decide whether to book a visit" | Owner | §3, §4 | IMPLIED, not listed | PASS (VAL-006) |

## 9. Value Proposition Validation

The problem, needs, value and solution are consistent:
- **Photo search** shortens the path to a provider in the same way voice did: same search, same results.
- **Breed suggestion** shortens a mandatory step of registration.
- **The visible-issue check** adds value only as a nudge toward booking. The addendum frames it exactly so, and does not overstate it (VAL-001).
- **Ordering** completes the platform's promise of products in one place (P01-VALUE-005).

## 10. Core Journey Validation

| Aspect | Assessment |
|---|---|
| Starting need | Owner with a pet, a product in hand, or a concern |
| Main interactions | Take or upload a photo, review the suggestion, edit, search or save, book |
| Expected outcome | A search with results, a registered pet, a booked visit, a placed order |
| MVP consistency | The photo is always optional and editable (TD-37, TD-38); the journey works without it |

## 11. MVP Scope Audit

| Capability | Source | Classification | Necessary for Core Value? | Result |
|---|---|---|---|---|
| P01-MVP-015 Search by photo | CR-033 | MVP_CORE | Supports the core (finding providers); an alternative input | PASS |
| P01-MVP-016 Breed suggestion | CR-033 | MVP_SUPPORTING | No; a convenience for a mandatory step | PASS |
| P01-MVP-017 Visible-issue check (minimal) | CR-033 | MVP_SUPPORTING | No; a nudge toward booking | PASS_WITH_WARNING (VAL-001) |
| P01-MVP-018 Ordering in scope | V4 P01-MVP-009; TD-41 | Status change | Yes, for P01-SUCCESS-008 | PASS |

## 12. Scope Creep Audit

> No relevant scope expansion detected.

**Additions:** the three photo capabilities are explicitly requested by the team (CR-033).

**Exclusions** close the obvious extensions:
- storage;
- brands;
- catalog images;
- species detection;
- provider features;
- diagnosis;
- training;
- paid or server-side AI.

## 13. Assumption Audit

| ID | Assumption | P00 Status | P01 Status | Result |
|---|---|---|---|---|
| P01-ASSUMPTION-031 | Model runs acceptably on target devices | — | ASSUMED; trial required | PASS_WITH_WARNING (VAL-002) |
| P01-ASSUMPTION-032 | A general model is enough for suggestions, not for medical judgement | — | ASSUMED | PASS |
| P01-ASSUMPTION-033 | Model files may come from a public host | — | ASSUMED; P05 decides | PASS |
| P01-ASSUMPTION-034 | No sensitive data in photos | TD-11 (academic) | ASSUMED; nothing stored anyway | PASS |

## 14. Open Question Audit

| P00 Question | P01 Status | Result |
|---|---|---|
| No new P00 questions | TD-19: no blocking questions; decisions TD-35 to TD-42 recorded | PASS |

## 15. Product Risk Audit

**Preserved:**
- P01-RISK-014 (proper names in voice) is unchanged.
- P01-RISK-015 (testability) is mirrored by P01-RISK-021.

**Resolved:** none by this addendum.

**Lost:** none.

**Newly introduced:**
- P01-RISK-017 (suggestion quality);
- P01-RISK-018 (download size and time);
- P01-RISK-019 (misreading as a diagnosis);
- P01-RISK-020 (time);
- P01-RISK-021 (quality not measurable automatically).

All are relevant and have mitigations.

## 16. Premature Specification Audit

There are no requirements, UI layouts, APIs or data structures. One controlled technology statement (TD-35) is marked for P05, as V5 did with TD-22 (VAL-004). The product-category list is described at the level of kinds of products; P02 and P04 define it.

## 17. Traceability Audit

- Every new capability traces to a need, decisions and an expected P02 output (§10).
- The ID continuation was checked against the registers. The last IDs in use are P01-NEED-014, P01-MVP-014, P01-OOS-016, P01-SUCCESS-011, P01-RISK-016, P01-ASSUMPTION-030 and TD-34, and the addendum's start numbers are correct.
- The P02 start numbers match the last IDs in `REQUIREMENTS_V4.md` v4.3: FR-050, NFR-008, US-042, AC-160, BR-054, EDGE-047, P02-ASM-021, P02-Q-019; and DEP-026, which P03 uses.

## 18. Status Validation

The declared `READY_WITH_ASSUMPTIONS` is justified by P01-ASSUMPTION-031 to -034 and by the trial precondition.

## 19. Recommended Corrections

None required before P02. The recommendations of VAL-001 to VAL-003 are for P02, P03, P04, P05 and P10.

## 20. Final Decision

**Result:** PASS_WITH_WARNINGS

### Conditions to Proceed

- P02 may start in delta mode with the inputs of §11.
- P02 must turn the safeguards of TD-36 to TD-39 into binding business rules.

### Conditions to Revalidate

- If the model trial fails.
- If the team changes the scope of P01-MVP-017.
- If ordering changes beyond its status.

## 21. Validator Integrity Statement

- The product vision was not modified by the validation.
- No new product idea was introduced.
- Findings are evidence-based. ID registers were checked against the repository.
- The same AI session produced the addendum (see §2).

## Addendum (2026-11-30) — TD-43

After this validation the team decided (TD-43) that the model trial is **not** a prerequisite: the photo stories start directly, and the model is checked with real photos and devices during implementation and in P07.

Effect on this report:
- VAL-002 no longer asks for a trial before P06. P01-ASSUMPTION-031 stays an assumption, verified during implementation and P07.
- The safeguard is NFR-010 (TD-38): photo controls that do not work acceptably are hidden, and the affected stories are reported as not delivered.
- The condition to revalidate "if the model trial fails" becomes "if the photo functions do not work acceptably when checked".
- The result stays PASS_WITH_WARNINGS.

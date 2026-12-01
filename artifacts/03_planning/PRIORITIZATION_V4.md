# Prioritization and Single-Sprint Plan — Iteration 3

> **Classification legend:** **CONFIRMED** = stated by the team or validated upstream · **ASSUMPTION** · **PROPOSAL** = suggestion awaiting team approval · **UNKNOWN** · **REQUIRES DECISION** · **BLOCKED** · **DONE** = delivered in iteration 1 or 2.
>
> **Identifiers:**
> - Upstream IDs are reused unchanged: EPIC, FR, NFR, US, AC, BR, EDGE, DEP-001 to DEP-010, DEP-018 to DEP-022 and DEP-027 to DEP-030 (P02), P02-ASM, P01-*, CR-033, TD-01 to TD-43.
> - P03 v3.x IDs keep their meaning.
> - New P03 IDs continue the sequences: `DEP-031` and up (DEP-027 to DEP-030 are P02 v5.0), `ASSUM-015` and up, `PRIOR-009` and up, `P03-RISK-015` and up.
> - `SPRINT-003` and `RELEASE-003` identify the iteration 3 delivery (TD-42).

## 1. Document Metadata

- **Version:** 4.4 (4.3 + the P04/P05 deltas and the release work become pending pipeline work with no member assigned, team 2026-11-30; 4.3 = 4.2 + US-029 reassigned from David to Jhonier, team 2026-11-30; 4.2 = 4.1 + reassignment of US-044, US-033 and US-032 to Sebas, at the team's request on 2026-11-30; 4.1 = 4.0 + TD-43, no model trial before implementation)
- **Stage:** P03 — Planning
- **Status:** READY_WITH_ASSUMPTIONS
- **Project:** VetCare, iteration 3 (VetCare v3, CR-033)
- **Source artifacts:**
  - `REQUIREMENTS_V5.md` v5.0 and `product_backlog_requirements_v5.json` v5.0 (P02).
  - `REQUIREMENTS_VALIDATION_V5.md` (PASS_WITH_WARNINGS; 0 high, 1 medium, 2 low).
  - `PRODUCT_VISION_V6_ITERATION3.md` (CR-033; planning decisions TD-41, TD-42) and `PRODUCT_VISION_VALIDATION_V4.md` (PASS_WITH_WARNINGS).
  - `PRIORITIZATION_V3.md` and `product_backlog_priori_v3.json` v3.4 (iteration 2 plan, estimates and assignments).
  - `ITERATION3_STORY_DRAFT.md` (the team's working draft of 2026-11-30, with the assignment reused by TD-42).
  - Iteration 2 outcome: `IMPLEMENTATION_INDEX.md` (all 20 iteration-2 stories validated) and the git history (implementation 2026-11-09 to 2026-11-10); `MVP_EVALUATION.md` issue 3.
  - `SYSTEM_PROMPT.md`.
- **Upstream validation statuses:**
  - P01 `PRODUCT_VISION_VALIDATION_V4.md`: PASS_WITH_WARNINGS. Unlike iteration 2, the addendum is validated.
  - P02 `REQUIREMENTS_VALIDATION_V5.md`: PASS_WITH_WARNINGS.
- **Formal delivery window:** two weeks per the P03 prompt (academic window). It is not used as the available time.
- **Actual time:** about **two days from 2026-11-30** (TD-42). This covers P04 to P10, plus the pending P08 to P10 of the 2026-11-30 release. The exact date and the hours per person are not recorded (ASSUM-015).
- **Generation Date:** 2026-11-30
- **Previous Version:** `PRIORITIZATION_V3.md` (v3.1, iteration 2)

### Changes from v3.x

| Change | Source |
|---|---|
| New sprint `SPRINT-003` / release `RELEASE-003`. The iteration 1 and 2 stories keep their planning data and are DONE. | TD-42; PRIOR-009 |
| New stories US-043 to US-046 (EPIC-010) prioritized and estimated. | P02 v5.0; CR-033 |
| Ordering stories US-027 to US-033 committed, with their v2.0 estimates kept (15 points). | TD-41; P01-MVP-018 |
| No model trial before implementation: the photo stories start directly, and the model is checked with real photos during implementation and in P07 (v4.1). | TD-43 |
| US-044 (the whole story, including the shared photo input), US-033 and US-032 reassigned to Sebas (v4.2). Priorities and estimates unchanged. | Team request, 2026-11-30; PRIOR-012 |
| US-029 reassigned from David to Jhonier, so that Jhonier has work that does not wait for US-044 (v4.3). | Team request, 2026-11-30; PRIOR-012 |
| The P04 and P05 photo deltas, the pending P08 to P10 of the 2026-11-30 release, and the iteration 3 CI, deployment and P08 become pending pipeline work, run outside the members' story work; no member is assigned (v4.4). | Team request, 2026-11-30; PRIOR-012 |
| The team's assignment from the draft is reused. | TD-42; PRIOR-012 |

## 2. Executive Summary

**Strategy.** Iteration 3 first closes the last open MVP capability, product ordering (P01-SUCCESS-008), with its minimal loop: an owner places an order and the provider sees it. In parallel, it delivers search by photo, the Core photo capability. It continues with the breed suggestion and the stock indicator, then the rest of ordering and pet food, and ends with the minimal visible-issue check. This is the order decided by the team (TD-42).

**Single sprint.** Exactly one sprint is planned: `SPRINT-003`. `SPRINT-001` and `SPRINT-002` are delivered and are not replanned.

**Committed scope (TD-41, TD-42):** 11 stories, **27 points**:

| Priority | Stories | Points | Why |
|---|---|---|---|
| P0, minimum delivery | US-027 order a product; US-028 provider sees orders; US-044 search a product by photo | 10 | Ordering becomes demonstrable and the photo capability exists |
| P1 | US-043 breed suggestion from a photo; US-033 stock indicator | 5 | US-033 is the rule that makes AC-089 of US-027 real (DEP-010) |
| P2 | US-029, US-030, US-031, US-032 (rest of ordering); US-045 pet food by photo | 10 | Completes ordering and photo search |
| P3, committed, first to cut | US-046 minimal visible-issue check | 2 | Lowest priority by TD-42 |

**Done:** the 35 stories of iterations 1 and 2.

**Cut order if time runs short** (PRIOR-011): US-046, then US-045, US-032, US-031, US-030, US-029. P0 and P1 are never cut to fit P2 or P3.

**No model trial before implementation** (TD-43). The photo stories start directly. The model is checked with real photos and devices during implementation and in P07. If the photo functions do not work acceptably, NFR-010 hides them, the photo stories (US-043 to US-046) are reported as not delivered, and the sprint still delivers ordering.

**Feasibility: CONDITIONALLY_FEASIBLE.** The condition is that the photo model works acceptably on the target devices, which is checked during implementation and in P07 (TD-43). Iteration 2 implemented 20 stories (47 points) in two days, 2026-11-09 to 2026-11-10, according to its implementation logs and commits. Iteration 3 commits 27 points in about two days. Ordering is already specified and designed, and its table exists. The main uncertainty is the photo capability.

## 3. Planning Constraints

| Constraint | Value | Classification |
|---|---|---|
| Time available | About two days from 2026-11-30, shared with P04, P05 (photo deltas) and P07 to P10, plus the pending P08 to P10 of the 2026-11-30 release | CONFIRMED duration (TD-42); exact end date UNKNOWN (ASSUM-015) |
| Iteration 2 reference | 20 stories, 47 points, implemented 2026-11-09 to 2026-11-10 with P04 and P05 deltas the same days | CONFIRMED (git history, `IMPLEMENTATION_INDEX.md`); a reference, not a velocity (ASSUM-018) |
| Team | 5 members: David (Backend / Database), Jhonier (Frontend), Casanova (Backend), Fonseca (DevOps), Sebas (Fullstack) | CONFIRMED roles; availability ASSUMPTION (ASSUM-016) |
| Existing foundation | Modular monolith, client, CI with browser tests, deployment; the `product_order` table; ordering interfaces IF-027 to IF-032 and feature switches (ADR-017) designed in P05 v2/v3 | CONFIRMED |
| Budget and tools | No cost; no paid or server-side image analysis; a model in the browser (TD-35) | CONFIRMED |
| Prior stages | P04 and P05 deltas for the photo stories only, before those stories (DEP-031). Ordering needs no new P04 or P05 | CONFIRMED (P01 §11) |
| Photo feasibility | Unverified; checked during implementation and in P07 (P01-ASSUMPTION-031, TD-43) | ASSUMPTION (ASSUM-017) |

## 4. Product Priorities at a Glance

Priority describes value and delivery order within `SPRINT-003`. The scope classification is inherited from P02, and all items are `DEFINED` in P02 v5.0.

| Priority | Item ID | Capability | Rationale | Source Requirement | Scope Classification | Definition status (P02) |
|---|---|---|---|---|---|---|
| P0 | US-027 | Order a product to my address | Closes the last MVP capability (P01-SUCCESS-008, P10 EVAL-002); every other ordering story depends on it (DEP-009). 3 points (v2.0). | FR-032 | MVP_SUPPORTING | DEFINED |
| P0 | US-028 | See the orders placed with me | The other half of P01-SUCCESS-008 ("the provider can see the order"). 2 points (v2.0). | FR-033, NFR-002 | MVP_SUPPORTING | DEFINED |
| P0 | US-044 | Search for a product with a photo | Core photo capability (P01-MVP-015); it builds the shared photo input (FR-051) and the shared classification module. 5 points: new capability, uncertainty P03-RISK-016. | FR-051 to FR-053, FR-017, FR-018, NFR-009, NFR-010 | MVP_CORE | DEFINED |
| P1 | US-043 | Breed suggestion from a photo | Second photo capability (P01-MVP-016). It reuses the photo input and the module, and touches two forms (sign-up and add pet). 3 points. | FR-051, FR-053, FR-054, FR-001, FR-005, NFR-009, NFR-010 | MVP_SUPPORTING | DEFINED |
| P1 | US-033 | Indicate whether a product is in stock | Small (2 points, v2.0). It makes AC-089 of US-027 testable through the product (DEP-010). | FR-038 | MVP_SUPPORTING | DEFINED |
| P2 | US-029 | See my orders | Owner view of orders. 2 points (v2.0). | FR-034, NFR-002 | MVP_SUPPORTING | DEFINED |
| P2 | US-030 | Update the status of an order | Provider moves an order forward. 3 points (v2.0). | FR-035 | MVP_SUPPORTING | DEFINED |
| P2 | US-031 | Cancel my order | 2 points (v2.0). | FR-036 | MVP_SUPPORTING | DEFINED |
| P2 | US-032 | Cancel an order as a provider | 1 point (v2.0). | FR-037 | MVP_SUPPORTING | DEFINED |
| P2 | US-045 | Search for pet food with a photo | It extends the US-044 control with the food categories and the species filter. Planned with or after US-044 (P02 VAL-002, DEP-032). 2 points. | FR-051 to FR-053, FR-017, FR-018, NFR-009, NFR-010 | MVP_CORE | DEFINED |
| P3 | US-046 | Minimal visible-issue check | Committed with the lowest priority (TD-42); first to cut. It reuses the input and the module. 2 points. | FR-051, FR-053, FR-055, NFR-009, NFR-010 | MVP_SUPPORTING | DEFINED |
| DONE | US-001 to US-026, US-034 to US-042 | Iterations 1 and 2 | Delivered and validated (`IMPLEMENTATION_INDEX.md`, P10 issue 3). Not replanned. | FR-001 to FR-031, FR-039 to FR-050 | As in P02 | DEFINED |

**Why ordering P0 comes first.** It is the only MVP capability still not implemented, so it is the largest value gap. It is fully specified and designed, which makes it the lowest-risk work.

**Why US-044 is also P0.** It is the Core capability of iteration 3, and it carries the most uncertainty. Starting it early exposes problems while there is still time to react. This follows the same reasoning as voice first in iteration 2.

## 5. MVP Scope

### 5.1 Committed for SPRINT-003

| Story ID | Capability | User Value | Priority | Estimate | Dependencies |
|---|---|---|---|---|---|
| US-027 | Order a product | Get products without leaving the platform (P01-SUCCESS-008) | P0 | 3 | DEP-001, DEP-004, DEP-010 |
| US-028 | See orders placed with me | Provider learns about orders | P0 | 2 | DEP-009 |
| US-044 | Search a product by photo | Find without knowing the name (P01-NEED-016) | P0 | 5 | DEP-027, DEP-029; DEP-031 |
| US-043 | Breed suggestion | Register without knowing the breed (P01-NEED-015) | P1 | 3 | DEP-028, DEP-029; DEP-031, DEP-032 |
| US-033 | Stock indicator | Avoid orders that cannot be served | P1 | 2 | DEP-004 |
| US-029 | See my orders | Follow my orders | P2 | 2 | DEP-009 |
| US-030 | Update order status | Keep orders current | P2 | 3 | DEP-009 |
| US-031 | Cancel my order | Change of mind before dispatch | P2 | 2 | DEP-009 |
| US-032 | Cancel as provider | Cannot serve an order | P2 | 1 | DEP-009 |
| US-045 | Pet food by photo | Find the same food, already filtered by species | P2 | 2 | DEP-027, DEP-029; DEP-032 |
| US-046 | Visible-issue check | A nudge toward a veterinarian (P01-NEED-017) | P3 | 2 | DEP-029, DEP-030; DEP-031, DEP-032 |

**Total committed: 11 stories, 27 points** (P0 10, P1 5, P2 10, P3 2). Ordering is 15 points; photo stories are 12.

### 5.2 Conditional on Capacity

None. All 11 stories are committed (TD-42). US-046 is committed with the lowest priority instead of being conditional, and it is the first story to cut (PRIOR-011).

### 5.3 Deferred

None.

### 5.4 Out of Scope

| Item ID | Excluded Capability | Reason |
|---|---|---|
| P01-OOS-017 | Storing or sending photos | TD-36 |
| P01-OOS-018 | Paid, server-side or generative image analysis; training models | TD-35 |
| P01-OOS-019 | Medical diagnosis or advice from photos | TD-39 |
| P01-OOS-020 | Photo features for providers | TD-40 |
| P01-OOS-021 | Brands, exact products, matching catalog images | TD-35 |
| P01-OOS-022 | Species detection; several pets in one photo | TD-37 |
| P01-OOS-011, -013 to -015 | Actions through voice or the assistant; voice for providers; storing audio; other languages | Unchanged from iteration 2 |
| P01-OOS-001 to -010 | As in iteration 1 | Unchanged |

### 5.5 Requires Decision

| Item ID | Decision Needed | Impact | Proposed Resolution |
|---|---|---|---|
| PRIOR-009 | Identifier of the iteration 3 sprint | Traceability of three iterations | **DECIDED** by TD-42: `SPRINT-003` / `RELEASE-003`. |
| PRIOR-010 | Model trial rule | — | **WITHDRAWN** by TD-43: there is no trial before implementation. If the photo functions do not work acceptably when checked during implementation or in P07, NFR-010 hides them and US-043 to US-046 are reported as not delivered. |
| PRIOR-011 | Cut order if time runs short | Protects P0 and P1 | **PROPOSAL** following TD-42: US-046 → US-045 → US-032 → US-031 → US-030 → US-029. Approved under TD-19 unless the team objects. |
| PRIOR-012 | Assignments | Who builds what | **CONFIRMED** by TD-42 and by the team on 2026-11-30: the draft's assignment is reused, except that US-044 (in full), US-033 and US-032 go to Sebas and US-029 goes to Jhonier (§7). |
| PRIOR-013 | When to turn on the ordering feature switches in Production (ADR-017) | Whether owners can order in Production after the release | **REQUIRES DECISION** at P08, by the team. Planning assumes the switches are turned on for RELEASE-003. |

## 6. Single-Sprint Plan

**Sprint:** `SPRINT-003` · **Release:** `RELEASE-003` (VetCare v3, the iteration 3 academic delivery)

**Sprint objective:** a pet owner can order a product and the provider sees and manages the order; a pet owner can search by photo and get the breed of a pet suggested from a photo; and a minimal visible-issue check guides the owner to a veterinarian.

**Proposed dates:** about two days from 2026-11-30 (TD-42). The exact end date is not recorded and is not invented.

**Selected stories:** US-027, US-028, US-044, US-043, US-033, US-029, US-030, US-031, US-032, US-045, US-046.

**Total estimate:** 27 committed points.

**Work sequence within SPRINT-003.** These are steps inside one sprint. Steps 1 and 2 start in parallel; the ordering track and the photo track are independent.

| Step | Work | Stories / activities | Prerequisites |
|---|---|---|---|
| 0 | Prerequisites | P04 and P05 deltas for the photo stories (DEP-031); the pending P08 to P10 of the 2026-11-30 release; demonstration data with products, both species and orders (the local demo seed already inserts orders); CI green on `dev` | P03 v4.0 |
| 1 | Both tracks start | No model trial (TD-43): the ordering track (step 2) and the photo track (step 3) start at once | Step 0 can run in parallel |
| 2 | Ordering, minimum | US-027, then US-028 (DEP-009). Feature switches on in test environments | Step 0 |
| 3 | Photo search | The shared photo input and the classification module, then US-044 (DEP-032) | P04/P05 photo deltas (DEP-031) |
| 4 | Breed and stock | US-043 (reuses step 3); US-033 | Step 3 (US-043); step 2 (US-033) |
| 5 | Rest of ordering | US-029, US-030, US-031, US-032 | Step 2 |
| 6 | Pet food | US-045 (extends US-044) | Step 3 |
| 7 | Visible-issue check | US-046 | Step 3; first to cut |
| 8 | Integration, verification, delivery | See the list below | All delivered stories |

Step 8 in detail:
- every acceptance criterion of the delivered stories checked;
- photo stories tested with a deterministic stand-in for the model (P01-RISK-021), plus a recorded sample of real suggestions;
- the full ordering flow tested;
- regression of the existing suites (321 project tests, 241 QA tests, 14 project browser tests);
- deploy and smoke test (P08), documentation (P09) and evaluation (P10).

**Definition of Done for the current delivery:**
- Every acceptance criterion of each delivered story has been checked and passes. For the photo criteria, this is checked with the stand-in, and a small sample of real-photo results is recorded.
- NFR-001 to NFR-005 still hold for all stories; NFR-009 and NFR-010 hold for the photo stories (no photo stored or sent; typed fallback).
- The applicable business rules and edge cases of each story are respected. For US-046 this includes BR-058 and BR-059 word for word.
- Existing automated tests still pass, and new tests cover the ordering operations and the photo behavior.
- The work is integrated on `dev`, released to `main`, deployed, and reviewed by at least one other member.

**Conditions for a successful sprint:**
1. US-027 and US-028 meet the Definition of Done in Production with the feature switches on (P01-SUCCESS-008).
2. US-044 meets the Definition of Done. If the model does not work acceptably on the target devices, NFR-010 applies and the photo stories are reported as not delivered.
3. P1 delivered; P2 and P3 delivered or cut following PRIOR-011 and reported.
4. No regression of the iteration 1 and 2 journeys.

## 7. Team Responsibilities

The assignment comes from the team's draft (`ITERATION3_STORY_DRAFT.md`), reused by TD-42 (PRIOR-012). Changed on 2026-11-30 at the team's request (v4.2): Sebas takes US-044 in full, with the shared photo input and the classification module, plus US-033 and US-032. Jhonier takes US-029 from David (v4.3).

| Work Item | Responsible Member(s) | Assignment Status | Rationale / Notes |
|---|---|---|---|
| P04 and P05 photo deltas (P01 to P03 are done) | Pending pipeline work, no member assigned | CONFIRMED (team, 2026-11-30) | Run next; US-044 waits for it (DEP-031) |
| Classification module | Sebas | CONFIRMED (TD-42) | Fullstack; built with US-044 (step 3) |
| US-044 Search a product by photo (with the shared photo input) | Sebas | CONFIRMED (team, 2026-11-30) | Photo input, search screen and classification module |
| US-045 Pet food by photo | Jhonier | CONFIRMED (TD-42) | Extends US-044; starts when the photo input of US-044 is ready |
| US-043 Breed suggestion | Sebas | CONFIRMED (TD-42) | Reuses the input and the module |
| US-046 Visible-issue check | Sebas | CONFIRMED (TD-42) | First to cut |
| US-027, US-031 Owner ordering | David | CONFIRMED (TD-42) | Backend and database; US-027 first |
| US-029 See my orders | Jhonier | CONFIRMED (team, 2026-11-30) | After US-027 (DEP-009); does not depend on the photo track |
| US-028 Provider order view | Fonseca | CONFIRMED (TD-42) | Can be coded at once; tested end to end after US-027 (DEP-009) |
| US-032 Cancel an order as a provider | Sebas | CONFIRMED (team, 2026-11-30) | After US-027 (DEP-009) |
| US-030 Order status | Casanova | CONFIRMED (TD-42) | Can be coded at once; tested end to end after US-027 (DEP-009) |
| US-033 Stock indicator | Sebas | CONFIRMED (team, 2026-11-30) | Independent of the photo track |
| Pending P08 to P10 of the 2026-11-30 release; CI, deployment and the iteration 3 P08 (with the decision PRIOR-013) | Pending pipeline work, no member assigned | CONFIRMED (team, 2026-11-30) | The release work first; the iteration 3 delivery at the end |
| Verification of acceptance criteria | Each story's assignees, plus one reviewer | PROPOSED (TD-19) | Verify each story when it is finished |

**Load** (committed stories and points per member; shared stories count for each assignee):

| Member | Stories | Points | Also |
|---|---|---|---|
| David | 2 | 5 | — |
| Jhonier | 2 | 4 | US-029 after US-027; US-045 after the photo input of US-044 |
| Sebas | 5 | 13 | The shared photo input and the classification module |
| Casanova | 1 | 3 | — |
| Fonseca | 1 | 2 | — |

Sebas holds the photo track (except US-045) and two ordering stories, 13 points; the photo track depends on him (P03-RISK-017).

## 8. Dependencies, Risks and Decisions

Upstream dependencies DEP-001 to DEP-010, DEP-018 to DEP-022 and DEP-027 to DEP-030 (P02) remain valid. P03 v3 items DEP-023 to DEP-026 and P03-RISK-009 to P03-RISK-012 refer to SPRINT-002 and close with it, except where carried below.

| ID | Related Items | Dependency / Risk / Decision | Impact | Required Action | Status |
|---|---|---|---|---|---|
| DEP-031 | US-043 to US-046 | Dependency: the P04 delta (photo control in search, next to the breed field, visible-issue screen, states and texts) and the P05 delta (classification module, where the model files come from, no API or data change) validated before the photo stories | Without them, the photo stories start with design work | P04 and P05 are run next as pending pipeline work, limited to the photo stories | PLANNED |
| DEP-032 | US-044 → US-043, US-045, US-046 | Dependency: one shared photo input and one classification module, built with US-044 and reused by the other photo stories (P02 VAL-002) | Avoids building them twice; US-045 must follow US-044 | Step 3 before steps 4, 6, 7 | PLANNED |
| DEP-033 | US-043 to US-046 | **WITHDRAWN** by TD-43: the photo stories no longer wait for a model trial | — | — | WITHDRAWN |
| P03-RISK-015 | SPRINT-003 | Risk: capacity. 27 points plus P04, P05, P07 to P10, and the pending P08 to P10 of the last release, in about two days | Medium: iteration 2 did 47 points in two days, but with no pending release work | Apply PRIOR-011 early; P0 first | OPEN |
| P03-RISK-016 | US-043 to US-046 | Risk: model feasibility and quality (P01-RISK-017, -018). Download size and time on phones; wrong suggestions | Medium-high | Check on real devices during implementation and in P07 (TD-43); editable suggestions (BR-056); fallback (NFR-010) | OPEN |
| P03-RISK-017 | Photo track; US-032, US-033 | Risk: the photo track and two ordering stories sit with one person (Sebas, 13 points); US-045 (Jhonier) waits on US-044 | Medium-high | Sebas starts US-044 at once; US-033 and US-032 are small and independent of the photo track; if Sebas falls behind, US-033 or US-032 go back to Casanova or Fonseca | OPEN |
| P03-RISK-018 | US-027 to US-033 | Risk: ordering code is new, although the design exists; the feature switches must be turned on in Production (PRIOR-013) | Medium | Test with the switches on; decide PRIOR-013 at P08 | OPEN |
| P03-RISK-019 | US-046 | Risk: the check is misread as a diagnosis (P01-RISK-019) | Medium | BR-058 and BR-059 word for word; reviewer checks the texts | OPEN |
| P03-RISK-013 | Iteration 1 and 2 journeys | Risk (carried): regression; CI is not a required check on `main` (P10 EVAL-007) | Medium | Keep the existing suites green on every merge; ask the admin to make CI required | OPEN |
| P03-RISK-007 | All | Risk (carried): upstream drift; P00 not consolidated | Low | — | OPEN |
| PRIOR-009 to PRIOR-013 | See §5.5 | Sprint identifier, trial rule (withdrawn), cut order, assignments, feature switches | See §5.5 | See §5.5 | PRIOR-009 and PRIOR-012 DECIDED; PRIOR-010 WITHDRAWN (TD-43); PRIOR-011 PROPOSAL (TD-19); PRIOR-013 REQUIRES DECISION at P08 |

## 9. Requirements-to-Priority Traceability

NFR-003, NFR-004 and NFR-005 apply to every story (global requirements) and are not repeated. FR-001 to FR-031 and FR-039 to FR-050 are delivered and keep their iteration 1 or 2 planning (`PRIORITIZATION_V3.md` §9). Only the requirements planned in SPRINT-003 are listed.

| Requirement ID | User Story ID | Priority | Sprint / Deferred | Decision Basis |
|---|---|---|---|---|
| FR-001 | US-043 (breed at sign-up) | P1 | SPRINT-003 (FR-001 itself done in SPRINT-001) | CR-033; TD-42 |
| FR-005 | US-043 | P1 | SPRINT-003 (FR-005 itself done) | CR-033; TD-42 |
| FR-017, FR-018 | US-044, US-045 | P0, P2 | SPRINT-003 (reused; done in SPRINT-001) | CR-033; TD-42 |
| FR-032 | US-027 | P0 | SPRINT-003 | TD-41, TD-42 |
| FR-033 | US-028 | P0 | SPRINT-003 | TD-41, TD-42 |
| FR-034 | US-029 | P2 | SPRINT-003 | TD-41, TD-42 |
| FR-035 | US-030 | P2 | SPRINT-003 | TD-41, TD-42 |
| FR-036 | US-031 | P2 | SPRINT-003 | TD-41, TD-42 |
| FR-037 | US-032 | P2 | SPRINT-003 | TD-41, TD-42 |
| FR-038 | US-033 | P1 | SPRINT-003 | TD-41, TD-42; DEP-010 |
| FR-051 | US-043, US-044, US-045, US-046 | P0 (via US-044) | SPRINT-003 | CR-033; TD-42 |
| FR-052 | US-044, US-045 | P0, P2 | SPRINT-003 | CR-033; TD-42 |
| FR-053 | US-043, US-044, US-045, US-046 | P0 (via US-044) | SPRINT-003 | CR-033; TD-42 |
| FR-054 | US-043 | P1 | SPRINT-003 | CR-033; TD-42 |
| FR-055 | US-046 | P3 | SPRINT-003 (first to cut) | CR-033; TD-42 |
| NFR-002 | US-028, US-029 | P0, P2 | SPRINT-003 | Applies to each story (authorization) |
| NFR-009 | US-043 to US-046 | P0 to P3 | SPRINT-003 | TD-36 |
| NFR-010 | US-043 to US-046 | P0 to P3 | SPRINT-003 | TD-38 |

Every FR (FR-001 to FR-055) and every non-global NFR (NFR-001, -002, -006 to -010) is accounted for: here or in `PRIORITIZATION_V3.md` §9.

## 10. Assumptions and Unknowns

| ID | Item | Classification | Impact on Plan | Action Needed |
|---|---|---|---|---|
| ASSUM-015 | Time available: about two days from 2026-11-30; the exact end date is not recorded | ASSUMPTION (duration CONFIRMED, TD-42) | Feasibility | Team records the date if useful |
| ASSUM-016 | All five members work on iteration 3 with the same roles | ASSUMPTION | Parallel tracks | Team confirms or reassigns |
| ASSUM-017 | The browser model runs acceptably on the target devices (P01-ASSUMPTION-031) | ASSUMPTION | 12 points depend on it | Checked during implementation and in P07 (TD-43) |
| ASSUM-018 | Iteration 2 (47 points in two days) is a reference point, not a velocity; the estimates use the same scale | ASSUMPTION | Feasibility judgment | Re-check after step 1 |
| — | The v2.0 estimates of the ordering stories are kept; nothing changed in their specification | ASSUMPTION | Low | None |

## 11. Feasibility Assessment

**CONDITIONALLY_FEASIBLE.** The condition is that the photo model works acceptably on the target devices, which is checked during implementation and in P07 (TD-43). If it does not, the sprint is feasible for ordering alone: 15 points.

**Evidence:**
- Iteration 2 implemented 20 stories, 47 points, in two days (2026-11-09 to 2026-11-10), including the P04 and P05 deltas.
- Iteration 3 commits 27 points in about two days.
- Ordering is specified, designed and backed by an existing table, which lowers its risk.
- The photo stories share one input and one module, so the marginal cost of US-043, US-045 and US-046 is low once US-044 works.

**Against:**
- The model is unverified.
- The pending P08 to P10 of the last release share the window.
- The photo track depends on one person's module (P03-RISK-017).

**Working rules:**
- P0 first and finished end to end before P2 starts.
- The photo track starts at once; if the model does not work acceptably, the team cuts the photo stories as soon as that is known.
- The cut decision is made by the start of day two at the latest.

## 12. Final Recommendation

The smallest coherent iteration 3 delivery is the **P0 set, 10 points**:
- an owner orders a product and the provider sees it, which closes the last MVP capability;
- search by photo, which shows the iteration's new capability.

P1 adds the breed suggestion and the stock indicator. P2 completes ordering and pet food. P3, the visible-issue check, is the first thing to cut.

**Trade-offs:**
- The visible-issue check is the most fragile in value and risk, so it is last.
- Photo quality is evidenced with a sample, not measured.
- The ordering feature switches need a release decision (PRIOR-013).

## 13. Status and Next Actions

- **P04 can proceed:** yes, as a delta for the photo stories only:
  - the photo control in owner search;
  - the photo control next to the breed field (sign-up and add pet);
  - the visible-issue check screen with the texts of BR-058;
  - the states: preview, analyzing, suggestion, not recognized, unavailable.

  Ordering screens already exist in the UX specification.
- **In parallel, now:** US-027 (David), US-033 (Sebas), US-028 (Fonseca), US-029 (Jhonier) and US-030 (Casanova). US-028, US-029 and US-030 can be coded at once and tested with the demonstration orders, then end to end after US-027. US-044 starts when P04 and P05 are done.
- **Decisions before implementation:** none blocking. PRIOR-011 applies unless the team objects (PRIOR-010 was withdrawn by TD-43). PRIOR-013 is decided at P08.
- **Human review:** the cut order (PRIOR-011), and the category and breed lists (P02-ASM-022, -023).

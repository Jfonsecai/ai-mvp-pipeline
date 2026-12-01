# Requirements Specification (v5.0)

> **Classification legend:** **DIRECT** = stated in P01 or by a team answer · **REFINED** = made more concrete without adding scope · **ASSUMED** = interpretation labeled as an assumption · **REQUIRES_DECISION** = the team must decide · **PROPOSAL** = suggestion for the team, not a decision · **DIRECT / CONFIRMED_ASSUMPTION** = direct, with a part that was an assumption and is now confirmed by the team · **DIRECT / REFINED** = direct, with a part made more concrete.
>
> **Source references:**
> - `P01-*` identifiers refer to `PRODUCT_VISION.md` v4.0. `A-P01Q-0nn` are team answers recorded in `PROJECT_CONTEXT_V4.md`. `P00 ANS-Q0nn` are answers recorded in `INITIAL_PROJECT_INPUT_V2.md`.
> - **`A-P02Q-0nn`** is the team's answer to `P02-Q-0nn` of Requirements v1.0; **`A-P02Q-P036`** and **`A-P02Q-P038`** answer the carried `P01-QUESTION-036` and `-038`. **`AVISO-R1`** is the team's notice at the end of those answers. All are recorded in `PRODUCT_VISION_V4.md`, section "Questions from Requirements Version 1.0". The answers are in Spanish; this document uses faithful paraphrases. These are reference conventions, not new identifiers.
> - P02 assumptions and questions use the prefixes `P02-ASM-` and `P02-Q-`, because `ASM-` and `Q-` are already used by P00.
> - **`TD-01` to `TD-20`** are the team decisions recorded in the cascade prompt of 2026-10-10 (§1, "Integration of the Team Decisions"). **TD-19** is the standing rule: new refinements generated in this cascade are approved unless the team objects. These are reference conventions, not new requirement IDs.
> - IDs from v1.0 and v2.0 are kept with their meaning. New items continue the sequences: FR-039, NFR-005, US-034, AC-102 to AC-114, BR-039, BR-040, EDGE-027 to EDGE-032. No new dependency ID is created, because P03 uses the next dependency numbers.
- **v5.0 (iteration 3):** `P01-MVP-015` to `-018`, `P01-NEED-015` to `-017`, `P01-SUCCESS-012` to `-015`, `P01-OOS-017` to `-022`, `P01-ASSUMPTION-031` to `-034`, `P01-RISK-017` to `-021`, **`CR-033`** and **`TD-35` to `TD-43`** refer to `PRODUCT_VISION_V6_ITERATION3.md`. All v4.3 IDs and texts are kept. New items continue the sequences: EPIC-010, FR-051 to FR-055, NFR-009, NFR-010, US-043 to US-046, AC-161 to AC-183, BR-055 to BR-060, EDGE-048 to EDGE-056, DEP-027 to DEP-030 (DEP-023 to DEP-026 belong to P03 v3), P02-ASM-022 to P02-ASM-026.
- **v4.1:** **TD-31 to TD-33** are decisions taken under the team's explicit delegation of 2026-11-09 to resolve the findings of `REQUIREMENTS_VALIDATION_V4.md` (§1, "Revision 4.1"). New IDs: AC-159, AC-160, BR-053, BR-054, EDGE-047.
- **v4.0 (iteration 2):** `P01-MVP-011` to `-014`, `P01-NEED-013`, `-014`, `P01-SUCCESS-009` to `-011`, `P01-OOS-011` to `-016`, `P01-ASSUMPTION-027` to `-030`, `P01-RISK-014` to `-016`, `INT-01` to `INT-06`, **`CR-027`** and **`TD-21` to `TD-30`** refer to `PRODUCT_VISION_V5_ITERATION2.md`. All v3.0 IDs and texts are kept. New items continue the sequences: EPIC-009, FR-040 to FR-050, NFR-006 to NFR-008, US-035 to US-042, AC-115 to AC-158, BR-041 to BR-052, EDGE-033 to EDGE-046, P02-ASM-017 to P02-ASM-021. New dependencies start at **DEP-018**, because P03 v2.0 uses DEP-011 to DEP-017.

## 1. Document Metadata

- **Version:** 5.0 (iteration 3: 4.3 + change request CR-033). Earlier: 4.3 = 4.2 + CR-P06-002; 4.2 = 4.1 + CR-P06-001; 4.1 = 4.0 + corrections of the P02 validation findings.
- **Stage:** P02 — Requirements Engineering
- **Status:** READY_WITH_ASSUMPTIONS
- **Generated From (v5.0):** `REQUIREMENTS_V4.md` v4.3 (kept in full), `product_backlog_requirements_v4.json` v4.3, `PRODUCT_VISION_V6_ITERATION3.md` (P01 v6.0 iteration 3 addendum, Change Request CR-033, team decisions TD-35 to TD-42) and `PRODUCT_VISION_VALIDATION_V4.md` (PASS_WITH_WARNINGS).
- **Generated From (v4.0):** `REQUIREMENTS_V3.md` (REQUIREMENTS v3.0, kept in full), `product_backlog_requirements_v3.json` (P02 backlog v3.0), `PRODUCT_VISION_V4.md` (P01 v4.0, base vision) and `PRODUCT_VISION_V5_ITERATION2.md` (P01 v5.0 iteration 2 addendum, Change Request CR-027, team decisions TD-21 to TD-30).
- **Validation Dependency (v5.0):** `PRODUCT_VISION_VALIDATION_V4.md` (PASS_WITH_WARNINGS) validates the iteration 3 addendum; `REQUIREMENTS_VALIDATION_V4.md` for v4.x.
- **Validation Dependency (v4.0):** `PRODUCT_VISION_VALIDATION.md` v4.0 (PASS_WITH_WARNINGS) for the base vision; `REQUIREMENTS_VALIDATION_V3.md` for v3.0. **The iteration 2 addendum has no P01 validation** (it was authored by the team as a delta to skip P00/P01, CR-027 §2); this is the reason for READY_WITH_ASSUMPTIONS (§12).
- **Previous Versions:** `REQUIREMENTS_V4.md` v4.3 and `product_backlog_requirements_v4.json` (kept unchanged); `REQUIREMENTS_V3.md`, `product_backlog_requirements_v3.json`; earlier versions in `REQUIREMENTS_V1.md`, `REQUIREMENTS_V2.md`.
- **Generation Date:** 2026-11-30 (v5.0); 2026-11-09 (v4.0 and v4.1); v3.0: 2026-10-10
- **Companion artifact:** `product_backlog_requirements_v5.json` v5.0 (same IDs and content).
- **Mode:** delta. Sections, rows and stories of v4.3 are unchanged unless listed in the v4.3 → v5.0 Change Log (§12). Iteration 3 additions are marked **(v5.0)**; iteration 2 additions remain marked **(v4.0)**.

### Integration of Iteration 3 (v5.0)

CR-033 (`PRODUCT_VISION_V6_ITERATION3.md`) adds three photo capabilities for pet owners and brings product ordering into scope. This version integrates it as follows:

| Source | Content (paraphrase) | Effect in v5.0 |
|---|---|---|
| P01-MVP-015 | Search by photo: a photo of a product or pet food becomes an editable search text from a fixed category list; pet food sets the species filter; same search as typing. | New EPIC-010; FR-051, FR-052, FR-053; US-044, US-045; BR-055, BR-056; EDGE-048, EDGE-049; DEP-027. |
| P01-MVP-016 | Breed suggestion from a photo when registering a pet, within the chosen species, editable. | FR-054; US-043; BR-057; EDGE-050 to EDGE-052; DEP-028. |
| P01-MVP-017 | Minimal visible-issue check: two indications, a fixed non-diagnosis notice, a link to book, no medical content. | FR-055; US-046; BR-058, BR-059; EDGE-056; DEP-030. |
| P01-MVP-018 | Product ordering (US-027 to US-033) moves from DEFERRED to committed; texts unchanged. | 7 stories marked **Iteration 3: COMMITTED** (§2.5); no FR, AC or BR changed. |
| P01-OOS-017 to -022 | No storage or sending of photos; no paid, server-side or generative image analysis and no training; no medical diagnosis or advice; no photo functions for providers; no brands, exact products or catalog-image matching; no species detection. | Added to "Not included" (§2.1). P01-OOS-012 is amended as stated in the addendum (§9 there). |
| TD-35 | A pre-trained model in the owner's browser. | Technology decision recorded for P05; the requirements stay technology-neutral. |
| TD-36 to TD-40 | No photo leaves the device; results are editable suggestions; graceful fallback; minimal visible-issue check; owners only. | NFR-009, NFR-010; BR-056 to BR-060. |
| TD-41, TD-42 | Ordering committed; sprint SPRINT-003 / RELEASE-003 and priority order. | Iteration 3 status (§2.5); priority and sprint are planning decisions recorded for P03. |
| TD-19 | Standing rule: new refinements are approved unless the team objects; no new questions. | P02-ASM-022 to -026 recorded as CONFIRMED. No new open question. |
| P01 validation VAL-001 | The "nothing visible" indication must not reassure. | BR-058 and AC-180: it also recommends a veterinarian if the owner notices changes or the pet seems unwell. |

### Revision 4.1 — Validation Findings Addressed

`REQUIREMENTS_VALIDATION_V4.md` (PASS_WITH_WARNINGS, 4 medium, 9 low). On 2026-11-09 the team delegated the resolution of every finding ("haz lo que consideres y funcione mejor"). The decisions below were taken under that delegation and are recorded as team decisions TD-31 to TD-33.

| Finding | Decision | Effect in v4.1 |
|---|---|---|
| VAL-002 (species words inside offering names) | **TD-31:** a voice search first runs with the cleaned text. If it returns no result and species words were removed, it runs once more with the species words kept in the text (filler words still removed) and the same species filter. The text that produced the shown results is the one placed in the search box. | BR-053, EDGE-047, AC-159; FR-041 updated. |
| VAL-003 ("a domicilio" vs provider type) | **TD-32:** a question by **provider type** ("clínicas", "veterinarios independientes") filters by type. A question about **home visits** ("a domicilio") lists providers, of either type, with at least one service offered at the owner's home. | BR-054, AC-160; AC-131 reworded (type only); FR-044 updated. |
| VAL-001 (addendum not validated by P01), VAL-004 (TD-19 refinements not read) | **TD-33:** the team accepts the iteration 2 addendum and the refinements of v4.0 (BR-043, BR-044, BR-048, BR-049, BR-052, AC-148, P02-ASM-017 to -021) **by delegation**, without a formal P01 validation or an item-by-item review. | Recorded; READY_WITH_ASSUMPTIONS kept because the review was delegated, not performed (§12). |
| VAL-006 (order of the 5 items) | Providers are listed by name (alphabetical); offerings by price, lowest first, then by name; appointments nearest first (already BR-048). | BR-047 updated. |
| VAL-007 ("may be remembered") | The mute choice **is** remembered on the same device and browser; it is not stored by the platform. | FR-049, BR-049 updated. |
| VAL-008 (case/accents in BR-044) | Filler words are matched case- and accent-insensitively. | BR-044 updated. |
| VAL-010 (trace of promoted stories) | CR-027, P01-MVP-013 and TD-30 added to the trace of the 12 promoted stories (Markdown and JSON). | Trace lines updated. |
| VAL-012 (legend; US-019) | Legend completed. US-019 is left to P03 (a planning decision). | Legend updated. |
| VAL-005, VAL-009, VAL-011, VAL-013 | No change required by the validator. | — |

### Integration of Iteration 2 (v4.0)

CR-027 (`PRODUCT_VISION_V5_ITERATION2.md`) adds two voice capabilities required for the second version of the MVP and changes the iteration status of stories already specified in v3.0. This version integrates it as follows:

| Source | Content (paraphrase) | Effect in v4.0 |
|---|---|---|
| P01-MVP-011 | Voice search: the owner says what they need; the phrase is transcribed, cleaned of filler words, a spoken species sets the species filter, and the existing search runs. | New EPIC-009; FR-040, FR-041, FR-042; US-035; BR-042 to BR-044; EDGE-033 to EDGE-038. |
| P01-MVP-012 | VetCare Assistant for signed-in owners, by voice or text, read-only, answers from platform data (INT-01 to INT-06 and fallback), answers read aloud with mute/stop. | FR-043 to FR-049; US-036 to US-041; BR-045 to BR-049, BR-052; EDGE-039 to EDGE-046. |
| P01-MVP-013 | Pet management, catalog update/remove and appointment cancel/reschedule move from CONDITIONAL to committed for iteration 2; texts unchanged. | 12 stories marked **Iteration 2: COMMITTED** (§2.4); no FR, AC or BR changed. |
| P01-MVP-014 | Optional "Escuchar" (read aloud) on detail screens. | FR-050; US-042, marked **Iteration 2: CONDITIONAL**. |
| P01-OOS-011 to -016 | Actions by voice/assistant, generative AI and paid speech services, voice for providers, storing audio/transcripts/conversations, other languages and wake words, and product ordering in iteration 2 are out of scope. | Added to "Not included" (§2.1); ordering stories US-027 to US-033 marked **Iteration 2: DEFERRED** (TD-29); their requirements stay valid. |
| TD-21, TD-22 | Rule-based assistant; the browser's built-in speech capabilities. | Technology decisions recorded for P05; the requirements stay technology-neutral (P02 §6.2). TD-21 is reflected only as a product rule: answers come from platform data (BR-046). |
| TD-23 to TD-28 | Read-only assistant; owners only; Spanish (Colombia); typed input always available and fallbacks for unsupported browsers or denied microphone; nothing stored; voice replies on by default with mute. | BR-041, BR-045, BR-049 to BR-051; NFR-006 to NFR-008. |
| TD-30 | Iteration 2 sprint and priority order. | Planning decision, recorded for P03; P02 assigns no priority, sprint or release. |
| TD-19 | Standing rule (still in force): new refinements are approved unless the team objects; no new questions. | New assumptions P02-ASM-017 to -021 recorded as CONFIRMED (standing rule). No new open question. |

### v3.0 Metadata (kept for traceability)


- **Version:** 3.0
- **Stage:** P02 — Requirements Engineering
- **Status:** READY
- **Generated From:** `REQUIREMENTS_v2.md` (= REQUIREMENTS v2.0, verified by diff), `product_backlog_v2.json` (= P02 backlog v2.0, verified by diff), `PRODUCT_VISION_V4.md` (P01 v4.0 plus the appended answers to the Requirements v1.0 questions) and the team decisions TD-01 to TD-20 of 2026-10-10.
- **Validation Dependency:** `PRODUCT_VISION_VALIDATION.md` v4.0 (PASS_WITH_WARNINGS); `history/REQUIREMENTS_VALIDATION_v2.0.md` (PASS_WITH_WARNINGS), whose findings are addressed below.
- **Previous Versions:** `history/REQUIREMENTS_v2.0.md`, `history/product_backlog_v2.0.json`; v1.0 also in `history/`.
- **Generation Date:** 2026-10-10
- **Companion artifact:** `product_backlog.json` v3.0 (same IDs and content).

### Input Integrity Note

The team's answers were appended to the Product Vision rather than integrated into it, and P00 has still not been regenerated. This document integrates the answers directly and cites each one. Where an answer changes a P01 statement, the change is listed below (no silent resolution, SYSTEM_PROMPT §3). The appended answers have no P01 validation.

**Changes to P01 content made by the answers:**

- **Pet fields:** a pet now also has a **name** (A-P02Q-011), which was not in the P01 list (species, weight, age, height, breed). In v2.0 the mandatory fields were name, age and breed, so species was optional; **in v3.0 species is mandatory (TD-07)**.
- **Stock:** products now have **stock**. A-P02Q-003 says a product with no stock cannot be ordered; stock was not part of P01. In v3.0 it is an available / not available indicator (TD-13).
- **Order handling:** orders now have **statuses** and can be **cancelled** before dispatch (A-P02Q-003), which resolves P01-DECISION-015.

### Integration of the Team Decisions (v3.0)

The team answered every open question and confirmed every assumption in the cascade prompt of 2026-10-10. This version integrates those decisions directly; each change cites its decision. Decisions that only concern planning, UX or architecture are recorded here so later stages can trace them, but they change no requirement.

| Decision | Team decision (paraphrase) | Effect in v3.0 |
|---|---|---|
| TD-01 | All assumptions of UX_SPEC v1.0 and ARCHITECTURE v1.0 confirmed; structural and technical recommendations of ARCHITECTURE v1.0 approved; P04-PROP-001 to -008 approved. | No requirement change; recorded for P04/P05. |
| TD-02 | Product name: VetCare. | Name used in the document title context; no requirement change. |
| TD-03 | There will be a sign-out in both interfaces, in the menu, with no confirmation dialog, leading to the sign-in screen. Replaces the 'no sign-out' decision of AVISO-R1 (P02-Q-015). | New FR-039, US-034, BR-040, AC-112, AC-113, EDGE-031; sign-out removed from 'Not included'. |
| TD-04 | Password: minimum 8 characters, no other rules. | New BR-039, AC-102, AC-103, EDGE-028; FR-001, FR-002 updated. |
| TD-05 | Session: ends after 60 minutes idle or 12 hours after sign-in. | New NFR-005, AC-114, EDGE-032. |
| TD-06 | P02-Q-004: only pets of the same species as the service can be chosen. | BR-024 and EDGE-016 defined; FR-022 updated; AC-108, AC-109; P02-Q-004 resolved. |
| TD-07 | A pet's species is mandatory at registration; the option 'Sin especificar' is removed. | BR-037, FR-005 updated; AC-001, AC-003, AC-014, AC-015, AC-020 updated. |
| TD-08 | P02-Q-009: clinics must register an address at sign-up; they cannot remove it, only change it. | FR-002, FR-009, BR-026 updated; AC-104, AC-106; EDGE-017 defined, EDGE-027 new; P02-Q-009 resolved. |
| TD-09 | Independent veterinarians offer services only at the owner's home; their address is optional. | BR-007, FR-011, FR-019 updated; AC-105, AC-107; AC-024, AC-054 reworded. |
| TD-10 | Pet units: age in whole years (0 if under one year), weight in kg with one decimal, height in whole cm. | FR-005, BR-037 updated (P04-RD-003 resolved). |
| TD-11 | No personal-data regulation applies (P05-UNK-002); no backups and no real data in the demonstration (P05-RD-006). | §2.1 note; no requirement change. |
| TD-12 | P02-Q-001: one product per order, quantity 1 to 99; the total (price × quantity) is shown and payment happens outside the app; delivery address entered with each order; tabs 'Mis pedidos' and 'Pedidos'. | BR-020, BR-022 defined; FR-032 to FR-034 updated; AC-069, AC-072, AC-090 updated; AC-110; EDGE-029; P01-ASSUMPTION-026 confirmed; P02-Q-001 resolved. |
| TD-13 | P02-Q-017: stock is an available / not available indicator set by the provider; every new product is published as available. | BR-031 defined; FR-038 updated; AC-111; P02-Q-017 resolved. |
| TD-14 | Technology stack, hosting, account management and source repository decided by the team. | No requirement change; recorded in ARCHITECTURE v2.0 (P05), where technology belongs. |
| TD-15 | Contracts CTR-001 to CTR-007 are written in API_SPEC.yaml (P05); CTR-008 is written at the start of the sprint. | No requirement change; recorded for P05. |
| TD-16 | Sprint scope: the 14 P0 stories plus the new sign-out story are committed; the ordering stories US-027 to US-033 come first if time remains, and their screens are designed in P04; the rest of Groups A and B stay conditional without UX; unfinished work is deferred to a future iteration. | Planning decision for P03; no requirement change. |
| TD-17 | PRIOR-003: the assignments proposed by P03 are approved, including those of new stories. | Planning decision for P03. |
| TD-18 | PRIOR-004: the sprint is the 3 confirmed days (ASSUM-001); exact dates and hours per person are not recorded. | P01-QUESTION-032 resolved. |
| TD-19 | Standing rule: every new assumption or proposal generated by any stage of this cascade is approved unless the team says otherwise; no new questions. | New refinements in v3.0 are recorded as CONFIRMED (standing rule). |
| TD-20 | P05 must also produce API_SPEC.yaml and DATA_MODEL.md. | Recorded for P05. |

**Changes to earlier decisions (no silent resolution):**

- **Sign-out:** v2.0 excluded sign-out (AVISO-R1 approved the assumed answer to P02-Q-015). TD-03 reverses this: sign-out is now included (FR-039, US-034).
- **Pet species:** v2.0 made species optional (A-P02Q-011). TD-07 makes it mandatory.
- **Provider address:** v2.0 made the address optional for every provider (A-P01Q-030). TD-08 makes it mandatory for clinics; it stays optional for independent veterinarians.
- **Independent veterinarians:** v2.0 allowed any provider to offer services at its clinic (BR-007). TD-09 limits independent veterinarians to home services.
- **Assumptions:** all P02 assumptions (P02-ASM-001, -002, -004 to -016) are now CONFIRMED by the team (ASSUM-008, confirmed 2026-10-09), so no story depends on an unconfirmed assumption.

### Integration of the Team's Answers (v2.0, kept for traceability)

| Answer | Question | Team decision (paraphrase) | Effect in v2.0 |
|---|---|---|---|
| A-P02Q-002 | P02-Q-002 Prices shown? | Yes. | Prices on services and products (FR-011, FR-014, FR-019, FR-020; BR-027). |
| A-P02Q-003 | P02-Q-003 Order cancellation, status, owner view, removed product | Both owner and provider can cancel an order as long as it has not been dispatched. Three statuses: Confirmed (when placed); Dispatched or in delivery (prepared, the courier is on the way to the owner's address); Closed (delivered). All user types can see their orders. Only the veterinarian or clinic changes the status, forward only, one step at a time. A removed or out-of-stock product cannot be ordered. | New FR-034 to FR-038, US-029 to US-033; BR-023, BR-029 to BR-031; stock introduced (P02-Q-017). |
| A-P02Q-005 | P02-Q-005 Independent vet: one appointment per slot? | Yes. | FR-025, BR-013 confirmed. |
| A-P02Q-006 | P02-Q-006 Species values | Predefined. For this MVP, only dog and cat. | BR-032; FR-005, FR-011, FR-014, FR-018. |
| A-P02Q-007 | P02-Q-007 Working-hour format | Hours can differ by day and must start and end on the hour. | FR-010; BR-033. |
| A-P02Q-008 | P02-Q-008 Upcoming appointments when a pet or service is removed or hours change | "Se cancela" (they are cancelled). | FR-008, FR-010, FR-013; BR-034; EDGE-011 to -013 defined. |
| A-P02Q-010 | P02-Q-010 Provider contact | Only phone and email. | FR-009, FR-020; BR-038. |
| A-P02Q-011 | P02-Q-011 Mandatory pet fields | Name, age and breed. | FR-005; BR-037. Adds the pet's **name**, not in the earlier field list. |
| A-P02Q-012 | P02-Q-012 Same email for owner and provider accounts? | Yes. | BR-036; FR-003 (type chosen at sign-in). |
| A-P02Q-013 | P02-Q-013 Text search? | Yes, search matches text and also allows the species filter. | FR-017, FR-018. |
| A-P02Q-014 | P02-Q-014 Language, browsers, devices | Spanish. Compatibility with Google Chrome is enough. Available on computers and mobile phones. | NFR-003 updated; NFR-004 new. |
| A-P02Q-016 | P02-Q-016 Cancelled appointments shown? | Yes, shown as cancelled. | FR-026, FR-029; BR-035. |
| A-P02Q-P036 | P01-QUESTION-036 Delivery outside the platform? | Yes. | BR-028 confirmed. |
| A-P02Q-P038 | P01-QUESTION-038 Remove all pets? | Yes, but a service cannot be booked without at least one pet. | FR-008, BR-004 confirmed. |
| AVISO-R1 | Notice | "If a question was not answered, the assumed answer is approved." | Approves: P01-ASSUMPTION-019 (P01-QUESTION-029), P01-ASSUMPTION-023 (P01-QUESTION-039), no sign-out in the MVP (P02-Q-015), and the P01 build-order PROPOSAL (P01-QUESTION-032, for P03). Questions with no assumed answer stay open: P02-Q-001, P02-Q-004, P02-Q-009. |

In v2.0, AVISO-R1 left P02-Q-001, P02-Q-004 and P02-Q-009 open. They are resolved in v3.0 by TD-12, TD-06 and TD-08/TD-09.

### P02 v2.0 Validation Findings Addressed

| v1.0 finding | Treatment in v2.0 |
|---|---|
| v2.0 open decisions (P02-Q-001, -004, -009, -017, -018) affecting US-008, US-010, US-019, US-027, US-031 to US-033 | All resolved (TD-06, TD-08, TD-09, TD-12, TD-13; P02-ASM-011 confirmed). BR-022, BR-024, BR-031 and EDGE-016, EDGE-017 defined. |
| v2.0 new assumptions to confirm (P02-ASM-011 to -016) | Confirmed (ASSUM-008). |
| Stock wording presumed an indicator (US-033) | Now matches the decision (TD-13). |
| US-019 broad (8 points) | Unchanged in P02; splitting is a P03 decision. |
| P00 not regenerated (P01-QUESTION-033) | Still open; it does not affect requirements. |

## 2. Requirements Overview

### 2.1 Scope Summary

The requirements cover the MVP defined in P01 v4.0, as refined by the team's answers and decisions:

- Accounts for pet owners and providers; the same email can hold both, and the type is chosen at sign-in; passwords of at least 8 characters; sign-out; sessions that expire.
- Pet management: dog or cat; name, species, age and breed mandatory.
- Provider profile with phone and email, an address that is mandatory for clinics, and per-day working hours on the hour.
- Provider catalog of services and products with prices; independent veterinarians offer services only at home.
- Text search with a species filter.
- One-hour appointment scheduling, for pets of the service's species only.
- Appointment management by both parties, with automatic cancellations; cancelled appointments stay visible.
- Product ordering without payment: one product per order in a quantity of 1 to 99, three statuses, cancellation before dispatch, and an available / not available indicator. **Deferred in iteration 2 (TD-29); committed in iteration 3 (TD-41).**
- **(v4.0)** Voice search for pet owners: say what they need; spoken species sets the species filter; same results as a typed search.
- **(v4.0)** VetCare Assistant for pet owners: questions by voice or text about providers, offerings and prices, provider hours and contact, and their own upcoming appointments; help and fallback; answers read aloud, with mute and stop; read-only.
- **(v4.0)** Optional: listen to a provider's profile or an appointment.
- **(v5.0)** Search by photo for pet owners: a photo of a product or pet food becomes an editable search text; pet food sets the species filter; same results as a typed search.
- **(v5.0)** Breed suggestion from a photo when a pet is registered, within the species the owner chose; editable.
- **(v5.0)** A minimal visible-issue check from a photo: one of two indications, always with a non-diagnosis notice and a link to find and book a veterinarian.

**Platform:** web, Google Chrome, computers and phones. **Interface language:** Spanish.

**Not included (P01 Out of Scope, confirmed):**

- Provider verification.
- Area determination; cities other than Bogotá.
- Payments, notifications and real-time tracking.
- Different clinic/home scheduling rules.
- Ratings and reviews.
- Appointment confirmation.
- Administrator role.
- Clinic staff or capacity management.
- Product requests or reservations.
- **(v4.0)** Booking, cancelling, rescheduling, ordering or changing data through voice or the assistant (P01-OOS-011).
- **(v4.0)** Generative AI answers, external AI services, paid speech services (P01-OOS-012); medical or veterinary advice by the assistant (consequence of BR-046).
- **(v4.0)** Voice features and the assistant for providers (P01-OOS-013).
- **(v4.0)** Storing audio, transcriptions or assistant conversations (P01-OOS-014).
- **(v4.0)** Languages other than Spanish, wake words and continuous listening (P01-OOS-015).
- **(v4.0)** Product ordering in iteration 2 (P01-OOS-016, deferred, not cancelled). *Lifted in iteration 3 (TD-41).*
- **(v5.0)** Storing photos or sending them to the platform (P01-OOS-017).
- **(v5.0)** Server-side, paid or generative image analysis, external AI services with keys, and training models (P01-OOS-018). This amends the v4.0 item on external AI services for the photo capabilities only (TD-35).
- **(v5.0)** Medical diagnosis or advice from photos (P01-OOS-019).
- **(v5.0)** Photo functions for providers (P01-OOS-020).
- **(v5.0)** Recognizing brands or exact products, and matching against catalog images (P01-OOS-021).
- **(v5.0)** Detecting the species from a photo, and several pets in one photo (P01-OOS-022).

**No basis for:** performance or availability targets. **Personal data:** no regulation applies (TD-11); no backups and no real data in the demonstration (TD-11). Beyond password hashing (A-P01Q-015) and session expiry (TD-05), no privacy requirement is added.

### 2.2 Requirement Status

| Item | v5.0 | v4.1 | v3.0 | Notes |
|---|---|---|---|---|
| Epics | 10 | 9 | 8 | EPIC-010 new (v5.0); EPIC-009 new (v4.0) |
| Functional requirements | 55 | 50 | 39 | FR-051 to FR-055 new (v5.0); FR-040 to FR-050 new: DIRECT or DIRECT / REFINED 10, REFINED 1 |
| Non-functional requirements | 10 | 8 | 5 | NFR-009, NFR-010 new (v5.0); NFR-006 to NFR-008 new |
| User stories | 46 | 42 | 34 | US-043 to US-046 new (v5.0), DEFINED: 46; US-035 to US-042 new; DEFINED: 42 |
| Acceptance criteria | 183 | 160 | 114 | AC-161 to AC-183 new (v5.0), no v4.3 AC changed; AC-115 to AC-160 new (AC-159, AC-160 in v4.1); AC-131 reworded in v4.1; no v3.0 AC changed |
| Business rules | 60 | 54 | 40 | BR-055 to BR-060 new (v5.0); BR-041 to BR-054 new (BR-053, BR-054 in v4.1); 0 REQUIRES_DECISION |
| Edge cases | 56 | 47 | 32 | EDGE-048 to EDGE-056 new (v5.0); EDGE-033 to EDGE-047 new (EDGE-047 in v4.1); 0 REQUIRES_DECISION |
| Dependencies (P02) | 19 | 15 | 10 | DEP-027 to DEP-030 new (v5.0; DEP-023 to DEP-026 belong to P03 v3); DEP-018 to DEP-022 new (DEP-011 to DEP-017 belong to P03) |
| Assumptions (open) | 1 | 1 | 1 | P02-ASM-022 to -026 new, CONFIRMED (TD-19); P02-ASM-017 to -021 new, CONFIRMED (TD-19) |
| Open questions | 1 | 1 | 1 | no new question (TD-19); No new question (TD-19) |

**Story status values:**

- `DEFINED`: no assumption.
- `DEFINED_WITH_ASSUMPTIONS`: depends on a labeled assumption. (Not used in v3.0: every assumption is confirmed.)
- `PENDING_DECISION`: part of its behavior is REQUIRES_DECISION. (Not used in v3.0: every decision is made.)

### 2.3 Requirement Classification

| Scope | Functional requirements | Epics |
|---|---|---|
| MVP_CORE | 20 | EPIC-004, EPIC-005, EPIC-006, EPIC-009, EPIC-010 |
| MVP_SUPPORTING | 35 | EPIC-001, EPIC-002, EPIC-003, EPIC-007, EPIC-008, EPIC-009, EPIC-010 |
| FUTURE | 0 | — |
| OUT_OF_SCOPE | 0 | — |
| REQUIRES_DECISION | 0 | — |

FR-020 belongs to EPIC-005 (Core) but is classified MVP_SUPPORTING, following P01-MVP-008. FR-039 (sign-out) belongs to EPIC-001 (MVP_SUPPORTING). No requirement is REQUIRES_DECISION in v3.0.

**(v5.0)** EPIC-010 is MVP_CORE because search by photo (FR-051 to FR-053, P01-MVP-015) is Core; the breed suggestion and the visible-issue check (FR-054, FR-055; P01-MVP-016, -017) are MVP_SUPPORTING. No requirement is REQUIRES_DECISION in v5.0.

**(v4.0)** EPIC-009 is MVP_CORE because voice search (FR-040 to FR-042, P01-MVP-011) is Core; the assistant requirements (FR-043 to FR-050, P01-MVP-012, -014) are MVP_SUPPORTING. No requirement is REQUIRES_DECISION in v4.0.

### 2.4 Iteration 2 Scope (v4.0)

This table records the team's iteration decision (CR-027, TD-29, TD-30). It is **not** a priority, sprint or release assignment, which P03 makes. Requirement texts are unchanged by it.

| Iteration 2 status | Stories | Source |
|---|---|---|
| IMPLEMENTED (iteration 1) | US-001, US-002, US-003, US-008, US-009, US-010, US-013, US-016, US-017, US-018, US-019, US-020, US-021, US-024, US-034 | `docs/REQUIREMENTS_COVERAGE.md`; P10 |
| COMMITTED — new | US-035 to US-041 | P01-MVP-011, -012; TD-30 |
| COMMITTED — promoted from CONDITIONAL | US-004, US-005, US-006, US-007 (pets); US-011, US-012, US-014, US-015 (catalog); US-022, US-023, US-025, US-026 (appointments) | P01-MVP-013; P10 EVAL-003, -004, -005 |
| CONDITIONAL | US-042 | P01-MVP-014; TD-30 |
| DEFERRED | US-027 to US-033 (ordering) | P01-OOS-016; TD-29; P10 EVAL-002 |

Note: US-005 (View my pets) is partially available after iteration 1 (pets are listed). Its acceptance criteria must be verified, not re-implemented (P01-MVP-013 note).

### 2.5 Iteration 3 Scope (v5.0)

This table records the team's iteration decision (CR-033, TD-41, TD-42). It is **not** a priority, sprint or release assignment, which P03 makes. Requirement texts are unchanged by it.

| Iteration 3 status | Stories | Source |
|---|---|---|
| DONE (iterations 1 and 2) | US-001, US-002, US-003, US-004, US-005, US-006, US-007, US-008, US-009, US-010, US-011, US-012, US-013, US-014, US-015, US-016, US-017, US-018, US-019, US-020, US-021, US-022, US-023, US-024, US-025, US-026, US-034, US-035, US-036, US-037, US-038, US-039, US-040, US-041, US-042 | `docs/REQUIREMENTS_COVERAGE.md`; P10 issue 3 |
| COMMITTED — new | US-043, US-044, US-045, US-046 (US-046 lowest priority, TD-42) | P01-MVP-015 to -017; TD-42 |
| COMMITTED — promoted from DEFERRED | US-027 to US-033 (ordering) | P01-MVP-018; TD-41; P10 EVAL-002 |

## 3. Epics

| Epic ID | Name | Description | Product Objective | Scope |
|---|---|---|---|---|
| EPIC-001 | Accounts and Access | Self-registration as a pet owner or as a provider, sign-in choosing the account type, access to the interface of that type, and sign-out. | Separate the two sides of the platform and link pets, catalogs, appointments and orders to their users. | MVP_SUPPORTING |
| EPIC-002 | Pet Management | Registration and maintenance of the pet owner's pets. | Let appointments be booked for a specific pet. | MVP_SUPPORTING |
| EPIC-003 | Provider Profile and Working Hours | The provider's public profile and the days and hours in which it accepts appointments. | Let owners identify and reach a provider, and define when it can be booked. | MVP_SUPPORTING |
| EPIC-004 | Provider Catalog | Publication and maintenance of the provider's services and products, with prices. | Provide the offerings that owners can find, book and order. | MVP_CORE |
| EPIC-005 | Search and Discovery | Text search of services and products across all providers in Bogotá, species filter, and provider profiles. | Let owners find veterinary services in one place without using other channels. | MVP_CORE |
| EPIC-006 | Appointment Scheduling | Booking of one-hour appointments for a pet within the provider's working hours, at the clinic or at home. | Let owners access the service they found: the outcome of the core journey. | MVP_CORE |
| EPIC-007 | Appointment Management | Viewing, cancelling and rescheduling appointments, by the owner and by the provider; automatic cancellations. | Keep both parties' schedules accurate. | MVP_SUPPORTING |
| EPIC-008 | Product Ordering | Direct ordering of one product per order, in a chosen quantity, to the owner's address without payment; order statuses, order cancellation and a product stock indicator. | Let owners obtain products from the platform (team decision; not required for the core value). | MVP_SUPPORTING |
| EPIC-009 | Voice Search and Assistant **(v4.0)** | Search by voice, and a read-only assistant that pet owners can ask by voice or text about providers, offerings, prices, hours and their own appointments, with answers read aloud. | Let owners find offerings and get information without typing or navigating several screens (course requirement: speech-to-text and text-to-speech). | MVP_CORE |
| EPIC-010 | Photo Recognition **(v5.0)** | Suggestions from a photo taken or chosen by the pet owner: a search text for products and pet food, the breed of a pet being registered, and a minimal, non-diagnostic indication about something visible on the pet. Photos are never stored; every result is an editable suggestion. | Let owners find offerings and register pets without knowing names, and nudge them toward a veterinarian when something visible worries them. | MVP_CORE |

**Related Product Vision elements:**

- **EPIC-001:** P01-MVP-006, P01-NEED-009, A-P01Q-005, A-P01Q-012, A-P02Q-012, TD-03
- **EPIC-002:** P01-MVP-005, P01-NEED-002, A-P01Q-010, A-P01Q-031, A-P02Q-011
- **EPIC-003:** P01-MVP-008, P01-MVP-010, P01-NEED-010, P01-NEED-012, A-P01Q-021, A-P01Q-025, A-P01Q-030, A-P02Q-007, A-P02Q-010
- **EPIC-004:** P01-MVP-003, P01-NEED-006, P01-NEED-007, A-P01Q-002, A-P01Q-008, A-P01Q-009, A-P01Q-023, A-P01Q-028, A-P02Q-002, A-P02Q-006
- **EPIC-005:** P01-MVP-001, P01-NEED-001, P01-NEED-003, P01-NEED-010, A-P01Q-003, A-P01Q-011, A-P01Q-021, A-P01Q-022, A-P02Q-013
- **EPIC-006:** P01-MVP-002, P01-NEED-004, P01-SUCCESS-007, A-P01Q-017, A-P01Q-019, A-P01Q-022, A-P01Q-025, A-P01Q-031, A-P02Q-005
- **EPIC-007:** P01-MVP-007, P01-NEED-004, P01-NEED-008, A-P01Q-019, A-P01Q-026, A-P02Q-008, A-P02Q-016
- **EPIC-008:** P01-MVP-009, P01-NEED-011, P01-NEED-012, A-P01Q-024, A-P02Q-003, A-P02Q-P036, TD-12, TD-13
- **EPIC-009 (v4.0):** P01-MVP-011, P01-MVP-012, P01-MVP-014, P01-NEED-013, P01-NEED-014, P01-SUCCESS-009 to -011, CR-027, TD-21 to TD-28
- **EPIC-010 (v5.0):** P01-MVP-015, P01-MVP-016, P01-MVP-017, P01-NEED-015, P01-NEED-016, P01-NEED-017, P01-SUCCESS-012, P01-SUCCESS-013, P01-SUCCESS-014, P01-SUCCESS-015, CR-033, TD-35, TD-36, TD-37, TD-38, TD-39, TD-40

## 4. Functional Requirements

Priority is not assigned in P02 (P03 — Planning). The **Traceability** column starts with the basis classification. `CONFIRMED_ASSUMPTION` marks a part that was an assumption in v2.0 and is now confirmed by the team.

| ID | Requirement | Epic | Scope | Priority Status | Traceability |
|---|---|---|---|---|---|
| FR-001 | **Pet owner sign-up.** The platform shall allow a person to create a pet owner account by providing a name, an email and a password of at least 8 characters, and by registering at least one pet during sign-up. | EPIC-001 | MVP_SUPPORTING | Unassigned (P03) | DIRECT — P01-MVP-006, P01-MVP-005; P00 ANS-Q015; A-P01Q-010, -012; A-P02Q-012; password length: TD-04 |
| FR-002 | **Provider sign-up.** The platform shall allow a person to create a provider account by providing a name, an email, a password of at least 8 characters, and whether the provider is a veterinary clinic or an independent veterinarian. A clinic shall also provide its address. | EPIC-001 | MVP_SUPPORTING | Unassigned (P03) | DIRECT — P01-MVP-006; A-P01Q-005, -011, -012; provider type as an account attribute: P01-ASSUMPTION-019 (approved, AVISO-R1); password length: TD-04; clinic address: TD-08 |
| FR-003 | **Sign-in.** The platform shall allow a registered user to sign in with their email and password, choosing whether to enter as a pet owner or as a provider. | EPIC-001 | MVP_SUPPORTING | Unassigned (P03) | DIRECT / CONFIRMED_ASSUMPTION — A-P01Q-012 ("entrar como un tipo u otro"); A-P02Q-012; email and password as credentials: P02-ASM-001 |
| FR-004 | **Interface by account type.** After signing in, the platform shall give each user access only to the interface of the account type they entered as (pet owner or provider). | EPIC-001 | MVP_SUPPORTING | Unassigned (P03) | DIRECT — A-P01Q-012 |
| FR-005 | **Pet registration.** The platform shall allow a pet owner to register a pet with its name, species (dog or cat), age in whole years (0 if under one year), breed, and optionally its weight in kg with one decimal and its height in whole cm. Name, species, age and breed are mandatory. | EPIC-002 | MVP_SUPPORTING | Unassigned (P03) | DIRECT — P01-MVP-005; P00 ANS-Q008; A-P02Q-006, -011; species mandatory: TD-07; units: TD-10 |
| FR-006 | **View pets.** The platform shall allow a pet owner to view the list of their registered pets. | EPIC-002 | MVP_SUPPORTING | Unassigned (P03) | REFINED — P01-MVP-005 (needed to edit, remove and select pets) |
| FR-007 | **Edit pet.** The platform shall allow a pet owner to edit the data of one of their pets. | EPIC-002 | MVP_SUPPORTING | Unassigned (P03) | DIRECT — P01-MVP-005; A-P01Q-031 |
| FR-008 | **Remove pet.** The platform shall allow a pet owner to remove one of their pets, including their last remaining pet. Upcoming appointments for a removed pet are cancelled. | EPIC-002 | MVP_SUPPORTING | Unassigned (P03) | DIRECT — A-P01Q-031; A-P02Q-008, -P038 |
| FR-009 | **Provider public profile.** The platform shall allow a provider to maintain a public profile containing its name, a contact phone number and email, and an address. The address is mandatory for a clinic, which can change it but not remove it, and optional for an independent veterinarian. | EPIC-003 | MVP_SUPPORTING | Unassigned (P03) | DIRECT — P01-MVP-008; A-P01Q-021, -030; A-P02Q-010; address rule: TD-08, TD-09 |
| FR-010 | **Working days and hours.** The platform shall allow a provider to define, for each day of the week, whether it works and its working hours, which must start and end on the hour. If a change leaves upcoming appointments outside the working hours, those appointments are cancelled. | EPIC-003 | MVP_SUPPORTING | Unassigned (P03) | DIRECT / CONFIRMED_ASSUMPTION — P01-MVP-010; A-P01Q-025; A-P02Q-007, -008; weekly pattern: P02-ASM-010 |
| FR-011 | **Publish service.** The platform shall allow a provider to publish a service, indicating its name, its price, the single species it applies to (dog or cat), and where it is offered. A clinic offers it at its clinic, at the owner's home, or both; an independent veterinarian offers it only at the owner's home. | EPIC-004 | MVP_CORE | Unassigned (P03) | DIRECT / CONFIRMED_ASSUMPTION — P01-MVP-003; A-P01Q-008, -009; A-P02Q-002, -006; name: P02-ASM-004; price mandatory: P02-ASM-014; independent vets home only: TD-09 |
| FR-012 | **Update service.** The platform shall allow a provider to update the details of one of its services. | EPIC-004 | MVP_CORE | Unassigned (P03) | DIRECT — P01-MVP-003; P01-NEED-007; A-P01Q-023 |
| FR-013 | **Remove service.** The platform shall allow a provider to remove one of its services from its catalog. Upcoming appointments for a removed service are cancelled. | EPIC-004 | MVP_CORE | Unassigned (P03) | DIRECT — P01-MVP-003; P01-NEED-007; A-P02Q-008 |
| FR-014 | **Publish product.** The platform shall allow a provider to publish a product, indicating its name, its price and the single species it applies to (dog or cat). | EPIC-004 | MVP_CORE | Unassigned (P03) | DIRECT / CONFIRMED_ASSUMPTION — P01-MVP-003; A-P01Q-002, -028; A-P02Q-002, -006; name: P02-ASM-004; price mandatory: P02-ASM-014 |
| FR-015 | **Update product.** The platform shall allow a provider to update the details of one of its products. | EPIC-004 | MVP_CORE | Unassigned (P03) | DIRECT — P01-MVP-003; P01-NEED-007 |
| FR-016 | **Remove product.** The platform shall allow a provider to remove one of its products from its catalog; a removed product can no longer be ordered. | EPIC-004 | MVP_CORE | Unassigned (P03) | DIRECT / CONFIRMED_ASSUMPTION — P01-MVP-003; A-P02Q-003; existing orders unaffected: P02-ASM-012 |
| FR-017 | **Search offerings.** The platform shall allow a pet owner to search by text the services and products published by all providers, with no filtering by the owner's location. | EPIC-005 | MVP_CORE | Unassigned (P03) | DIRECT / CONFIRMED_ASSUMPTION — P01-MVP-001; A-P01Q-003, -022; A-P02Q-013; P01-OOS-002; matched fields: P02-ASM-013 |
| FR-018 | **Species filter.** The platform shall allow a pet owner to filter search results by the species the service or product applies to (dog or cat), independently of the pets registered in their account. | EPIC-005 | MVP_CORE | Unassigned (P03) | DIRECT — P01-MVP-001; A-P01Q-022; A-P02Q-006, -013 |
| FR-019 | **Result details.** Each search result shall show its price, whether it is offered by a veterinary clinic or by an independent veterinarian and, for services, whether it is offered at the clinic, at home, or both (independent veterinarians: at home only). | EPIC-005 | MVP_CORE | Unassigned (P03) | DIRECT — P01-NEED-003; A-P01Q-009, -011; A-P02Q-002; TD-09 |
| FR-020 | **View provider profile.** The platform shall allow a pet owner to view a provider's public profile, showing its name, address (if provided), phone, email, provider type, and the services and products it offers with their prices. | EPIC-005 | MVP_SUPPORTING | Unassigned (P03) | DIRECT — P01-MVP-008 (Supporting); P01-NEED-010; A-P01Q-011, -021, -030; A-P02Q-002, -010 |
| FR-021 | **Show available slots.** For a selected service, the platform shall show the pet owner the available one-hour appointment slots within the provider's working days and hours. | EPIC-006 | MVP_CORE | Unassigned (P03) | DIRECT — P01-MVP-002; A-P01Q-021, -025 |
| FR-022 | **Book appointment.** The platform shall allow a pet owner with at least one registered pet to book an appointment for a selected service by choosing one of their pets of the service's species and an available one-hour slot. The appointment is scheduled immediately, with no confirmation by the provider. | EPIC-006 | MVP_CORE | Unassigned (P03) | DIRECT — P01-MVP-002; A-P01Q-019, -022, -025, -031; same species only: TD-06 |
| FR-023 | **Home-visit address.** When the booked service is to be performed at the owner's home, the platform shall require the pet owner to enter the address of the visit when booking. | EPIC-006 | MVP_CORE | Unassigned (P03) | DIRECT / CONFIRMED_ASSUMPTION — A-P01Q-017; modality choice for services offered both ways: P02-ASM-005 |
| FR-024 | **Clinic availability.** For a veterinary clinic, every one-hour slot within its working days and hours shall remain available regardless of how many appointments are already booked in it. | EPIC-006 | MVP_CORE | Unassigned (P03) | DIRECT — A-P01Q-025; P01-OOS-009 |
| FR-025 | **Independent veterinarian availability.** For an independent veterinarian, a one-hour slot shall become unavailable once an appointment is booked in it. | EPIC-006 | MVP_CORE | Unassigned (P03) | DIRECT — A-P01Q-019; A-P02Q-005 |
| FR-026 | **Owner views appointments.** The platform shall allow a pet owner to view their appointments with their current details and status, including changes made by the provider and cancelled appointments, which are shown as cancelled. | EPIC-007 | MVP_SUPPORTING | Unassigned (P03) | DIRECT — P01-ASSUMPTION-023 (approved, AVISO-R1); A-P01Q-019, -026; A-P02Q-016 |
| FR-027 | **Owner cancels appointment.** The platform shall allow a pet owner to cancel one of their appointments at any time before it takes place. | EPIC-007 | MVP_SUPPORTING | Unassigned (P03) | DIRECT — P01-MVP-007; A-P01Q-019 |
| FR-028 | **Owner reschedules appointment.** The platform shall allow a pet owner to change the date and time of one of their appointments to another available slot, at any time before it takes place. | EPIC-007 | MVP_SUPPORTING | Unassigned (P03) | DIRECT — P01-MVP-007; A-P01Q-019 |
| FR-029 | **Provider views appointments.** The platform shall give each provider a space showing the appointments booked with it, including for each one the service, date and time, pet, owner's name, modality, status and, for home visits, the address. Cancelled appointments are shown as cancelled. | EPIC-007 | MVP_SUPPORTING | Unassigned (P03) | DIRECT / CONFIRMED_ASSUMPTION — P01-MVP-007; A-P01Q-017, -026; A-P02Q-016; details shown: P02-ASM-008 |
| FR-030 | **Provider cancels appointment.** The platform shall allow a provider to cancel an appointment booked with it, before it takes place. | EPIC-007 | MVP_SUPPORTING | Unassigned (P03) | DIRECT — P01-MVP-007; A-P01Q-026 |
| FR-031 | **Provider reschedules appointment.** The platform shall allow a provider to change the date and time of an appointment booked with it to another available slot, before it takes place. | EPIC-007 | MVP_SUPPORTING | Unassigned (P03) | DIRECT — P01-MVP-007; A-P01Q-026 |
| FR-032 | **Order product.** The platform shall allow a pet owner to order one available product directly from the provider that offers it, choosing a quantity from 1 to 99 and entering a delivery address for that order, without any payment in the platform and without a request or reservation step. The total (price × quantity) is shown before ordering. The order is created with status Confirmed. | EPIC-008 | MVP_SUPPORTING | Unassigned (P03) | DIRECT — P01-MVP-009; A-P01Q-024; A-P02Q-003; address per order: P01-ASSUMPTION-026 (confirmed, TD-12); contents and quantity: TD-12 |
| FR-033 | **Provider views orders.** The platform shall allow a provider to view the product orders placed with it, including the product, the quantity, the owner's name, the delivery address and the status. | EPIC-008 | MVP_SUPPORTING | Unassigned (P03) | DIRECT — P01-ASSUMPTION-022 (confirmed); A-P01Q-024; A-P02Q-003; quantity: TD-12 |
| FR-034 | **Owner views orders.** The platform shall allow a pet owner to view their product orders with the product, the quantity, the provider, the delivery address and the status. | EPIC-008 | MVP_SUPPORTING | Unassigned (P03) | DIRECT — A-P02Q-003 ("all user types can see their orders"); quantity: TD-12 |
| FR-035 | **Provider updates order status.** The platform shall allow a provider to move an order placed with it forward through the statuses Confirmed → Dispatched/In delivery → Closed, one step at a time and never backwards. Only the provider can change the status. | EPIC-008 | MVP_SUPPORTING | Unassigned (P03) | DIRECT / CONFIRMED_ASSUMPTION — A-P02Q-003; single combined status: P02-ASM-015 |
| FR-036 | **Owner cancels order.** The platform shall allow a pet owner to cancel one of their orders while it has not been dispatched. | EPIC-008 | MVP_SUPPORTING | Unassigned (P03) | DIRECT / CONFIRMED_ASSUMPTION — A-P02Q-003; shown as cancelled: P02-ASM-011 |
| FR-037 | **Provider cancels order.** The platform shall allow a provider to cancel an order placed with it while it has not been dispatched. | EPIC-008 | MVP_SUPPORTING | Unassigned (P03) | DIRECT / CONFIRMED_ASSUMPTION — A-P02Q-003; shown as cancelled: P02-ASM-011 |
| FR-038 | **Product stock availability.** The platform shall allow a provider to mark each of its products as available or not available, and shall not allow ordering a product that is not available. A newly published product is available. | EPIC-008 | MVP_SUPPORTING | Unassigned (P03) | DIRECT — A-P02Q-003 ("no hay stock"); indicator and default: TD-13; not-available products stay visible: P02-ASM-016 |
| FR-039 | **Sign-out.** The platform shall allow a signed-in user of either account type to sign out from the menu of their interface, ending the session and returning to the sign-in screen. | EPIC-001 | MVP_SUPPORTING | Unassigned (P03) | DIRECT — TD-03 (replaces the no-sign-out decision of AVISO-R1) |
| FR-040 | **Voice search input (v4.0).** The platform shall allow a signed-in pet owner to start a search from the search screen by speaking a phrase in Spanish instead of typing it. The phrase is converted into text, and the owner can see what was heard. | EPIC-009 | MVP_CORE | Unassigned (P03) | DIRECT — P01-MVP-011; P01-NEED-013; TD-24, TD-25 |
| FR-041 | **Voice phrase interpretation (v4.0).** For a voice search, the platform shall interpret the phrase before searching: when it names a species (dog or cat), the species filter is set to that species; the species words and the filler words defined in BR-043 and BR-044 are removed; the remaining text is placed in the search box, where the owner can edit it, and the search runs with that text and filter. If no text remains, no search runs and the owner is asked to say or type what they need. If the search returns no result and species words were removed, it runs once more with those words kept (BR-053). | EPIC-009 | MVP_CORE | Unassigned (P03) | DIRECT / REFINED — P01-MVP-011 (species and filler rules); word lists refined in BR-043, BR-044 (P02-ASM-017, CONFIRMED by TD-19); retry: TD-31 |
| FR-042 | **Voice capture feedback (v4.0).** While listening, the platform shall show a visible listening state and let the owner stop. When nothing is recognized, no search runs and the owner is told so and can retry or type. | EPIC-009 | MVP_CORE | Unassigned (P03) | DIRECT — P01-MVP-011; TD-26 |
| FR-043 | **Assistant conversation (v4.0).** The platform shall offer signed-in pet owners an assistant, opened from their interface, where they can ask questions by typing or, when supported, by voice, and see their questions and the assistant's answers as a conversation during the visit. | EPIC-009 | MVP_SUPPORTING | Unassigned (P03) | DIRECT — P01-MVP-012; TD-24, TD-26, TD-27 |
| FR-044 | **Assistant: providers (v4.0).** The assistant shall answer questions about the available providers (all, only clinics, only independent veterinarians, or those offering home visits) and about a named provider's address, contact and working days and hours, using the providers' public profiles and working hours. | EPIC-009 | MVP_SUPPORTING | Unassigned (P03) | DIRECT — P01-MVP-012 (INT-01, INT-04); home-visit meaning: TD-32 |
| FR-045 | **Assistant: offerings and prices (v4.0).** The assistant shall answer which services or products match a requested name, optionally for a species, with their price and provider, using the same matching as the text search and the species filter. | EPIC-009 | MVP_SUPPORTING | Unassigned (P03) | DIRECT — P01-MVP-012 (INT-02, INT-03); same matching: REFINED (BR-042) |
| FR-046 | **Assistant: my appointments (v4.0).** The assistant shall answer a pet owner's questions about their own upcoming scheduled appointments, with date, time, service, provider and pet. | EPIC-009 | MVP_SUPPORTING | Unassigned (P03) | DIRECT — P01-MVP-012 (INT-05); "upcoming": P02-ASM-018 (CONFIRMED, TD-19) |
| FR-047 | **Assistant: help and fallback (v4.0).** The assistant shall answer requests for help with example questions; when a question is not recognized, it shall say so and show example questions; when a question is recognized but no data matches, it shall say so explicitly instead of guessing. | EPIC-009 | MVP_SUPPORTING | Unassigned (P03) | DIRECT — P01-MVP-012 (INT-06, fallback) |
| FR-048 | **Assistant answer format (v4.0).** Each answer that lists items shall list at most 5, state the total when there are more, and link each item (and, for offerings, the full results) to the corresponding screen. | EPIC-009 | MVP_SUPPORTING | Unassigned (P03) | DIRECT / REFINED — P01-MVP-012 ("at most N, e.g. 5", links); total and results link: P02-ASM-019 (CONFIRMED, TD-19) |
| FR-049 | **Spoken answers (v4.0).** The assistant shall read each answer aloud in Spanish in addition to showing it as text. Voice replies are on by default; the owner can mute and unmute them and stop a reading in progress; the mute choice is remembered on the same device and browser. | EPIC-009 | MVP_SUPPORTING | Unassigned (P03) | DIRECT — P01-MVP-012; TD-25, TD-28 |
| FR-050 | **Read aloud on detail screens (v4.0, optional).** The platform shall allow a pet owner to listen to a spoken summary of a provider's public profile and of one of their appointments. | EPIC-009 | MVP_SUPPORTING | Unassigned (P03) | REFINED — P01-MVP-014 (CONDITIONAL, TD-30); summary contents: P02-ASM-020 (CONFIRMED, TD-19) |
| FR-051 | **Photo input (v5.0).** Where a photo function is offered (FR-052, FR-054, FR-055), the platform shall allow a pet owner to take a photo with the device camera or choose an image from the device, shall show a preview and a visible analyzing state, and shall let the owner cancel. Typing remains available. | EPIC-010 | MVP_CORE | Unassigned (P03) | DIRECT — P01-MVP-015, -016, -017; TD-38, TD-40 |
| FR-052 | **Search by photo (v5.0).** From the search screen, the platform shall turn a photo of a product or of pet food into a suggested search text in Spanish taken from the fixed category list of BR-055; place it in the search box, where the owner can edit it; and run the search with that text, with the same results as a typed search (BR-042). When the photo is recognized as food or treats for dogs or for cats, the species filter is set to that species. | EPIC-010 | MVP_CORE | Unassigned (P03) | DIRECT / REFINED — P01-MVP-015; P01-NEED-016; same search: BR-042; category texts: P02-ASM-022 (CONFIRMED, TD-19) |
| FR-053 | **Photo not recognized (v5.0).** When a photo cannot be recognized with enough confidence for the function in use, the platform shall not run a search, fill or change any field, or show an indication; it shall tell the owner and let them try another photo or type. | EPIC-010 | MVP_CORE | Unassigned (P03) | DIRECT — P01-MVP-015, -016, -017; TD-37; threshold: P02-ASM-025 (CONFIRMED, TD-19) |
| FR-054 | **Breed suggestion from a photo (v5.0).** When a pet is registered (at owner sign-up or when adding a pet), after the owner has chosen the species, the platform shall allow the owner to get a breed suggestion from a photo, taken from the breed list of that species (BR-057). The suggestion fills the breed field, which the owner can change before saving. The species is never changed by the photo. | EPIC-010 | MVP_SUPPORTING | Unassigned (P03) | DIRECT / REFINED — P01-MVP-016; P01-NEED-015; FR-005, BR-037; breed lists: P02-ASM-023 (CONFIRMED, TD-19) |
| FR-055 | **Visible-issue check (v5.0).** The platform shall offer signed-in pet owners a check where they provide a photo of a part of their pet and receive exactly one of two indications, always with the fixed non-diagnosis notice and a link to find and book a veterinarian, within the limits of BR-058 and BR-059. | EPIC-010 | MVP_SUPPORTING | Unassigned (P03) | DIRECT — P01-MVP-017; P01-NEED-017; TD-39; P01-OOS-019 |

## 5. Non-Functional Requirements

| ID | Category | Requirement | Scope | Traceability |
|---|---|---|---|---|
| NFR-001 | Security | Passwords shall be stored in hashed form and never in plain text. The hashing method is not defined at this stage (P05 — Architecture). | MVP_SUPPORTING | DIRECT — P00 ANS-Q015; P01-MVP-006 |
| NFR-002 | Security (authorization) | Only signed-in users shall access account functionality. Each user shall view and modify only their own data (pets, profile, catalog, appointments, orders), except information the product makes public (provider profiles and offerings) and information shared between the two parties of an appointment or order. | MVP_SUPPORTING | REFINED — P01-MVP-006; A-P01Q-012 |
| NFR-003 | Platform and compatibility | The product shall be a web application that works in Google Chrome on computers and on mobile phones. **Applies to all user stories.** | MVP_SUPPORTING | DIRECT — P00 [PLAT], ANS-Q016; A-P02Q-014 |
| NFR-004 | Language | The user interface shall be in Spanish. **Applies to all user stories.** | MVP_SUPPORTING | DIRECT — A-P02Q-014 |
| NFR-005 | Security (sessions) | A session shall end after 60 minutes without activity or 12 hours after sign-in, whichever comes first; the user must then sign in again. | MVP_SUPPORTING | DIRECT — TD-05 (P05-RD-003 approved) |
| NFR-006 | Accessibility and fallback **(v4.0)** | Every voice function shall have a typed or visual equivalent. When voice input is not supported by the browser, voice input controls shall not be shown; when voice output is not supported, answers shall be shown as text only and voice output controls shall not be shown; when microphone permission is denied, the user shall be told so and typing remains available. A visible state shall show when the platform is listening. | MVP_SUPPORTING | DIRECT — TD-26; P01-SUCCESS-011 |
| NFR-007 | Privacy **(v4.0)** | The platform shall not store audio, voice transcriptions or assistant conversations. Voice recognition may be processed by the browser's own service outside the platform (P01-ASSUMPTION-028, accepted under TD-11). | MVP_SUPPORTING | DIRECT — TD-27; TD-11 |
| NFR-008 | Language (voice) **(v4.0)** | Voice recognition and spoken answers shall use Spanish (Colombia). Extends NFR-004 to voice. | MVP_SUPPORTING | DIRECT — TD-25; NFR-004 |
| NFR-009 | Privacy (photos) **(v5.0)** | The platform shall not store photos and shall not send them to the platform; only the resulting text (a search text, a breed, an indication) is used, as if typed or chosen by the owner. A photo is discarded when the owner leaves the screen or takes another photo. | MVP_SUPPORTING | DIRECT — TD-36; P01-OOS-017; P01-SUCCESS-015 |
| NFR-010 | Fallback (photos) **(v5.0)** | Every photo function shall have a typed equivalent. When a photo function cannot be used on the device or browser, its control shall not be shown, or, if it fails while starting, the owner shall be told and the rest of the screen shall work as before. | MVP_SUPPORTING | DIRECT — TD-38; P01-SUCCESS-015 |

## 6. User Stories

### US-001 — Sign up as a pet owner with my first pet

- **Epic:** EPIC-001
- **Requirement(s):** FR-001, FR-005, NFR-001
- **User Story:** As a pet owner, I want to create an account with my name, email and password and the data of at least one pet, so that I can use the platform to find services and book appointments for my pet.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** IMPLEMENTED in iteration 1; no change
- **P01 trace:** P01-MVP-006, P01-MVP-005, P01-NEED-002, P01-NEED-009, P01-SUCCESS-001, P01-SUCCESS-005, A-P01Q-010, A-P01Q-012, A-P02Q-006, A-P02Q-011, A-P02Q-012, TD-04, TD-07, TD-10

#### Acceptance Criteria

- AC-001:
  - Given a person without a pet owner account
  - When they submit a name, an email, a password of at least 8 characters and one pet with at least its name, species, age and breed
  - Then a pet owner account is created with that pet registered
- AC-002:
  - Given a person completing pet owner sign-up
  - When they try to finish without registering any pet
  - Then the account is not created and they are told that at least one pet is required
- AC-003:
  - Given a person completing pet owner sign-up
  - When the name, email or password, or the pet's name, species, age or breed, is missing
  - Then the account is not created and the missing field is indicated
- AC-004:
  - Given an email that already belongs to another pet owner account
  - When a person tries to sign up as a pet owner with that email
  - Then the account is not created (P02-ASM-002)
- AC-005:
  - Given a pet owner account has just been created
  - When its stored credentials are inspected
  - Then the password is not stored in plain text
- AC-074:
  - Given an email that belongs to a provider account
  - When a person signs up as a pet owner with that email
  - Then the pet owner account is created
- AC-075:
  - Given a person registering a pet
  - When they choose the pet's species
  - Then only dog or cat can be chosen
- AC-102:
  - Given a person completing pet owner sign-up
  - When the password has fewer than 8 characters
  - Then the account is not created and the password is indicated as too short

#### Business Rules

- BR-001, BR-003, BR-032, BR-036, BR-037, BR-039

#### Edge Cases

- EDGE-001, EDGE-002, EDGE-028

#### Dependencies

- None

#### Open Questions

- None

### US-002 — Sign up as a provider

- **Epic:** EPIC-001
- **Requirement(s):** FR-002, NFR-001
- **User Story:** As a veterinary clinic or independent veterinarian, I want to create a provider account indicating which of the two I am and, for a clinic, its address, so that I can publish my services and products to pet owners.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** IMPLEMENTED in iteration 1; no change
- **P01 trace:** P01-MVP-006, P01-NEED-009, P01-SUCCESS-002, P01-SUCCESS-005, A-P01Q-005, A-P01Q-011, A-P01Q-012, A-P02Q-012, TD-04, TD-08, TD-09

#### Acceptance Criteria

- AC-006:
  - Given a person without a provider account
  - When they submit a name, an email, a password of at least 8 characters and the provider type (clinic or independent veterinarian) and, for a clinic, its address
  - Then a provider account of that type is created
- AC-007:
  - Given a person completing provider sign-up
  - When they do not indicate the provider type
  - Then the account is not created and the missing type is indicated
- AC-008:
  - Given an email that already belongs to another provider account
  - When a person tries to sign up as a provider with that email
  - Then the account is not created (P02-ASM-002)
- AC-009:
  - Given a provider account has just been created
  - When its stored credentials are inspected
  - Then the password is not stored in plain text
- AC-076:
  - Given an email that belongs to a pet owner account
  - When a person signs up as a provider with that email
  - Then the provider account is created
- AC-103:
  - Given a person completing provider sign-up
  - When the password has fewer than 8 characters
  - Then the account is not created and the password is indicated as too short
- AC-104:
  - Given a person signing up as a clinic
  - When they do not enter an address
  - Then the account is not created and the address is indicated as required
- AC-105:
  - Given a person signing up as an independent veterinarian
  - When they do not enter an address
  - Then the provider account is created

#### Business Rules

- BR-001, BR-002, BR-036, BR-026, BR-039

#### Edge Cases

- EDGE-002, EDGE-028

#### Dependencies

- None

#### Open Questions

- None

### US-003 — Sign in to my interface

- **Epic:** EPIC-001
- **Requirement(s):** FR-003, FR-004, NFR-002, NFR-005
- **User Story:** As a registered user (pet owner or provider), I want to sign in with my email and password, choosing the account type I want to enter as, so that I can use the interface that corresponds to that account type.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** IMPLEMENTED in iteration 1; no change
- **P01 trace:** P01-MVP-006, P01-NEED-009, P01-SUCCESS-005, A-P01Q-012, A-P02Q-012, TD-05

#### Acceptance Criteria

- AC-010:
  - Given a registered pet owner
  - When they sign in as a pet owner with the correct email and password
  - Then they reach the pet owner interface
- AC-011:
  - Given a registered provider
  - When they sign in as a provider with the correct email and password
  - Then they reach the provider interface
- AC-012:
  - Given a registered user
  - When they sign in with an incorrect email or password, or as an account type they have not registered
  - Then access is not granted
- AC-013:
  - Given a signed-in user of one account type
  - When they try to use a function of the other account type
  - Then access to that function is denied
- AC-077:
  - Given a person with a pet owner account and a provider account under the same email
  - When they sign in choosing one of the two types
  - Then they reach the interface of the account of that type
- AC-114:
  - Given a signed-in user
  - When 60 minutes pass without activity, or 12 hours pass since they signed in
  - Then their next action requires signing in again

#### Business Rules

- BR-001, BR-036

#### Edge Cases

- EDGE-003, EDGE-020, EDGE-032

#### Dependencies

- None

#### Open Questions

- None

### US-004 — Add a pet

- **Epic:** EPIC-002
- **Requirement(s):** FR-005
- **User Story:** As a pet owner, I want to register another pet, so that I can book services for it.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** COMMITTED — promoted from CONDITIONAL (CR-027, P01-MVP-013, TD-30); content unchanged
- **P01 trace:** P01-MVP-005, P01-NEED-002, P01-SUCCESS-001, A-P01Q-031, A-P02Q-006, A-P02Q-011, TD-07, TD-10, CR-027, P01-MVP-013, TD-30

#### Acceptance Criteria

- AC-014:
  - Given a signed-in pet owner
  - When they submit a new pet with at least its name, species, age and breed
  - Then the pet is added to their list of pets
- AC-015:
  - Given a signed-in pet owner adding a pet
  - When the pet's name, species, age or breed is missing
  - Then the pet is not added and the missing field is indicated
- AC-078:
  - Given a signed-in pet owner adding a pet
  - When they choose its species
  - Then only dog or cat can be chosen

#### Business Rules

- BR-032, BR-037

#### Edge Cases

- None

#### Dependencies

- DEP-001

#### Open Questions

- None

### US-005 — View my pets

- **Epic:** EPIC-002
- **Requirement(s):** FR-006, NFR-002
- **User Story:** As a pet owner, I want to see the list of my registered pets, so that I can check, edit or remove them and choose one when booking.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** COMMITTED — promoted from CONDITIONAL (CR-027, P01-MVP-013, TD-30); content unchanged; partially available after iteration 1, verify the acceptance criteria
- **P01 trace:** P01-MVP-005, P01-NEED-002, A-P01Q-031, CR-027, P01-MVP-013, TD-30

#### Acceptance Criteria

- AC-016:
  - Given a signed-in pet owner with registered pets
  - When they open their list of pets
  - Then they see each of their pets with its name and registered data
- AC-017:
  - Given a signed-in pet owner who has removed all their pets
  - When they open their list of pets
  - Then they are told that no pets are registered
- AC-018:
  - Given two different pet owners
  - When one of them opens their list of pets
  - Then only their own pets are shown

#### Business Rules

- None

#### Edge Cases

- None

#### Dependencies

- DEP-001

#### Open Questions

- None

### US-006 — Edit a pet

- **Epic:** EPIC-002
- **Requirement(s):** FR-007, NFR-002
- **User Story:** As a pet owner, I want to edit the data of one of my pets, so that the information about my pet stays correct.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** COMMITTED — promoted from CONDITIONAL (CR-027, P01-MVP-013, TD-30); content unchanged
- **P01 trace:** P01-MVP-005, P01-NEED-002, P01-SUCCESS-001, A-P01Q-031, A-P02Q-011, TD-07, CR-027, P01-MVP-013, TD-30

#### Acceptance Criteria

- AC-019:
  - Given a signed-in pet owner viewing one of their pets
  - When they change one of its fields and save
  - Then the pet shows the updated data
- AC-020:
  - Given a signed-in pet owner editing a pet
  - When they leave its name, species, age or breed empty and save
  - Then the change is not saved and the field is indicated

#### Business Rules

- BR-037

#### Edge Cases

- None

#### Dependencies

- DEP-001, DEP-002

#### Open Questions

- None

### US-007 — Remove a pet

- **Epic:** EPIC-002
- **Requirement(s):** FR-008
- **User Story:** As a pet owner, I want to remove a pet from my account, so that my list only shows the pets I still have.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** COMMITTED — promoted from CONDITIONAL (CR-027, P01-MVP-013, TD-30); content unchanged
- **P01 trace:** P01-MVP-005, P01-NEED-002, P01-SUCCESS-001, A-P01Q-031, A-P02Q-008, A-P02Q-P038, CR-027, P01-MVP-013, TD-30

#### Acceptance Criteria

- AC-021:
  - Given a signed-in pet owner with several pets
  - When they remove one of them
  - Then the pet no longer appears in their list and cannot be chosen for new appointments
- AC-022:
  - Given a signed-in pet owner with only one pet
  - When they remove it
  - Then the pet is removed and the owner cannot book appointments until they register a pet
- AC-079:
  - Given a pet with upcoming appointments
  - When its owner removes it
  - Then those appointments are cancelled and shown as cancelled to the owner and the provider

#### Business Rules

- BR-004, BR-005, BR-034, BR-035

#### Edge Cases

- EDGE-011

#### Dependencies

- DEP-001, DEP-002

#### Open Questions

- None

### US-008 — Maintain my public profile

- **Epic:** EPIC-003
- **Requirement(s):** FR-009
- **User Story:** As a provider, I want to set my name, my contact phone and email and my address (mandatory for a clinic, optional for an independent veterinarian), so that pet owners can identify and reach me.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** IMPLEMENTED in iteration 1; no change
- **P01 trace:** P01-MVP-008, P01-NEED-010, P01-SUCCESS-002, A-P01Q-021, A-P01Q-030, A-P02Q-010, TD-08, TD-09

#### Acceptance Criteria

- AC-023:
  - Given a signed-in provider
  - When they save a name, a phone, an email and an address
  - Then their public profile shows that information
- AC-024:
  - Given a signed-in independent veterinarian
  - When they save their profile without an address
  - Then the profile is saved and shown without an address
- AC-106:
  - Given a signed-in clinic
  - When it tries to save its profile without an address
  - Then the profile is not saved and the address is indicated as required; the clinic can change its address but not remove it

#### Business Rules

- BR-025, BR-026, BR-038

#### Edge Cases

- EDGE-017, EDGE-027

#### Dependencies

- DEP-001

#### Open Questions

- None

### US-009 — Set my working days and hours

- **Epic:** EPIC-003
- **Requirement(s):** FR-010
- **User Story:** As a provider, I want to define the days and hours in which I accept appointments, so that owners can only book me when I work.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** IMPLEMENTED in iteration 1; no change
- **P01 trace:** P01-MVP-010, P01-NEED-012, P01-SUCCESS-002, A-P01Q-025, A-P02Q-007, A-P02Q-008

#### Acceptance Criteria

- AC-025:
  - Given a signed-in provider
  - When they define their working hours for each working day, which may differ between days
  - Then pet owners are offered appointment slots only within those days and hours
- AC-026:
  - Given a provider with no working days and hours defined
  - When a pet owner tries to book one of its services
  - Then no appointment slots are offered
- AC-080:
  - Given a signed-in provider defining working hours
  - When a start or end time is not on the hour
  - Then the hours are not saved and the time is indicated
- AC-081:
  - Given a provider with upcoming appointments
  - When they change their working hours so that some appointments fall outside them
  - Then those appointments are cancelled and shown as cancelled to both parties

#### Business Rules

- BR-011, BR-025, BR-033, BR-034, BR-035

#### Edge Cases

- EDGE-013, EDGE-014, EDGE-025

#### Dependencies

- DEP-001

#### Open Questions

- None

### US-010 — Publish a service

- **Epic:** EPIC-004
- **Requirement(s):** FR-011
- **User Story:** As a provider, I want to publish a service with its name, price, the species it applies to and where I offer it, so that pet owners can find it and book appointments.
- **Scope:** MVP_CORE
- **Status:** DEFINED
- **Iteration 2:** IMPLEMENTED in iteration 1; no change
- **P01 trace:** P01-MVP-003, P01-NEED-006, P01-SUCCESS-002, A-P01Q-008, A-P01Q-009, A-P02Q-002, A-P02Q-006, TD-08, TD-09

#### Acceptance Criteria

- AC-027:
  - Given a signed-in clinic
  - When it publishes a service with a name, a price, one species (dog or cat) and a modality (clinic, home, or both)
  - Then the service appears in their catalog, on their profile and in search results
- AC-028:
  - Given a signed-in provider publishing a service
  - When they do not indicate exactly one species
  - Then the service is not published and the species is indicated as required
- AC-029:
  - Given a signed-in provider publishing a service
  - When they do not indicate a modality
  - Then the service is not published and the modality is indicated as required
- AC-082:
  - Given a signed-in provider publishing a service
  - When they do not indicate a price
  - Then the service is not published and the price is indicated as required (P02-ASM-014)
- AC-107:
  - Given a signed-in independent veterinarian
  - When they publish a service
  - Then the service is offered only at the owner's home; the clinic and both modalities cannot be chosen

#### Business Rules

- BR-006, BR-007, BR-025, BR-027, BR-032

#### Edge Cases

- EDGE-017

#### Dependencies

- DEP-001

#### Open Questions

- None

### US-011 — Update a service

- **Epic:** EPIC-004
- **Requirement(s):** FR-012, NFR-002
- **User Story:** As a provider, I want to change the details of one of my services, so that my catalog stays up to date.
- **Scope:** MVP_CORE
- **Status:** DEFINED
- **Iteration 2:** COMMITTED — promoted from CONDITIONAL (CR-027, P01-MVP-013, TD-30); content unchanged
- **P01 trace:** P01-MVP-003, P01-NEED-007, P01-SUCCESS-002, A-P01Q-023, CR-027, P01-MVP-013, TD-30

#### Acceptance Criteria

- AC-030:
  - Given a signed-in provider with a published service
  - When they change its details and save
  - Then the updated details appear in their catalog, on their profile and in search results
- AC-031:
  - Given a signed-in provider
  - When they try to change a service of another provider
  - Then the change is not allowed

#### Business Rules

- BR-006, BR-007

#### Edge Cases

- None

#### Dependencies

- DEP-001, DEP-003

#### Open Questions

- None

### US-012 — Remove a service

- **Epic:** EPIC-004
- **Requirement(s):** FR-013
- **User Story:** As a provider, I want to remove a service I no longer offer, so that pet owners cannot book it.
- **Scope:** MVP_CORE
- **Status:** DEFINED
- **Iteration 2:** COMMITTED — promoted from CONDITIONAL (CR-027, P01-MVP-013, TD-30); content unchanged
- **P01 trace:** P01-MVP-003, P01-NEED-007, P01-SUCCESS-002, A-P02Q-008, CR-027, P01-MVP-013, TD-30

#### Acceptance Criteria

- AC-032:
  - Given a signed-in provider with a published service
  - When they remove it
  - Then the service no longer appears in their catalog, on their profile or in search results, and new appointments for it cannot be booked
- AC-083:
  - Given a removed service that had upcoming appointments
  - When the owners and the provider open their appointments
  - Then those appointments are shown as cancelled

#### Business Rules

- BR-034, BR-035

#### Edge Cases

- EDGE-012

#### Dependencies

- DEP-001, DEP-003

#### Open Questions

- None

### US-013 — Publish a product

- **Epic:** EPIC-004
- **Requirement(s):** FR-014
- **User Story:** As a provider, I want to publish a product with its name, price and the species it applies to, so that pet owners can find it and order it.
- **Scope:** MVP_CORE
- **Status:** DEFINED
- **Iteration 2:** IMPLEMENTED in iteration 1; no change
- **P01 trace:** P01-MVP-003, P01-NEED-006, P01-SUCCESS-002, A-P01Q-002, A-P01Q-028, A-P02Q-002, A-P02Q-006

#### Acceptance Criteria

- AC-033:
  - Given a signed-in provider
  - When they publish a product with a name, a price and one species (dog or cat)
  - Then the product appears in their catalog, on their profile and in search results
- AC-034:
  - Given a signed-in provider publishing a product
  - When they do not indicate exactly one species
  - Then the product is not published and the species is indicated as required
- AC-084:
  - Given a signed-in provider publishing a product
  - When they do not indicate a price
  - Then the product is not published and the price is indicated as required (P02-ASM-014)

#### Business Rules

- BR-006, BR-025, BR-027, BR-032

#### Edge Cases

- None

#### Dependencies

- DEP-001

#### Open Questions

- None

### US-014 — Update a product

- **Epic:** EPIC-004
- **Requirement(s):** FR-015, NFR-002
- **User Story:** As a provider, I want to change the details of one of my products, so that my catalog stays up to date.
- **Scope:** MVP_CORE
- **Status:** DEFINED
- **Iteration 2:** COMMITTED — promoted from CONDITIONAL (CR-027, P01-MVP-013, TD-30); content unchanged
- **P01 trace:** P01-MVP-003, P01-NEED-007, P01-SUCCESS-002, CR-027, P01-MVP-013, TD-30

#### Acceptance Criteria

- AC-035:
  - Given a signed-in provider with a published product
  - When they change its details and save
  - Then the updated details appear in their catalog, on their profile and in search results
- AC-036:
  - Given a signed-in provider
  - When they try to change a product of another provider
  - Then the change is not allowed

#### Business Rules

- BR-006

#### Edge Cases

- None

#### Dependencies

- DEP-001, DEP-004

#### Open Questions

- None

### US-015 — Remove a product

- **Epic:** EPIC-004
- **Requirement(s):** FR-016
- **User Story:** As a provider, I want to remove a product I no longer offer, so that pet owners cannot order it.
- **Scope:** MVP_CORE
- **Status:** DEFINED
- **Iteration 2:** COMMITTED — promoted from CONDITIONAL (CR-027, P01-MVP-013, TD-30); content unchanged
- **P01 trace:** P01-MVP-003, P01-NEED-007, P01-SUCCESS-002, A-P02Q-003, CR-027, P01-MVP-013, TD-30

#### Acceptance Criteria

- AC-037:
  - Given a signed-in provider with a published product
  - When they remove it
  - Then the product no longer appears in their catalog, on their profile or in search results
- AC-085:
  - Given a published product with orders that were placed before its removal
  - When the provider removes the product
  - Then those orders are not changed and keep their current status (P02-ASM-012)

#### Business Rules

- BR-030

#### Edge Cases

- EDGE-019

#### Dependencies

- DEP-001, DEP-004

#### Open Questions

- None

### US-016 — Search services and products

- **Epic:** EPIC-005
- **Requirement(s):** FR-017, FR-019
- **User Story:** As a pet owner, I want to search by text the services and products offered by all providers, so that I can find what my pet needs in one place without using other channels.
- **Scope:** MVP_CORE
- **Status:** DEFINED
- **Iteration 2:** IMPLEMENTED in iteration 1; no change
- **P01 trace:** P01-MVP-001, P01-NEED-001, P01-NEED-003, P01-SUCCESS-003, P01-SUCCESS-007, A-P01Q-003, A-P01Q-011, A-P01Q-022, A-P02Q-002, A-P02Q-013

#### Acceptance Criteria

- AC-038:
  - Given services and products published by several providers
  - When a signed-in pet owner searches by text
  - Then the results include offerings from all providers whose name, or whose provider's public name, matches the text (P02-ASM-013), with no filtering by the owner's location
- AC-039:
  - Given a list of search results
  - When the pet owner looks at a result
  - Then it shows its price, whether it is offered by a clinic or an independent veterinarian and, for a service, whether it is offered at the clinic, at home, or both
- AC-040:
  - Given no offering matches the search
  - When the pet owner searches
  - Then they are told that there are no results

#### Business Rules

- BR-009, BR-027

#### Edge Cases

- EDGE-015

#### Dependencies

- DEP-001, DEP-003, DEP-004

#### Open Questions

- None

### US-017 — Filter by species

- **Epic:** EPIC-005
- **Requirement(s):** FR-018
- **User Story:** As a pet owner, I want to filter the results by the species a service or product is for, so that I only see offerings that apply to the animal I am looking for.
- **Scope:** MVP_CORE
- **Status:** DEFINED
- **Iteration 2:** IMPLEMENTED in iteration 1; no change
- **P01 trace:** P01-MVP-001, P01-NEED-003, P01-SUCCESS-003, P01-SUCCESS-007, A-P01Q-022, A-P02Q-006, A-P02Q-013

#### Acceptance Criteria

- AC-041:
  - Given search results that include offerings for dogs and for cats
  - When the pet owner selects a species filter (dog or cat)
  - Then only offerings for that species are shown
- AC-042:
  - Given a pet owner who has no registered pet of a given species
  - When they filter by that species
  - Then the offerings for that species are shown anyway
- AC-043:
  - Given a species filter is applied
  - When the pet owner removes the filter
  - Then offerings for both species are shown again
- AC-086:
  - Given a text search with results
  - When the pet owner also applies a species filter
  - Then only results that match both the text and the species are shown

#### Business Rules

- BR-006, BR-008, BR-032

#### Edge Cases

- None

#### Dependencies

- DEP-001, DEP-003, DEP-004

#### Open Questions

- None

### US-018 — View a provider's profile

- **Epic:** EPIC-005
- **Requirement(s):** FR-020
- **User Story:** As a pet owner, I want to see a provider's details and everything it offers, so that I can decide whether to book or order and know how to reach it.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** IMPLEMENTED in iteration 1; no change
- **P01 trace:** P01-MVP-008, P01-NEED-010, P01-SUCCESS-003, A-P01Q-011, A-P01Q-021, A-P01Q-030, A-P02Q-002, A-P02Q-010

#### Acceptance Criteria

- AC-044:
  - Given a provider that has completed its profile
  - When a pet owner opens it
  - Then they see its name, address, phone, email, provider type, and its services and products with their prices
- AC-045:
  - Given a provider without an address
  - When a pet owner opens its profile
  - Then the profile is shown without an address

#### Business Rules

- BR-026, BR-027, BR-038

#### Edge Cases

- None

#### Dependencies

- DEP-001, DEP-005

#### Open Questions

- None

### US-019 — Book an appointment for my pet

- **Epic:** EPIC-006
- **Requirement(s):** FR-021, FR-022, FR-024, FR-025
- **User Story:** As a pet owner, I want to book a one-hour appointment for one of my pets for a service I found, so that my pet receives the service.
- **Scope:** MVP_CORE
- **Status:** DEFINED
- **Iteration 2:** IMPLEMENTED in iteration 1; no change
- **P01 trace:** P01-MVP-002, P01-NEED-004, P01-SUCCESS-004, P01-SUCCESS-007, A-P01Q-019, A-P01Q-022, A-P01Q-025, A-P01Q-031, A-P02Q-005, TD-06

#### Acceptance Criteria

- AC-046:
  - Given a signed-in pet owner with at least one pet viewing a service
  - When they start a booking
  - Then they are shown available one-hour slots only within the provider's working days and hours
- AC-047:
  - Given a pet owner who has chosen one of their pets and an available slot
  - When they book
  - Then the appointment is scheduled immediately, with no confirmation by the provider, and appears in the owner's and the provider's appointments
- AC-048:
  - Given a signed-in pet owner with no registered pets
  - When they try to book a service
  - Then the booking is not allowed and they are told to register a pet first
- AC-049:
  - Given a clinic that already has an appointment in a slot within its working hours
  - When another pet owner views that clinic's slots
  - Then that slot is still offered
- AC-050:
  - Given an independent veterinarian that already has an appointment in a slot
  - When another pet owner views that veterinarian's slots
  - Then that slot is not offered
- AC-051:
  - Given a pet owner viewing available slots
  - When the list is shown
  - Then slots whose start time has already passed are not offered (P02-ASM-006)
- AC-108:
  - Given a pet owner with pets of different species booking a service for one species
  - When they choose the pet
  - Then only their pets of the service's species can be chosen
- AC-109:
  - Given a pet owner with no pet of the service's species
  - When they try to book that service
  - Then the booking is not allowed and they are told the service is only for the other species

#### Business Rules

- BR-005, BR-010, BR-011, BR-012, BR-013, BR-014, BR-024

#### Edge Cases

- EDGE-004, EDGE-005, EDGE-006, EDGE-007, EDGE-009, EDGE-016, EDGE-030

#### Dependencies

- DEP-001, DEP-002, DEP-005, DEP-006

#### Open Questions

- None

### US-020 — Book a home visit

- **Epic:** EPIC-006
- **Requirement(s):** FR-022, FR-023
- **User Story:** As a pet owner, I want to give my address when I book a service at home, so that the provider knows where to attend my pet.
- **Scope:** MVP_CORE
- **Status:** DEFINED
- **Iteration 2:** IMPLEMENTED in iteration 1; no change
- **P01 trace:** P01-MVP-002, P01-NEED-004, P01-SUCCESS-004, A-P01Q-017, TD-09

#### Acceptance Criteria

- AC-052:
  - Given a pet owner booking a service offered at home
  - When they enter the visit address and book
  - Then the appointment is scheduled with that address, and the provider can see it
- AC-053:
  - Given a pet owner booking a service at home
  - When they do not enter an address
  - Then the appointment is not booked and the address is indicated as required
- AC-054:
  - Given a clinic service offered both at the clinic and at home
  - When the pet owner books it
  - Then they choose the modality, and an address is required only if they choose home (P02-ASM-005)

#### Business Rules

- BR-007, BR-015

#### Edge Cases

- EDGE-008

#### Dependencies

- DEP-001, DEP-006

#### Open Questions

- None

### US-021 — View my appointments

- **Epic:** EPIC-007
- **Requirement(s):** FR-026, NFR-002
- **User Story:** As a pet owner, I want to see my appointments, so that I know when and where each one takes place, including changes made by the provider.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** IMPLEMENTED in iteration 1; no change
- **P01 trace:** P01-MVP-007, P01-NEED-004, A-P01Q-019, A-P01Q-026, A-P02Q-016, AVISO-R1

#### Acceptance Criteria

- AC-055:
  - Given a signed-in pet owner with appointments
  - When they open their appointments
  - Then each one shows the service, provider, pet, date and time, modality and status
- AC-056:
  - Given an appointment that the provider has rescheduled
  - When the pet owner opens their appointments
  - Then it shows the new date and time (no notification is sent: P01-OOS-004)
- AC-087:
  - Given an appointment cancelled by the owner, by the provider or automatically
  - When the pet owner opens their appointments
  - Then it is shown as cancelled

#### Business Rules

- BR-017, BR-035

#### Edge Cases

- None

#### Dependencies

- DEP-001, DEP-007

#### Open Questions

- None

### US-022 — Cancel my appointment

- **Epic:** EPIC-007
- **Requirement(s):** FR-027
- **User Story:** As a pet owner, I want to cancel an appointment, so that I am not expected when I can no longer attend.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** COMMITTED — promoted from CONDITIONAL (CR-027, P01-MVP-013, TD-30); content unchanged
- **P01 trace:** P01-MVP-007, P01-NEED-004, P01-SUCCESS-006, A-P01Q-019, A-P02Q-016, CR-027, P01-MVP-013, TD-30

#### Acceptance Criteria

- AC-057:
  - Given a pet owner with an appointment that has not started
  - When they cancel it
  - Then it is shown as cancelled in the owner's and the provider's appointments
- AC-058:
  - Given a cancelled appointment with an independent veterinarian
  - When another pet owner views that veterinarian's slots
  - Then the freed slot is offered again
- AC-059:
  - Given an appointment whose start time has passed
  - When the pet owner tries to cancel it
  - Then the cancellation is not allowed

#### Business Rules

- BR-013, BR-016, BR-035

#### Edge Cases

- EDGE-010

#### Dependencies

- DEP-001, DEP-007

#### Open Questions

- None

### US-023 — Reschedule my appointment

- **Epic:** EPIC-007
- **Requirement(s):** FR-028
- **User Story:** As a pet owner, I want to move an appointment to another date and time, so that I can keep the appointment when my plans change.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** COMMITTED — promoted from CONDITIONAL (CR-027, P01-MVP-013, TD-30); content unchanged
- **P01 trace:** P01-MVP-007, P01-NEED-004, P01-SUCCESS-006, A-P01Q-019, CR-027, P01-MVP-013, TD-30

#### Acceptance Criteria

- AC-060:
  - Given a pet owner with an appointment that has not started
  - When they choose another available slot
  - Then the appointment moves to the new date and time in both parties' appointments
- AC-061:
  - Given a pet owner rescheduling
  - When the slots are shown
  - Then only slots available under the same rules as a new booking are offered
- AC-062:
  - Given an appointment whose start time has passed
  - When the pet owner tries to reschedule it
  - Then the change is not allowed

#### Business Rules

- BR-016, BR-018

#### Edge Cases

- EDGE-009, EDGE-010

#### Dependencies

- DEP-001, DEP-007

#### Open Questions

- None

### US-024 — See my scheduled appointments

- **Epic:** EPIC-007
- **Requirement(s):** FR-029, NFR-002
- **User Story:** As a provider, I want to see the appointments owners have booked with me, so that I know what I have to attend and where.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** IMPLEMENTED in iteration 1; no change
- **P01 trace:** P01-MVP-007, P01-NEED-008, P01-SUCCESS-006, A-P01Q-017, A-P01Q-026, A-P02Q-016

#### Acceptance Criteria

- AC-063:
  - Given a signed-in provider with booked appointments
  - When they open their appointments space
  - Then they see each appointment with its service, date and time, pet, owner's name, modality, status and, for home visits, the address (P02-ASM-008)
- AC-064:
  - Given a signed-in provider
  - When they open their appointments space
  - Then appointments of other providers are not shown
- AC-088:
  - Given an appointment cancelled by the owner, by the provider or automatically
  - When the provider opens their appointments space
  - Then it is shown as cancelled

#### Business Rules

- BR-035

#### Edge Cases

- None

#### Dependencies

- DEP-001, DEP-007

#### Open Questions

- None

### US-025 — Cancel an appointment as a provider

- **Epic:** EPIC-007
- **Requirement(s):** FR-030
- **User Story:** As a provider, I want to cancel an appointment booked with me, so that I am not expected to attend an appointment I cannot keep.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** COMMITTED — promoted from CONDITIONAL (CR-027, P01-MVP-013, TD-30); content unchanged
- **P01 trace:** P01-MVP-007, P01-NEED-008, P01-SUCCESS-006, A-P01Q-026, A-P02Q-016, CR-027, P01-MVP-013, TD-30

#### Acceptance Criteria

- AC-065:
  - Given a provider with an appointment that has not started
  - When they cancel it
  - Then it is shown as cancelled in the provider's appointments, and the pet owner sees it as cancelled when they open their appointments
- AC-066:
  - Given an appointment whose start time has passed
  - When the provider tries to cancel it
  - Then the cancellation is not allowed

#### Business Rules

- BR-017, BR-035

#### Edge Cases

- EDGE-010

#### Dependencies

- DEP-001, DEP-007

#### Open Questions

- None

### US-026 — Reschedule an appointment as a provider

- **Epic:** EPIC-007
- **Requirement(s):** FR-031
- **User Story:** As a provider, I want to move an appointment booked with me to another date and time, so that I can keep it when my schedule changes.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** COMMITTED — promoted from CONDITIONAL (CR-027, P01-MVP-013, TD-30); content unchanged
- **P01 trace:** P01-MVP-007, P01-NEED-008, P01-SUCCESS-006, A-P01Q-026, CR-027, P01-MVP-013, TD-30

#### Acceptance Criteria

- AC-067:
  - Given a provider with an appointment that has not started
  - When they move it to another available slot within their working hours
  - Then the appointment shows the new date and time in both parties' appointments
- AC-068:
  - Given an appointment whose start time has passed
  - When the provider tries to reschedule it
  - Then the change is not allowed

#### Business Rules

- BR-011, BR-017, BR-018

#### Edge Cases

- EDGE-010

#### Dependencies

- DEP-001, DEP-007

#### Open Questions

- None

### US-027 — Order a product to my address

- **Epic:** EPIC-008
- **Requirement(s):** FR-032
- **User Story:** As a pet owner, I want to order a product to my address, so that I receive it without paying online or going elsewhere.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** DEFERRED (P01-OOS-016, TD-29); content unchanged
- **Iteration 3:** COMMITTED — promoted from DEFERRED (CR-033, P01-MVP-018, TD-41); content unchanged
- **P01 trace:** P01-MVP-009, P01-NEED-011, P01-SUCCESS-008, A-P01Q-024, A-P02Q-003, TD-12, TD-13

#### Acceptance Criteria

- AC-069:
  - Given a signed-in pet owner viewing an available product
  - When they choose a quantity from 1 to 99, enter a delivery address and place the order
  - Then the order for that product and quantity is registered directly with status Confirmed, with no request, reservation or payment step, the total (price × quantity) was shown before ordering, and both the owner and the provider can see it
- AC-070:
  - Given a pet owner placing an order
  - When they do not enter a delivery address
  - Then the order is not placed and the address is indicated as required
- AC-071:
  - Given a signed-in pet owner with no registered pets
  - When they order a product
  - Then the order is placed (pets are required only to book services: P02-ASM-009)
- AC-089:
  - Given a product marked as not available or removed
  - When a pet owner tries to order it
  - Then the order is not allowed
- AC-110:
  - Given a pet owner placing an order
  - When the quantity is less than 1 or greater than 99
  - Then the order is not placed and the quantity is indicated as invalid

#### Business Rules

- BR-019, BR-020, BR-021, BR-022, BR-023, BR-027, BR-028, BR-030

#### Edge Cases

- EDGE-018, EDGE-021, EDGE-029

#### Dependencies

- DEP-001, DEP-004, DEP-010

#### Open Questions

- None

### US-028 — See the product orders placed with me

- **Epic:** EPIC-008
- **Requirement(s):** FR-033, NFR-002
- **User Story:** As a provider, I want to see the orders owners place for my products, so that I know what to deliver and where.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** DEFERRED (P01-OOS-016, TD-29); content unchanged
- **Iteration 3:** COMMITTED — promoted from DEFERRED (CR-033, P01-MVP-018, TD-41); content unchanged
- **P01 trace:** P01-MVP-009, P01-NEED-012, P01-SUCCESS-008, A-P01Q-024, A-P02Q-003, A-P02Q-P036, TD-12

#### Acceptance Criteria

- AC-072:
  - Given a provider with orders placed for its products
  - When they open their orders
  - Then they see each order with the product, the quantity, the owner's name, the delivery address and the status, including orders for products that were removed after the order was placed (EDGE-019, P02-ASM-012)
- AC-073:
  - Given a signed-in provider
  - When they open their orders
  - Then orders placed with other providers are not shown

#### Business Rules

- BR-023, BR-028

#### Edge Cases

- None

#### Dependencies

- DEP-001, DEP-009

#### Open Questions

- None

### US-029 — See my orders

- **Epic:** EPIC-008
- **Requirement(s):** FR-034, NFR-002
- **User Story:** As a pet owner, I want to see my product orders and their status, so that I know whether each order is confirmed, on its way or delivered.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** DEFERRED (P01-OOS-016, TD-29); content unchanged
- **Iteration 3:** COMMITTED — promoted from DEFERRED (CR-033, P01-MVP-018, TD-41); content unchanged
- **P01 trace:** P01-MVP-009, P01-NEED-011, A-P02Q-003, TD-12

#### Acceptance Criteria

- AC-090:
  - Given a signed-in pet owner with orders
  - When they open their orders
  - Then each order shows the product, the quantity, the provider, the delivery address and the status, including orders for products that were removed after the order was placed (EDGE-019, P02-ASM-012)
- AC-091:
  - Given two different pet owners
  - When one of them opens their orders
  - Then only their own orders are shown

#### Business Rules

- BR-023

#### Edge Cases

- None

#### Dependencies

- DEP-001, DEP-009

#### Open Questions

- None

### US-030 — Update the status of an order

- **Epic:** EPIC-008
- **Requirement(s):** FR-035
- **User Story:** As a provider, I want to move an order forward when I dispatch it and when it is delivered, so that the owner knows where their order is.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** DEFERRED (P01-OOS-016, TD-29); content unchanged
- **Iteration 3:** COMMITTED — promoted from DEFERRED (CR-033, P01-MVP-018, TD-41); content unchanged
- **P01 trace:** P01-MVP-009, P01-NEED-012, A-P02Q-003

#### Acceptance Criteria

- AC-092:
  - Given an order with status Confirmed
  - When the provider marks it as dispatched
  - Then its status becomes Dispatched/In delivery, and the owner sees the new status
- AC-093:
  - Given an order with status Dispatched/In delivery
  - When the provider marks it as delivered
  - Then its status becomes Closed
- AC-094:
  - Given an order in any status
  - When the provider tries to move it back to an earlier status or skip a status
  - Then the change is not allowed
- AC-095:
  - Given a signed-in pet owner viewing one of their orders
  - When they try to change its status
  - Then the change is not allowed

#### Business Rules

- BR-023

#### Edge Cases

- EDGE-023, EDGE-024, EDGE-026

#### Dependencies

- DEP-001, DEP-009

#### Open Questions

- None

### US-031 — Cancel my order

- **Epic:** EPIC-008
- **Requirement(s):** FR-036
- **User Story:** As a pet owner, I want to cancel an order that has not been dispatched, so that I do not receive a product I no longer want.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** DEFERRED (P01-OOS-016, TD-29); content unchanged
- **Iteration 3:** COMMITTED — promoted from DEFERRED (CR-033, P01-MVP-018, TD-41); content unchanged
- **P01 trace:** P01-MVP-009, P01-NEED-011, A-P02Q-003

#### Acceptance Criteria

- AC-096:
  - Given a pet owner with an order with status Confirmed
  - When they cancel it
  - Then the order is cancelled and shown as cancelled to the owner and the provider (P02-ASM-011)
- AC-097:
  - Given an order with status Dispatched/In delivery or Closed
  - When the pet owner tries to cancel it
  - Then the cancellation is not allowed

#### Business Rules

- BR-029

#### Edge Cases

- EDGE-022

#### Dependencies

- DEP-001, DEP-009

#### Open Questions

- None

### US-032 — Cancel an order as a provider

- **Epic:** EPIC-008
- **Requirement(s):** FR-037
- **User Story:** As a provider, I want to cancel an order placed with me that has not been dispatched, so that I am not expected to deliver an order I cannot fulfil.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** DEFERRED (P01-OOS-016, TD-29); content unchanged
- **Iteration 3:** COMMITTED — promoted from DEFERRED (CR-033, P01-MVP-018, TD-41); content unchanged
- **P01 trace:** P01-MVP-009, P01-NEED-012, A-P02Q-003

#### Acceptance Criteria

- AC-098:
  - Given a provider with an order with status Confirmed
  - When they cancel it
  - Then the order is cancelled and shown as cancelled to the provider and the owner (P02-ASM-011)
- AC-099:
  - Given an order with status Dispatched/In delivery or Closed
  - When the provider tries to cancel it
  - Then the cancellation is not allowed

#### Business Rules

- BR-029

#### Edge Cases

- EDGE-022

#### Dependencies

- DEP-001, DEP-009

#### Open Questions

- None

### US-033 — Indicate whether a product is in stock

- **Epic:** EPIC-008
- **Requirement(s):** FR-038
- **User Story:** As a provider, I want to mark each of my products as available or not available, so that owners cannot order products I do not have.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** DEFERRED (P01-OOS-016, TD-29); content unchanged
- **Iteration 3:** COMMITTED — promoted from DEFERRED (CR-033, P01-MVP-018, TD-41); content unchanged
- **P01 trace:** P01-MVP-009, P01-NEED-012, A-P02Q-003, TD-13

#### Acceptance Criteria

- AC-100:
  - Given a published product
  - When the provider marks it as not available
  - Then owners can still see it but cannot order it (P02-ASM-016)
- AC-101:
  - Given a product marked as not available
  - When the provider marks it as available again
  - Then owners can order it
- AC-111:
  - Given a signed-in provider
  - When they publish a new product
  - Then the product is published as available

#### Business Rules

- BR-030, BR-031

#### Edge Cases

- EDGE-021

#### Dependencies

- DEP-001, DEP-004

#### Open Questions

- None

### US-034 — Sign out

- **Epic:** EPIC-001
- **Requirement(s):** FR-039, NFR-002
- **User Story:** As a signed-in user (pet owner or provider), I want to sign out from the menu of my interface, so that nobody else can use my account on this device, and I can sign in again with another account type.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** IMPLEMENTED in iteration 1; no change
- **P01 trace:** P01-MVP-006, TD-03

#### Acceptance Criteria

- AC-112:
  - Given a signed-in pet owner or provider
  - When they select sign out in the menu
  - Then the session ends without a confirmation dialog and they are taken to the sign-in screen
- AC-113:
  - Given a user who has signed out
  - When they try to open a screen of their interface
  - Then they are asked to sign in again

#### Business Rules

- BR-040

#### Edge Cases

- EDGE-031

#### Dependencies

- DEP-001

#### Open Questions

- None

### US-035 — Search by voice

- **Epic:** EPIC-009
- **Requirement(s):** FR-040, FR-041, FR-042, FR-017, FR-018, NFR-006, NFR-007, NFR-008
- **User Story:** As a pet owner, I want to say what service or product I need instead of typing it, so that I can search quickly from my phone even when my hands are busy.
- **Scope:** MVP_CORE
- **Status:** DEFINED
- **Iteration 2:** COMMITTED (CR-027, TD-30)
- **P01 trace:** P01-MVP-011, P01-NEED-013, P01-SUCCESS-009, P01-SUCCESS-011, CR-027, TD-22, TD-24, TD-25, TD-26, TD-27, TD-31

#### Acceptance Criteria

- AC-115:
  - Given a signed-in pet owner on the search screen, in a browser that supports voice input
  - When they choose the microphone and say "busco vacunación para mi perro"
  - Then the search runs with the text "vacunación" and the species filter set to dog, and the results are the same as typing "vacunación" with the dog filter
- AC-116:
  - Given a pet owner who has started a voice search
  - When the platform is listening
  - Then a visible listening state is shown and the owner can stop listening
- AC-117:
  - Given a voice search has been interpreted
  - When the results are shown
  - Then the search box contains the interpreted text, the species filter shows the interpreted species, and the owner can see what was heard
- AC-118:
  - Given the interpreted text is shown in the search box
  - When the owner edits it and searches again
  - Then the search runs with the edited text, as a typed search
- AC-119:
  - Given a pet owner says a phrase that mentions no species, such as "necesito un baño"
  - When the phrase is interpreted
  - Then the search runs with the text "baño" and the species filter is not changed by the phrase
- AC-120:
  - Given a pet owner says a phrase in which, after removing filler words and species words, no text remains (for example "para mi gato")
  - When the phrase is interpreted
  - Then no search is run and the owner is asked to say or type the service or product they need
- AC-121:
  - Given a pet owner starts a voice search
  - When nothing is recognized
  - Then no search is run and the owner is told that nothing was heard and can retry or type
- AC-122:
  - Given a browser that does not support voice input
  - When a pet owner opens the search screen
  - Then the microphone control is not shown and typed search works as before
- AC-123:
  - Given a pet owner who denies microphone permission
  - When they try to search by voice
  - Then they are told that the microphone is not allowed and typed search remains available
- AC-159:
  - Given an offering named "Alimento para gato adulto" for cats and no offering matching "alimento adulto"
  - When the owner says "alimento para gato adulto"
  - Then the search runs again with the text "alimento para gato adulto" and the cat filter, the offering is shown, and that text is in the search box

#### Business Rules

- BR-041, BR-042, BR-043, BR-044, BR-050, BR-051, BR-053

#### Edge Cases

- EDGE-033, EDGE-034, EDGE-035, EDGE-036, EDGE-037, EDGE-038, EDGE-047

#### Dependencies

- DEP-001, DEP-018

#### Open Questions

- None

### US-036 — Talk to the VetCare Assistant

- **Epic:** EPIC-009
- **Requirement(s):** FR-043, NFR-002, NFR-006, NFR-007, NFR-008
- **User Story:** As a pet owner, I want to ask the VetCare Assistant questions by voice or by typing and see the conversation, so that I can get information about the platform without navigating several screens.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** COMMITTED (CR-027, TD-30)
- **P01 trace:** P01-MVP-012, P01-NEED-014, P01-SUCCESS-010, P01-SUCCESS-011, CR-027, TD-21, TD-23, TD-24, TD-26, TD-27

#### Acceptance Criteria

- AC-124:
  - Given a signed-in pet owner
  - When they open the assistant from their interface
  - Then a conversation view is shown with a text input and, if the browser supports voice input, a microphone control
- AC-125:
  - Given the assistant is open
  - When the owner types a question and sends it
  - Then the question and the assistant's answer are added to the conversation
- AC-126:
  - Given the assistant is open in a browser that supports voice input
  - When the owner asks a question by voice
  - Then the recognized question is shown in the conversation and answered in the same way as a typed question
- AC-127:
  - Given a conversation with the assistant
  - When the owner leaves the assistant or reloads the page
  - Then the conversation is not kept, and no audio, transcription or conversation is stored by the platform
- AC-128:
  - Given a signed-in provider
  - When they use their interface
  - Then the assistant is not offered and cannot be used
- AC-129:
  - Given the owner asks the assistant to book, cancel, reschedule or change something
  - When the assistant answers
  - Then it performs no action, explains that it can only give information, and points to the screen where the action can be done

#### Business Rules

- BR-041, BR-045, BR-046, BR-050, BR-051

#### Edge Cases

- EDGE-033, EDGE-034, EDGE-046

#### Dependencies

- DEP-001

#### Open Questions

- None

### US-037 — Ask the assistant about providers

- **Epic:** EPIC-009
- **Requirement(s):** FR-044, FR-048
- **User Story:** As a pet owner, I want to ask the assistant which veterinary clinics and veterinarians are available and the contact details and working hours of one of them, so that I can choose a provider quickly.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** COMMITTED (CR-027, TD-30)
- **P01 trace:** P01-MVP-012 (INT-01, INT-04), P01-NEED-014, P01-SUCCESS-010, CR-027, TD-32

#### Acceptance Criteria

- AC-130:
  - Given there are published providers
  - When the owner asks "¿Qué veterinarias hay?"
  - Then the assistant answers with the total number of providers and lists up to 5 of them with their name and type (clinic or independent veterinarian), each linking to its public profile
- AC-131:
  - Given there are clinics and independent veterinarians
  - When the owner asks only for clinics or only for independent veterinarians
  - Then only providers of that type are counted and listed
- AC-160:
  - Given a clinic with a service offered at the owner's home, a clinic with only in-clinic services, and an independent veterinarian with services
  - When the owner asks "¿Qué veterinarios a domicilio hay?"
  - Then the first clinic and the independent veterinarian are counted and listed, and the clinic with only in-clinic services is not
- AC-132:
  - Given a provider named "Clínica Patitas" with working days and hours
  - When the owner asks "¿Cuál es el horario de Clínica Patitas?"
  - Then the assistant answers with that provider's working days and hours and links to its public profile
- AC-133:
  - Given a provider with a phone, an email and an address
  - When the owner asks where it is or how to contact it
  - Then the assistant answers with the information of its public profile (address if provided, phone and email)
- AC-134:
  - Given the name in the question matches several providers
  - When the assistant answers
  - Then it lists up to 5 matching providers and asks the owner to be more specific
- AC-135:
  - Given the name in the question matches no provider
  - When the assistant answers
  - Then it says that it did not find that provider and does not show another provider's information

#### Business Rules

- BR-007, BR-046, BR-047, BR-052, BR-054

#### Edge Cases

- EDGE-040, EDGE-042, EDGE-045

#### Dependencies

- DEP-001, DEP-019, DEP-021

#### Open Questions

- None

### US-038 — Ask the assistant about services, products and prices

- **Epic:** EPIC-009
- **Requirement(s):** FR-045, FR-048
- **User Story:** As a pet owner, I want to ask the assistant who offers a service or product, optionally for dogs or cats, and how much it costs, so that I can compare options without searching manually.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** COMMITTED (CR-027, TD-30)
- **P01 trace:** P01-MVP-012 (INT-02, INT-03), P01-NEED-014, P01-SUCCESS-010, CR-027

#### Acceptance Criteria

- AC-136:
  - Given published services named "Vacunación"
  - When the owner asks "¿Quién ofrece vacunación?"
  - Then the assistant answers with the total number of matching offerings and lists up to 5 with their name, price, species and provider, using the same matching as the text search
- AC-137:
  - Given matching offerings for dogs and for cats
  - When the owner asks "¿Qué servicios de baño hay para gatos?"
  - Then only offerings for cats are counted and listed
- AC-138:
  - Given matching offerings
  - When the owner asks "¿Cuánto cuesta una consulta?"
  - Then the assistant answers with the prices of up to 5 matching offerings, each with its provider
- AC-139:
  - Given more than 5 matching offerings
  - When the assistant answers
  - Then it says how many there are in total and offers a link to the search results for that text and species
- AC-140:
  - Given no offering matches
  - When the assistant answers
  - Then it says that it found no service or product for that request

#### Business Rules

- BR-008, BR-042, BR-043, BR-046, BR-047

#### Edge Cases

- EDGE-037, EDGE-040

#### Dependencies

- DEP-001, DEP-018, DEP-019, DEP-021

#### Open Questions

- None

### US-039 — Ask the assistant about my next appointments

- **Epic:** EPIC-009
- **Requirement(s):** FR-046, FR-048, NFR-002
- **User Story:** As a pet owner, I want to ask the assistant when my next appointments are, so that I can remember them without opening my appointments list.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** COMMITTED (CR-027, TD-30)
- **P01 trace:** P01-MVP-012 (INT-05), P01-NEED-014, P01-SUCCESS-010, CR-027

#### Acceptance Criteria

- AC-141:
  - Given a pet owner with upcoming scheduled appointments
  - When they ask "¿Cuándo es mi próxima cita?"
  - Then the assistant answers with their nearest upcoming appointments (up to 5, nearest first), each with date, time, service, provider and pet, and links to their appointments
- AC-142:
  - Given a pet owner with no upcoming scheduled appointments
  - When they ask about their appointments
  - Then the assistant says they have no upcoming appointments
- AC-143:
  - Given cancelled appointments and appointments whose time has passed
  - When the assistant answers about upcoming appointments
  - Then those appointments are not included
- AC-144:
  - Given appointments of other pet owners
  - When a pet owner asks about appointments
  - Then only their own appointments are used in the answer

#### Business Rules

- BR-046, BR-047, BR-048

#### Edge Cases

- EDGE-041

#### Dependencies

- DEP-001, DEP-020, DEP-021

#### Open Questions

- None

### US-040 — Get help from the assistant

- **Epic:** EPIC-009
- **Requirement(s):** FR-047
- **User Story:** As a pet owner, I want the assistant to tell me what I can ask and to guide me when it does not understand, so that I can get useful answers.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** COMMITTED (CR-027, TD-30)
- **P01 trace:** P01-MVP-012 (INT-06, fallback), P01-NEED-014, P01-SUCCESS-010, CR-027

#### Acceptance Criteria

- AC-145:
  - Given the assistant is open
  - When the owner asks "Ayuda" or "¿Qué puedo preguntarte?"
  - Then the assistant answers with example questions for each kind of question it supports
- AC-146:
  - Given a question the assistant does not recognize
  - When it answers
  - Then it says that it did not understand, shows example questions and suggests using the search
- AC-147:
  - Given a question outside the platform's information, such as medical advice for a pet
  - When the assistant answers
  - Then it does not give that advice and answers as an unrecognized question, suggesting to book a service with a provider
- AC-148:
  - Given the assistant is opened for the first time in a visit
  - When the conversation view is shown
  - Then it starts with a short greeting that includes example questions

#### Business Rules

- BR-046

#### Edge Cases

- EDGE-039, EDGE-046

#### Dependencies

- DEP-001, DEP-021

#### Open Questions

- None

### US-041 — Hear the assistant's answers

- **Epic:** EPIC-009
- **Requirement(s):** FR-049, NFR-006, NFR-008
- **User Story:** As a pet owner, I want the assistant to read its answers aloud and to be able to mute it, so that I can get the information without reading the screen.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** COMMITTED (CR-027, TD-30)
- **P01 trace:** P01-MVP-012, P01-NEED-014, P01-SUCCESS-010, P01-SUCCESS-011, CR-027, TD-22, TD-25, TD-26, TD-28

#### Acceptance Criteria

- AC-149:
  - Given voice replies are on and the browser supports voice output
  - When the assistant answers a question
  - Then the answer is shown as text and read aloud in Spanish
- AC-150:
  - Given the assistant is reading an answer
  - When the owner chooses stop
  - Then the reading stops and the text remains visible
- AC-151:
  - Given voice replies are on
  - When the owner mutes them
  - Then later answers are shown as text only until the owner turns voice replies on again
- AC-152:
  - Given the owner opens the assistant for the first time on a device
  - When the first answer is given
  - Then voice replies are on by default
- AC-153:
  - Given the assistant is reading an answer
  - When the owner asks a new question
  - Then the current reading stops and the new answer is read
- AC-154:
  - Given a browser that does not support voice output
  - When the assistant answers
  - Then the answer is shown as text only and the voice reply controls are not shown

#### Business Rules

- BR-049, BR-051

#### Edge Cases

- EDGE-043, EDGE-044

#### Dependencies

- DEP-021

#### Open Questions

- None

### US-042 — Listen to a provider's profile or an appointment

- **Epic:** EPIC-009
- **Requirement(s):** FR-050, NFR-006, NFR-008
- **User Story:** As a pet owner, I want to listen to a summary of a provider's profile or of one of my appointments, so that I can review it without reading the screen.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 2:** CONDITIONAL — optional, first to drop (P01-MVP-014, TD-30)
- **P01 trace:** P01-MVP-014, P01-NEED-014, CR-027, TD-28

#### Acceptance Criteria

- AC-155:
  - Given a pet owner viewing a provider's public profile in a browser that supports voice output
  - When they choose "Escuchar"
  - Then a summary with the provider's name, type, address (if provided), phone and number of offerings is read aloud in Spanish
- AC-156:
  - Given a pet owner viewing their appointments
  - When they choose "Escuchar" on one appointment
  - Then its date, time, service, provider, pet, modality and status are read aloud
- AC-157:
  - Given a reading in progress
  - When the owner chooses stop or leaves the screen
  - Then the reading stops
- AC-158:
  - Given a browser that does not support voice output
  - When the owner views a profile or their appointments
  - Then the "Escuchar" control is not shown

#### Business Rules

- BR-049, BR-051

#### Edge Cases

- EDGE-043

#### Dependencies

- DEP-001, DEP-022

#### Open Questions

- None

### US-043 — Get a breed suggestion from a photo when registering a pet

- **Epic:** EPIC-010
- **Requirement(s):** FR-051, FR-053, FR-054, FR-001, FR-005, NFR-009, NFR-010
- **User Story:** As a pet owner, I want to take or choose a photo of my pet when I register it and get its breed suggested, so that I do not have to know or type the breed.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 3:** COMMITTED — new (CR-033, TD-42)
- **P01 trace:** P01-MVP-016, P01-NEED-015, P01-SUCCESS-013, P01-SUCCESS-015, CR-033, TD-35, TD-36, TD-37, TD-38, TD-40

#### Acceptance Criteria

- AC-161:
  - Given a person registering a pet, at owner sign-up or when adding a pet, who has chosen the species dog, on a device where the photo function is available
  - When they take or choose a photo of their dog
  - Then a preview and an analyzing state are shown, and then the breed field is filled with a breed from the dog list (P02-ASM-023), which may be "Criollo / mestizo"
- AC-162:
  - Given the breed field was filled from a photo
  - When the owner changes the breed and saves
  - Then the pet is saved with the breed the owner entered
- AC-163:
  - Given a person registering a pet with a chosen species
  - When the photo is not recognized with enough confidence, or shows an animal of the other species or no animal
  - Then the breed field and the species are not changed, and the owner is asked to type the breed
- AC-164:
  - Given a person registering a pet who has not chosen the species
  - When they ask for a breed suggestion
  - Then no photo is analyzed and they are asked to choose the species first
- AC-165:
  - Given a device or browser where the photo function cannot be used
  - When a person opens the pet registration form
  - Then the photo control is not shown, or the person is told it is not available, and the pet can be registered by typing as before
- AC-166:
  - Given a pet registered after using a photo for the breed suggestion
  - When the pet is saved, or the person leaves the form
  - Then the photo is not saved with the pet and is not sent to the platform; only the breed text is saved

#### Business Rules

- BR-003, BR-037, BR-056, BR-057, BR-060

#### Edge Cases

- EDGE-050, EDGE-051, EDGE-052, EDGE-053, EDGE-054, EDGE-055

#### Dependencies

- DEP-028, DEP-029

#### Open Questions

- None

### US-044 — Search for a product with a photo

- **Epic:** EPIC-010
- **Requirement(s):** FR-051, FR-052, FR-053, FR-017, FR-018, NFR-009, NFR-010
- **User Story:** As a pet owner, I want to take or choose a photo of a product I need, so that I can find who offers it without knowing its name.
- **Scope:** MVP_CORE
- **Status:** DEFINED
- **Iteration 3:** COMMITTED — new (CR-033, TD-42)
- **P01 trace:** P01-MVP-015, P01-NEED-016, P01-SUCCESS-012, P01-SUCCESS-015, CR-033, TD-35, TD-36, TD-37, TD-38, TD-40

#### Acceptance Criteria

- AC-167:
  - Given a signed-in pet owner on the search screen, on a device where the photo function is available
  - When they choose to search by photo and take or choose a photo of a bag of cat litter
  - Then a preview and an analyzing state are shown; then the search box contains "arena", the search runs, and the results are the same as typing "arena" with the same species filter
- AC-168:
  - Given the search text suggested from a photo is in the search box
  - When the owner edits it and searches again
  - Then the search runs with the edited text, as a typed search
- AC-169:
  - Given a pet owner searching by photo
  - When the photo is not recognized with enough confidence
  - Then no search runs, the search box and the species filter are not changed, and the owner is told the product was not recognized and can try another photo or type
- AC-170:
  - Given a device or browser where the photo function cannot be used
  - When a pet owner opens the search screen
  - Then the photo control is not shown, or the owner is told it is not available, and typed and voice search work as before
- AC-171:
  - Given a pet owner whose photo is being analyzed
  - When they cancel
  - Then nothing is searched and the search box and filter are not changed
- AC-172:
  - Given a pet owner who has searched by photo
  - When the search has run
  - Then the photo has not been stored or sent to the platform; only the search text was used

#### Business Rules

- BR-042, BR-055, BR-056, BR-060

#### Edge Cases

- EDGE-048, EDGE-053, EDGE-054, EDGE-055

#### Dependencies

- DEP-001, DEP-027, DEP-029

#### Open Questions

- None

### US-045 — Search for pet food with a photo

- **Epic:** EPIC-010
- **Requirement(s):** FR-051, FR-052, FR-053, FR-017, FR-018, NFR-009, NFR-010
- **User Story:** As a pet owner, I want to take or choose a photo of my pet's food, so that I can find where to get it, already filtered for my pet's species.
- **Scope:** MVP_CORE
- **Status:** DEFINED
- **Iteration 3:** COMMITTED — new (CR-033, TD-42)
- **P01 trace:** P01-MVP-015, P01-NEED-016, P01-SUCCESS-012, P01-SUCCESS-015, CR-033, TD-35, TD-36, TD-37, TD-38, TD-40

#### Acceptance Criteria

- AC-173:
  - Given a signed-in pet owner searching by photo
  - When the photo is recognized as dog food
  - Then the search box contains "alimento", the species filter is set to dog, and the results are the same as typing "alimento" with the dog filter
- AC-174:
  - Given a signed-in pet owner searching by photo
  - When the photo is recognized as cat food
  - Then the search box contains "alimento", the species filter is set to cat, and the results are the same as typing "alimento" with the cat filter
- AC-175:
  - Given a signed-in pet owner searching by photo
  - When the photo is recognized as dog treats
  - Then the search box contains "snack" and the species filter is set to dog
- AC-176:
  - Given a signed-in pet owner searching by photo
  - When the photo is recognized as pet food but not as for dogs or for cats specifically
  - Then the search box contains "alimento" and the species filter is not changed by the photo

#### Business Rules

- BR-042, BR-055, BR-056, BR-060

#### Edge Cases

- EDGE-048, EDGE-049, EDGE-053, EDGE-054, EDGE-055

#### Dependencies

- DEP-001, DEP-027, DEP-029

#### Open Questions

- None

### US-046 — Check a photo of my pet for something visible

- **Epic:** EPIC-010
- **Requirement(s):** FR-051, FR-053, FR-055, NFR-009, NFR-010
- **User Story:** As a pet owner, I want to provide a photo of a part of my pet that worries me, so that I get a quick indication of whether I should take it to a veterinarian, and can book one.
- **Scope:** MVP_SUPPORTING
- **Status:** DEFINED
- **Iteration 3:** COMMITTED — new, lowest priority (CR-033, TD-39, TD-42)
- **P01 trace:** P01-MVP-017, P01-NEED-017, P01-SUCCESS-014, P01-SUCCESS-015, TD-39, CR-033, TD-35, TD-36, TD-37, TD-38, TD-40

#### Acceptance Criteria

- AC-177:
  - Given a signed-in pet owner in the visible-issue check, on a device where the photo function is available
  - When they take or choose a photo of a part of their pet and it is analyzed
  - Then exactly one indication is shown: "something visible seems worth checking" or "we did not identify anything visible"
- AC-178:
  - Given an indication of the visible-issue check is shown
  - When the owner reads it
  - Then the notice "Esto no es un diagnóstico. Ante cualquier duda, consulta a un veterinario." and a link to find and book a veterinarian are shown with it
- AC-179:
  - Given any indication of the visible-issue check
  - When it is shown
  - Then it does not name any disease, condition, cause or severity, does not suggest a treatment, medicine or dose, and does not say that a visit is unnecessary
- AC-180:
  - Given the indication is "we did not identify anything visible"
  - When it is shown
  - Then it also says that if the owner notices changes or the pet seems unwell, they should consult a veterinarian
- AC-181:
  - Given a pet owner in the visible-issue check
  - When the photo does not clearly show a pet or is not recognized with enough confidence
  - Then neither indication is shown, the owner is asked for a clearer photo of the area, and the notice and the link to find a veterinarian are shown
- AC-182:
  - Given a signed-in provider, or a visitor who is not signed in
  - When they try to open the visible-issue check
  - Then it is not offered to them
- AC-183:
  - Given a pet owner who has used the visible-issue check
  - When the indication has been shown
  - Then the photo has not been stored or sent to the platform

#### Business Rules

- BR-046, BR-056, BR-058, BR-059, BR-060

#### Edge Cases

- EDGE-053, EDGE-054, EDGE-055, EDGE-056

#### Dependencies

- DEP-001, DEP-029, DEP-030

#### Open Questions

- None

## 7. Business Rules

| ID | Rule | Related Requirements / Stories | Status |
|---|---|---|---|
| BR-001 | There are two account types: pet owner and provider. Each has its own interface. | FR-001, FR-002, FR-004; US-001, US-002, US-003 | CONFIRMED (A-P01Q-012) |
| BR-002 | A provider is either a veterinary clinic or an independent veterinarian, recorded as an attribute of the provider account and shown as a label on its offerings and profile. | FR-002, FR-019, FR-020; US-002 | CONFIRMED (A-P01Q-011; attribute approved by AVISO-R1) |
| BR-003 | A pet owner must register at least one pet to create an account. | FR-001; US-001 | CONFIRMED (A-P01Q-010) |
| BR-004 | After sign-up, a pet owner may remove pets, including the last one. | FR-008; US-007 | CONFIRMED (A-P02Q-P038) |
| BR-005 | Booking an appointment requires at least one registered pet, and each appointment is for exactly one of the owner's pets. | FR-022; US-007, US-019 | CONFIRMED (A-P01Q-022, -031; A-P02Q-P038) |
| BR-006 | Each service and each product applies to exactly one species. | FR-011, FR-014, FR-018; US-010, US-011, US-013, US-014, US-017 | CONFIRMED (A-P01Q-008, -028) |
| BR-007 | A service is offered at the provider's clinic, at the owner's home, or both. A clinic can offer any of the three; an independent veterinarian offers services only at the owner's home. | FR-011, FR-019, FR-023; US-010, US-011, US-020 | CONFIRMED (A-P01Q-009; P00 MVP-005); independent veterinarians home only: TD-09 |
| BR-008 | The species filter uses the species of the offering, not the species of the owner's pets. | FR-018; US-017 | CONFIRMED (A-P01Q-022) |
| BR-009 | All providers are visible to all pet owners; there is no filtering by area. Coverage is the city of Bogotá. | FR-017; US-016 | CONFIRMED (A-P01Q-003; P01-OOS-002, -003) |
| BR-010 | An appointment lasts one hour. | FR-021, FR-022; US-019 | CONFIRMED (A-P01Q-025) |
| BR-011 | Appointments can only be booked or moved within the provider's working days and hours. | FR-010, FR-021, FR-031; US-009, US-019, US-026 | CONFIRMED (A-P01Q-025) |
| BR-012 | A clinic accepts any number of appointments in the same slot within its working hours; staff availability is not managed. | FR-024; US-019 | CONFIRMED (A-P01Q-025; P01-OOS-009) |
| BR-013 | An independent veterinarian accepts one appointment per slot. | FR-025; US-019, US-022 | CONFIRMED (A-P02Q-005) |
| BR-014 | An appointment is scheduled as soon as it is booked; there is no confirmation step. | FR-022; US-019 | CONFIRMED (A-P01Q-019; P01-OOS-007) |
| BR-015 | A home-visit appointment requires the address of the visit, entered by the owner when booking. | FR-023; US-020 | CONFIRMED (A-P01Q-017) |
| BR-016 | A pet owner can cancel or reschedule an appointment at any time before it takes place. | FR-027, FR-028; US-022, US-023 | CONFIRMED (A-P01Q-019) |
| BR-017 | A provider can cancel or reschedule an appointment booked with it, with the same time limit as the owner (before it takes place). | FR-030, FR-031; US-021, US-025, US-026 | CONFIRMED (A-P01Q-026: "just like customers") |
| BR-018 | Rescheduling follows the same availability rules as a new booking. | FR-028, FR-031; US-023, US-026 | REFINED (A-P01Q-019, -025) |
| BR-019 | A product order is placed directly: no payment in the platform, no request or reservation step. | FR-032; US-027 | CONFIRMED (A-P01Q-024; P01-OOS-004, -010) |
| BR-020 | A product order is delivered to an address the owner enters when ordering. | FR-032; US-027 | CONFIRMED (A-P01Q-024); per-order entry CONFIRMED (P01-ASSUMPTION-026, TD-12) |
| BR-021 | Ordering a product does not require a registered pet. | FR-032; US-027 | CONFIRMED (P02-ASM-009, confirmed by ASSUM-008) |
| BR-022 | An order contains exactly one product, in a quantity from 1 to 99 chosen by the owner. The total (price × quantity) is shown; payment happens outside the platform. | FR-032; US-027 | CONFIRMED (TD-12) |
| BR-023 | Order statuses are Confirmed (when placed), Dispatched/In delivery (prepared and the courier is on the way), and Closed (delivered). Only the provider changes the status, one step forward at a time, never backwards. Owners and providers see their orders and statuses. | FR-032 to FR-035; US-027 to US-030 | CONFIRMED (A-P02Q-003); single combined second status CONFIRMED (P02-ASM-015) |
| BR-024 | A service can be booked only for a pet of the service's species. | FR-022; US-019 | CONFIRMED (TD-06) |
| BR-025 | Each provider maintains its own profile, working hours and catalog; there is no administrator role. | FR-009, FR-010, FR-011, FR-014; US-008, US-009, US-010, US-013 | CONFIRMED (A-P01Q-005, -006) |
| BR-026 | A clinic's address is mandatory from sign-up; the clinic can change it but not remove it. An independent veterinarian's address is optional. | FR-002, FR-009, FR-020; US-002, US-008, US-018 | CONFIRMED (A-P01Q-030 for independent veterinarians; TD-08, TD-09) |
| BR-027 | Services and products show a price. Payment is not made in the platform. | FR-011, FR-014, FR-019, FR-020; US-010, US-013, US-016, US-018, US-027 | CONFIRMED (A-P02Q-002; P01-OOS-004); price mandatory and in Colombian pesos CONFIRMED (P02-ASM-014) |
| BR-028 | The provider delivers ordered products outside the platform (by a courier); the platform has no delivery logistics or tracking. | FR-033; US-027, US-028 | CONFIRMED (A-P02Q-P036, A-P02Q-003; P01-OOS-004) |
| BR-029 | The owner and the provider can cancel an order only while it has not been dispatched (status Confirmed). | FR-036, FR-037; US-031, US-032 | CONFIRMED (A-P02Q-003); shown as cancelled CONFIRMED (P02-ASM-011) |
| BR-030 | A removed or not-available product cannot be ordered. | FR-016, FR-032, FR-038; US-015, US-027, US-033 | CONFIRMED (A-P02Q-003) |
| BR-031 | Product stock is an available / not available indicator set by the provider; a newly published product is available. | FR-038; US-033 | CONFIRMED (TD-13) |
| BR-032 | Species are predefined; in the MVP only dog and cat. | FR-005, FR-011, FR-014, FR-018; US-001, US-004, US-010, US-013, US-017 | CONFIRMED (A-P02Q-006) |
| BR-033 | Working hours can differ by day and must start and end on the hour. | FR-010; US-009 | CONFIRMED (A-P02Q-007) |
| BR-034 | Upcoming appointments are cancelled automatically when their pet is removed, their service is removed, or a change of working hours leaves them outside the new hours. | FR-008, FR-010, FR-013; US-007, US-009, US-012 | CONFIRMED (A-P02Q-008); scope limited to affected appointments REFINED |
| BR-035 | Cancelled appointments remain visible, shown as cancelled. | FR-026, FR-029; US-007, US-009, US-012, US-021, US-022, US-024, US-025 | CONFIRMED (A-P02Q-016) |
| BR-036 | The same email can be used for one pet owner account and one provider account; at sign-in the user chooses the type to enter as. | FR-001, FR-002, FR-003; US-001, US-002, US-003 | CONFIRMED (A-P02Q-012; A-P01Q-012); one account per type per email CONFIRMED (P02-ASM-002) |
| BR-037 | A pet's mandatory fields are name, species, age (whole years; 0 if under one year) and breed; weight (kg, one decimal) and height (whole cm) are optional. | FR-005; US-001, US-004, US-006 | CONFIRMED (A-P02Q-011; TD-07; TD-10) |
| BR-038 | A provider's contact information is a phone number and an email. | FR-009, FR-020; US-008, US-018 | CONFIRMED (A-P02Q-010) |
| BR-039 | A password must have at least 8 characters; there are no other password rules. | FR-001, FR-002; US-001, US-002 | CONFIRMED (TD-04) |
| BR-040 | A signed-in user can sign out from the menu of either interface, with no confirmation dialog; sign-out ends the session and leads to the sign-in screen. | FR-039; US-034 | CONFIRMED (TD-03) |
| BR-041 | **(v4.0)** Voice search and the assistant are available only to signed-in pet owners; providers do not have them. | FR-040, FR-043; US-035, US-036 | CONFIRMED (TD-24; P01-OOS-013) |
| BR-042 | **(v4.0)** A voice search returns exactly the results of a typed search with the interpreted text and species filter; voice adds no other matching. The assistant uses the same matching for offerings. | FR-041, FR-045; US-035, US-038 | REFINED (P01-MVP-011, -012) — CONFIRMED (TD-19) |
| BR-043 | **(v4.0)** Species words, case- and accent-insensitive: "perro", "perros", "perrito", "perritos" → dog; "gato", "gatos", "gatito", "gatitos" → cat. A species word is removed together with a connector right before it ("para", "para mi", "para mis", "de"). If the phrase names both species, the species filter is all. | FR-041, FR-045; US-035, US-038 | DIRECT (P01-MVP-011 list); plurals of diminutives, connectors and both-species rule: P02-ASM-017, CONFIRMED (TD-19) |
| BR-044 | **(v4.0)** Filler words are removed only at the start and the end of the phrase, never in the middle (so "corte de uñas" is kept): at the start "busco", "buscar", "quiero", "necesito", "me gustaría", "estoy buscando", followed by "un", "una", "unos", "unas", "el", "la", "los", "las"; at the end "por favor". Matching is case- and accent-insensitive. | FR-041; US-035 | DIRECT (P01-MVP-011 examples); start/end-only rule and list: P02-ASM-017, CONFIRMED (TD-19) |
| BR-045 | **(v4.0)** The assistant is read-only: it never books, cancels, reschedules, orders or modifies data. For an action, it says it can only give information and points to the screen where the action is done. | FR-043; US-036 | CONFIRMED (TD-23; P01-OOS-011) |
| BR-046 | **(v4.0)** The assistant answers only from current platform data (provider profiles, working hours, offerings and the asking owner's appointments) and fixed help texts. It does not answer questions outside that information, including medical or veterinary advice, which are treated as unrecognized. | FR-044 to FR-047; US-036 to US-040 | DIRECT (P01-MVP-012: "using its own data"; P01-OOS-012); medical advice as unrecognized: P02-ASM-021, CONFIRMED (TD-19) |
| BR-047 | **(v4.0)** An assistant answer lists at most 5 items; when there are more, it states the total and, for offerings, links to the full search results. Providers are listed by name (alphabetical); offerings by price, lowest first, then by name; appointments as in BR-048. | FR-048; US-037 to US-039 | DIRECT (P01-MVP-012); total and link: P02-ASM-019, CONFIRMED (TD-19); order: VAL-006 decision (TD-33 delegation) |
| BR-048 | **(v4.0)** Upcoming appointments are the asking owner's scheduled (not cancelled) appointments whose start time is later than now, ordered nearest first. No other user's appointments are used. | FR-046; US-039 | REFINED (P01-MVP-012; NFR-002) — P02-ASM-018, CONFIRMED (TD-19) |
| BR-049 | **(v4.0)** Voice replies are on by default; the owner can mute or unmute them; the choice is remembered on the same device and browser only, never by the platform. Stopping ends only the current reading. A new answer stops any reading in progress. | FR-049, FR-050; US-041, US-042 | CONFIRMED (TD-28); new answer stops current reading: REFINED, CONFIRMED (TD-19) |
| BR-050 | **(v4.0)** No audio, transcription or assistant conversation is stored by the platform; the conversation ends when the owner leaves or reloads the assistant. | FR-040, FR-043; US-035, US-036 | CONFIRMED (TD-27; P01-OOS-014) |
| BR-051 | **(v4.0)** Typed input is always available as an alternative to voice input, and text is always shown with spoken output. | FR-040, FR-043, FR-049, FR-050; US-035, US-036, US-041, US-042 | CONFIRMED (TD-26) |
| BR-052 | **(v4.0)** A provider is identified in a question by a case- and accent-insensitive partial match on its public name. If several providers match, the assistant lists up to 5 and asks the owner to be more specific. | FR-044; US-037 | REFINED (P01-MVP-012, INT-04) — CONFIRMED (TD-19) |
| BR-053 | **(v4.1)** If a voice search with the cleaned text returns no result and species words were removed, the search runs once more with the species words kept in the text (filler words still removed) and the same species filter. The search box shows the text that produced the results shown. | FR-041; US-035 | CONFIRMED (TD-31) |
| BR-054 | **(v4.1)** For the assistant, a provider-type question filters by type (clinic / independent veterinarian); a home-visit question ("a domicilio") lists providers of either type with at least one service offered at the owner's home. | FR-044; US-037 | CONFIRMED (TD-32; consistent with BR-007) |
| BR-055 | **(v5.0)** Search by photo recognizes only a fixed list of categories, each with its search text in Spanish: dog or cat food ("alimento"), dog or cat treats ("snack"), cat litter ("arena"), collars ("collar"), leashes ("correa"), toys ("juguete"), beds ("cama"), shampoo and hygiene products ("shampoo"), brushes ("cepillo"), medicines ("medicamento"), supplements ("suplemento") and carriers ("transportador"). Brands, exact products and catalog images are not recognized. Only food and treats set the species filter (FR-052). | FR-052; US-044, US-045 | CONFIRMED (P01-MVP-015; P01-OOS-021; P02-ASM-022, TD-19) |
| BR-056 | **(v5.0)** A result from a photo is a suggestion: it is shown before it is used, it can always be edited or discarded, and it is never applied without being shown. Below the confidence threshold no suggestion is made (FR-053). | FR-052 to FR-055; US-043 to US-046 | CONFIRMED (TD-37) |
| BR-057 | **(v5.0)** The breed suggestion is chosen only from the breed list of the species chosen by the owner (P02-ASM-023), which always includes "Criollo / mestizo". If the photo does not appear to show an animal of that species, no breed is suggested. The photo never changes the species. | FR-054; US-043 | CONFIRMED (P01-MVP-016; TD-37; P01-OOS-022; P02-ASM-023, TD-19) |
| BR-058 | **(v5.0)** The visible-issue check has exactly two indications: "something visible seems worth checking" and "we did not identify anything visible". Every indication is shown with the fixed notice "Esto no es un diagnóstico. Ante cualquier duda, consulta a un veterinario." and a link to find and book a veterinarian. The "nothing visible" indication also says that if the owner notices changes or the pet seems unwell, they should consult a veterinarian. | FR-055; US-046 | CONFIRMED (P01-MVP-017; TD-39; P01 validation VAL-001) |
| BR-059 | **(v5.0)** The visible-issue check never names a disease, condition, cause or severity, never suggests a treatment, medicine or dose, and never says that a visit is unnecessary. It is separate from the assistant, whose rule against medical advice (BR-046, AC-147) is unchanged. | FR-055; US-046 | CONFIRMED (P01-OOS-019; TD-39) |
| BR-060 | **(v5.0)** Photo functions are only for pet owners: search by photo and the visible-issue check require a signed-in pet owner; the breed suggestion is available wherever a pet is registered (owner sign-up and adding a pet). Providers have no photo functions. | FR-051 to FR-055; US-043 to US-046 | CONFIRMED (TD-40; P01-OOS-020) |

## 8. Edge Cases

| ID | Description | Related Story | Expected Behavior | Status |
|---|---|---|---|---|
| EDGE-001 | A person tries to finish pet owner sign-up without registering a pet. | US-001 | The account is not created; the owner is told that at least one pet is required. | DEFINED |
| EDGE-002 | A person signs up with an email that already belongs to an account. | US-001, US-002 | Allowed if the existing account is of the other type; rejected if it is of the same type. | DEFINED (A-P02Q-012; P02-ASM-002 confirmed) |
| EDGE-003 | A user signs in with an incorrect email or password, or as a type they have not registered. | US-003 | Access is not granted. | DEFINED |
| EDGE-004 | A pet owner with no registered pets tries to book. | US-019 | Booking is not allowed; the owner is told to register a pet. | DEFINED |
| EDGE-005 | A pet owner tries to book outside the provider's working days and hours. | US-019 | Those slots are not offered. | DEFINED |
| EDGE-006 | A pet owner tries to book an independent veterinarian in a slot that already has an appointment. | US-019 | The slot is not offered. | DEFINED (A-P02Q-005) |
| EDGE-007 | Two pet owners try to book the same independent veterinarian slot at almost the same time. | US-019 | Only one appointment is scheduled in that slot; the other owner is told the slot is no longer available. | DEFINED (consequence of BR-013) |
| EDGE-008 | A pet owner books a home visit without entering an address. | US-020 | The appointment is not booked; the address is indicated as required. | DEFINED |
| EDGE-009 | A pet owner tries to book or reschedule to a date and time that has already passed. | US-019, US-023 | Those slots are not offered. | DEFINED (P02-ASM-006 confirmed) |
| EDGE-010 | A user tries to cancel or reschedule an appointment whose start time has passed. | US-022, US-023, US-025, US-026 | The action is not allowed. | DEFINED |
| EDGE-011 | A pet owner removes a pet that has upcoming appointments. | US-007 | The pet's upcoming appointments are cancelled and shown as cancelled. | DEFINED (A-P02Q-008, -016) |
| EDGE-012 | A provider removes a service that has upcoming appointments. | US-012 | Those appointments are cancelled and shown as cancelled. | DEFINED (A-P02Q-008, -016) |
| EDGE-013 | A provider changes its working hours so that existing appointments fall outside them. | US-009 | The appointments outside the new hours are cancelled and shown as cancelled. | DEFINED (A-P02Q-008, -016) |
| EDGE-014 | A provider has not defined working days and hours. | US-009 | No appointment slots are offered for its services. | DEFINED |
| EDGE-015 | A search returns no results. | US-016 | The owner is told that there are no results. | DEFINED |
| EDGE-016 | A pet owner tries to book a service for a pet of a different species than the service's species. | US-019 | That pet cannot be chosen; only pets of the service's species can be chosen. | DEFINED (TD-06) |
| EDGE-017 | A provider without an address wants to offer a service at its clinic. | US-002, US-008, US-010 | Cannot occur: a clinic always has an address, and an independent veterinarian cannot offer in-clinic services. | DEFINED (TD-08, TD-09) |
| EDGE-018 | A pet owner places an order without a delivery address. | US-027 | The order is not placed; the address is indicated as required. | DEFINED |
| EDGE-019 | A provider removes a product that has already been ordered. | US-015 | New orders are not possible; existing orders keep their status. | DEFINED (A-P02Q-003; P02-ASM-012 confirmed) |
| EDGE-020 | A signed-in user tries to use a function of the other account type, or another user's data. | US-003 | Access is denied. | DEFINED (NFR-002) |
| EDGE-021 | A pet owner tries to order a product marked as not available. | US-027, US-033 | The order is not allowed. | DEFINED (A-P02Q-003) |
| EDGE-022 | The owner or the provider tries to cancel an order that has been dispatched or closed. | US-031, US-032 | The cancellation is not allowed. | DEFINED (A-P02Q-003) |
| EDGE-023 | The provider tries to move an order back to an earlier status, or to skip a status. | US-030 | The change is not allowed. | DEFINED (A-P02Q-003) |
| EDGE-024 | A pet owner tries to change the status of an order. | US-030 | The change is not allowed. | DEFINED (A-P02Q-003) |
| EDGE-025 | A provider sets working hours that do not start or end on the hour. | US-009 | The hours are not saved. | DEFINED (A-P02Q-007) |
| EDGE-026 | The provider tries to change the status of a cancelled order. | US-030 | The change is not allowed. | DEFINED (P02-ASM-011 confirmed) |
| EDGE-027 | A clinic tries to remove its address. | US-008 | The change is not saved; the address is indicated as required. | DEFINED (TD-08) |
| EDGE-028 | A person signs up with a password shorter than 8 characters. | US-001, US-002 | The account is not created; the password is indicated as too short. | DEFINED (TD-04) |
| EDGE-029 | A pet owner orders a quantity below 1 or above 99. | US-027 | The order is not placed; the quantity is indicated as invalid. | DEFINED (TD-12) |
| EDGE-030 | A pet owner has no pet of the service's species. | US-019 | Booking is not allowed; the owner is told the service is only for the other species. | DEFINED (TD-06) |
| EDGE-031 | A user who signed out uses the browser's back button or a saved link. | US-034 | Access is not granted; the sign-in screen is shown. | DEFINED (TD-03; standing rule TD-19) |
| EDGE-032 | A session expires while the user is using the platform. | US-003 | The next action requires signing in again. | DEFINED (TD-05) |
| EDGE-033 | **(v4.0)** The browser does not support voice input. | US-035, US-036 | Microphone controls are not shown; typed search and typed questions work. | DEFINED (TD-26) |
| EDGE-034 | **(v4.0)** The owner denies microphone permission. | US-035, US-036 | The owner is told the microphone is not allowed; typing remains available. | DEFINED (TD-26) |
| EDGE-035 | **(v4.0)** Nothing is recognized (silence or noise). | US-035 | No search runs; the owner is told nothing was heard and can retry or type. | DEFINED (P01-MVP-011) |
| EDGE-036 | **(v4.0)** After removing filler and species words, no text remains (e.g. "para mi gato"). | US-035 | No search runs; the owner is asked to say or type the service or product. | DEFINED (P01-MVP-011) |
| EDGE-037 | **(v4.0)** The phrase names both species. | US-035, US-038 | The species filter is all; both species words are removed. | DEFINED (P02-ASM-017, TD-19) |
| EDGE-038 | **(v4.0)** The phrase is transcribed incorrectly. | US-035 | The owner edits the text in the search box and searches again. | DEFINED (P01-MVP-011; P01-RISK-014) |
| EDGE-039 | **(v4.0)** The assistant does not recognize the question. | US-040 | It says it did not understand, shows example questions and suggests using the search. | DEFINED (P01-MVP-012) |
| EDGE-040 | **(v4.0)** The question is recognized but no provider or offering matches. | US-037, US-038 | The assistant says explicitly that it found nothing; it does not guess. | DEFINED (P01-MVP-012) |
| EDGE-041 | **(v4.0)** The owner has no upcoming appointments. | US-039 | The assistant says they have no upcoming appointments. | DEFINED |
| EDGE-042 | **(v4.0)** Several providers match the name in the question. | US-037 | The assistant lists up to 5 matches and asks to be more specific. | DEFINED (BR-052) |
| EDGE-043 | **(v4.0)** The browser does not support voice output. | US-041, US-042 | Answers are shown as text only; voice output controls are not shown. | DEFINED (TD-26) |
| EDGE-044 | **(v4.0)** The owner asks a new question while an answer is being read. | US-041 | The reading in progress stops and the new answer is read. | DEFINED (BR-049) |
| EDGE-045 | **(v4.0)** The named provider has not defined working days and hours. | US-037 | The assistant says the provider has not defined its working hours. | DEFINED (consequence of EDGE-014) |
| EDGE-046 | **(v4.0)** The owner asks for an action (book, cancel) or for medical advice. | US-036, US-040 | No action is performed and no advice is given; the assistant explains it gives platform information only and points to the relevant screen. | DEFINED (BR-045, BR-046) |
| EDGE-047 | **(v4.1)** An owner says the name of an offering that contains a species word (e.g. "alimento para gato adulto"). | US-035 | The cleaned text finds nothing, so the search is repeated with the species words kept and finds the offering (BR-053). | DEFINED (TD-31) |
| EDGE-048 | **(v5.0)** The photo for a search shows nothing from the category list (for example a landscape). | US-044, US-045 | No search runs; the owner is told the product was not recognized and can try another photo or type (FR-053). | DEFINED (P01-MVP-015) |
| EDGE-049 | **(v5.0)** The photo is recognized as pet food or treats, but not as for dogs or for cats specifically. | US-045 | The search text is set ("alimento" or "snack") and the species filter is not changed by the photo. | DEFINED (BR-055) |
| EDGE-050 | **(v5.0)** The breed photo shows an animal of the other species (for example a cat while the owner chose dog), or no animal. | US-043 | No breed is suggested; the breed field and the species are not changed; the owner is asked to type the breed (BR-057). | DEFINED (TD-37) |
| EDGE-051 | **(v5.0)** The pet in the breed photo is a mixed breed. | US-043 | "Criollo / mestizo" may be suggested like any other breed; the owner can change it. | DEFINED (BR-057) |
| EDGE-052 | **(v5.0)** The owner asks for a breed suggestion before choosing the species. | US-043 | No photo is analyzed; the owner is asked to choose the species first. | DEFINED (FR-054) |
| EDGE-053 | **(v5.0)** A photo function cannot be used on the device or browser, or fails while starting. | US-043 to US-046 | Its control is not shown, or the owner is told it is not available; typing and the rest of the screen work as before (NFR-010). | DEFINED (TD-38) |
| EDGE-054 | **(v5.0)** The owner cancels while a photo is being analyzed, or leaves the screen. | US-043 to US-046 | Nothing is filled, searched or shown; the photo is discarded (NFR-009). | DEFINED (FR-051; TD-36) |
| EDGE-055 | **(v5.0)** The chosen file is not an image in a supported format, or is larger than the allowed size. | US-043 to US-046 | It is not analyzed; the owner is told and can choose another photo (formats and size: P02-ASM-024). | DEFINED (P02-ASM-024, TD-19) |
| EDGE-056 | **(v5.0)** The photo for the visible-issue check does not clearly show a pet. | US-046 | Neither indication is shown; the owner is asked for a clearer photo of the area; the notice and the link to find a veterinarian are still shown (BR-058). | DEFINED (FR-053; TD-39) |

## 9. Dependencies

Dependencies are between product capabilities, not technical components.

| ID | Dependency | Related Items | Status |
|---|---|---|---|
| DEP-001 | Every story after sign-up and sign-in requires a signed-in user of the right account type. | FR-001 to FR-004 → US-004 to US-034 | Functional dependency |
| DEP-002 | Editing, removing and booking for a pet depend on pet registration. | FR-005 → FR-007, FR-008, FR-022; US-006, US-007, US-019 | Functional dependency |
| DEP-003 | Updating, removing, searching and booking services depend on published services. | FR-011 → FR-012, FR-013, FR-017, FR-021; US-011, US-012, US-016, US-017 | Functional dependency |
| DEP-004 | Updating, removing, searching, stock and ordering of products depend on published products. | FR-014 → FR-015, FR-016, FR-017, FR-032, FR-038; US-014, US-015, US-016, US-017, US-027, US-033 | Functional dependency |
| DEP-005 | The provider profile and booking show information the provider has entered. | FR-009 → FR-020; US-018, US-019 | Functional dependency |
| DEP-006 | Available slots depend on the provider's working days and hours. | FR-010 → FR-021; US-019, US-020 | Functional dependency |
| DEP-007 | Viewing, cancelling and rescheduling appointments depend on booking. | FR-022 → FR-026 to FR-031; US-021 to US-026 | Functional dependency |
| DEP-008 | The final definition of order contents and of stock depended on team decisions. | FR-032, FR-038; US-027, US-033; P02-Q-001, P02-Q-017 | Decision dependency (RESOLVED by TD-12, TD-13) |
| DEP-009 | Viewing orders, updating their status and cancelling them depend on placing orders. | FR-032 → FR-033 to FR-037; US-028 to US-032 | Functional dependency |
| DEP-010 | Ordering depends on the provider's stock indication. | FR-038 → FR-032; US-027, US-033 | Functional dependency |

DEP-011 to DEP-017 are planning dependencies defined by P03 v2.0 (`PRIORITIZATION_v2.md`); v4.0 continues the P02 sequence at DEP-018.

| ID | Dependency | Related Items | Status |
|---|---|---|---|
| DEP-018 | **(v4.0)** Voice search and the assistant's offering answers depend on the text search and the species filter. | FR-017, FR-018 → FR-040, FR-041, FR-045; US-016, US-017 → US-035, US-038 | Functional dependency |
| DEP-019 | **(v4.0)** The assistant's provider and offering answers depend on published profiles, working hours and offerings. | FR-009, FR-010, FR-011, FR-014, FR-020 → FR-044, FR-045; US-008, US-009, US-010, US-013, US-018 → US-037, US-038 | Functional dependency |
| DEP-020 | **(v4.0)** The assistant's appointment answers depend on booking and the owner's appointments view. | FR-022, FR-026 → FR-046; US-019, US-021 → US-039 | Functional dependency |
| DEP-021 | **(v4.0)** Every assistant question type and the spoken answers depend on the assistant conversation. | FR-043 → FR-044 to FR-049; US-036 → US-037 to US-041 | Functional dependency |
| DEP-022 | **(v4.0)** Read aloud on detail screens depends on the spoken answer capability and on the profile and appointments screens. | FR-049, FR-020, FR-026 → FR-050; US-041, US-018, US-021 → US-042 | Functional dependency |
| DEP-027 | **(v5.0)** Search by photo depends on the text search and the species filter. | FR-017, FR-018 → FR-052; US-016, US-017 → US-044, US-045 | Functional dependency |
| DEP-028 | **(v5.0)** The breed suggestion depends on pet registration. | FR-001, FR-005 → FR-054; US-001, US-004 → US-043 | Functional dependency |
| DEP-029 | **(v5.0)** Every photo function depends on the photo input. | FR-051 → FR-052 to FR-055; US-043 to US-046 | Functional dependency |
| DEP-030 | **(v5.0)** The visible-issue check links to finding and booking a veterinarian. | FR-017, FR-021 → FR-055; US-016, US-019 → US-046 | Functional dependency |

DEP-023 to DEP-026 are planning dependencies defined by P03 v3 (`PRIORITIZATION_V3.md`); v5.0 continues the P02 sequence at DEP-027.

## 10. Assumptions and Open Questions

### Assumptions

| ID | Assumption | Impact | Source |
|---|---|---|---|
| P01-ASSUMPTION-002 | Providers want an additional channel to reach pet owners (no direct effect on requirements). | Medium | P01 — OPEN |

**Resolved, confirmed or approved:**

| ID | Assumption | Resolution |
|---|---|---|
| P02-ASM-001 | Users sign in with their email and password (the only credentials stated by the team). | CONFIRMED (ASSUM-008, team 2026-10-09) |
| P02-ASM-002 | An email can have at most one account of each type (one pet owner and one provider). *Revised in v2.0:* A-P02Q-012 allows the same email for both types. | CONFIRMED (ASSUM-008, team 2026-10-09) |
| P02-ASM-003 | *(v1.0: all five pet fields are required.)* | RESOLVED: mandatory fields are name, age and breed |
| P02-ASM-004 | Services and products have a name, so that owners can identify them. | CONFIRMED (ASSUM-008, team 2026-10-09) |
| P02-ASM-005 | When a service is offered both at the clinic and at home, the owner chooses the modality when booking. | CONFIRMED (ASSUM-008, team 2026-10-09) |
| P02-ASM-006 | Appointments cannot be booked or moved to a time that has already passed. | CONFIRMED (ASSUM-008, team 2026-10-09) |
| P02-ASM-007 | All dates and times are Bogotá local time. | CONFIRMED (ASSUM-008, team 2026-10-09) |
| P02-ASM-008 | The provider's appointments space shows the service, date and time, pet, owner's name, modality, status and, for home visits, the address. | CONFIRMED (ASSUM-008, team 2026-10-09) |
| P02-ASM-009 | Ordering a product does not require a registered pet; the team said a pet is required to book services. | CONFIRMED (ASSUM-008, team 2026-10-09) |
| P02-ASM-010 | Working hours are a weekly pattern: each day of the week has its own hours. | CONFIRMED (ASSUM-008, team 2026-10-09) |
| P02-ASM-011 | A cancelled order is shown as cancelled to both parties and its status can no longer change, by analogy with cancelled appointments. | CONFIRMED (ASSUM-008, team 2026-10-09) |
| P02-ASM-012 | Orders placed before a product is removed keep their status and can still be dispatched, closed or cancelled. | CONFIRMED (ASSUM-008, team 2026-10-09) |
| P02-ASM-013 | Text search matches the names of services and products, and the public name of the provider that offers them (CR-P06-002). | CONFIRMED (ASSUM-008, team 2026-10-09); provider name added by CR-P06-002 (team 2026-11-29) |
| P02-ASM-014 | A price is mandatory when publishing a service or product, and prices are in Colombian pesos. | CONFIRMED (ASSUM-008, team 2026-10-09) |
| P02-ASM-015 | "Dispatched or in delivery" is a single status. | CONFIRMED (ASSUM-008, team 2026-10-09) |
| P02-ASM-016 | An out-of-stock product stays visible in search and on the profile, but cannot be ordered. | CONFIRMED (ASSUM-008, team 2026-10-09) |
| P01-ASSUMPTION-019 | Two account types; clinic or independent veterinarian is a provider attribute. | APPROVED by AVISO-R1 |
| P01-ASSUMPTION-021 | An independent veterinarian accepts one appointment per slot. | CONFIRMED (A-P02Q-005) |
| P01-ASSUMPTION-022 | Providers see orders in their interface and deliver outside the platform. | CONFIRMED (A-P02Q-003, -P036) |
| P01-ASSUMPTION-023 | Owners have an appointments view, where they see changes made by the provider. | APPROVED by AVISO-R1 |
| P01-ASSUMPTION-025 | An owner may remove all pets after sign-up; one pet is needed to book. | CONFIRMED (A-P02Q-P038) |
| P01-ASSUMPTION-026 | The delivery address is entered when the order is placed. | CONFIRMED (TD-12) |
| P02-ASM-017 | **(v4.0)** Voice phrase interpretation uses the word lists and the start/end-only rule of BR-043 and BR-044; a phrase naming both species uses the filter all. | CONFIRMED (standing rule TD-19) |
| P02-ASM-018 | **(v4.0)** "Upcoming appointments" are scheduled, not cancelled, with a start time later than now, nearest first (BR-048). | CONFIRMED (standing rule TD-19) |
| P02-ASM-019 | **(v4.0)** When there are more than 5 items, the answer states the total and, for offerings, links to the full search results. | CONFIRMED (standing rule TD-19) |
| P02-ASM-020 | **(v4.0)** A spoken provider summary contains name, type, address (if provided), phone and number of offerings; an appointment summary contains date, time, service, provider, pet, modality and status. | CONFIRMED (standing rule TD-19) |
| P02-ASM-021 | **(v4.0)** The assistant is expected to recognize the example phrasings of P01-MVP-012 and close variants, not arbitrary phrasing; medical advice questions are treated as unrecognized. | CONFIRMED (standing rule TD-19) |
| P01-ASSUMPTION-027 to -030 | **(v4.0)** Chrome supports voice; recognition may be processed by the browser's service; production is served over HTTPS; the intents cover the frequent questions. | Accepted in the iteration 2 addendum (team-authored, not validated by P01); reflected in NFR-003, NFR-006, NFR-007 |
| P02-ASM-022 | **(v5.0)** The search texts of BR-055 are single common words, so that they match offering names through the existing substring matching (P02-ASM-013); the owner refines them by editing. | CONFIRMED (standing rule TD-19) |
| P02-ASM-023 | **(v5.0)** Breed lists. Dog: Criollo / mestizo, Labrador Retriever, Golden Retriever, Pastor Alemán, Bulldog Francés, Bulldog Inglés, Poodle, Chihuahua, Yorkshire Terrier, Shih Tzu, Beagle, Pug, Schnauzer, Pitbull, Rottweiler, Husky Siberiano, Dachshund, Border Collie, Cocker Spaniel, Maltés. Cat: Criollo / mestizo, Siamés, Persa, Maine Coon, Bengalí, Esfinge, Ragdoll, Británico de pelo corto, Angora. The suggestion fills the free-text breed field (FR-005), so any other breed can still be typed. | CONFIRMED (standing rule TD-19) |
| P02-ASM-024 | **(v5.0)** Supported photos are the common image formats of the target browser (JPEG, PNG and WebP). A maximum file size may be set by P05; larger photos may be reduced before analysis. | CONFIRMED (standing rule TD-19) |
| P02-ASM-025 | **(v5.0)** "Enough confidence" is a product parameter set during implementation and recorded in P05 and P06 (TD-43); it is not a requirement value. It may differ per function. | CONFIRMED (standing rule TD-19) |
| P02-ASM-026 | **(v5.0)** How the visible-issue check chooses between its two indications is defined in P05; the requirements fix only the indications, the texts and the limits (BR-058, BR-059). Its reliability is not a requirement (P01-SUCCESS-014; TD-39). | CONFIRMED (standing rule TD-19) |
| P01-ASSUMPTION-031 to -034 | **(v5.0)** The model runs acceptably on the target devices (checked during implementation and in P07, TD-43); a general model is enough for suggestions, not for medical judgement; the model files may come from a public host (P05 decides); photos contain no sensitive data and are not stored. | Accepted in the iteration 3 addendum, validated by P01 (`PRODUCT_VISION_VALIDATION_V4.md`, PASS_WITH_WARNINGS); reflected in NFR-009, NFR-010, BR-056, BR-058, BR-059 |

### Open Questions

| ID | Question | Affected Items | Decision Required |
|---|---|---|---|
| P01-QUESTION-033 | Regenerate and validate P00 from the consolidated input (carried; recommendation). | Source of truth | Before P03 (OPEN) |

**Resolved:**

| ID | Question | Resolution |
|---|---|---|
| P02-Q-001 | Can an order contain several products, and quantities? | RESOLVED (TD-12): one product per order, quantity 1–99 |
| P02-Q-004 | Can a service for one species be booked for a pet of another species? | RESOLVED (TD-06): only pets of the service's species |
| P02-Q-009 | Must a provider have an address to offer services at its clinic? | RESOLVED (TD-08, TD-09): clinics must have an address; independent veterinarians home only |
| P02-Q-017 | How is stock represented? | RESOLVED (TD-13): available / not available indicator |
| P02-Q-018 | Confirm that a cancelled order is shown as cancelled and cannot change status. | RESOLVED: P02-ASM-011 confirmed (ASSUM-008) |
| P01-QUESTION-032 | Project dates. | RESOLVED (TD-18): the sprint is the 3 confirmed days; exact dates are not recorded |
| P02-Q-002 | Are prices shown? | RESOLVED (A-P02Q-002) |
| P02-Q-003 | Order cancellation, status, owner view, removed product. | RESOLVED (A-P02Q-003); existing orders of a removed product: P02-ASM-012 |
| P02-Q-005 | Independent vet one per slot? | RESOLVED (A-P02Q-005) |
| P02-Q-006 | Species values? | RESOLVED (A-P02Q-006) |
| P02-Q-007 | Working-hour format? | RESOLVED (A-P02Q-007) |
| P02-Q-008 | Appointments when a pet or service is removed or hours change? | RESOLVED (A-P02Q-008) |
| P02-Q-010 | Provider contact? | RESOLVED (A-P02Q-010) |
| P02-Q-011 | Mandatory pet fields? | RESOLVED (A-P02Q-011) |
| P02-Q-012 | Same email for both account types? | RESOLVED (A-P02Q-012) |
| P02-Q-013 | Text search? | RESOLVED (A-P02Q-013); matched fields: P02-ASM-013 |
| P02-Q-014 | Language, browsers, devices? | RESOLVED (A-P02Q-014) |
| P02-Q-015 | Sign-out required? | RESOLVED by AVISO-R1 (no sign-out); SUPERSEDED by TD-03: sign-out is included |
| P02-Q-016 | Cancelled appointments shown? | RESOLVED (A-P02Q-016) |
| P01-QUESTION-029 | Clinic or independent vet as attribute? | RESOLVED by AVISO-R1 |
| P01-QUESTION-036 | Delivery outside the platform? | RESOLVED (A-P02Q-P036) |
| P01-QUESTION-038 | Remove all pets? | RESOLVED (A-P02Q-P038) |
| P01-QUESTION-039 | Owner appointments view? | RESOLVED by AVISO-R1 |

## 11. Requirements Traceability

| P01 Element | Epic | Requirement | User Story | Acceptance Criteria |
|---|---|---|---|---|
| P01-MVP-006 Accounts; TD-03 sign-out | EPIC-001 | FR-001 to FR-004, FR-039; NFR-001, NFR-002, NFR-005 | US-001, US-002, US-003, US-034 | AC-001–AC-013, AC-074–AC-077, AC-102–AC-105, AC-112–AC-114 |
| P01-MVP-005 Pet management | EPIC-002 | FR-005 to FR-008 | US-001, US-004 to US-007 | AC-001–AC-005, AC-014–AC-022, AC-074–AC-075, AC-078–AC-079, AC-102 |
| P01-MVP-008 Provider public profile | EPIC-003, EPIC-005 | FR-009, FR-020 | US-008, US-018 | AC-023–AC-024, AC-044–AC-045, AC-106 |
| P01-MVP-010 Working days and hours | EPIC-003 | FR-010 | US-009 | AC-025–AC-026, AC-080–AC-081 |
| P01-MVP-003 Provider catalog | EPIC-004 | FR-011 to FR-016 | US-010 to US-015 | AC-027–AC-037, AC-082–AC-085, AC-107 |
| P01-MVP-001 Search | EPIC-005 | FR-017 to FR-019 | US-016, US-017 | AC-038–AC-043, AC-086 |
| P01-MVP-002 Scheduling | EPIC-006 | FR-021 to FR-025 | US-019, US-020 | AC-046–AC-054, AC-108–AC-109 |
| P01-MVP-007 Appointment management | EPIC-007 | FR-026 to FR-031 | US-021 to US-026 | AC-055–AC-068, AC-087–AC-088 |
| P01-MVP-009 Product ordering | EPIC-008 | FR-032 to FR-038 | US-027 to US-033 | AC-069–AC-073, AC-089–AC-101, AC-110–AC-111 |
| P01-SUCCESS-007 End-to-end journey without outside channels | EPIC-001, -002, -005, -006 | FR-001, FR-005, FR-017, FR-018, FR-020 to FR-022 | US-001, US-016, US-017, US-018, US-019 | AC-001–AC-005, AC-038–AC-051, AC-074–AC-075, AC-086, AC-102, AC-108–AC-109 |
| P00 [PLAT], ANS-Q016; A-P02Q-014 Web, Chrome, computers and phones, Spanish | All | NFR-003, NFR-004 | All | All |
| **(v4.0)** P01-MVP-011 Voice search; P01-NEED-013; P01-SUCCESS-009, -011 | EPIC-009 | FR-040 to FR-042; NFR-006 to NFR-008 | US-035 | AC-115–AC-123, AC-159 |
| **(v4.0)** P01-MVP-012 Assistant (INT-01 to INT-06) with spoken answers; P01-NEED-014; P01-SUCCESS-010, -011 | EPIC-009 | FR-043 to FR-049; NFR-002, NFR-006 to NFR-008 | US-036 to US-041 | AC-124–AC-154, AC-160 |
| **(v4.0)** P01-MVP-013 Completion of V1 management workflows; P01-SUCCESS-001, -002, -006 | EPIC-002, EPIC-004, EPIC-007 | FR-005 to FR-008, FR-012, FR-013, FR-015, FR-016, FR-027, FR-028, FR-030, FR-031 (unchanged) | US-004 to US-007, US-011, US-012, US-014, US-015, US-022, US-023, US-025, US-026 | Unchanged (see v3.0 rows above) |
| **(v4.0)** P01-MVP-014 Read aloud (optional) | EPIC-009 | FR-050 | US-042 | AC-155–AC-158 |
| **(v5.0)** P01-MVP-015 Search by photo; P01-NEED-016; P01-SUCCESS-012, -015 | EPIC-010 | FR-051 to FR-053; NFR-009, NFR-010 | US-044, US-045 | AC-167–AC-176 |
| **(v5.0)** P01-MVP-016 Breed suggestion; P01-NEED-015; P01-SUCCESS-013, -015 | EPIC-010 | FR-051, FR-053, FR-054; NFR-009, NFR-010 | US-043 | AC-161–AC-166 |
| **(v5.0)** P01-MVP-017 Visible-issue check (minimal); P01-NEED-017; P01-SUCCESS-014, -015 | EPIC-010 | FR-051, FR-053, FR-055; NFR-009, NFR-010 | US-046 | AC-177–AC-183 |
| **(v5.0)** P01-MVP-018 Ordering in scope; P01-SUCCESS-008 | EPIC-008 | FR-032 to FR-038 (unchanged) | US-027 to US-033 | Unchanged (see the P01-MVP-009 row above) |

Each story's full P01 trace, including needs, success criteria and team answers, is listed under the story in §6 and in `product_backlog.json` (`traceability.p01_elements`).

## 12. Requirements Status

**READY_WITH_ASSUMPTIONS**

**(v5.0)** v5.0 keeps every v4.3 requirement and adds the iteration 3 photo capabilities (EPIC-010) and the iteration 3 status of the ordering stories. Every new requirement traces to the iteration 3 addendum (CR-033), which P01 validated (`PRODUCT_VISION_VALIDATION_V4.md`, PASS_WITH_WARNINGS), and to cited team decisions. No behavior is REQUIRES_DECISION, no question is open, and every new assumption is confirmed under TD-19. No implementation technology is prescribed (TD-35 is recorded for P05).

**Why not READY (v5.0):**

- The photo capabilities depend on P01-ASSUMPTION-031 (the model runs acceptably on the target devices), which is unverified until it is checked during implementation and in P07 (TD-43); if it does not hold, NFR-010 hides the photo functions.
- The confidence threshold (P02-ASM-025) and the way the visible-issue check chooses its indication (P02-ASM-026) are left to P05 by design; the requirements fix the observable behavior only.
- Recognition quality is not a requirement (P01-SUCCESS-014, P01-RISK-021).

**Baseline (v5.0):** subject to the P02 validation, v5.0 is the input of P03 for iteration 3. P03 should plan US-043 to US-046 and the 7 promoted ordering stories (§2.5) with the priority order of TD-42.

**(v4.0 status, kept)**

v4.0 keeps every v3.0 requirement and adds the iteration 2 voice capabilities (EPIC-009) and the iteration status of each story. Every new requirement traces to the iteration 2 addendum (CR-027) and to cited team decisions; no behavior is REQUIRES_DECISION, no question is open, and every new assumption is confirmed under TD-19. No implementation technology is prescribed (TD-21 and TD-22 are recorded only for P05).

**Why not READY:**

- The iteration 2 addendum (`PRODUCT_VISION_V5_ITERATION2.md`) was authored by the team as a delta and **has not been validated by P01** (CR-027 skips P00/P01). In v4.1 the team accepted it, and the TD-19 refinements, by delegation (TD-33), without a formal review.
- Voice recognition quality and browser support are product risks (P01-RISK-014, -015) that cannot be removed by requirements; they are mitigated by NFR-006 and the editable text.

**Still open, with no effect on the requirements:** P01-QUESTION-033 and P01-ASSUMPTION-002 (as in v3.0).

**Baseline:** subject to the P02 validation, v4.0 is the input of P03 for iteration 2. P03 should plan US-035 to US-041 and the 12 promoted stories, keep US-042 conditional and US-027 to US-033 deferred (§2.4, TD-29, TD-30).

### Change Log (v4.3 → v5.0)

| Change | Source |
|---|---|
| New EPIC-010 Photo Recognition. | CR-033; P01-MVP-015 to -017 |
| Search by photo: FR-051, FR-052, FR-053; US-044, US-045; AC-167 to AC-176; BR-055, BR-056; EDGE-048, EDGE-049; DEP-027, DEP-029. | P01-MVP-015; TD-35 to TD-38 |
| Breed suggestion: FR-054; US-043; AC-161 to AC-166; BR-057; EDGE-050 to EDGE-052; DEP-028. | P01-MVP-016; TD-37 |
| Visible-issue check: FR-055; US-046; AC-177 to AC-183; BR-058, BR-059; EDGE-056; DEP-030. | P01-MVP-017; TD-39; P01 validation VAL-001 |
| NFR-009 (photo privacy), NFR-010 (photo fallback); BR-060 (owners only); EDGE-053 to EDGE-055. | TD-36, TD-38, TD-40 |
| Iteration 3 status (§2.5): US-027 to US-033 promoted from DEFERRED to COMMITTED; no requirement text changed. | P01-MVP-018; TD-41 |
| "Not included" extended with P01-OOS-017 to -022; the ordering deferral is marked lifted. | CR-033 §6, §9 |
| New assumptions P02-ASM-022 to -026, CONFIRMED. | TD-19 |
| P02 dependency sequence continues at DEP-027 (DEP-023 to DEP-026 are P03's). | `PRIORITIZATION_V3.md` |
| P02-ASM-025 and §12 no longer refer to a model trial before implementation; the model is checked during implementation and in P07. | TD-43 (2026-11-30) |

No v4.3 ID was renamed or deleted, and no v4.3 requirement, acceptance criterion, business rule or edge case text changed.

### Change Log (v4.2 → v4.3)

| Change | Source |
|---|---|
| P02-ASM-013 and AC-038 (US-016): the text search also matches the public name of the provider. BR-042 is unchanged; voice search and the assistant use the same matching. | CR-P06-002 (`artifacts/03_planning/CHANGE_REQUEST_CR-P06-002.md`), team decision 2026-11-29 |

No ID was created, renamed or deleted.

### Change Log (v4.1 → v4.2)

| Change | Source |
|---|---|
| AC-037 (US-015) no longer ends with "and it cannot be ordered"; AC-085 (US-015) is stated at the data level (the provider removes the product; its earlier orders are not changed). | CR-P06-001 (`artifacts/03_planning/CHANGE_REQUEST_CR-P06-001.md`); P06.4 of US-015, finding F-01 |
| AC-089 (US-027) covers a product that is not available **or removed** (BR-030). | CR-P06-001 |
| AC-072 (US-028) and AC-090 (US-029) include the orders of products removed after the order was placed (EDGE-019, P02-ASM-012). | CR-P06-001 |

No ID was created, renamed or deleted; the stories US-027 to US-029 stay DEFERRED (TD-29).

### Change Log (v4.0 → v4.1)

| Change | Source |
|---|---|
| Voice search retry with species words kept: BR-053, EDGE-047, AC-159; FR-041. | VAL-002; TD-31 |
| Home-visit providers question: BR-054, AC-160; AC-131 reworded to provider type only; FR-044. | VAL-003; TD-32 |
| Order of listed items in assistant answers: BR-047. | VAL-006 |
| Mute choice remembered on the device: FR-049, BR-049. | VAL-007 |
| Case- and accent-insensitive filler words: BR-044. | VAL-008 |
| CR-027, P01-MVP-013, TD-30 added to the trace of the 12 promoted stories. | VAL-010 |
| Legend completed with the combined basis labels. | VAL-012 |
| Addendum and TD-19 refinements accepted by delegation. | VAL-001, VAL-004; TD-33 |

### Change Log (v3.0 → v4.0)

| Change | Source |
|---|---|
| New EPIC-009 Voice Search and Assistant. | CR-027; P01-MVP-011, -012, -014 |
| Voice search: FR-040 to FR-042; US-035; AC-115 to AC-123; BR-041 to BR-044; EDGE-033 to EDGE-038; DEP-018. | P01-MVP-011; TD-24 to TD-27 |
| Assistant: FR-043 to FR-048; US-036 to US-040; AC-124 to AC-148; BR-045 to BR-048, BR-052; EDGE-039 to EDGE-042, EDGE-045, EDGE-046; DEP-019 to DEP-021. | P01-MVP-012; TD-21, TD-23, TD-24 |
| Spoken answers: FR-049; US-041; AC-149 to AC-154; BR-049; EDGE-043, EDGE-044. | P01-MVP-012; TD-25, TD-28 |
| Optional read aloud: FR-050; US-042; AC-155 to AC-158; DEP-022. | P01-MVP-014; TD-30 |
| NFR-006 (accessibility and fallback), NFR-007 (privacy), NFR-008 (voice language); BR-050, BR-051. | TD-25, TD-26, TD-27 |
| Iteration 2 status on every story (§2.4): 12 promoted to COMMITTED, US-027 to US-033 DEFERRED, US-042 CONDITIONAL; no requirement text changed. | P01-MVP-013; P01-OOS-016; TD-29, TD-30 |
| "Not included" extended with P01-OOS-011 to -016. | CR-027 §6 |
| New assumptions P02-ASM-017 to -021, CONFIRMED. | TD-19 |
| P02 dependency sequence continues at DEP-018 (DEP-011 to -017 are P03's). | `PRIORITIZATION_v2.md` |

### Change Log (v2.0 → v3.0)

| Change | Source |
|---|---|
| Sign-out added: FR-039, US-034, BR-040, AC-112, AC-113, EDGE-031; removed from 'Not included'. | TD-03 |
| Password of at least 8 characters: BR-039; FR-001, FR-002; AC-102, AC-103; EDGE-028. | TD-04 |
| Session expiry (60 minutes idle, 12 hours absolute): NFR-005; AC-114; EDGE-032. | TD-05 |
| Only pets of the service's species can be booked: BR-024, EDGE-016 defined; FR-022; AC-108, AC-109; EDGE-030. | TD-06 |
| Pet species mandatory; units of age, weight and height: FR-005, BR-037; AC-001, AC-003, AC-014, AC-015, AC-020. | TD-07, TD-10 |
| Clinic address mandatory from sign-up and not removable; independent veterinarians home only, address optional: FR-002, FR-009, FR-011, FR-019; BR-007, BR-026; AC-104 to AC-107, AC-024, AC-027, AC-054; EDGE-017 defined; EDGE-027. | TD-08, TD-09 |
| One product per order, quantity 1–99, total shown, address per order: FR-032 to FR-034; BR-020, BR-022; AC-069, AC-072, AC-090, AC-110; EDGE-029. | TD-12 |
| Stock as an available / not available indicator; new products available: FR-038, BR-031; AC-089, AC-100, AC-101, AC-111; EDGE-021. | TD-13 |
| All P02 assumptions and P01-ASSUMPTION-026 confirmed; all stories DEFINED; DEP-008 resolved. | ASSUM-008; TD-12; TD-19 |
| Questions P02-Q-001, -004, -009, -017, -018 and P01-QUESTION-032 resolved; P02-Q-015 superseded. | TD-03, TD-06, TD-08, TD-09, TD-12, TD-13, TD-18 |

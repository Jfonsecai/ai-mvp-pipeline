# Product Vision — Iteration 3 Addendum (VetCare v3)

## 1. Document Metadata

- **Version:** 6.0, a delta addendum to `PRODUCT_VISION_V4.md` and `PRODUCT_VISION_V5_ITERATION2.md`.
- **Stage:** P01 — Product Discovery. Team-authored addendum; replaces a full P00/P01 re-run, as in iteration 2.
- **Status:** READY_WITH_ASSUMPTIONS
- **Generated:** 2026-11-30. Revised the same day by TD-43: the model trial is not a prerequisite.
- **Base artifacts:**
  - `artifacts/01_discovery/PRODUCT_VISION_V4.md`
  - `artifacts/01_discovery/PRODUCT_VISION_V5_ITERATION2.md`
  - `artifacts/02_requirements/REQUIREMENTS_V4.md` v4.3
  - `artifacts/03_planning/product_backlog_priori_v3.json`
  - `artifacts/10_evaluation/MVP_EVALUATION.md` (issue 3)
  - the team's working draft `artifacts/03_planning/ITERATION3_STORY_DRAFT.md`
- **Change Request:** CR-033 (this document).
  - **Why 033:** CR-028 to CR-032 are already used as architecture constraints in `ARCHITECTURE_V4.md`, and CR-027 was used both as a change request and as a constraint.
  - **Rule from now on:** to keep the series unambiguous, the next architecture constraint must start at **CR-034**.
- **Consumed by:** P02 — Requirements Engineering, in delta mode (see §11).

### How to read this document

`PRODUCT_VISION_V4.md` and `PRODUCT_VISION_V5_ITERATION2.md` remain in force. This addendum only **adds** product elements or **changes their status**. Nothing earlier is removed or reworded unless §9 says so.

All new IDs continue the existing numbering:

| Series | Last ID in use | New IDs start at |
|---|---|---|
| P01-NEED | P01-NEED-014 | P01-NEED-015 |
| P01-MVP | P01-MVP-014 | P01-MVP-015 |
| P01-OOS | P01-OOS-016 | P01-OOS-017 |
| P01-SUCCESS | P01-SUCCESS-011 | P01-SUCCESS-012 |
| P01-RISK | P01-RISK-016 | P01-RISK-017 |
| P01-ASSUMPTION | P01-ASSUMPTION-030 | P01-ASSUMPTION-031 |
| Team decisions | TD-34 | TD-35 (this addendum uses TD-35 to TD-43) |
| Change requests | CR-027 (CR-028 to CR-032 are architecture constraints) | CR-033 |

---

## 2. Change Request CR-033 — VetCare v3

**Reasons:**
1. **Team request (2026-11-30).** The team asked for three photo-based capabilities for pet owners:
   - recognize the pet's breed from a photo when registering it;
   - find products and pet food from a photo;
   - give a minimal indication, from a photo, of whether something visible on the pet deserves a veterinary visit.
2. **P10 issue 3.** It keeps product ordering (P01-MVP-009, P01-SUCCESS-008) as the only MVP capability not implemented. It was deferred by TD-29, and EVAL-002 was closed as "explicitly deferred". The team now brings it into scope.

**Constraints set by the team:**
- **No cost.**
- **No training of models.**
- **Photos are not stored.**
- **About two days of delivery time.**

**Affected artifacts:**
- P01: this addendum.
- P02: `REQUIREMENTS_V5.md` and backlog v5.
- P03: new sprint.
- P04: delta screens, for the photo capabilities only.
- P05: delta components, for the photo capabilities only.
- Downstream: P06 increments, P07 tests, P08, P09 docs, P10 evaluation.

**Affected requirements:**
- **New:** a photo-recognition epic with its FRs, NFRs and user stories, to be produced by P02.
- **Promoted from `DEFERRED` to committed**, with their text unchanged in `REQUIREMENTS_V4.md`:
  - product ordering, US-027 to US-033 (FR-032 to FR-038, AC-069 to AC-073, AC-089 to AC-101, AC-111);
  - their API (IF-027 to IF-032), screens (UX_SPEC) and feature switches (ADR-017), which are already designed.

**Impact:**
- One new epic and about 4 new user stories.
- 7 already-specified stories enter the sprint.
- No change to existing implemented behavior.
- No new paid service and no API keys.
- No storage of photos and no expected database migration for the photo features; P05 must confirm this.

**Proposed change:** §3 to §8 of this document.

**Required revalidation:**
- **Required:** P02 and its validation; P03 and its validation; P04 delta and P05 delta with their validations, only for the photo capabilities; P06.3/P06.4 per story; P07; P08; P09; P10.
- **Not required:** P00, a full P01 re-run, P06.1/P06.2 (foundation), and P04/P05 for ordering, which is already designed.

---

## 3. Problem Refinement

V4 solves "finding and booking veterinary services in one place". V5 added voice to remove typing and screen-hopping. Iteration 3 addresses three more frictions in the owner's journey:

- **Owners often do not know their pet's breed** when they register it, or do not know how to write it. Breed is a required field (FR-005, BR-037; US-001, US-004).
- **Owners often cannot name the product they need.** For example, they want "this same food" or "a bag like this one", and have to guess search words.
- **Owners are unsure whether something they see on their pet deserves a visit.** Today VetCare gives no help at that moment, and the assistant deliberately gives no medical advice (AC-147).

It also closes the last MVP capability left open by P10: product ordering.

---

## 4. New User Needs

| ID | Need | User | Source |
|---|---|---|---|
| P01-NEED-015 | Fill in the pet's breed **without knowing or typing it**, by showing a photo of the pet. | Pet owner | CR-033 |
| P01-NEED-016 | Find a product or pet food **without knowing its name**, by showing a photo of it. | Pet owner | CR-033 |
| P01-NEED-017 | Get a quick, non-diagnostic indication of whether something **visible** on the pet should be checked by a veterinarian, and a direct way to book. | Pet owner | CR-033 |

The ordering needs of V4 are unchanged; they now become committed scope (§5.4). These are the owner's need to buy pet products without leaving the platform, and the provider's need to receive and handle those orders (P01-VALUE-005; P01-SUCCESS-008).

---

## 5. MVP Capabilities — Iteration 3

### 5.1 P01-MVP-015 — Search by photo (products and pet food) — MVP_CORE

The signed-in pet owner can start a search by taking or uploading a photo instead of typing:
- **Where:** a "search by photo" control is available on the owner's search screen, next to the existing typed and voice search.
- **What the owner sees:** a preview of the photo and a visible "analyzing" state.
- **Result:** the photo is turned into a **short search text in Spanish** (for example, "arena para gato" or "alimento seco para perro"). The text is **shown in the search box and editable**, exactly like the voice transcript (P01-MVP-011).
- **Pet food:** when the photo is recognized as pet food for dogs or for cats, the **species filter** is set accordingly, as voice search does when a species is spoken.
- **Same search:** the search that runs is the **existing text search and species filter**, with exactly the results of typing the same text (same rule as voice search, BR-042).
- **Not recognized:** if the photo cannot be recognized with enough confidence, no search runs. The owner sees a message and can try another photo or type.
- **What is recognized:** a fixed, team-defined list of common product categories (food, litter, collars and leashes, toys, beds, hygiene products, medicines and supplements, accessories). It does not recognize brands or exact products.

### 5.2 P01-MVP-016 — Breed suggestion from a photo — MVP_SUPPORTING

When registering a pet, the owner can take or upload a photo to get a **suggested breed**:
- **Where:** at owner sign-up (first pet, US-001) and in "add a pet" (US-004).
- **Species stays the owner's choice.** The suggestion is limited to the breeds of the chosen species (dog or cat), plus a mixed or "criollo" option.
- **Suggestion only.** It fills the breed field, and the owner can accept or change it before saving. It is never applied silently.
- **Low confidence:** if confidence is low, or the photo does not look like a dog or a cat, the field is not filled and the owner is asked to type the breed.
- **Without a photo**, the form works exactly as today.

### 5.3 P01-MVP-017 — Photo check for visible issues (minimal) — MVP_SUPPORTING

The signed-in pet owner can upload a photo of a part of the pet that worries them and get a **minimal, non-diagnostic indication**:
- **Two possible outcomes only:** "something visible seems worth checking" or "we did not identify anything visible".
- **Every outcome** comes with a fixed notice that **this is not a diagnosis** and that a veterinarian should be consulted in case of doubt, plus a direct link to search for a veterinarian and book.
- **What it never does:** name a disease, condition, cause or severity; suggest a treatment, medicine or dose; or say that a visit is unnecessary.
- **Separate from the assistant.** It lives outside the VetCare Assistant, whose no-medical-advice rule (AC-147) is unchanged.
- **No accuracy claim.** The team accepts that the indication is not reliable enough to support any medical conclusion, which is why its scope is minimal.

### 5.4 P01-MVP-018 — Product ordering enters scope — scope status change

Product ordering (P01-MVP-009) moves from `DEFERRED` (TD-29) to **committed** for iteration 3. Its stories, requirements, business rules, acceptance criteria, interfaces, screens and feature switches are **unchanged**:

| Stories | Requirements | P10 finding |
|---|---|---|
| US-027 Order a product to my address; US-028 See the orders placed with me; US-029 See my orders; US-030 Update the status of an order; US-031 Cancel my order; US-032 Cancel an order as a provider; US-033 Indicate whether a product is in stock | FR-032 to FR-038 | EVAL-002 (closed as deferred in issue 3; reopened as in scope) |

Notes:
- **Existing data.** The data structure for orders already exists. Ordering is released through its feature switches (ADR-017); the decision to turn them on in production belongs to P08.
- **No payment.** The order is still placed to an address without payment in the platform (P01-SUCCESS-008, V4).

---

## 6. Out of Scope for Iteration 3

| ID | Item | Status |
|---|---|---|
| P01-OOS-017 | **Storing or uploading pet or product photos** to the platform. This includes pet profile pictures, photo history and sending photos to the server for analysis. | CONFIRMED (TD-36) |
| P01-OOS-018 | Server-side or paid image analysis, generative AI or LLM answers about photos, external AI services called with keys, and **training or fine-tuning** models. | CONFIRMED (TD-35); amends P01-OOS-012 (§9) |
| P01-OOS-019 | **Medical diagnosis or advice** from photos: naming conditions or causes, grading severity, suggesting treatments or doses, or telling the owner a visit is unnecessary. | CONFIRMED (TD-39) |
| P01-OOS-020 | Photo features for **providers**, for example publishing an offering from a photo. | CONFIRMED (TD-40) |
| P01-OOS-021 | Recognizing **brands or exact products**, or matching the photo against images of the catalog. Offerings have no images; the photo only produces a search text. | CONFIRMED (TD-35) |
| P01-OOS-022 | Detecting the pet's **species** from the photo to replace the owner's choice; detecting several pets in one photo. | CONFIRMED (TD-37) |

All earlier out-of-scope items remain in force (P01-OOS-001 to -015). The exceptions are P01-OOS-012, amended by P01-OOS-018 (§9), and P01-OOS-016, lifted by §5.4.

---

## 7. Team Decisions (pre-approved for iteration 3)

The standing rule **TD-19** remains in force: every new assumption or proposal generated by any stage of this cascade is approved unless the team says otherwise, and no new question should block the cascade.

| ID | Decision |
|---|---|
| TD-35 | **How photos are recognized.** A **general-purpose pre-trained model that runs in the owner's browser** classifies the photo against fixed lists of options written by the team (breeds, product categories, food types, the two visible-issue outcomes). There is no training, no server-side processing, no API key and no cost. *This technology choice is recorded for P05; P02 must keep the requirements technology-neutral.* |
| TD-36 | **No photo leaves the device or is stored** by the platform (P01-OOS-017). Only the resulting text (a breed, a search text) is used, in the same way as typed input. |
| TD-37 | **Every photo result is a suggestion.** It is shown before it is used, it can always be edited or discarded, and below a confidence threshold no suggestion is made and a message invites the owner to retry or type. The species of a pet stays the owner's choice. |
| TD-38 | **When the photo feature cannot work.** If the browser cannot load or run the model, the photo controls are hidden, or show a message if loading fails, and everything else works as before. Typing is **always** available. This is the same principle as TD-26 for voice. |
| TD-39 | **The visible-issue check is minimal** (P01-MVP-017): two outcomes, a fixed non-diagnosis notice and a link to find and book a veterinarian. It never gives medical content (P01-OOS-019). Its reliability is documented as a limitation, and it is not a success criterion. |
| TD-40 | **Who gets photo features.** Search by photo and the visible-issue check are for **signed-in pet owners** only. Breed suggestion is available wherever an owner registers a pet: sign-up and "add a pet". Providers get no photo features (P01-OOS-020). |
| TD-41 | **Product ordering** (US-027 to US-033) is committed for iteration 3 without changes to its specification (§5.4). It lifts TD-29 and P01-OOS-016. |
| TD-42 | **Sprint for iteration 3:** `SPRINT-003` / `RELEASE-003`, about two days. Priority order: (1) the minimal ordering loop US-027 and US-028, and search by photo; (2) breed suggestion; (3) the rest of ordering and pet-food recognition; (4) the visible-issue check. The model is checked with real photos later, during implementation and in P07 (TD-43). The team roles and the assignment in `ITERATION3_STORY_DRAFT.md` are reused, and P03 may adjust them. |
| TD-43 | **No model trial before implementation (2026-11-30).** The trial mentioned in the first version of TD-42 is not a prerequisite. The photo stories start directly. The model is checked with real photos and devices later, during implementation and in P07. If the photo functions do not work acceptably, TD-38 applies (their controls are hidden) and the affected stories are reported as not delivered. |

---

## 8. Assumptions, Risks and Success Criteria

### Assumptions

| ID | Assumption | Impact |
|---|---|---|
| P01-ASSUMPTION-031 | Owners use Google Chrome on desktop or Android (NFR-003). Those devices can download the model once and run it in an acceptable time. This is checked with real photos during implementation and in P07, not before (TD-43). | High: if the model is too heavy or slow, the photo capabilities must be cut or hidden (TD-38). |
| P01-ASSUMPTION-032 | A general pre-trained model is good enough to **suggest** common dog and cat breeds and common product and food categories. It is **not** good enough for medical judgement. | Medium: suggestions are editable (TD-37); the visible-issue check is minimal (TD-39). |
| P01-ASSUMPTION-033 | The model files may be downloaded at first use from a public host, which would be an external resource at runtime, or served by the platform itself. P05 decides and records it. | Low to medium: privacy and availability; no photo is sent either way (TD-36). |
| P01-ASSUMPTION-034 | Photos of pets and products used in this academic project contain no sensitive personal data. They are not stored in any case (TD-11, TD-36). | Low |

### Risks

| ID | Risk | Mitigation |
|---|---|---|
| P01-RISK-017 | Wrong or poor suggestions: mixed or "criollo" pets, local brands and packaging, poor lighting. | Suggestions are shown and editable; a confidence threshold applies; a mixed or "criollo" option exists; typing is always available. |
| P01-RISK-018 | Model download size and run time on phones, especially on first use. | Checking on real devices during implementation and in P07 (TD-43); a visible loading state; controls hidden if the model cannot load (TD-38). |
| P01-RISK-019 | Owners may read the visible-issue result as a diagnosis. | A fixed non-diagnosis notice on every outcome; no medical content; a direct link to book a veterinarian (TD-39); documented limitation. |
| P01-RISK-020 | About two days for 4 new stories plus 7 promoted ordering stories. | Priority order of TD-42. Ordering is already specified and designed. The visible-issue check is last. |
| P01-RISK-021 | Automated tests cannot measure the real model's quality. | Test the application's behavior with a deterministic stand-in for the model, as was done for speech in P07. Record a small manual sample of real suggestions in P07. |

### Success Criteria

| ID | Criterion |
|---|---|
| P01-SUCCESS-012 | A signed-in pet owner can find a product or pet food **by taking or uploading a photo**. The recognized text is shown and editable, the search returns the same results as typing that text, and for pet food the species filter is applied. |
| P01-SUCCESS-013 | When registering a pet, the owner can get a **breed suggestion from a photo** and accept or change it. Without a usable suggestion, registration works as before. |
| P01-SUCCESS-014 | The visible-issue check always shows one of its two outcomes **with the non-diagnosis notice and a way to find and book a veterinarian**, and never names a condition or a treatment. |
| P01-SUCCESS-015 | Photos are never stored or sent to the server. When the photo features cannot run, the owner can still search and register pets as before. |
| P01-SUCCESS-008 | From V4, now expected to be met: a pet owner can order a product to their address without paying in the platform, and the provider can see the order. |

The quality of the suggestions (how often a breed or category is right) is **not** a success criterion, because it cannot be measured reliably in this iteration (P01-RISK-021). It is reported as observed evidence in P07 and P10.

---

## 9. Changes to Earlier Statements (no silent resolution)

- **P01-OOS-012 (V5)** excluded "external AI services". It is **amended**. A pre-trained model that runs **in the owner's browser**, with no keys, no cost and no photo sent anywhere, is allowed for the photo capabilities (TD-35). Everything else that P01-OOS-012 excluded stays excluded (P01-OOS-018). If the model files come from an external host, that is an external resource at runtime, and P05 must record it (P01-ASSUMPTION-033).
- **P01-OOS-016 and TD-29 (V5)**, which deferred ordering, are **lifted** (TD-41). P01-SUCCESS-008 is evaluated again in iteration 3.
- **AC-147** (the assistant gives no medical advice) is **unchanged**. The visible-issue check is a separate capability with its own strict limits (TD-39, P01-OOS-019); it does not turn the assistant into a source of medical advice.
- **Input channels:** photos become a third **optional** way to provide text, next to typing and voice, and never the only one (TD-38).

---

## 10. Traceability Summary

| New element | Need | Decisions | Expected P02 output |
|---|---|---|---|
| P01-MVP-015 Search by photo | P01-NEED-016 | TD-35 to TD-38, TD-40 | EPIC-010; new FRs for photo capture, recognition into an editable search text, the species filter for pet food, and the not-recognized case; 2 new US (products; pet food) |
| P01-MVP-016 Breed suggestion | P01-NEED-015 | TD-35 to TD-38, TD-40 | New FR and 1 US, linked to US-001 and US-004 |
| P01-MVP-017 Visible-issue check | P01-NEED-017 | TD-35, TD-36, TD-38, TD-39, TD-40 | New FR and 1 US, with the two outcomes, the fixed notice and the booking link as business rules |
| P01-MVP-018 Ordering in scope | V4 ordering needs | TD-41 | No new FR or US; scope status change of US-027 to US-033 only |
| Non-functional | — | TD-36, TD-37, TD-38 | New NFRs: no photo storage or transmission; graceful fallback when photo recognition is unavailable; suggestion-only behavior |

---

## 11. Pipeline Execution Guide for Iteration 3 (minimum path)

| Stage | Run? | Notes |
|---|---|---|
| P00 Context | No | Context unchanged. |
| P01 Discovery | This addendum + `P01_validation.md` | Output `PRODUCT_VISION_VALIDATION_V4.md`. |
| **P02 Requirements + validation** | **Yes, delta** | Output `REQUIREMENTS_V5.md` and `product_backlog_requirements_v5.json`. |
| **P03 Planning + validation** | **Yes, light** | `SPRINT-003` / `RELEASE-003` per TD-42. |
| **P04 UX + validation** | **Yes, delta, photo capabilities only** | Photo control in owner search; photo control next to the breed field (sign-up and add pet); visible-issue check screen; states (analyzing, suggestion, not recognized, unavailable). Ordering screens already exist in UX_SPEC. |
| **P05 Architecture + validation** | **Yes, delta, photo capabilities only** | Client-side recognition module; where the model files come from (P01-ASSUMPTION-033); confirm no API and no migration change for the photo features; reuse of the existing search. New constraints start at **CR-034**; ADR-023, COMP-015, IF-048 and up. Ordering is already designed (IF-027 to IF-032). |
| P06.1 / P06.2 Foundation | No | Foundation exists and is validated. |
| **P06.3 / P06.4 per story** | **Yes** | One increment per story, or per group of stories. |
| **P07 Testing** | **Yes** | A deterministic stand-in for the model; regression of iterations 1 and 2; the full ordering flow; a small manual sample of real suggestions. |
| **P08 CI/CD** | **Yes** | Release to `main` and verify Production, including the decision on the ordering feature switches. The P08 of the 2026-11-30 release of `dev` is still pending and may be combined. |
| **P09 Documentation** | **Yes** | README, USER_GUIDE, API, DATA_MODEL (if anything changes), REQUIREMENTS_COVERAGE, KNOWN_LIMITATIONS. |
| **P10 Evaluation** | **Yes** | Re-assess EVAL-002 (ordering), EVAL-012/013 (release), and the new capabilities and criteria. |

### Invocation note for P02

When running `prompts/02_requirements/P02_requirements.md`, use as inputs:

```text
artifacts/01_discovery/PRODUCT_VISION_V4.md            (base vision, unchanged)
artifacts/01_discovery/PRODUCT_VISION_V5_ITERATION2.md  (iteration 2 addendum, in force)
artifacts/01_discovery/PRODUCT_VISION_V6_ITERATION3.md  (this addendum: takes precedence where it differs)
artifacts/01_discovery/PRODUCT_VISION_VALIDATION_V4.md
artifacts/02_requirements/REQUIREMENTS_V4.md            (v4.3: keep all IDs and texts)
artifacts/02_requirements/REQUIREMENTS_VALIDATION_V4.md
prompts/system/SYSTEM_PROMPT.md
```

Instructions to add to the P02 run:
- Work in **delta mode**. Keep EPIC-001..009, FR-001..050, NFR-001..008, US-001..042, AC-001..160, BR-001..054, EDGE-001..047, DEP-001..026, P02-ASM-001..021 and P02-Q-001..019 unchanged.
- Add **EPIC-010** *Photo Recognition*. Continue numbering from FR-051, NFR-009, US-043, AC-161, BR-055, EDGE-048, DEP-027, P02-ASM-022 and P02-Q-020.
- Change the scope status of US-027 to US-033 to committed for iteration 3 (TD-41), without changing their content.
- Keep the requirements technology-neutral (TD-35 is recorded for P05).
- Apply TD-19: do not raise blocking questions; record new assumptions as CONFIRMED (standing rule).
- Output: `artifacts/02_requirements/REQUIREMENTS_V5.md` and `artifacts/02_requirements/product_backlog_requirements_v5.json`.

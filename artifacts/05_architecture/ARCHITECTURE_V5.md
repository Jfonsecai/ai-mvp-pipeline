# Software Architecture — Iteration 3 Delta (VetCare v3)

> **Delta document.** These remain in force unless this document changes them:
> - `ARCHITECTURE_V3.md`: style, stack, deployment view; components COMP-001 to COMP-012; ordering design COMP-012, IF-026 to IF-032, CTR-009, ADR-016, ADR-017.
> - `ARCHITECTURE_V4.md`: iteration 2 delta and its §19 addendum.
>
> New IDs continue the sequences: COMP-015+, IF-048+, ADR-023+, P05-ASM-027+, P05-RISK-027+. **Constraints start at CR-034**: CR-033 is the iteration 3 change request (`PRODUCT_VISION_V6_ITERATION3.md` §1).
>
> **Contract files:** `API_SPEC_V2.yaml` is **unchanged**. It already contains the ordering operations IF-027 to IF-032 with their feature switches (`x-vetcare-feature`). The photo capabilities add no API operation. `DATA_MODEL_V1.md` plus migration `002` are **unchanged**: no migration.

## 1. Document Metadata

| Field | Value |
|---|---|
| Stage | P05 — Software Architecture |
| Version | 5.0 |
| Sprint | `SPRINT-003` (the single current sprint; P03 PRIOR-009) |
| Status | **READY_WITH_ASSUMPTIONS** |
| Generated | 2026-11-30 |

### 1.1 Inputs Reviewed

- **Pipeline artifacts:**
  - `REQUIREMENTS_V5.md` v5.0 and its validation;
  - `PRIORITIZATION_V4.md` v4.4 and its validation;
  - `UX_SPEC_V5.md` and `UX_SPEC_VALIDATION_V5.md` (PASS_WITH_WARNINGS);
  - `PRODUCT_VISION_V6_ITERATION3.md` (TD-35 to TD-43);
  - `ARCHITECTURE_V3.md`, `ARCHITECTURE_V4.md`, `API_SPEC_V2.yaml`.
- **Current code:**
  - `src/shared/enums.js` (`FEATURES`: `stock`, `orders`, `order_status`, `order_cancel_owner`, `order_cancel_provider`), `src/shared/features.js`, `src/modules/index.js` (no ordering module yet);
  - `client/src/voice/` (the iteration 2 pattern for a browser capability);
  - `vercel.json` (no Content-Security-Policy is set).
- **External facts, read 2026-11-30:**
  - Transformers.js documentation: `huggingface.co/docs/transformers.js`, `/api/env`;
  - the model page and file list of `Xenova/clip-vit-base-patch32`.

  The npm page could not be read (HTTP 403), so the package's current version and its default location for the ONNX Runtime WASM binaries are **not verified** (P05-ASM-028, -029).

### 1.2 Summary of the Delta

- **Photo recognition runs entirely in the browser.** A new client component, COMP-015 Photo Recognition:
  - uses Transformers.js (`@huggingface/transformers`) with the pre-trained CLIP model `Xenova/clip-vit-base-patch32`;
  - does *zero-shot* image classification against fixed text label tables;
  - needs no training, no server code, no key and no cost (ADR-023).
- **The photo never reaches VetCare's servers.** Only the resulting text goes through the existing operations (search, sign-up, add pet), as if typed (CR-034). The model files are downloaded from the Hugging Face Hub on first use and cached by the browser (ADR-024).
- **Decisions are configuration, not code paths.** Categories, breeds, prompts and the confidence threshold live in one label file (ADR-025). This fixes P02-ASM-025 (threshold) and P02-ASM-026 (choice of the visible-issue indication).
- **Ordering is built as designed in V3.** COMP-012 is a new backend module implementing IF-027 to IF-032 behind the existing feature switches. No API or schema change; the `product_order` table exists.

### 1.3 Status Explanation

READY_WITH_ASSUMPTIONS. Every committed story has a component, an interface and a data decision. The assumptions concern facts that can only be confirmed when the library is installed and run (P05-ASM-027 to -032):
- the download size and speed on phones;
- the library version;
- where its WASM binaries come from;
- the quality of the suggestions.

Under TD-43 they are checked during implementation and in P07, with NFR-010 as the fallback.

---

## 2. Architectural Scope

| Stories | Priority (P03) | Architectural element |
|---|---|---|
| US-044 search a product by photo | P0 | COMP-015 (`recognizePhoto(image, 'search')`) → existing IF-007 `GET /api/search` |
| US-045 pet food by photo | P2 | Same as US-044; food categories return a species |
| US-043 breed suggestion | P1 | COMP-015 (`'breed'`, with the chosen species) → existing sign-up (IF-001) and add pet (IF-033) |
| US-046 visible-issue check | P3 | COMP-015 (`'visible_check'`) → client only; the "find a veterinarian" link uses IF-007 |
| US-027 to US-033 ordering | P0 to P2 | COMP-012 (new backend module, V3 design), IF-026 to IF-032, switches of ADR-017 |

**Not covered:**
- server-side image analysis, generative AI, external AI APIs with keys, and training (P01-OOS-018);
- storing or sending photos (P01-OOS-017);
- medical diagnosis (P01-OOS-019).

## 3. Architectural Drivers (new)

| Driver | Source | Architectural response |
|---|---|---|
| No cost, no keys, no training | TD-35; P01-OOS-018 | A pre-trained, openly licensed (MIT) model run by an open-source library in the browser (ADR-023) |
| No photo leaves the device | TD-36; NFR-009 | Recognition in the browser; the API receives only text (CR-034) |
| Suggestions only, editable, with a "not recognized" case | TD-37; BR-056; FR-053 | Each use returns `{ status: 'recognized', ... }` or `not_recognized` / `unclear`; the client fills controls the owner can edit (CR-035) |
| Same result as typing | BR-042 | The photo search fills the search box and filter and calls the same IF-007 as a typed search |
| Graceful fallback | TD-38; NFR-010 | Feature detection, and failure handling when loading; controls hidden (CR-036) |
| Download size and first-use time | P01-RISK-018 | Lazy loading on first photo use, browser cache, quantized model files (ADR-024, P05-RISK-027) |
| Testability without a real model | P01-RISK-021 | One interface with a test replacement (IF-048, CR-037) |
| About two days | TD-42 | No server or schema change for photos; ordering already designed |

## 4. System Context (changes)

| New element | Kind | Notes |
|---|---|---|
| Hugging Face Hub (`huggingface.co`) | External, outside the system boundary | The browser downloads the model files from it on first photo use. Only file requests are sent, with the usual IP and browser data of any web request; **no photo** (ADR-024). Added to the list of external services of ARCHITECTURE_V4 §19.2. |
| Host of the ONNX Runtime WASM binaries | External, if the library loads them from a CDN | Not verified (P05-ASM-029). P06 records the hosts actually contacted (browser network panel) and adds them to §19.2. |
| Browser camera and file chooser | Browser | Through a standard file input. No permission prompt is needed for choosing a file; the camera option on phones is offered by the operating system. |

The trust boundary is unchanged. The text produced from a photo is untrusted client input like any typed text (CR-003).

## 5. Architectural Style

Unchanged (ADR-002, modular monolith):
- COMP-015 is a client-side library inside COMP-001's workspace, as COMP-014 Voice I/O is;
- COMP-012 is the ordering backend module already designed in V3.

---

## 6. Component Architecture (delta)

### 6.1 Inventory changes

| ID | Component | Change |
|---|---|---|
| COMP-001 | Web Client Application | Photo controls on SCR-UX-004, -002, -020. New SCR-UX-022, entered from SCR-UX-019. The ordering screens SCR-UX-015 to -017 and the stock switch on SCR-UX-011 are rendered when their switches are on (UX_SPEC_V5 §8.6). Five navigation items with ordering on. |
| COMP-002 | UI Design System Library | New COMP-UX-028 to -030; modified COMP-UX-006; COMP-UX-020 rendered. No new token. |
| **COMP-012** | **Ordering** (designed in V3, **built now**) | New backend module `src/modules/ordering/` implementing IF-026 to IF-032 exactly as in `API_SPEC_V2.yaml`. Every operation checks its feature switch (ADR-017); a disabled slice answers NOT_FOUND. |
| COMP-007 | Catalog | Product stock indicator (US-033; IF-026 in V3, `x-vetcare-feature: stock`). |
| **COMP-015** | **Photo Recognition** (new, client library) | Loads the model lazily, classifies a photo for one of three uses, applies the label tables and thresholds (§6.2). |

The backend modules COMP-005 (pets), COMP-008 (search) and COMP-004 (identity) are **unchanged**. The photo only changes what the client types into their existing operations.

### 6.2 COMP-015 — Photo Recognition (client)

| Aspect | Specification |
|---|---|
| Location | `client/src/photo/recognizer.js` (loading, classification, decision), `client/src/photo/labels.js` (label tables, prompts, thresholds; ADR-025), and a small hook `usePhotoRecognition.js` for the screens. Used by COMP-UX-028/-029/-030. Built once with US-044 (P03 DEP-032). |
| Library | `@huggingface/transformers`, pinned to an exact version in `client/package.json` at install time (P05-ASM-028). The library is imported with a **dynamic `import()`** on the first photo use, so it is not part of the initial bundle (CR-036). |
| Model | `Xenova/clip-vit-base-patch32` (MIT), task `zero-shot-image-classification`, WASM backend (the library's browser default), default quantized precision for WASM (`q8`). Files of that precision, per the model's file list: vision about 89 MB and text about 65 MB. |
| Loading | One shared pipeline instance per page load: the first call creates it; later calls reuse it. The library caches model files with the browser Cache API (`useBrowserCache` defaults to true), so later visits do not download again. While loading, the UI shows the analyzing state (COMP-UX-029). |
| Support detection | `photoSupported()` returns true when the browser has `WebAssembly` and the file input works. If loading or the first classification throws, `photoUnavailable` becomes true for the rest of the visit, and the screens hide the controls and show MSG-PHOTO-UNAVAILABLE once (NFR-010, EDGE-053). |
| Input handling | Accept `image/jpeg`, `image/png`, `image/webp` up to 10 MB (P02-ASM-024, EDGE-055). The file is decoded with `createImageBitmap`, drawn on an off-screen canvas scaled to a longest side of 512 px, and passed to the pipeline. The object URL used for the preview is revoked when the screen changes or another photo is chosen. Nothing is written to storage (CR-034). |
| Interface | IF-048 (§7.2): `recognizePhoto(image, use, options) → Promise<PhotoResult>`, where `use` is `'search' \| 'breed' \| 'visible_check'` and `options.species` is required for `'breed'`. A cancel token lets the screen ignore a late result (AC-171). |
| Decision rules | §6.3. |
| Errors | An unsupported or oversized file rejects with `file_invalid` (MSG-PHOTO-FILE). A library or model failure rejects with `unavailable`. Low confidence never rejects: it returns `not_recognized` or `unclear`. |

### 6.3 Decision rules (label tables and thresholds, ADR-025)

The CLIP model scores how well a photo matches each text prompt; the scores of one call add up to 1. Each use builds its prompt list from `labels.js`. English prompts are used because CLIP was trained mostly on English text; each prompt maps to the Spanish output of BR-055 or P02-ASM-023.

| Use | Prompts sent | Decision |
|---|---|---|
| `search` (US-044, US-045) | One prompt per BR-055 category, for example *"a photo of a bag of dry dog food"* → (`alimento`, `dog`); *"a photo of cat litter"* → (`arena`, none); *"a photo of a dog collar"* → (`collar`, none). Plus **distractor prompts**: *"a photo of a person"*, *"a photo of a landscape"*, *"a photo of a room"*, *"a photo of a dog"*, *"a photo of a cat"*, *"a photo of food for people"*. | Take the top prompt. If it is a distractor, or its score is below `SEARCH_MIN_SCORE`, return `not_recognized`. Otherwise return `{ status: 'recognized', query, species }`. Food or treats prompts without a species, such as *"a bag of pet food"*, return `species: null` (EDGE-049). |
| `breed` (US-043) | **Step 1:** *"a photo of a dog"*, *"a photo of a cat"*, *"a photo of something that is not an animal"*. **Step 2:** *"a photo of a [breed] [dog\|cat]"* for each breed of the chosen species (P02-ASM-023), plus *"a photo of a mixed-breed [dog\|cat]"* for *Criollo / mestizo*. | If the step 1 winner is not the chosen species, return `not_recognized` (BR-057, EDGE-050). Otherwise, step 2: if the top breed's score is below `BREED_MIN_SCORE`, return `not_recognized`. Otherwise return `{ status: 'recognized', breed }`, with the Spanish name from P02-ASM-023. |
| `visible_check` (US-046) | **Issue group:** *"a close-up photo of an animal's skin with a wound"*, *"… with redness or a rash"*, *"… with swelling or a lump"*, *"… with hair loss"*. **Healthy group:** *"a close-up photo of an animal's healthy skin and fur"*, *"a photo of a healthy dog"*, *"a photo of a healthy cat"*. **Unclear group:** *"a photo that does not show an animal"*, *"a blurry photo"*. | Sum the scores of each group. If the unclear group is the highest, or the photo's best non-unclear score is below `CHECK_MIN_SCORE`, return `unclear` (AC-181). Otherwise return `visible` if the issue group exceeds the healthy group, else `nothing_visible` (P02-ASM-026). **The prompt names never reach the screen** (BR-059): the screen shows only the fixed texts of UX_SPEC_V5 §8.5. |

**Initial thresholds** (P02-ASM-025). They are tuning parameters, not requirements, and may be adjusted in P06/P07 when real photos are tried (TD-43):

| Constant | Initial value |
|---|---|
| `SEARCH_MIN_SCORE` | 0.35 |
| `BREED_MIN_SCORE` | 0.25 |
| `CHECK_MIN_SCORE` | 0.40 |

Any change is a one-line edit in `labels.js`, recorded in the P06 log.

### 6.4 COMP-012 — Ordering (built now, design unchanged)

V3 §6 and `API_SPEC_V2.yaml` define the module completely:
- IF-026 stock (`stock`);
- IF-027 order context and IF-028 place order (`orders`);
- IF-029 owner orders and IF-030 provider orders;
- IF-031 advance status (`order_status`);
- IF-032 cancel (`order_cancel_owner` and `order_cancel_provider`).

It uses the `product_order` table of migration `001` and the order statuses of `enums.js`. For iteration 3:

| Topic | Rule |
|---|---|
| Location | `src/modules/ordering/`, registered in `src/modules/index.js`. |
| Feature switches | Each operation checks its switch in `config.features` (ADR-017); disabled → NOT_FOUND. The session context already tells the client which switches are on (API_SPEC_V2 header note), so the client renders only the enabled ordering controls (UX_SPEC_V5 §6.2). |
| Removed products | Orders of removed products stay readable (CR-P06-001; AC-072, AC-090). Placing an order rejects removed or unavailable products (AC-089, BR-030, CR-029). |
| Implementation | US-027 builds the module and IF-027/IF-028 first. The other stories add their operations to it (P03 DEP-009). |

No schema change is expected. If P06 finds that a needed column or index is missing, it is added as migration `003` through the normal process. That would be a deviation to record, not a silent change.

### 6.5 Component diagram (delta)

```text
Browser (COMP-001 + COMP-002)
  SCR-UX-004 / -002 / -020 / -022
        │ photo (File, memory only)
        ▼
  COMP-015 Photo Recognition ──(first use: model files)──► Hugging Face Hub (external)
        │ text result only
        ▼
  existing API calls: IF-007 search · IF-001 sign-up · IF-033 add pet      (no photo)
  ordering screens ──► IF-026..IF-032 ──► COMP-012 Ordering ──► product_order
Express (one Vercel Function): COMP-003 … COMP-010, COMP-012, COMP-013
```

---

## 7. Interfaces and Interaction Rules (delta)

### 7.1 Client–backend interfaces

No new operation. The photo stories use only existing operations, with text:

| Interface | Operation |
|---|---|
| IF-007 | `GET /api/search` |
| IF-001 | Owner sign-up, with the breed in the pet |
| IF-033 | `POST /api/owner/pets` |

The ordering stories use IF-026 to IF-032, already in `API_SPEC_V2.yaml`.

### 7.2 Internal interfaces (new)

| ID | Interface | Provider → Consumer | Contract |
|---|---|---|---|
| IF-048 | `recognizePhoto(image, use, { species?, signal? })` | COMP-015 → COMP-001 screens | Resolves to one of:<br>• `{ status: 'recognized', query, species \| null }` (search);<br>• `{ status: 'recognized', breed }` (breed);<br>• `{ status: 'not_recognized' }`;<br>• `{ status: 'visible' \| 'nothing_visible' \| 'unclear' }` (visible check).<br>Rejects with `file_invalid` or `unavailable`. Also exposes `photoSupported()` and `photoUnavailable`. |

### 7.3 Dependency rules (changes)

- COMP-015 depends only on the browser and `@huggingface/transformers`. No backend module depends on it.
- No component may send a photo, an image URL, an image embedding or the raw scores to the API or to any logger (CR-034).

### 7.4 Error contract

Unchanged. The photo errors are client-side only and are shown with UX_SPEC_V5 messages; the API error contract does not change.

---

## 8. Conceptual Data Architecture (delta)

No new entity, attribute or migration for the photo stories:
- the breed is the existing free-text `pet.breed`;
- the search text is the existing query.

Ordering uses `product_order` (migration `001`) and `offering.removed_at` (migration `002`). Data rule added: the photo, its preview URL and the model's scores exist only in browser memory for the current screen (CR-034).

## 9. Security and Quality Architecture (delta)

| Concern | Control |
|---|---|
| Privacy | The photo is processed in the browser and discarded (CR-034). The only new network traffic is the model download from the Hugging Face Hub, and possibly from the WASM host (P05-ASM-029). No photo is attached to any request. |
| Third-party code | `@huggingface/transformers` is pinned to an exact version and recorded in the lockfile (P05-ASM-028). `npm audit` runs as in P08. The model is pinned by its identifier; P06 may pin a revision if the library allows it. |
| Content Security | No CSP is set today (`vercel.json`). If one is added later, it must allow the model host and the WASM host (P05-RISK-029). |
| Medical content | The visible-issue check returns only a status. The screen maps it to the fixed texts; prompt names never reach the UI (BR-059). |
| Ordering authorization | As designed in V3: own orders only; provider sees orders placed with it; switches gate every operation. |
| Testability | IF-048 can be replaced in tests (CR-037). P07 drives the photo screens with a deterministic stand-in, as it did for speech. The label decisions (§6.3) are a pure function of the scores, unit-tested with fixed score sets. Real-model quality is sampled manually (P01-RISK-021). |
| Regression | Existing suites must stay green: 321 project tests, 241 QA tests and 14 browser tests. |

## 10. UX and Design-System Alignment

| UX element (UX_SPEC_V5) | Architectural support |
|---|---|
| COMP-UX-028 not rendered / MSG-PHOTO-UNAVAILABLE | `photoSupported()`, `photoUnavailable` (§6.2) |
| COMP-UX-029 analyzing and cancel | Lazy loading plus a cancel signal in IF-048 |
| SCR-UX-004 result line, box and filter | IF-048 `search` result → fill the controls → IF-007 |
| MSG-PHOTO-NOTFOUND / BREED-NOTFOUND | `not_recognized` |
| MSG-PHOTO-SPECIES-FIRST | The screen does not call IF-048 `'breed'` without a species |
| COMP-UX-030 indications and MSG-CHECK-UNCLEAR | `visible` / `nothing_visible` / `unclear` |
| *"Buscar un veterinario"* | Navigate to SCR-UX-004 with `?q=consulta`, the mechanism ARCHITECTURE_V4 §10 defined for *"Ver todos en Buscar"* |
| MSG-PHOTO-FILE | `file_invalid` |
| Ordering screens and five-item navigation | Session context switches → render only the enabled slices |

## 11. Architectural Decision Records (new)

| ID | Title | Status |
|---|---|---|
| ADR-023 | Zero-shot photo recognition in the browser with a pre-trained CLIP model (Transformers.js) | ACCEPTED (TD-35) |
| ADR-024 | The model files are downloaded from the Hugging Face Hub on first use and cached by the browser | ACCEPTED (P01-ASSUMPTION-033) |
| ADR-025 | Recognition outcomes are decided by label tables and thresholds in one client file | ACCEPTED (P02-ASM-025, -026) |

**ADR-023.**

*Context:* the team needs free recognition, without training, in about two days (TD-35, TD-42).

*Decision:* run `zero-shot-image-classification` with `Xenova/clip-vit-base-patch32` through `@huggingface/transformers` in the browser, on the WASM backend.

*Alternatives:*
- cloud vision APIs, for example AWS Rekognition, which the team had tried: cost, keys, and photos sent out (rejected by TD-35, TD-36);
- a model trained for the purpose: not possible without training (P01-OOS-018);
- a smaller zero-shot model: possible, but no size or quality was verified, so it stays an option for P06 (P05-ASM-031).

*Consequences:*
- a large first download (P05-RISK-027);
- quality of a general model (P01-RISK-017);
- no server load and no cost.

**ADR-024.**

*Decision:* load the model from the Hugging Face Hub, the library's default (`allowRemoteModels` true). The browser Cache API caches the files.

*Alternative:* self-host the files under the client's static assets (`env.allowRemoteModels = false`, `env.localModelPath`). This adds about 150 MB to each deployment and would need a check of the hosting limits. It was rejected for this sprint and remains possible later.

*Consequences:*
- one external host at runtime, recorded in §4 and §19.2;
- photo features depend on that host being reachable, and NFR-010 covers failure.

**ADR-025.**

*Decision:* all categories, prompts, Spanish outputs and thresholds live in `client/src/photo/labels.js`. The decision logic is a pure function of the model's scores.

*Consequences:*
- tuning needs no code change in the screens;
- the decision logic is unit-testable without the model;
- BR-055 and P02-ASM-023 have one implementation.

## 12. Architectural Risks (new)

| ID | Description | Impact | Likelihood | Mitigation | Status |
|---|---|---|---|---|---|
| P05-RISK-027 | First use downloads about 154 MB (q8). It is slow on mobile data, and memory is tight on low-end phones | Long wait or failure on phones | High on mobile data | Lazy loading only when a photo is used; the analyzing state; browser cache. If too slow when checked (TD-43): a smaller model (P05-ASM-031), or a cheaper precision such as `q4f16` vision (about 53 MB); NFR-010 hides on failure | OPEN |
| P05-RISK-028 | Suggestion quality of a general model on local products, mixed breeds, close-ups | Wrong or no suggestions | Medium | Distractor prompts; thresholds; editable results; manual sample in P07 | OPEN |
| P05-RISK-029 | A future CSP or a blocked host stops the download | Photo features unavailable | Low | Record the hosts (§4); NFR-010 | OPEN |
| P05-RISK-030 | The bundler needs extra configuration for the library's WASM assets | Build or runtime error | Medium | Implementation freedom (§15.4); verified by `npm run build` and a browser check in P06 | OPEN |
| P05-RISK-031 | Ordering is built under time pressure on a two-day sprint | Partial slices | Medium | Feature switches keep unfinished slices hidden (ADR-017) | OPEN |

## 13. Constraints and Invariants (new)

| ID | Constraint | Applies to |
|---|---|---|
| CR-034 | A photo, its preview, an image embedding or the model's scores are never sent to the API, logged or stored. They exist only in browser memory for the current screen. | COMP-001, COMP-015 |
| CR-035 | Photo results only fill controls the owner can see and edit (search box, species filter, breed field). No photo result is submitted without the owner's own action, except the photo search, which runs exactly like a typed search (AC-167). | COMP-001 |
| CR-036 | `@huggingface/transformers` is loaded only through a dynamic import on the first photo use, never in the initial bundle. Pages without photo use do not download the model. | COMP-001, COMP-015 |
| CR-037 | Screens call photo recognition only through IF-048, which tests can replace with a deterministic stand-in. | COMP-001, COMP-015 |
| CR-038 | The visible-issue check returns only `visible`, `nothing_visible` or `unclear`. Prompt texts and scores never reach the UI. | COMP-015 |

## 14. Traceability Matrix (iteration 3)

| Story | Requirements | Components | Interfaces | Data | Decisions |
|---|---|---|---|---|---|
| US-044 | FR-051–FR-053; NFR-009, NFR-010 | COMP-001, -002, -015, -008 | IF-048, IF-007 | — | ADR-023 to ADR-025; CR-034 to CR-037 |
| US-045 | FR-052 | COMP-015, -001 | IF-048, IF-007 | — | ADR-025 |
| US-043 | FR-051, FR-053, FR-054 | COMP-015, -001, -004, -005 | IF-048, IF-001, IF-033 | `pet.breed` (existing) | ADR-025; CR-035 |
| US-046 | FR-051, FR-053, FR-055 | COMP-015, -001 | IF-048, IF-007 (link) | — | ADR-025; CR-038 |
| US-027 | FR-032 | COMP-012, -007 | IF-027, IF-028 | `product_order` | ADR-016, ADR-017; CR-029 |
| US-028, US-029 | FR-033, FR-034 | COMP-012 | IF-029, IF-030 | `product_order` | ADR-017 |
| US-030 | FR-035 | COMP-012 | IF-031 | `product_order.status` | ADR-017 |
| US-031, US-032 | FR-036, FR-037 | COMP-012 | IF-032 | `product_order.status` | ADR-017 |
| US-033 | FR-038 | COMP-007 | IF-026 | product availability (existing) | ADR-017 |

FR-051 to FR-055, NFR-009, NFR-010 and FR-032 to FR-038 are covered.

---

## 15. Implementation Guidance and Parallelization

### 15.1 Step 0 (before parallel work)

1. `npm install @huggingface/transformers` in the client workspace, pinned exactly; record the version (P05-ASM-028).
2. `npm run build` passes, and the library ends up in a separate lazily loaded chunk (CR-036).
3. Confirm the ordering switches are off in production until P08 (PRIOR-013).

### 15.2 Parallel tracks (by P03 v4.4 assignment)

| Member | Work |
|---|---|
| Sebas | COMP-015 and US-044 first, then US-043, US-046; US-033 and US-032 on the backend |
| Jhonier | US-029 (IF-029 and SCR-UX-016), then US-045 once IF-048 exists |
| David | COMP-012 skeleton with IF-027 and IF-028 (US-027), then US-031 |
| Fonseca | US-028 (IF-030, SCR-UX-017) |
| Casanova | US-030 (IF-031) |

US-028 to US-032 add their operations to COMP-012 after its skeleton exists. Until then they can be developed against the V3 design and the demonstration orders.

### 15.3 Shared contracts

- **API:** `API_SPEC_V2.yaml`, unchanged. The contract tests already point to it.
- **IF-048:** §7.2.
- **Label tables:** `labels.js` (§6.3).

### 15.4 Implementation freedoms

These details are left to the implementers:
- the bundler settings for the library's WASM assets;
- WebGPU when available (`device: 'webgpu'`) instead of WASM;
- moving the visible-check prompts or the thresholds after trying real photos (TD-43);
- a smaller model or precision if the download is too heavy (P05-RISK-027).

Every such change is recorded in the P06 log.

## 16. Assumptions, Proposals and Required Decisions

| ID | Type | Description | Validation |
|---|---|---|---|
| P05-ASM-027 | ASSUMPTION | A ~154 MB first download and the classification time are acceptable for the demonstration on Chrome desktop and Android, after which the browser cache serves the files | Checked during implementation and in P07 (TD-43) |
| P05-ASM-028 | ASSUMPTION | `@huggingface/transformers` supports browser `zero-shot-image-classification`; exact version is pinned to 4.3.2, but runtime classification remains unverified | Exact version and production build verified in P06; runtime classification remains for P07 |
| P05-ASM-029 | ASSUMPTION | The build emits an ONNX Runtime WASM asset under the client static assets; the actual request host has not been observed in a browser | P06 build output; verify the request host in the P07 browser network panel |
| P05-ASM-030 | ASSUMPTION | English prompts with Spanish outputs give better scores than Spanish prompts with this model | Tuning in P06/P07 |
| P05-ASM-031 | PROPOSAL | If the download is too heavy, a smaller CLIP-style model supported by Transformers.js may replace it, keeping IF-048 and `labels.js` unchanged | Only if P05-RISK-027 materializes |
| P05-ASM-032 | PROPOSAL | Pre-computing the text-prompt embeddings once (at build time) would let the client download only the vision part (about 89 MB in q8). Not planned for this sprint | Future optimization |

No item is REQUIRES_DECISION. PRIOR-013 (turning the ordering switches on in production) remains a P08 decision.

## 17. Limitations and Next Steps

- The model's size, speed and quality are known only from its file list and the library's documentation. They are checked during implementation and in P07 (TD-43).
- The library version and its WASM host are recorded in step 0 and in P06.
- After P06, add the observed external hosts to ARCHITECTURE_V4 §19.2 and to `docs/ARCHITECTURE.md`.

## 18. Self-Review

- [x] Every committed story maps to components, interfaces and data (§14).
- [x] No API or schema change for the photo stories; ordering follows the V3 design and `API_SPEC_V2.yaml`.
- [x] Privacy (no photo leaves the device) is a constraint with a single interface (CR-034, IF-048).
- [x] Medical limits enforced architecturally: status only, fixed texts (CR-038).
- [x] External facts used are sourced; unverified ones are labeled (P05-ASM-028, -029).
- [x] Constraint numbering continues at CR-034, as agreed in P01.
- [x] Test seam for the photo capability (CR-037), following the iteration 2 speech pattern.

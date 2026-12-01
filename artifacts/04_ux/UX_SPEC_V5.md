# UX Specification — Iteration 3 Delta (VetCare v3)

> **Delta document.** These remain in force unless this document changes them:
> - `UX_SPEC_V4.md`: the current visual layer and screen inventory;
> - `UX_SPEC_V3.md`: the iteration 2 components, screens, flows and messages;
> - `UX_SPEC_V2.md`: the design system base, and the **ordering design** SCR-UX-015 to -017, COMP-UX-020 and the stock switch on SCR-UX-011.
>
> This document specifies only what iteration 3 adds or modifies. New IDs continue the sequences: COMP-UX-028+, SCR-UX-022+, FLOW-UX-029+ (029 to 031 used), P04-ASM-038+, P04-PROP-010+, and new MSG-* names.
>
> **Classification legend:** **ASSUMPTION** (non-blocking interpretation; approved under the standing rule TD-19 unless the team objects) · **PROPOSAL** · **REQUIRES_DECISION** · **BLOCKED**.

## 1. Document Metadata and Status

| Field | Value |
|---|---|
| Stage | P04 — UX Design |
| Version | 5.0 |
| Sprint | **`SPRINT-003`**, the single current delivery sprint (P03 PRIOR-009). The P04 prompt names it `SPRINT-001`; for iteration 3 that identifier means `SPRINT-003`. |
| Delivery scope | P03 v4.4: 11 committed stories. Photo stories: US-044 (P0), US-043 (P1), US-045 (P2), US-046 (P3). Ordering: US-027, US-028 (P0), US-033 (P1), US-029 to US-032 (P2). |
| Detail level | Full specification for the photo stories, which have no earlier UX. The ordering stories reuse the V2 design, which was never rendered; this delta only adapts it to the V4 visual layer and the current navigation (§8.6). |
| **Status** | **READY_WITH_ASSUMPTIONS** |
| Generated | 2026-11-30 |

### 1.1 Source Artifacts

- `REQUIREMENTS_V5.md` v5.0 and `product_backlog_requirements_v5.json`; `REQUIREMENTS_VALIDATION_V5.md` (PASS_WITH_WARNINGS).
- `PRIORITIZATION_V4.md` v4.4 and `product_backlog_priori_v4.json` v4.4; `PRIORITIZATION_VALIDATION_V4.md` (PASS_WITH_WARNINGS).
- `PRODUCT_VISION_V6_ITERATION3.md` (TD-35 to TD-43).
- `UX_SPEC_V4.md` (visual layer, 14 px minimum text, identity palette), `UX_SPEC_V3.md` (voice patterns reused here), `UX_SPEC_V2.md` (ordering design, base components).
- The current client: `client/src/App.jsx`, `client/src/pages/OwnerSearch.jsx`, `OwnerSignUp.jsx`, `OwnerPets.jsx`, `client/src/voice/VoiceInputButton.jsx`, and `client/src/design-system/identity.css` and `tokens.css`. Read only, to keep the delta consistent with what was built.
- `prompts/system/SYSTEM_PROMPT.md`.

### 1.2 Status Explanation

All screens, components and flows needed by the 11 committed stories are specified or reused. The status is READY_WITH_ASSUMPTIONS for three reasons:
- a few interaction details not fixed by P02 are resolved as assumptions (§10: P04-ASM-038 to -044);
- the photo behavior depends on the device being able to run the recognition (P01-ASSUMPTION-031, checked during implementation, TD-43);
- the navigation grows to five owner and five provider items when ordering is on (P04-ASM-042).

None of these blocks implementation.

---

## 2. UX Objectives for Iteration 3

| Need | UX objective | Source |
|---|---|---|
| Find a product without knowing its name | One tap opens the camera or the gallery. The owner sees the photo, a short analyzing state, then the search text the photo produced, already searched and editable. | FR-051 to FR-053; P01-NEED-016 |
| Register a pet without knowing the breed | A photo button next to the breed field fills the field with a suggestion the owner can change. | FR-054; P01-NEED-015 |
| Decide whether to see a veterinarian | One calm screen with two possible indications. The fixed non-diagnosis notice and a direct way to find and book a veterinarian are always visible. | FR-055; BR-058, BR-059; P01-NEED-017 |
| A photo is never required | Every photo control has a typed equivalent. When the device cannot use photos, the control is simply not shown. | NFR-010; BR-056 |
| Order products | The V2 ordering design (order form, *"Mis pedidos"*, *"Pedidos"*, the stock switch) is rendered for the first time, in the V4 visual layer. | FR-032 to FR-038; P01-MVP-018 |

**Design principles added** (in addition to V2 §2.3 and V3 §2):
1. **Show what the photo produced.** A photo is never applied invisibly. The result line (*"Buscamos «arena» a partir de tu foto"*) or the helper under the breed field says what the photo did. This mirrors the voice heard line of V3 (*"Escuché: …"*).
2. **Same result as typing.** A photo fills the same controls (search box, species filter, breed field) the owner would fill by hand (BR-042, BR-056).
3. **Nothing medical.** The visible-issue screen uses no medical vocabulary, colors that suggest danger, or icons that suggest a diagnosis. The neutral info style is used for both indications (P04-ASM-043).
4. **Say that the photo stays on the device.** A short line (*"La foto no se guarda ni se envía."*) appears wherever a photo is chosen (NFR-009).

**Accessibility additions:**
- The analyzing state and the results are announced politely (`aria-live="polite"`).
- The preview image has a text alternative (*"Foto elegida"*).
- Every new control meets `size-control-height`.
- All new text is at least 14 px (V4 rule).

---

## 3. Visual Direction

Unchanged: `UX_SPEC_V4.md` §Lenguaje visual (identity palette, Inter, cards with soft borders and shadows, 14 px minimum). Iteration 3 introduces **no new colors, fonts or tokens**.

## 4. Design Tokens

No token is added. The new components use the existing tokens of `tokens.css` (`--color-*`, `--size-*`, `--spacing-*`, `--radius-*`, `--font-size-*`) and the V4 palette of `identity.css` (`--vc-*`), as CR-012 (amended, ARCHITECTURE_V4 §19.1) allows.

---

## 5. Shared Components — Additions and Changes

### COMP-UX-028 — Photo Input Button

| Aspect | Specification |
|---|---|
| Purpose | Let the owner take a photo or choose one from the device. |
| Used in | COMP-UX-006 search bar (SCR-UX-004), next to the breed field (SCR-UX-002 first-pet step and SCR-UX-020 add pet), and SCR-UX-022. One shared component (P03 DEP-032), built with US-044. |
| Anatomy | Square icon button of `--size-control-height`, camera icon (`--size-icon`), `--radius-md`, same style as the voice button of V3 COMP-UX-023 (secondary: `--vc-surface-card` background, `--vc-border` border, icon `--vc-primary-strong`). Visible label on desktop and where space allows: *"Foto"* (search), *"Sugerir con foto"* (breed), *"Tomar o elegir foto"* (SCR-UX-022, a full-width secondary button). |
| Behavior | **Tap:** opens the device's chooser. On phones, the operating system offers the camera or the gallery; on desktop, the file picker. Accepted: JPEG, PNG, WebP (P02-ASM-024).<br>**After choosing:** COMP-UX-029 shows the preview and the analyzing state.<br>**Unsupported file or too large:** MSG-PHOTO-FILE, nothing analyzed (EDGE-055).<br>**Chooser cancelled:** nothing happens. |
| States | **idle**; **analyzing** (button disabled until the result or a cancel); **disabled** while a search or a form submission is in progress. |
| Not rendered | When the device or browser cannot run the photo recognition (NFR-010, AC-165, AC-170). No message is shown in that case. If recognition fails while starting, MSG-PHOTO-UNAVAILABLE is shown once and the button is hidden for the rest of the visit. |
| Accessibility | `<button>` with `aria-label` *"Buscar por foto"*, *"Sugerir la raza con una foto"* or *"Tomar o elegir una foto"*. |
| Tokens | `--size-control-height`, `--size-icon`, `--radius-md`, `--vc-surface-card`, `--vc-border`, `--vc-primary-strong`, `--spacing-2` |
| Related | FR-051, NFR-009, NFR-010; AC-161, AC-165, AC-167, AC-170, AC-177 |

### COMP-UX-029 — Photo Preview and Analysis

| Aspect | Specification |
|---|---|
| Purpose | Show the chosen photo while it is analyzed, and let the owner cancel. |
| Anatomy | A small thumbnail (`--radius-md`; 64 px tall in the search bar and breed field, about a third of the card width on SCR-UX-022) with *"Analizando la foto…"* and an inline spinner (V2 COMP-UX-015), plus a tertiary link *"Cancelar"*. Under it, in `--font-size-sm`, `--vc-text-muted`: *"La foto no se guarda ni se envía."* |
| Behavior | **Cancel or leave the screen:** the analysis stops; nothing is filled, searched or shown; the preview disappears (AC-171, EDGE-054).<br>**After a result:** the thumbnail stays next to the result line until the owner searches again, edits the field or chooses another photo; on SCR-UX-022 it stays above the result card.<br>**Another photo:** replaces the previous one. |
| Accessibility | `<img alt="Foto elegida">`; the analyzing text and the result are in an `aria-live="polite"` region. |
| Tokens | `--radius-md`, `--font-size-sm`, `--vc-text-muted`, `--spacing-2`, `--spacing-3` |
| Related | FR-051; AC-161, AC-167, AC-171, AC-177 |

### COMP-UX-030 — Visible-Issue Result Card

| Aspect | Specification |
|---|---|
| Purpose | Show the outcome of the visible-issue check (US-046). |
| Anatomy | A card (`--vc-surface-card`, `--vc-border`, `--vc-card-shadow`, `--radius-lg`, padding `--spacing-4`) with, in this order:<br>1. **Indication**: exactly one of MSG-CHECK-VISIBLE or MSG-CHECK-NOTHING. For an unclear photo, MSG-CHECK-UNCLEAR replaces both. `--font-size-md`, weight 600, `--vc-text`.<br>2. **Notice**: MSG-CHECK-NOTICE, always, in a neutral info strip (`--vc-surface-mint` background, `--vc-text`).<br>3. **Actions**: primary button *"Buscar un veterinario"* and tertiary link *"Revisar otra foto"*. |
| Rules | No other text is allowed in the card: no condition, cause, severity, treatment or "no need to visit" (BR-059, AC-179). The same neutral style is used for both indications, with no red, warning icons or alarm wording (P04-ASM-043). |
| Accessibility | The card is announced as a whole (`aria-live="polite"`); the notice is part of the same announcement. |
| Tokens | `--vc-surface-card`, `--vc-border`, `--vc-card-shadow`, `--vc-surface-mint`, `--vc-text`, `--radius-lg`, `--spacing-4`, `--font-size-md` |
| Related | FR-055; BR-058, BR-059; AC-177 to AC-181 |

### COMP-UX-006 — Search Bar (modified)

Adds COMP-UX-028 between the voice button (V3 COMP-UX-023) and the *"Buscar"* button, at all widths. On narrow screens the text field shrinks; the voice button, the photo button and *"Buscar"* keep `--size-control-height`. If the device supports neither voice nor photos, the bar is identical to V2.

### COMP-UX-020 — Order Card (V2, now rendered)

Unchanged from V2, drawn with the V4 card style (§8.6).

---

## 6. Information Architecture and Navigation (delta)

### 6.1 Access boundaries

| Screen | Who | Notes |
|---|---|---|
| SCR-UX-004 photo search | Signed-in pet owner | Same as the search (BR-060) |
| Breed photo in SCR-UX-002 and SCR-UX-020 | Person signing up as an owner; signed-in pet owner adding a pet | Not in "edit pet" (FR-054 covers registration only) |
| SCR-UX-022 *Revisar una foto* | Signed-in pet owner only | Not offered to providers or visitors (AC-182) |
| Ordering screens | As in V2 | Rendered only when the ordering feature switches are on (ADR-017; P03 PRIOR-013) |

### 6.2 Navigation (delta)

**Pet owner**

| Area | When the ordering switches are on | When they are off |
|---|---|---|
| Tabs | *"Buscar"*, *"Asistente"*, *"Mis citas"*, *"Mis mascotas"*, *"Mis pedidos"* (SCR-UX-016) | The four current tabs |
| Mobile bottom bar | Shortened labels: *"Buscar"*, *"Asistente"*, *"Citas"*, *"Mascotas"*, *"Pedidos"* (P04-ASM-042) | Unchanged |

Entry points that do not depend on the switches:
- **SCR-UX-022** opens from a secondary button *"Revisar una foto"* in the header of SCR-UX-019 *Mis mascotas* (P04-ASM-041). It is not a tab.
- **Pedir:** on an available product card (V2 COMP-UX-007) → SCR-UX-015.

**Provider**

| Area | When the ordering switches are on |
|---|---|
| Tabs | *"Citas"*, *"Pedidos"* (SCR-UX-017), *"Catálogo"*, *"Horario"*, *"Perfil"* |
| Product cards in SCR-UX-011 | The *"Disponible"* switch (V2, US-033) |

```text
Owner
  Buscar ──[Foto]──► photo search result (same screen)
  Mis mascotas ──[Revisar una foto]──► SCR-UX-022 ──[Buscar un veterinario]──► Buscar ("consulta")
  Mis mascotas ──[Agregar mascota]──► SCR-UX-020 ──[Sugerir con foto]──► breed filled (same form)
  Buscar / Perfil ──[Pedir]──► SCR-UX-015 ──► Mis pedidos (SCR-UX-016)
Sign-up (SCR-UX-002) ──[Sugerir con foto]──► breed filled (same step)
Provider
  Pedidos (SCR-UX-017) ; Catálogo (SCR-UX-011) ──[Disponible]──
```

---

## 7. Screen Inventory (delta)

| ID | Screen | Status | Stories | Priority |
|---|---|---|---|---|
| SCR-UX-004 | *Buscar* | Opens with all active offerings; species and type filters apply immediately; also supports search by text or photo | US-016, US-017, US-044, US-045 | P0, P2 |
| SCR-UX-002 | *Crear cuenta de dueño*, first-pet step | Modified: breed photo | US-043 | P1 |
| SCR-UX-020 | *Agregar mascota* | Modified: breed photo (add only) | US-043 | P1 |
| SCR-UX-019 | *Mis mascotas* | Modified: entry *"Revisar una foto"* | US-046 | P3 |
| SCR-UX-022 | *Revisar una foto* | **New** | US-046 | P3 |
| SCR-UX-015 | *Pedir producto* | V2 design, now rendered | US-027 | P0 |
| SCR-UX-016 | *Mis pedidos* | V2 design, now rendered; each order links to the provider profile and WhatsApp when a phone is available | US-029, US-031 | P2 |
| SCR-UX-017 | *Pedidos* (provider) | V2 design, now rendered | US-028, US-030, US-032 | P0, P2 |
| SCR-UX-011 | *Catálogo* | V2 stock switch, now rendered | US-033 | P1 |

---

## 8. Screen-Level Specifications

### 8.1 SCR-UX-004 — *Buscar* (modified: search by photo) — P0 / P2

**Acceptance criteria:** AC-167 to AC-176. **Rules:** BR-042, BR-055, BR-056, BR-060; EDGE-048, EDGE-049, EDGE-053 to EDGE-055.

**A. Layout changes.**
- COMP-UX-006 now contains COMP-UX-028.
- After a photo search, a **result line** appears directly below the search bar, in the same place as the voice heard line (V3): *"Buscamos «[texto]» a partir de tu foto"* (`--font-size-sm`, `--vc-text-muted`), with the thumbnail of COMP-UX-029 and a tertiary link *"Ocultar"*.
- Photo messages (V2 COMP-UX-012) appear in the same place.

**B. Photo search sequence (FLOW-UX-029).**
1. The owner taps *"Foto"* and takes or chooses a photo. COMP-UX-029 shows the preview and *"Analizando la foto…"* (AC-167).
2. If the photo is recognized as a category of BR-055:
   - the search box is filled with its search text (for example *"arena"*);
   - for food and treats for dogs or cats, the species filter is set to *"Perro"* or *"Gato"*; otherwise the filter is not changed (AC-173 to AC-176, EDGE-049);
   - the result line is shown and the search runs.

   The results are exactly those of a typed search with the same text and filter (AC-167, AC-173, AC-174).
3. The owner can edit the text or the filter and search again as usual (AC-168).

**C. Photo messages (COMP-UX-012, below the search bar).**

| Situation | Variant | Text |
|---|---|---|
| Not recognized (AC-169, EDGE-048) | info | MSG-PHOTO-NOTFOUND |
| Unsupported or too-large file (EDGE-055) | info | MSG-PHOTO-FILE |
| Recognition failed to start (EDGE-053) | info | MSG-PHOTO-UNAVAILABLE |

In these cases no search runs, the search box and the filter are not changed, and the previous results (if any) stay (AC-169). The alert disappears on the next search.

**D. States.** In addition to V2 and V3:
- **analyzing:** COMP-UX-029; the *"Buscar"* button stays enabled, so the owner can type instead;
- **unsupported:** no photo button (AC-170).

**E. Privacy.** The photo is analyzed on the device and discarded; only the search text reaches the search, exactly as if typed (AC-172, NFR-009). COMP-UX-029 states it with MSG-PHOTO-PRIVACY.

### 8.2 SCR-UX-002 and SCR-UX-020 — breed field with photo (modified) — P1

**Acceptance criteria:** AC-161 to AC-166. **Rules:** BR-003, BR-037, BR-056, BR-057, BR-060; EDGE-050 to EDGE-055.

**A. Layout.**
- The breed field keeps its label, *"Raza"*, and stays a free-text field.
- COMP-UX-028 (*"Sugerir con foto"*) sits at the right end of the field row, or below the field on narrow screens.
- The preview and the analyzing state (COMP-UX-029) appear directly under the field.
- Only on SCR-UX-020 when adding, not when editing (§6.1).

**B. Sequence (FLOW-UX-030).**
1. **Species not chosen yet:** tapping the button shows MSG-PHOTO-SPECIES-FIRST under the species field, and no photo is analyzed (AC-164, EDGE-052).
2. **Species chosen:** the owner takes or chooses a photo; preview and *"Analizando la foto…"* (AC-161).
3. **Recognized:** the breed field is filled with the suggested breed from the list of that species (P02-ASM-023), which may be *"Criollo / mestizo"* (AC-161, EDGE-051). Under the field, the helper MSG-PHOTO-BREED-SUGGESTED (`--font-size-sm`, `--vc-text-muted`).
4. **Changing it:** the owner may overwrite the text. The helper disappears as soon as the field is edited (AC-162).
5. **Not recognized, wrong species or no animal:**
   - the field and the species are not changed;
   - MSG-PHOTO-BREED-NOTFOUND appears under the field (AC-163, EDGE-050).

**C. Rules.**
- The photo never changes the species (BR-057).
- Saving works exactly as before: only the breed text is sent (AC-166, NFR-009).
- A previous breed the owner typed is replaced only by a recognized suggestion, and the owner can still change it (P04-ASM-039).

### 8.3 SCR-UX-019 — *Mis mascotas* (modified) — P3

A secondary button *"Revisar una foto"* in the page header, next to *"Agregar mascota"*, opens SCR-UX-022. It is shown only when the photo function is available on the device (NFR-010) and is never shown to providers (AC-182).

### 8.4 SCR-UX-022 — *Revisar una foto* (new) — P3

**Acceptance criteria:** AC-177 to AC-183. **Rules:** BR-046, BR-056, BR-058, BR-059, BR-060; EDGE-053 to EDGE-056.

**A. Structure (single column, `--size-form-max` wide, centered).**
1. Title *"Revisar una foto"* and intro MSG-CHECK-INTRO.
2. COMP-UX-028 as a full-width secondary button *"Tomar o elegir foto"*.
3. COMP-UX-029 (preview, analyzing state, privacy line).
4. COMP-UX-030 (result card) after the analysis.
5. A tertiary link *"Volver a Mis mascotas"*.

**B. Sequence (FLOW-UX-031).**
1. **Take or choose a photo:** preview and analyzing state (AC-177).
2. **Result:** exactly one of the following is shown, always with MSG-CHECK-NOTICE and the actions *"Buscar un veterinario"* and *"Revisar otra foto"* (AC-178, AC-181):
   - MSG-CHECK-VISIBLE;
   - MSG-CHECK-NOTHING, which includes the advice of AC-180;
   - MSG-CHECK-UNCLEAR, for a photo that does not clearly show a pet.
3. ***"Buscar un veterinario"*:** opens SCR-UX-004 with the text *"consulta"* and runs the search, so that the owner sees consultation services and can book (P04-ASM-040).
4. ***"Revisar otra foto"*:** clears the card and opens the chooser again.

**C. States.**
- **empty:** before any photo;
- **analyzing;**
- **result;**
- **file error:** MSG-PHOTO-FILE above the button;
- **unavailable:** the screen is not reachable, because its entry point is hidden (NFR-010); if it is opened directly, MSG-PHOTO-UNAVAILABLE and the link back.

**D. Content limits.** Only the texts listed in this section and in §8.5 may appear on this screen (BR-059, AC-179).

### 8.5 New messages (microcopy, V2 §3.9 conventions)

| ID | Text | Where |
|---|---|---|
| MSG-PHOTO-ANALYZING | *"Analizando la foto…"* | COMP-UX-029 |
| MSG-PHOTO-PRIVACY | *"La foto no se guarda ni se envía."* | COMP-UX-029 |
| MSG-PHOTO-RESULT | *"Buscamos «[texto]» a partir de tu foto"* | SCR-UX-004 result line |
| MSG-PHOTO-NOTFOUND | *"No reconocimos el producto. Intenta con otra foto o escribe tu búsqueda."* | SCR-UX-004 |
| MSG-PHOTO-FILE | *"No pudimos usar ese archivo. Elige una foto JPG, PNG o WebP."* | All photo screens |
| MSG-PHOTO-UNAVAILABLE | *"La foto no está disponible en este navegador. Puedes escribir."* | All photo screens |
| MSG-PHOTO-SPECIES-FIRST | *"Primero elige si es perro o gato."* | SCR-UX-002, SCR-UX-020 |
| MSG-PHOTO-BREED-SUGGESTED | *"Sugerida a partir de tu foto. Puedes cambiarla."* | SCR-UX-002, SCR-UX-020 |
| MSG-PHOTO-BREED-NOTFOUND | *"No pudimos reconocer la raza. Escríbela."* | SCR-UX-002, SCR-UX-020 |
| MSG-CHECK-INTRO | *"Sube una foto de la zona que te preocupa. Te diremos si vemos algo que conviene revisar."* | SCR-UX-022 |
| MSG-CHECK-VISIBLE | *"Parece haber algo visible que conviene revisar."* | COMP-UX-030 |
| MSG-CHECK-NOTHING | *"No identificamos nada visible. Si notas cambios o tu mascota se ve mal, consulta a un veterinario."* | COMP-UX-030 |
| MSG-CHECK-UNCLEAR | *"No vemos bien a tu mascota en la foto. Toma una foto más clara de la zona."* | COMP-UX-030 |
| MSG-CHECK-NOTICE | *"Esto no es un diagnóstico. Ante cualquier duda, consulta a un veterinario."* (exact text of BR-058) | COMP-UX-030 |

### 8.6 Ordering screens (V2 design, rendered for the first time) — P0 to P2

**Acceptance criteria:** those of US-027 to US-033 in `REQUIREMENTS_V5.md`, unchanged.

The V2 design is reused without functional change:
- SCR-UX-015 *Pedir producto*: quantity 1 to 99, delivery address, total, MSG-PAY-OUTSIDE;
- SCR-UX-016 *Mis pedidos*;
- SCR-UX-017 *Pedidos*;
- COMP-UX-020 order card, with its status badges and *"Cancelar pedido"* through the V2 confirmation dialog;
- the *"Pedir"* action on available product cards;
- the *"Disponible"* switch on SCR-UX-011, and the *"No disponible"* badge.

Adaptations for iteration 3:

| Aspect | Adaptation |
|---|---|
| Visual layer | V4 rules apply: identity palette, Inter, V4 cards and dialogs, 14 px minimum. Where V2 names a `--color-*` token whose role V4 restyled, the V4 class of the equivalent component is used (for example the V4 card, button and badge styles in `identity.css`). |
| Navigation | As in §6.2: *"Mis pedidos"* and *"Pedidos"* tabs, with shortened mobile labels (P04-ASM-042). |
| Feature switches | Each ordering control is rendered only when its feature switch is on (ADR-017), as V2 already specified for the deferred state. |
| Removed products | Orders of products removed after ordering stay visible with the product name (V2; CR-P06-001, AC-072 and AC-090). |

---

## 9. User Flows

### FLOW-UX-029 — Search by photo (P0 / P2)

**Main path** (owner, signed in, on SCR-UX-004, photo available):
1. Tap *"Foto"* and take or choose a photo of a bag of cat litter.
2. Preview and *"Analizando la foto…"*.
3. Result line *"Buscamos «arena» a partir de tu foto"*; search box *"arena"*; filter unchanged; results shown (AC-167).
4. Optional: edit and search again (AC-168).

**Alternatives:**
- dog food → *"alimento"* and filter *"Perro"* (AC-173);
- cat food → *"alimento"* and filter *"Gato"* (AC-174);
- dog treats → *"snack"* and filter *"Perro"* (AC-175);
- food for an unclear species → *"alimento"*, filter unchanged (AC-176).

**Errors:**
- not recognized → MSG-PHOTO-NOTFOUND (AC-169);
- cancel → nothing changes (AC-171);
- bad file → MSG-PHOTO-FILE;
- unavailable → no photo button (AC-170).

**Privacy:** the photo is not stored or sent; only the search text is used (AC-172).

**Screens:** SCR-UX-004. **Requirements:** FR-051 to FR-053.

### FLOW-UX-030 — Breed suggestion from a photo (P1)

**Main path** (at sign-up, first-pet step, or *"Agregar mascota"*):
1. Choose the species *"Perro"*.
2. Tap *"Sugerir con foto"*, take or choose a photo.
3. Breed field filled (for example *"Labrador Retriever"*) with MSG-PHOTO-BREED-SUGGESTED (AC-161).
4. Optional: change it (AC-162).
5. Save.

**Alternatives:**
- species not chosen → MSG-PHOTO-SPECIES-FIRST (AC-164);
- not recognized or other species → MSG-PHOTO-BREED-NOTFOUND, nothing changed (AC-163);
- unavailable → no button, type the breed (AC-165).

**Screens:** SCR-UX-002, SCR-UX-020. **Requirements:** FR-051, FR-053, FR-054.

### FLOW-UX-031 — Check a photo for something visible (P3)

**Main path:**
1. *Mis mascotas* → *"Revisar una foto"*.
2. Take or choose a photo of the area.
3. One indication with the notice and *"Buscar un veterinario"* (AC-177, AC-178).
4. *"Buscar un veterinario"* → SCR-UX-004 searching *"consulta"*; the owner books as usual.

**Alternatives:**
- nothing visible → MSG-CHECK-NOTHING with its advice (AC-180);
- unclear photo → MSG-CHECK-UNCLEAR with the notice and the link (AC-181).

**Limits:** no medical content (AC-179); not offered to providers or visitors (AC-182).

**Screens:** SCR-UX-019, SCR-UX-022, SCR-UX-004. **Requirements:** FR-051, FR-053, FR-055.

### Ordering flows (P0 to P2) — V2 FLOW-UX-015 to FLOW-UX-018

The V2 ordering flows apply, with a contact addition on the owner's order cards: FLOW-UX-015 (order a product), FLOW-UX-016 (view and cancel orders), FLOW-UX-017 (provider manages orders) and FLOW-UX-018 (mark a product available or not). In summary: order a product (SCR-UX-015) → *"Mis pedidos"*, where each order links to the provider profile and opens WhatsApp when the provider has a contact phone; provider *"Pedidos"* → advance the status or cancel; owner cancels before dispatch; provider marks a product available or not available. In iteration 3 it is drawn in the V4 visual layer (§8.6).

---

## 10. Assumptions, Proposals and Open Decisions

| ID | Type | Description | Affected | Impact | Next action |
|---|---|---|---|---|---|
| P04-ASM-038 | ASSUMPTION | One photo button opens the device's own chooser (camera or gallery on phones, file picker on desktop); VetCare does not draw its own camera view. | COMP-UX-028 | Simplest, works on Chrome desktop and Android. | P05 confirms. |
| P04-ASM-039 | ASSUMPTION | A recognized breed replaces whatever is in the breed field; the owner can change it back. Not-recognized results never touch the field. | SCR-UX-002, -020 | Predictable. | Team may object (TD-19). |
| P04-ASM-040 | ASSUMPTION | *"Buscar un veterinario"* opens the search with *"consulta"* and runs it, because consultations are the service an owner books to have something checked. | SCR-UX-022 | Direct path to booking. | Team may change the text (TD-19). |
| P04-ASM-041 | ASSUMPTION | The visible-issue check is reached from *"Mis mascotas"*, not from a new tab, to keep the navigation at five items. | SCR-UX-019, -022 | Less prominent; it is P3. | — |
| P04-ASM-042 | ASSUMPTION | With ordering on, the owner and the provider each have five navigation items. On the mobile bottom bar the owner labels are shortened (*"Citas"*, *"Mascotas"*, *"Pedidos"*) so that five items fit at 390 px. | App shell | Fits the V4 bottom bar. | Check in the browser suite (P07). |
| P04-ASM-043 | ASSUMPTION | Both visible-issue indications use the same neutral style; no danger colors or icons. | COMP-UX-030 | Avoids implying a diagnosis (BR-059, P01-RISK-019). | — |
| P04-ASM-044 | ASSUMPTION | The breed photo is offered when adding a pet, not when editing one, because FR-054 covers registration only. | SCR-UX-020 | Smaller scope. | — |
| P04-PROP-010 | PROPOSAL | A short tip under the search photo button on first use: *"Toma la foto con buena luz y el producto de frente."* Not required by P02. | SCR-UX-004 | Better suggestions. | Implement only if P0 is done. |

No item is REQUIRES_DECISION or BLOCKED.

---

## 11. UX Coverage and Traceability Matrix (iteration 3)

| Requirement / story | Scope | Screens | Flows | Components | Coverage |
|---|---|---|---|---|---|
| FR-051, FR-052, FR-053 / US-044 | P0 | SCR-UX-004 | FLOW-UX-029 | COMP-UX-006, -028, -029, -012 | COVERED |
| FR-052 / US-045 | P2 | SCR-UX-004 | FLOW-UX-029 | COMP-UX-028, -029 | COVERED |
| FR-054 / US-043 | P1 | SCR-UX-002, -020 | FLOW-UX-030 | COMP-UX-028, -029 | COVERED |
| FR-055 / US-046 | P3 | SCR-UX-019, -022 | FLOW-UX-031 | COMP-UX-028, -029, -030 | COVERED |
| NFR-009 | Photo | All photo screens | FLOW-UX-029 to -031 | COMP-UX-029 (privacy line) | COVERED (visible statement; the non-storage itself is not UI) |
| NFR-010 | Photo | All photo screens | FLOW-UX-029 to -031 | COMP-UX-028 (not rendered / message) | COVERED |
| FR-032 / US-027 | P0 | SCR-UX-015 (V2) | FLOW-UX-015 (V2) | COMP-UX-007, -020 | COVERED (V2, rendered in V4 style) |
| FR-033 / US-028 | P0 | SCR-UX-017 (V2) | FLOW-UX-017 (V2) | COMP-UX-020 | COVERED (V2) |
| FR-038 / US-033 | P1 | SCR-UX-011 (V2) | FLOW-UX-018 (V2) | V2 stock switch | COVERED (V2) |
| FR-034 to FR-037 / US-029 to US-032 | P2 | SCR-UX-016, -017 (V2) | FLOW-UX-016, -017 (V2) | COMP-UX-020, V2 dialog | COVERED (V2) |

Every committed, user-facing iteration 3 requirement is COVERED. Every acceptance criterion from AC-161 to AC-183 is cited in §8 or §9.

---

## 12. Handoff to P05 and Implementation

- **Visual system:** the V4 layer and the existing tokens; no new token. New components COMP-UX-028 to -030; modified COMP-UX-006.
- **Build once:** the photo input (COMP-UX-028) and the preview (COMP-UX-029), with US-044, then reused by US-043, US-045 and US-046 (P03 DEP-032).
- **Recognition contract for P05:** the client needs, per photo and per use, either a result or "not recognized":
  - search: a BR-055 category, its search text and an optional species;
  - breed: one breed from the list of the chosen species;
  - visible-issue check: one of the two indications, or "unclear".
- **What P05 decides:** the confidence threshold (P02-ASM-025) and the choice of indication (P02-ASM-026).
- **Privacy:** nothing about the photo goes to the API; only the resulting text goes through the existing operations (search, sign-up, add pet).
- **Ordering:** reuse API_SPEC IF-027 to IF-032 and the V2 screens; respect the feature switches.
- **Assumptions to respect or revisit:** P04-ASM-038 to -044.

---

## 13. Final Self-Review

- [x] Inputs considered: P02 v5.0, P03 v4.4 and their validations; V2, V3 and V4 UX specifications; the current client.
- [x] Limited to the single current sprint (`SPRINT-003`).
- [x] Every committed user-facing requirement of iteration 3 is covered (§11).
- [x] New screens, flows, components and messages have traceable IDs continuing V3.
- [x] No new token; components reference existing tokens.
- [x] No unapproved functionality: the only extra (the photo tip) is a PROPOSAL.
- [x] Medical limits of BR-058 and BR-059 are reproduced exactly; the notice text matches BR-058.
- [x] No API contracts, data schemas or code.

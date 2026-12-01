# US-043 — Implementation log

## 1. Metadata

| Field | Value |
|---|---|
| Phase / prompt | P06 — Implementation |
| Date | 2026-12-01 |
| Canonical HU | US-043 — Get a breed suggestion from a photo when registering a pet |
| Requirements | FR-051, FR-053, FR-054, FR-001, FR-005, NFR-009, NFR-010; AC-161 to AC-166; BR-056, BR-057, BR-060; EDGE-050 |
| Implementation status | IMPLEMENTED_WITH_LIMITATIONS; real-photo and device validation remain for P07 |

## 2. Scope and implementation

Extended the shared local photo recognizer with a `breed` use. It first checks whether the photo appears to show the species chosen by the owner; only then does it classify against that species' fixed P02-ASM-023 prompts. The breed threshold is `BREED_MIN_SCORE = 0.25`, and recognized model labels map to the approved Spanish breed names. A wrong species, non-animal, unknown label, or low-confidence breed returns `not_recognized` without changing the breed or species.

Added a reusable `PhotoBreedField` to owner sign-up and the add-pet form. It keeps the breed editable, requires species selection before opening the photo chooser, previews and locally analyzes a selected photo, provides a manual-entry fallback, and cancels outstanding recognition when the photo is hidden, the species changes, or the form unmounts. The photo control is not offered while editing an existing pet. The existing save payload still contains only pet fields, including breed text; no photo is sent to or stored by the API.

## 3. Changed files

- `client/src/photo/labels.js`, `recognizer.js`, `usePhotoRecognition.js` — breed prompts, thresholds, species gate, and shared recognition mode.
- `client/src/photo/PhotoBreedField.jsx` — shared editable breed input and local photo suggestion flow.
- `client/src/photo/PhotoInputButton.jsx`, `PhotoPreview.jsx` — configurable photo-control labels, species precondition, and result text.
- `client/src/pages/OwnerSignUp.jsx`, `OwnerPets.jsx` — registration/add-pet integration; photo suggestion remains unavailable when editing.
- `client/src/pages/OwnerSearch.jsx` — explicit search mode passed to the shared recognizer.
- `client/src/design-system/global.css`, `identity.css` — responsive breed control and suggestion styling.
- `tests/photo-search.test.js` — exact dog/cat lists, confidence boundary, and species gate.

No backend endpoint, schema, or photo-storage change was needed.

## 4. Verification

| Check | Result | Evidence |
|---|---|---|
| Focused photo tests | PASSED | `node --test tests/photo-search.test.js`; 11/11 passed, including the three US-043 cases. |
| Full test suite | PASSED WITH SKIPS | `npm test`; 388 tests, 262 passed, 0 failed, 126 skipped because `TEST_DATABASE_URL` is not set. |
| Production build | PASSED WITH WARNING | `npm run build`; 83 modules transformed. Vite reports the existing lazy Transformers.js chunk above 500 kB. |

## 5. Limitations and handoff

- No model download or classification against real dog, cat, other-animal, or non-animal photos was performed.
- No phone/browser visual, keyboard, screen-reader, or independent teammate review was performed.
- First-use model download and latency still need measurement on a representative phone; the existing Transformers.js runtime and WASM assets are large.
- The full test suite skipped database-backed tests because `TEST_DATABASE_URL` is not set.

The implementation is locally buildable and its deterministic decision logic is tested, but photo-recognition quality and device UX remain **PASS_WITH_WARNINGS**, not device-validated.

# US-004 to US-007 Implementation Validation (pet management)

## 1. Metadata

| Field | Value |
|---|---|
| Phase / prompt | P06 — Implementation / `P06.4_US_validation.md` v1.0 |
| Validation date | 2026-11-29 |
| HUs | US-004 — Add a pet · US-005 — View my pets · US-006 — Edit a pet · US-007 — Remove a pet |
| Backlog source | `artifacts/03_planning/product_backlog_priori_v3.json` v3.2 |
| Implementation log | `artifacts/06_implementation/increments/US-004_TO_US-007_IMPLEMENTATION_LOG.md` (retroactive) |
| Requirements | FR-005 to FR-008, NFR-002 |
| Acceptance criteria | AC-014, AC-015, AC-078 · AC-016, AC-017, AC-018 · AC-019, AC-020 · AC-021, AC-022, AC-079 |
| Business rules / edge cases | BR-004, BR-005, BR-032, BR-034, BR-035, BR-037 · EDGE-011 |
| Dependencies | DEP-001, DEP-002 |
| Foundation validation | PASS_WITH_WARNINGS |
| Implementation status (P06.3) | READY_WITH_LIMITATIONS |
| Repository state | `dev` at `6e88d8b` plus uncommitted work of 2026-11-29 (sign-in fix and this validation's changes) |
| **Final validation status** | **PASS_WITH_WARNINGS** (each of US-004, US-005, US-006, US-007) |

## 2. Executive Summary

All eleven criteria pass with independent evidence: a new PostgreSQL test suite through the HTTP API with the real migrations, a browser walk-through of `/owner/pets`, `/owner/appointments` and the booking page on an isolated stack, and a mutation check. Validation found one material client defect and fixed it: the form sent an empty age as `0`, so a pet without age was **saved with age 0** instead of being rejected (F-01, HIGH, AC-015 and AC-020). It also fixed a silent removal error (F-02). After the fixes every criterion passes. Remaining warnings are UX differences from `UX_SPEC_V3.md` (confirmation pattern, labels, toasts, age wording, missing «Agregar mascota» link from booking), and the lack of client automation and of a real keyboard/screen-reader pass.

## 3. Validation Scope and Limitations

HU-level validation of the four stories; it is not product-wide testing (P07).

**Executed.** Full test suite with a database; new API integration tests; mutation check of `owner-pet.js`; client build; browser walk-through (DOM-driven, isolated API on :3300 and Vite on :5180, throwaway schema `pets_ui_check`) at desktop size and at 390 px.

**Not executed.** Playwright E2E (Chromium is not installed on this machine; the suite does not cover the pet form anyway); a real keyboard and screen-reader pass of the dialog; the hosted Vercel/Neon runtime. The database tests ran on PostgreSQL 18 (ICU `es-CO`), not on the project's PostgreSQL 16 container (Docker was not running).

## 4. Acceptance Criteria Validation Matrix

| Criterion | Expected behavior (backlog v3.2) | Implementation evidence | Verification | Result | Evidence | Findings |
|---|---|---|---|---|---|---|
| AC-014 | New pet with name, species, age, breed is added to the list | `POST /api/owner/pets`; `OwnerPets` form | API test; browser | PASS | 201 with the `OwnPet`; listed with its data. Browser: valid add closes the modal and adds the card. | — |
| AC-015 | Missing name, species, age or breed → not added, field indicated | `validatePetInput`; `PetForm` field errors | API test (each field omitted); browser | PASS (after F-01) | API: 422 `VALIDATION_FAILED` naming each field. Browser before the fix: empty age sent as `ageYears: 0`, pet saved. After: 422 and «Este campo es obligatorio.» under the age, name, breed and species; nothing added. | F-01 |
| AC-078 | Only dog or cat can be chosen | Two radios; validator | API test (`bird`, `rabbit`, `Dog`); DOM | PASS | Options are exactly `dog`/`cat`; other values 422 `NOT_ALLOWED`. | — |
| AC-016 | Each pet shown with name and registered data | `GET /api/owner/pets`; pet cards | API test; browser | PASS | List returns every field (optional ones omitted when empty); cards show species, breed, age, weight. | F-05 |
| AC-017 | After removing all pets, told none are registered | Empty state | Browser | PASS | «No tienes mascotas registradas» after removing every pet. | F-04 |
| AC-018 | Only own pets shown | Owner-scoped queries | API test | PASS | Another owner sees only their pet; `PUT`/`DELETE` on a foreign pet → 404 and the row is unchanged; provider → 404; anonymous → 401. | — |
| AC-019 | Change a field, save → pet shows updated data | `PUT /api/owner/pets/:petId`; edit modal | API test; browser | PASS | 200 with updated data, list updated; browser: form pre-filled, breed/age change shown on the card. | — |
| AC-020 | Empty name, species, age or breed on edit → not saved, field indicated | Validator; form | API test; browser | PASS (after F-01) | Blank name/breed and empty age → 422, stored pet unchanged; browser: empty age → field error, dialog stays open. | F-01 |
| AC-021 | Removed pet leaves the list and cannot be chosen for new appointments | `removeOwnPet`; booking filters | API test; browser | PASS | Gone from the list and from `eligiblePetIds`; booking with it → 404; booking page lists only the remaining pets. | F-03 |
| AC-022 | Last pet removed → cannot book until a pet is registered | No count check; `NO_PETS` | API test; browser | PASS | Removal allowed (`cancelledAppointments: 0`); context `ownerHasPets: false`; booking → 422 `NO_PETS`; after adding a pet, booking → 201. Browser: «Para agendar necesitas tener al menos una mascota registrada.» and no confirm button. | F-06 |
| AC-079 | Upcoming appointments of the removed pet cancelled, shown cancelled to owner and provider | Removal transaction | API test; browser | PASS | Only the pet's future scheduled appointment is cancelled (`cancelledAppointments: 1`); its past one and the other pet's stay scheduled; both lists show `cancelled` with the pet's name. Browser: «Cancelada» card in «Mis citas». | — |

## 5. Business Rules, Edge Cases, and Dependencies

| Item | Expected | Evidence | Result |
|---|---|---|---|
| BR-004 | Last pet can be removed | AC-022 test | PASS |
| BR-005 | Booking needs a pet; one pet per appointment | `NO_PETS`; booking with a removed pet → 404 | PASS |
| BR-032 | Only dog and cat | AC-078 test; DB `CHECK` | PASS |
| BR-034 / EDGE-011 | Only upcoming appointments of that pet are cancelled | AC-079 test; mutants «past appointments cancelled too» and «not scoped to pet» killed | PASS |
| BR-035 | Cancelled appointments remain visible | Owner and provider lists | PASS |
| BR-037 | Mandatory and optional fields, units | Unit tests; weight with two decimals and height 0 rejected | PASS |
| DEP-001 / DEP-002 | Signed-in owner; pet registration | Guard (401/404 by role); US-001 validated | Satisfied |

## 6. Test and Verification Results

| Check | Command / procedure | Result | Evidence / limitation |
|---|---|---|---|
| Baseline suite | `TEST_DATABASE_URL=postgres://…:54330/vetcare_test npm test` | PASSED | 301/301, 0 skipped |
| New API tests | `node --test tests/pets-management.database.test.js` | PASSED | 6/6 (real migrations 001+002, own schema dropped afterwards) |
| Mutation check | Scratchpad script applying 9 mutants to `owner-pet.js` and running the pets tests | PASSED | 8/8 applied mutants killed (removed pets listed, booking list unfiltered, past appointments cancelled, cancellation not scoped to pet, other species accepted, owner check dropped, removal not persisted, edit ignores breed); 1 mutant did not apply (CRLF pattern) |
| Final suite | `npm test` (after the fixes and the new file) | PASSED | 307/307, 0 skipped |
| Client build | `npm run build` | PASSED | Vite build OK |
| Browser walk-through | Isolated stack; requests captured by wrapping `fetch` | PASSED (after F-01/F-02) | See §4; 390 px: no horizontal scroll with long names, dialog 362 px inside the viewport, text ≥ 14 px |
| Playwright E2E | `npm run test:e2e` | NOT_RUN | Chromium not installed; no pet scenario in the suite |
| Keyboard / screen reader | Manual | NOT_RUN | P07 |

The pre-existing `tests/pet-removal.database.test.js` builds two hand-made tables instead of running the migrations, so it cannot catch schema mismatches; the new file covers the same behavior on the real schema. It was kept.

## 7. Architecture, UX, and Integration Conformance

**Architecture.** Conforms (COMP-005, IF-009/IF-033/IF-034/IF-035, `OwnPet` and `RemovalResult` shapes, logical removal ADR-020, pet lock `FOR UPDATE` against booking's `FOR SHARE` per §8.3, uniform `NOT_FOUND` CR-006).

**UX.** The flows work, but the screen differs from `UX_SPEC_V3.md` in ways `UX_SPEC_V4.md` describes only partly: browser `confirm()` with «Retirar» instead of the COMP-UX-022 dialog «¿Eliminar a [nombre]?» / «Sí, eliminar» / «No, volver» (F-03); no toast after add, edit or remove (F-04); empty-state text differs (F-04); age 0 shown as «0 años» instead of «Menos de 1 año», «1 años», decimal point in «8.5 kg» (F-05); generic field messages instead of the SCR-UX-002 texts (F-05); the booking no-pet alert has no «Agregar mascota» link (F-06, P04-ASM-034).

## 8. Security, Data Integrity, and Regression Findings

- Authorization holds: every query filters `owner_id`; foreign or removed pets answer 404; providers cannot use the owner endpoints.
- Integrity: removal is one transaction; history keeps the pet's name; DB constraints back the validator.
- Not verified: a concurrent reschedule of an appointment while its pet is being removed (no test; the cancellation is committed atomically, so the risk is low).
- No regression: 307/307.

## 9. Findings Register

| ID | Severity | Title | Evidence | Impact | Action | Status |
|---|---|---|---|---|---|---|
| F-01 | HIGH | Empty age saved as 0 | Browser: request body `"ageYears":0`, response 201, card «0 años» (`petPayload` used `Number('')`) | AC-015 / AC-020 failed through the UI | Send an empty age as `''` so the API reports `REQUIRED` (`OwnerPets.jsx`) | **Fixed and re-verified** (422, field error, nothing saved) |
| F-02 | LOW | Failed removal shows nothing | `removePet` set `error`, rendered only inside the closed dialog | Owner not told that the removal failed | Show the alert on the list; clear it before each attempt | **Fixed and re-verified** (simulated network failure → «No pudimos retirar la mascota…»; retry works and clears it) |
| F-03 | MEDIUM (warning) | Removal confirmation differs from COMP-UX-022 | `window.confirm` with «Retirar»; V3 specifies an in-app dialog | Inconsistent with the other destructive actions; native dialog cannot be styled | Team: accept through a change request or use the shared dialog | Open |
| F-04 | LOW (warning) | No toasts; empty-state text differs | No MSG-SAVED / «Mascota eliminada.»; empty state copy | Less feedback than specified | Same decision as F-03 | Open |
| F-05 | LOW (warning) | Wording and number format | «0 años», «1 años», «8.5 kg», generic field messages | Minor language issues (NFR-004) | Format age and decimals in Spanish; reuse SCR-UX-002 messages | Open |
| F-06 | LOW (warning) | No «Agregar mascota» link in the booking no-pet alert | Booking page text | Extra navigation for the owner | Add the link (P04-ASM-034) | Open |
| F-07 | INFO | Traceability gap at delivery | No P06 records; commit `3dbd251` labeled `us-036..us-041` | — | Closed by these records | Closed |
| F-08 | INFO (warning) | Not covered by automation in the client or E2E | No client tests; Playwright has no pet scenario; manual a11y pass pending | Regressions in the form go unnoticed | Add an E2E pet scenario in P07 | Open |

## 10. Implementation Log Consistency

The retroactive log matches the repository: files, endpoints and tests listed exist as described. Its §6 already flags the age defect as found by P06.4 and its addendum records the fixes. Status READY_WITH_LIMITATIONS is consistent with the evidence.

## 11. Readiness Decision

The four stories can be considered validated with warnings: every criterion passes after F-01 was fixed, rules and dependencies hold, and no material defect remains. The open warnings (F-03 to F-06, F-08) do not block other work; F-03/F-04 need a team decision on the UX spec. This does not imply product-wide readiness.

## 12. Final Status

**PASS_WITH_WARNINGS** — US-004, US-005, US-006 and US-007.

## 13. Corrective Actions and Retest Guidance

No failed or blocking finding remains. Retest after any change to `OwnerPets.jsx`: add with an empty age must return 422 with the field marked; remove with a pending appointment must show it as «Cancelada» in both lists (`node --test tests/pets-management.database.test.js` plus the browser steps of §4).

## 14. Addendum (2026-11-29) — F-03 and F-04 closed by team decision

The team accepted the pet screen as implemented. `UX_SPEC_V4.md` now documents it in the section «Decisión 2026-11-29 — pantalla Mis mascotas», which replaces SCR-UX-019, SCR-UX-020 and the use of COMP-UX-022 for pets in `UX_SPEC_V3.md`. The replaced items are the browser confirmation with «Retirar», no toasts, the empty-state text, the form titles and buttons, and the generic field messages. `docs/FRONTEND.md` was aligned.

| ID | New status |
|---|---|
| F-03 | **Closed** — accepted by the team; documented in UX_SPEC_V4. |
| F-04 | **Closed** — accepted by the team; documented in UX_SPEC_V4. |
| F-05 | Partly closed: the generic field messages are accepted. **Still open**: Spanish formatting of age («1 años», «0 años») and decimals («8.5 kg»). |
| F-06 | **Open** — not part of the decision. |
| F-08 | **Open**. |

No code changed. The final status stays **PASS_WITH_WARNINGS**, with fewer open warnings.

## 15. Addendum (2026-11-29) — F-05 and F-06 accepted as they are

The team decided to keep the age and decimal format («0 años», «1 años», «8.5 kg») and the booking no-pet alert without an «Agregar mascota» link. Both are documented as current behavior in `UX_SPEC_V4.md` («Decisión 2026-11-29 — pantalla Mis mascotas»), which replaces the corresponding V3 items («Menos de 1 año», P04-ASM-034).

| ID | New status |
|---|---|
| F-05 | **Closed** — accepted by the team; documented in UX_SPEC_V4. |
| F-06 | **Closed** — accepted by the team; documented in UX_SPEC_V4. |
| F-08 | **Open**: no client or E2E automation for the pet screens; no real keyboard or screen-reader check. |

No code changed. The final status stays **PASS_WITH_WARNINGS**; the only remaining warning is F-08.

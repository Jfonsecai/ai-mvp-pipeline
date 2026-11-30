# US-004 to US-007 Implementation Log (pet management)

## 1. Metadata and Traceability

| Field | Value |
|---|---|
| Phase / prompt | P06 — Implementation / `P06.3_US_implementation.md` v1.0 (**retroactive record**, see §1.1) |
| Execution date | Code: 2026-11-09 (commit `3dbd251`, David Guerrero), visual rework 2026-11-19 (`1e70077`, `ea8882d`, Jhonier). This log: 2026-11-29 |
| HUs | US-004 — Add a pet · US-005 — View my pets · US-006 — Edit a pet · US-007 — Remove a pet |
| Epic | EPIC-002 |
| Backlog source | `artifacts/03_planning/product_backlog_priori_v3.json` v3.2 (items `US-004` to `US-007`, `iteration_2_status: COMMITTED`) |
| Backlog status | PLANNED (not updated after delivery; see §11); scope MVP_SUPPORTING; P1 / SPRINT-002 / RELEASE-002; 2 + 1 + 1 + 3 story points; developers David, Jhonier |
| Requirements | FR-005, FR-006, FR-007, FR-008, NFR-002 |
| Acceptance criteria | US-004: AC-014, AC-015, AC-078 · US-005: AC-016, AC-017, AC-018 · US-006: AC-019, AC-020 · US-007: AC-021, AC-022, AC-079 |
| Business rules | BR-004, BR-005, BR-032, BR-034, BR-035, BR-037 |
| Edge cases | EDGE-011 (US-007) |
| Backlog dependencies | DEP-001 (signed-in owner, US-003), DEP-002 (pet registration, US-001/US-004) |
| Architecture / contracts | `ARCHITECTURE_V4.md` (COMP-005 Pets, ADR-020 logical removal, §8.2 migration 002, §8.3 locking pet removal vs. booking); `API_SPEC_V2.yaml` (`listOwnPets` IF-009, `addOwnPet` IF-033, `updateOwnPet` IF-034, `removeOwnPet` IF-035; `PetInput`, `OwnPet`, `RemovalResult`); migration `002_iteration2_removal.sql` (`pet.removed_at`) |
| UX | `UX_SPEC_V3.md` (SCR-UX-019 *Mis mascotas*, SCR-UX-020 pet form, COMP-UX-022 remove dialog); `UX_SPEC_V4.md` (visual layer and inventory row `/owner/pets`: «agregar/editar en modal; retirar con confirmación») |
| Foundation validation | PASS_WITH_WARNINGS (`artifacts/06_implementation/FOUNDATION_VALIDATION.md`) |
| Implementation status | **READY_WITH_LIMITATIONS** |

### 1.1 Why this log is retroactive

The four stories were implemented together on 2026-11-09 in commit `3dbd251` without a P06.3 log or an index row; the commit message is mislabeled `feat(us-036..us-041): Pet's CRUD` (US-036..US-041 are the assistant stories). The loose-ends audit of `origin/dev` (2026-11-29) found the gap and the team asked for the missing records. This log was reconstructed on 2026-11-29 from the commits, the current repository (`dev` at `6e88d8b` plus uncommitted work of the same day) and checks re-run on that date. It does not claim checks that were run at implementation time and left no record.

**Input conflicts recorded (not silently reconciled).**

1. P06.3 asks for one HU per execution; the four stories share one code change (one router, one page) and are recorded together, following the precedent of `US-036_TO_US-041_IMPLEMENTATION_LOG.md`. Criteria are still listed and assessed per story.
2. P06.3 §2 names iteration-1 artifacts; the iteration-2 versions were used (`product_backlog_priori_v3.json`, `REQUIREMENTS_V4.md`, `ARCHITECTURE_V4.md`, `API_SPEC_V2.yaml`, `UX_SPEC_V3.md`, `UX_SPEC_V4.md`).
3. `UX_SPEC_V3.md` (SCR-UX-019, COMP-UX-022) and the implemented V4 screen differ in labels and confirmation pattern («Retirar» with a browser confirmation instead of the «¿Eliminar a [nombre]?» dialog; no toasts). `UX_SPEC_V4.md` describes the implemented behavior but was written after the fact without a change request. Recorded as UX findings in the validation report, not reconciled here.

## 2. Story Summary and Scope

**In scope.** A signed-in pet owner manages their pets on `/owner/pets` (tab «Mis mascotas»): sees each active pet with its data (US-005), adds a pet in a modal form (US-004), edits a pet in the same form pre-filled (US-006) and removes a pet after a confirmation (US-007). Removal is logical (`pet.removed_at`, ADR-020): the pet disappears from the list and from booking, its upcoming scheduled appointments are cancelled in the same transaction and stay visible as cancelled to both parties (BR-034, BR-035); past appointments keep the pet's name.

**Excluded.** The first pet at sign-up (US-001, unchanged and reused: same validation rules); booking itself (US-019/US-020, only read: they already filter removed pets since step 0); any schema change (migration 002 belongs to step 0, commit `700e63f`).

## 3. Readiness Assessment

Implementation could proceed: DEP-001 (owner session and guard) and DEP-002 (pet table and the US-001 validation rules) were implemented and validated in iteration 1; migration 002 (`pet.removed_at`) and the removed-pet filters in booking were delivered by step 0. No open question is attached to the four items. No blocker.

## 4. Technical Implementation Plan (reconstructed)

1. API in COMP-005: list with every field, add, edit and remove endpoints, sharing one validator with the BR-037 rules.
2. Removal as one transaction: lock the pet (`FOR UPDATE`, ARCHITECTURE_V4 §8.3, serializes with booking's `FOR SHARE`), cancel its future scheduled appointments, mark the pet removed.
3. Client page `OwnerPets` with list, empty state, modal form for add/edit and confirmation for removal; route and owner tab in `App.jsx`.
4. Unit tests of the validator and a PostgreSQL test of the removal.

## 5. Implemented Changes

| File | Change | Purpose / criteria |
|---|---|---|
| `src/modules/pets/owner-pet.js` | `validatePetInput` (mandatory name/species/breed/age, species only `dog`/`cat`, optional weight with one decimal and whole-cm height, unknown fields rejected); `addOwnPet`; `listOwnPetsDetailed`; `findOwnPet` (owner-scoped, active only); `removeOwnPet` (transaction, pet lock, cancels `scheduled` appointments with `starts_at > now`, sets `removed_at`); `createPetsRouter` with `GET`/`POST /api/owner/pets` and `PUT`/`DELETE /api/owner/pets/:petId` behind `guard({ role: 'owner' })` | AC-014..AC-022, AC-078, AC-079; BR-004, BR-032, BR-034, BR-037; NFR-002 (every query filters `owner_id`; foreign pets answer `NOT_FOUND`, CR-006) |
| `src/modules/index.js` | Registers the pets router | Wiring |
| `client/src/pages/OwnerPets.jsx` | List of pet cards (name, species, breed, age, optional weight/height), empty state, modal `PetForm` for add and edit, removal with confirmation, field errors from the API's `fields` | AC-014..AC-021 (UI) |
| `client/src/App.jsx` | Route `/owner/pets` for owners and the «Mis mascotas» tab | SCR-UX-019 entry point |
| `client/src/design-system/global.css`, later `identity.css` | Styles of the page and the dialog (reworked in the V4 redesign, `1e70077` / `ea8882d`) | Presentation |
| `tests/pets-management.test.js` | 3 unit tests of `validatePetInput` | AC-015, AC-078, BR-037 |
| `tests/pet-removal.database.test.js` | 1 PostgreSQL test of `removeOwnPet` on a hand-made two-table schema | AC-079 |

## 6. Acceptance Criteria Coverage

| Criterion | State | Evidence at implementation time / note |
|---|---|---|
| AC-014 | IMPLEMENTED | `POST /api/owner/pets`, `PetForm`. |
| AC-015 | IMPLEMENTED (client defect found by P06.4, see §14) | API rejects missing fields; the form sent an empty age as `0`. |
| AC-078 | IMPLEMENTED | Two radio options; API rejects other values. |
| AC-016 | IMPLEMENTED | Pet cards with all registered fields. |
| AC-017 | IMPLEMENTED | Empty state «No tienes mascotas registradas». |
| AC-018 | IMPLEMENTED | Owner-scoped queries. |
| AC-019 | IMPLEMENTED | `PUT /api/owner/pets/:petId`, card replaced with the saved pet. |
| AC-020 | IMPLEMENTED (same client defect as AC-015 for the age) | API rejects empty fields. |
| AC-021 | IMPLEMENTED | Removed pets filtered from the list and from booking (step 0 filters). |
| AC-022 | IMPLEMENTED | Removing the last pet allowed; booking answers `NO_PETS`. |
| AC-079 | IMPLEMENTED | Future scheduled appointments cancelled in the removal transaction. |

`IMPLEMENTED` means the code exists; acceptance is decided by P06.4.

## 7. Business Rules, Edge Cases, and Dependencies

| Item | Treatment |
|---|---|
| BR-004 | The last pet can be removed (no count check). |
| BR-005 | Booking requires an active pet (`NO_PETS`, existing booking code). |
| BR-032 / BR-037 | Shared validator; DB `CHECK` constraints from migration 001 as a second line. |
| BR-034 / EDGE-011 | `removeOwnPet` cancels only `scheduled` appointments of that pet starting after `now`. |
| BR-035 | Cancelled appointments stay in both appointment lists with status `cancelled`. |
| DEP-001 / DEP-002 | Satisfied (iteration 1). |

## 8. Tests and Verification Results

No record of the checks run on 2026-11-09 exists. Checks run on 2026-11-29 for this record (throwaway PostgreSQL 18, ICU `es-CO`, port 54330):

| Check | Command | Result |
|---|---|---|
| Full suite with database | `TEST_DATABASE_URL=… npm test` | PASSED — 301/301 before validation, 307/307 after the validation test was added (0 skipped) |
| Client build | `npm run build` | PASSED |

## 9. Repository Changes

Commit `3dbd251` (6 files, +335/−1) as listed in §5; presentation reworked in `1e70077` and `ea8882d`. No migration (uses `removed_at` from migration 002, step 0).

## 10. Architecture Conformance and Deviations

Conforms: COMP-005 owns the endpoints, contracts match `API_SPEC_V2.yaml` (`OwnPet` omits empty optional fields, `RemovalResult`), logical removal per ADR-020, the locking order of ARCHITECTURE_V4 §8.3, CTR-001 error bodies. `docs/API.md` lists the endpoints. No deviation requiring review.

## 11. Assumptions, Risks, and Outstanding Work

| Item | Kind | Next action |
|---|---|---|
| No P06.3/P06.4 records at delivery; commit mislabeled | Traceability | Closed by this log and the validation report. |
| Backlog v3.2 still shows the four items as PLANNED | Traceability | Update the backlog status when the team refreshes it (separate audit item). |
| UX differences from `UX_SPEC_V3.md` (see validation F-03 to F-06) | UX | Team decision: accept in `UX_SPEC_V4.md` through a change request, or align the screen. |
| No automated client tests; Playwright suite does not exercise the pet form | Unverified behavior | P07. |

## 12. Final Implementation Status

**READY_WITH_LIMITATIONS** — the slice is complete; the limitations are traceability (reconstructed log) and the UX differences above.

## 13. Handoff to P06.4

Validate AC-014..AC-022, AC-078 and AC-079 against the backlog v3.2 with: the API through PostgreSQL and the real migrations (owner isolation, removal effects on booking and on both appointment lists), the `OwnerPets` page in a browser (validation messages, edit pre-fill, removal), and the booking page after a removal.

## 14. Addendum (2026-11-29, after P06.4)

P06.4 (`US-004_TO_US-007_IMPLEMENTATION_VALIDATION.md`) found and fixed two client defects in `client/src/pages/OwnerPets.jsx`: an empty age was sent as `0` (`Number('')`), so a pet was saved with age 0 instead of reporting the missing field (F-01, AC-015 / AC-020); a failed removal set an error that was never shown (F-02). It also added `tests/pets-management.database.test.js` (6 API tests on the real migrations). Final validation status: **PASS_WITH_WARNINGS** for the four stories.

## 15. Addendum (2026-11-29) — UX differences accepted

The team accepted the UX differences listed in §1 (input conflict 3) and §11. `UX_SPEC_V4.md` («Decisión 2026-11-29 — pantalla Mis mascotas») now describes the implemented screen. See the matching addendum in the validation report, §14.

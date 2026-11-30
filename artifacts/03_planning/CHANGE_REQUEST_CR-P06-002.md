# Change Request CR-P06-002 — Search also matches the provider's name

> **ID note.** Same provisional prefix as `CR-P06-001` (raised during P06), to avoid the two existing `CR-0nn` sequences.

| Field | Value |
|---|---|
| Date | 2026-11-29 |
| Raised by | AI assistant, during the loose-ends audit of `origin/dev` at `6e88d8b` |
| Decision | **APPROVED by the team** on 2026-11-29 (Casaviejas, chat). Option chosen: «Mantener y extender» — keep search by provider name as a requirement and apply it to voice search and the assistant too. The exact wording below was drafted by the assistant from that option. |
| Status | APPLIED to the artifacts and code listed below (uncommitted) |

## Reason

Commit `ea8882d` (2026-11-19, «feat: mejorar los flujos y la experiencia visual de VetCare») made the typed search (`GET /api/search`) also match the provider's public name. It used a flag (`includeProviderNames`) that only the typed search turned on. Two problems followed:

- **No requirement covered it.** P02-ASM-013 and AC-038 say the text matches the names of services and products only. No test covered the new matching.
- **BR-042 was broken.** BR-042 says a voice search returns exactly the results of a typed search, and the assistant uses the same matching. Voice search and the assistant did not match provider names, so «Clínica Patitas» found that clinic's offerings when typed, and nothing when spoken or asked.

`UX_SPEC_V4.md` already described the owner home as «Buscar por consulta, proveedor o servicio», and `docs/USER_GUIDE.md` already said owners can search by provider name.

## Affected Artifacts

| Artifact | Change |
|---|---|
| `artifacts/02_requirements/REQUIREMENTS_V4.md` | P02-ASM-013 and AC-038 wording; version 4.2 → 4.3; new change-log section |
| `artifacts/02_requirements/product_backlog_requirements_v4.json` | AC-038 and P02-ASM-013 wording; version 4.2 → 4.3 |
| `artifacts/03_planning/product_backlog_priori_v3.json` (authoritative for the acceptance criteria) | AC-038 wording; version 3.3 → 3.4 |
| `artifacts/05_architecture/API_SPEC_V2.yaml` | Description of `GET /api/search` |
| `artifacts/05_architecture/ARCHITECTURE_V4.md` | New §19.4 |
| `artifacts/04_ux/UX_SPEC_V4.md` | New decision section with the search screen copy |
| `artifacts/06_implementation/…` | `US-016_IMPLEMENTATION_VALIDATION_V2.md` (new); addenda to the US-016 log, the US-035 validation and the US-036 to US-041 validation; `IMPLEMENTATION_INDEX.md` |
| Code | `src/modules/search/offerings.js` (flag removed: the provider name is always matched); `client/src/pages/OwnerSearch.jsx` (field label and two help texts) |
| Tests | `tests/search-provider-name.database.test.js` (new, 7 tests) |
| Docs | `docs/API.md`, `docs/TESTING.md`, `docs/KNOWN_LIMITATIONS.md` |

Earlier versions of the requirements and backlog files are history and are not modified.

## Affected Requirements

FR-017 (text unchanged; its trace already points to P02-ASM-013), AC-038 (US-016), P02-ASM-013. BR-042, FR-041 and FR-045 are unchanged: they now hold with the new matching. No ID is created, renamed or deleted.

## Proposed Change (exact wording applied)

| Item | Before | After |
|---|---|---|
| P02-ASM-013 | «Text search matches the names of services and products.» | «Text search matches the names of services and products, and the public name of the provider that offers them (CR-P06-002).» |
| AC-038 (US-016), Then | «the results include offerings from all providers whose name matches the text (P02-ASM-013), with no filtering by the owner's location» | «the results include offerings from all providers whose name, or whose provider's public name, matches the text (P02-ASM-013), with no filtering by the owner's location» |

Unchanged: the matching rules of P05-ASM-009 (case- and accent-insensitive substring, `ñ` distinct, LIKE metacharacters literal), the species filter (AC-086 still requires both conditions), the exclusion of removed offerings (CR-029), and every ID, priority, estimate and status.

## Impact

- An offering whose provider's name matches is listed even if its own name does not match. A result appears once even when both names match.
- Voice search and the assistant now give the same results as the typed search for a provider name (BR-042 holds again).
- **Known limit, not changed by this request:** the assistant removes periods from the question before searching, so «¿Qué servicios ofrece Dr. Huesos?» searches «Dr Huesos» and does not match «Dr. Huesos». The typed search for «Dr Huesos» does not match either. A test records this behavior.
- No change to schema or API shape. The API description changes only in what it matches.

## Required Revalidation

1. **US-016:** repeat P06.4 for AC-038 → `US-016_IMPLEMENTATION_VALIDATION_V2.md` (done 2026-11-29).
2. **US-035 and US-038:** confirm BR-042 with a provider-name query → addenda to their validations (done 2026-11-29).
3. P07 (QA) and P10, when re-run for iteration 2, should include a provider-name search.

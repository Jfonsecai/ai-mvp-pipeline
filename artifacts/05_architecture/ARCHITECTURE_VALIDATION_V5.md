# Architecture Validation Report — Iteration 3 Delta

## 1. Validation Metadata

| Field | Value |
|---|---|
| Validator | P05 Architecture Validator |
| Artifacts validated | `ARCHITECTURE_V5.md` v5.0 (delta over V3 and V4). `API_SPEC_V2.yaml` is declared unchanged. |
| Validation date | 2026-11-30 |
| **Status** | **PASS_WITH_WARNINGS** (0 critical, 0 high, 1 medium, 3 low, 1 info) |

## 2. Input Readiness

The following inputs were available:
- `REQUIREMENTS_V5.md` v5.0;
- `PRIORITIZATION_V4.md` v4.4;
- `UX_SPEC_V5.md` and its validation;
- `PRODUCT_VISION_V6_ITERATION3.md`;
- `ARCHITECTURE_V3.md`, `ARCHITECTURE_V4.md`, `API_SPEC_V2.yaml`;
- the current code (`src/shared/enums.js`, `src/modules/index.js`, `client/src/voice/`, `vercel.json`).

External facts about Transformers.js and the CLIP model were read from the library's documentation and the model page. Two facts could not be verified, the package version and the WASM binaries host, and the architecture labels them (P05-ASM-028, -029).

**Method.** These checks were scripted:
- every requirement ID cited in V5 exists in `REQUIREMENTS_V5.md` (45 of 45);
- every UX ID cited exists in UX_SPEC V2, V3 or V5;
- every earlier architecture ID cited (ADR, COMP, CTR) exists in V3 or V4;
- the new IDs are defined: CR-034 to CR-038, ADR-023 to ADR-025, IF-048, COMP-015;
- the interface numbers used for ordering, search, sign-up and add pet match the `x-vetcare-interface` and `x-vetcare-feature` values of `API_SPEC_V2.yaml`. Checks include IF-026 stock, IF-027 to IF-030 orders, IF-031 order status, IF-032 cancel, IF-007 search and IF-033 add pet.

Manually, each photo acceptance criterion was traced to the IF-048 result that produces it.

**Independence.** The same AI produced and validated the architecture.

## 3. Executive Assessment

The delta is small and coherent:
- photo recognition is a client library with one interface (IF-048);
- the API and the schema do not change;
- ordering is built exactly as designed in V3.

The two non-negotiable product rules are enforced architecturally:
- **Privacy:** no photo leaves the device (CR-034).
- **Medical limits:** status only, with fixed texts and no prompt or score reaching the UI (CR-038).

The decision rules are concrete enough to implement and to unit-test: distractor prompts for "not recognized", a species gate before the breed, group sums for the visible check, and initial thresholds.

The medium weakness is the model's first download (about 154 MB at the library's default precision for the browser) on the target phones (NFR-003). The architecture records it (P05-RISK-027) with lazy loading, caching, cheaper precisions or a smaller model as fallbacks, and NFR-010 if it fails. Under TD-43 it is checked during implementation, not before.

## 4. Validation Scorecard

| Area | Result | Notes |
|---|---|---|
| Scope and requirement coverage | PASS | All 11 committed stories traced (§14); FR-051 to FR-055, NFR-009, NFR-010, FR-032 to FR-038 covered |
| Consistency with V3/V4 and API_SPEC_V2 | PASS | No API change; interface numbers match the spec (scripted); COMP-012 and ADR-016/017 reused |
| Component design | PASS | COMP-015 location, loading, detection, input handling, interface and errors specified |
| Decision rules | PASS | Per-use prompts, distractors, species gate, group sums, thresholds as configuration (ADR-025) |
| Privacy and security | PASS | CR-034; only the model download is new traffic; no CSP to update today; dependency pinned |
| Medical limits | PASS | CR-038; prompt names never shown; matches BR-058, BR-059 and UX_SPEC_V5 §8.5 |
| Performance and feasibility on target devices | WARN | About 154 MB first download (A5-VAL-101) |
| Testability | PASS | IF-048 replaceable (CR-037); decision logic pure; follows the iteration 2 speech pattern |
| Verified external facts | WARN | Package version and WASM host unverified, but labeled (A5-VAL-102) |
| ID continuity | PASS | Constraints start at CR-034, as set by P01; ADR-023, COMP-015, IF-048 continue V4 |

## 5. Detailed Findings

| ID | Severity | Location | Finding | Recommendation |
|---|---|---|---|---|
| A5-VAL-101 | MEDIUM | §6.2, P05-RISK-027 | The default q8 files total about 154 MB (vision about 89 MB, text about 65 MB, per the model's file list). On Android Chrome over mobile data this can mean a long first wait or a memory failure. NFR-003 makes phones a target | In P06, measure the first-load time on a phone early with US-044. If it is unacceptable, switch the vision model to a cheaper precision (for example `q4f16`, about 53 MB) or a smaller model (P05-ASM-031), keeping IF-048 unchanged. Record the result in the P06 log |
| A5-VAL-102 | LOW | §1.1, P05-ASM-028, -029 | The library version and the host of its WASM binaries are not verified (the npm page was unreadable) | Step 0 pins and records the version; P06 records the hosts actually contacted and updates ARCHITECTURE_V4 §19.2 and `docs/ARCHITECTURE.md` |
| A5-VAL-103 | LOW | §6.3 thresholds | The initial thresholds (0.35, 0.25, 0.40) are reasoned starting points, not measured values | Keep them as configuration; adjust with the real-photo sample in P06/P07 and record the final values |
| A5-VAL-104 | LOW | §15.1 step 0 | Whether the bundler handles the library's WASM assets without extra configuration is unknown (P05-RISK-030) | Run `npm run build` and one browser check right after installing |
| A5-VAL-105 | INFO | CR-035 | The photo search runs immediately after filling the box, an exception to "no submission without the owner's action". It matches AC-167 and the voice precedent | None |

No CRITICAL or HIGH finding.

## 6. Traceability Review

Every story of SPRINT-003 maps to components, interfaces, data and decisions (§14).

Each photo acceptance criterion maps to an IF-048 outcome:

| Criteria | IF-048 outcome |
|---|---|
| AC-161, AC-162 | `recognized` breed |
| AC-163 | species gate, or `not_recognized` |
| AC-164 | the screen does not call without a species |
| AC-165, AC-170 | `photoSupported` / `unavailable` |
| AC-167 to AC-176 | `search` results with `query` and `species` |
| AC-169 | `not_recognized` |
| AC-171 | cancel signal |
| AC-172, AC-166, AC-183 | CR-034 |
| AC-177 to AC-181 | `visible`, `nothing_visible`, `unclear`, plus fixed texts |
| AC-182 | owner-only screen (UX_SPEC_V5 §6.1) |

The ordering criteria map to IF-026 to IF-032, as in V3.

## 7. Scope and Consistency Review

- **No scope expansion:**
  - no server-side analysis;
  - no storage of photos;
  - no new API operation or migration;
  - no new UX element beyond UX_SPEC_V5.
- **Consistency:**
  - the technology decision (ADR-023) implements TD-35, as P01 recorded it for P05;
  - P02-ASM-025 (threshold) and P02-ASM-026 (indication choice) are resolved as P02 asked (§6.3).
- **External host:** the Hugging Face Hub, recorded as instructed by P01-ASSUMPTION-033 (ADR-024).

## 8. Readiness Conditions

Ready for P06. Conditions, none blocking:

| Condition | Source |
|---|---|
| Step 0: pin the library, record the version, check the build | A5-VAL-102, -104 |
| Measure the first-load time on a phone early in US-044, with a fallback decision if too slow | A5-VAL-101 |
| Record the external hosts observed and the final thresholds in the P06 log | A5-VAL-102, -103 |
| Keep the ordering switches off in production until P08 decides (PRIOR-013) | P03 |

## 9. Strengths and Nonblocking Improvements

**Strengths:**
- one interface and one configuration file for all photo uses;
- privacy and medical limits as constraints;
- no backend change for photos;
- ordering reuses a complete earlier design.

**Possible improvement later:** pre-computed text embeddings to download only the vision part (P05-ASM-032).

## 10. Final Recommendation

**PASS_WITH_WARNINGS.** P06 can start: ordering at once, and the photo stories after step 0.

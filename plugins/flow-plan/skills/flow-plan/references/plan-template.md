# Flow Plan Reference Templates (`/flow-plan`)

Templates for `implementation_plan.md`, conditional Boundary Contracts, and Step 4 close-out; depends on `plugins/flow-refactor-audit/rules/day-0-greenfield.md` for canonical Slice #0 (and `plugins/flow-research-resolve/rules/AGENTS.md`, `plugins/flow-spec-check/rules/AGENTS.md`, `plugins/flow-spec-check/rules/reliability-loop.md` for shared suite rules).

---

## 1. Slice #0 / Phase 0 Pointer

Use **only** on brand-new repositories with no existing production feature screens/modules (never auto-trigger on populated brownfield repos). Follow `plugins/flow-refactor-audit/rules/day-0-greenfield.md` for the canonical Slice #0 checklist (Universal Core + UI Applications Only + 1 anchor screen `SCR-001` cap). Inspect each item individually so retries bundle **only** missing items.

### Quick Stack Reminders *(Select Matching Stack Only)*
- **Web/React/TS/Firebase**: `tsc --strict` + ESLint (`no-restricted-imports`/`globals` on UI) + `check-map.mjs`; no secrets in `VITE_*`/`REACT_APP_*`; `AbortController`; responsive & a11y; local Firebase Emulator.
- **Flutter/Dart/Android**: Strict `analysis_options.yaml` (`strict-casts`, `strict-inference`, `unawaited_futures`, `cancel_subscriptions`) + boundary & `project_map_test.dart`; `sealed class`/`enum` states; R8 & secure storage.
- **Android/Kotlin (Compose)**: Strict warnings; Detekt `ForbiddenImport` + `ProjectMapTest.kt`; `sealed interface` states; insets + `collectAsStateWithLifecycle`; Room/DataStore migrations; R8.
- **Python**: Ruff `TID251` + `pytest` `test_project_map.py` + `mypy`/`pyright`.

---

## 2. `implementation_plan.md` Cycle Templates

Write to `<appDataDir>/brain/<conversation-id>/implementation_plan.md` (`UserFacing: true`, `RequestFeedback: true`). For **Light Cycle** (`<= ~10` prod files, no Phase 0, no `reliability-loop.md` § Risk zones match, no new DB schema/migration, no new external/shared boundary contract), load [plan-light-template.md](plan-light-template.md) instead of this file; otherwise use **Standard Cycle (`2A`)** below.

### 2A. Standard Cycle Template

```markdown
# Implementation Plan: <Cycle / Slice Title>

## Goal & Cycle Scope
- **Source**: `<docs/specs/<slug>-requirements.md | docs/specs/<slug>-resolution.md | Prompt (zero-spec)>`
- **Active Scope**: `<Slice N / Batched Slices N–M (REQ-*) / Anchor Screen SCR-xxx / Feature Update>`
- **Phase 0 Bundled?**: `<Yes — missing items: ... (Green Checkpoint before Slice 1) | No (existing project / already complete)>`
- **Before Snapshot / Save Guard**: `<First Approve takes a hidden before snapshot (reused on later clicks) | No Git: 2–3 plain lines on limited undo + declinable Git setup line>` · `<Save guard active / Phase 0 | Offer local save guard install as declinable plan line on existing repo>`
- **Top Priority Check (Bucket ①)**: `<None | Top overdue SEC-/REF- review date, unconfirmed ready-* tag ("never confirmed live; say *it's live* if it went out"), or open item read directly from source docs>`
- **One Thing at a Time**: `<Focus on one cohesive cycle (incl. batched cohesive slices <= ~15 prod files or user-approved small-tail folds) or bug per fresh chat (no card) | Partial slice [ ] in progress: <Slice X> — finish or park it before starting a new slice>`

## 1. Mini Spec-to-Plan Alignment Check
| Spec ID / Goal | Planned Step(s) | Verification |
| :--- | :--- | :--- |
| `<REQ-01 / Prompt Goal>` | `<Step(s) / Target files>` | `<Exact CLI test/lint or user visual check>` |

### Entity Constraint Propagation *(Omit if spec has no `Key Entities & Rules`)*
| Entity / Field | Type & Nullability | Max Length / Enum / State Rules | Enforced In (Step / Layer) |
| :--- | :--- | :--- | :--- |
| `<User.email>` | `<string, required>` | `<max 254, lowercase, valid email>` | `<Validator + Repo + Form>` |

- **Contradictions / Precedence Confirmed**: `<None | Highlight prompt or *-resolution.md conflict vs. Key Entities & Rules for user confirmation>`
- **Assumed Acceptance Checks *(if any REQ lacks testable criteria)***: `<None | REQ-xx: <assumed check user can correct at Approve>>`
- **Unrequested Scope Additions Flagged**: `<None | List any extra items not requested>`
- **Boundaries Preserved**: `<Confirmed against spec Hard Boundaries & Confirmation Gates | N/A — spec predates Hard Boundaries>`

## 2. Inline Boundary Contract *(Conditional — Include ONLY for external/public API, shared-library/package interface, or stateful webhook/payment/sync)*
- **Boundary**: `<Route / Package API / Webhook / Sync Endpoint>`
- **Inputs & Auth**: `<Schema, bounds, auth/signature requirement>`
- **Outputs & Error Cases**: `<Success payload, 4xx/5xx or typed error cases>`
- **Idempotency / Retry / Ordering / Versioning**: `<Idempotency key, retry safety, monotonic/version rules>`

## 3. 4-Point Foundation & Reuse Check
1. **Front Doors & UI Reuse**: `<Existing modules/tokens from PROJECT_MAP.md / GEMINI.md reused; new Front Doors to register>`
2. **Explicit States**: `<Happy path, empty, loading/saving, error, explicit state union>`
3. **Concurrency & Interruptions**: `<Back/dismiss mid-flow, double-tap/re-entrancy guard, offline/retry safety, sync>`
4. **Evolution, Backward Compat & Security**: `<Clean refactor vs. flags, legacy data compat, firestore-rules-author delegation, PROJECT_MAP/GEMINI sync>`
- **Intentional Prototype Shortcut *(Optional)* **: `<None | Rule bent (never Floor Guard or Security) | Why needed now | Cleanup trigger>`

## Review Focus *(Domain & Input-Data Edge Cases — Distinct from §3)*
*(1–5 domain/input edge cases—empty/Unicode, timezone midnight, zero/negative, partial nulls—or `None — <reason>`.)*
- **Edge Case 1**: `<failure mode>` -> **Target**: `<Step N / Test / Manual check>`
- **Riskiest Step & Early Signal**: `<step + concrete signal | None — <reason>>`

## 4. Ordered Thin-Slice File Changes, Pre-Flight & Sizing
- **`firestore.rules` Pre-Flight**: `<N/A | firestore-rules-author delegated | Blocked>`
- **Cycle Size Check**: `<N prod files (<= ~10–15) | Split if > ~10–15 or Phase 0 + > 1 screen>`
*(Checkboxes post-`Approve`: `[ ]` pending, `[/]` active/failing w/ note, `[x]` verified, `[~]` descoped. Order logic/data acceptance tests BEFORE code per `reliability-loop.md` § Tests-red; zero-spec lists 1–3 checks.)*
- [ ] **Phase 0 *(if bundled)* ** -> **Green Checkpoint**: `<strict lint + 1 smoke test green>`
- [ ] `[TEST]` `<Acceptance test(s) for REQ-* (observe failing -> refs/flow/tests-red/<id>)>`
- [ ] `[NEW/MODIFY] <shared_core / domain / data files>`
- [ ] `[NEW/MODIFY] <state / UI files>`

## 5. Verification Plan
- **Automated Checks**: `<Exact build, lint/analyzer, and unit/integration test commands>`
- **Test Mix *(Include ONLY if lopsided: 0 logic or > 3 click-through tests, per `test-quality.md` §4)***: `<e.g., 0 logic / 1 data / 4 click-through — reason>`
- **Visual / Device Attestation *(if non-automatable UI)* **: `<Explicit UI checks requiring user confirmation>`
```

### 2B. Light Cycle Template
Moved to [plan-light-template.md](plan-light-template.md) — load only that file on Light Cycles.

---

## 3. Step 4 Close-Out, Quick Outline & Spec Sync Snippets

### Change Table, Auto-Review & Done-Means Summary (Present Before Close-Out Gate)
```markdown
### Change Table (vs. Before Snapshot — Riskiest Highlighted)
| File | What changed | Risk level |
| :--- | :--- | :--- |
| `<path>` | `<plain-language summary (or "⚠ Test changed after code" + reason)>` | `<Low / Medium / High (Riskiest)>` |

- **Risk-Zone Auto-Review (Mode 3)**: <Not triggered | Embedded Mode 3 (`inherit`+) findings: None / Valid + Actionable / Accepted Trade-Offs>
- **Verified Shipped & Deviations**: <Files/tests verified green + quoted mechanical map-check output + live deviations / partial items>
- **Active Prototype Shortcuts**: <None | Rule bent — cleanup trigger (to persist under *Open Questions / Unconfirmed Assumptions / Pending Research* on sync)>
- **Done means...** *(from `GEMINI.md`, with evidence)*:
  - checks green through the save guard: <Met/Not met — evidence>
  - acceptance tests pass: <Met/Not met / "not automated" — evidence>
  - no suppressions or stubs: <Met/Not met — `reliability-loop.md` § Cheat scan output>
  - empty, loading and error states handled: <Met/Not met — evidence>
  - map synced: <Met/Not met — quoted map-check output>
  - working checkpoint saved: <Pending Option 1 click / N/A (no Git)>
```

### Light Cycle Compact Close-Out
See [plan-light-template.md](plan-light-template.md).

- **Standard Close-Out Gate**: See `plan-light-template.md` for the 3-option close-out card & Mode 2 tip, adapting Option 1 for: zero-spec Standard Cycle (`Capture Quick Outline & save working checkpoint`), open `Valid + Actionable` findings (`Accept as trade-off & save working checkpoint`), partial slice (`(leave slice [ ] unchecked)`), or `*-resolution.md`. Run in order: green checks + no unresolved `Valid + Actionable` + no non-ignored secret -> click -> sync map -> build -> save guard & commit change-table files + `docs/FLOW_STATUS.md` (citing slice(s) + REQ IDs; prune >10 snapshots) -> check off `[x]` **only** after commit succeeds.
- **Batched Cycles (`PLAN-REQ-10`)**: Emit **1** Change Table, **1** working checkpoint commit, **1** `slicesSincePass` increment, and check off all verified bundled slices together (partial delivery leaves unfinished slices `[ ]`).

### Quick Outline Template (Zero-Spec Cycle Close-Out)
When zero-spec mode selects `Capture Quick Outline (docs/specs/<slug>-requirements.md)`, write using `/flow-discuss-design`'s standard template (`docs/specs/<slug>-requirements.md`), then immediately register it in `docs/PROJECT_MAP.md`'s Smart Doc Index (if present):
- **Problem Statement, Goals, Non-Goals, Anti-Goals, Hard Boundaries & Confirmation Gates (when relevant) & Architecture/Stack Context**
- **Functional Requirements, Key Entities & Vertical Slices**: Compact **Key Entities & Rules** table + **`Now (Single Slice)`** *(omitting empty `Next`/`Later` when cohesive scope fits `<= ~10` prod files)* or **`Now (Slice 1 — MVP)` / `Next (Slice 2)` / `Later`** with `[x]`/`[ ]` checkboxes (strictly verified items only) and Given/When/Then scenarios + `REQ-*` IDs
- **Non-Functional Requirements**: `NFR-*` items (security, error states, floor/verification)
- **Decision Rationale Log**
- **Open Questions, Unconfirmed Assumptions & Pending Research** *(including any open Prototype Shortcut cleanup triggers)*
- **Revision History**

### Verification-Backed Checkbox & Heading-Based Spec Sync Rules
- Automatable criterion -> `[x]` only with observed passing output; non-automatable UI -> `[x]` after user confirmation + `(automated checks + user visual confirmation)`.
- Match headings regardless of section number (append if absent):
  - `Open Questions / Unconfirmed Assumptions / Pending Research`: `- [ ] **Prototype Shortcut Cleanup**: <Rule bent> — <Why> — Trigger: <Trigger>`
  - `Revision History`: `| YYYY-MM-DD | vX.Y | Shipped <Slice> via /flow-plan; verified <checks>. |`

### Standardized `Next Steps` & Session Hygiene Footer
- **Next Steps**: `<Logical follow-up: /flow-plan next slice, /flow-qa, /flow-refactor-audit Mode 1, or /flow-project-map>`
- **Session Hygiene**: `Stay warm for same-file tweaks, or /compact keep shipped files/decisions/shortcuts / fresh chat (@<spec-or-resolution-path>): evaluate the next step via plugins/flow-plan/skills/flow-plan/references/model-routing.md and emit one concrete next-chat model + thinking-level pick with a 1-line reason (never switch models mid-chat).`

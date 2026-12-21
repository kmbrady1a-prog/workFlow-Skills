# Flow Plan Reference Templates (`/flow-plan`)

Templates for `implementation_plan.md`, conditional Boundary Contracts, and Step 4 close-out; depends on `plugins/flow-refactor-audit/rules/day-0-greenfield.md` for canonical Slice #0 (and `plugins/flow-research-resolve/rules/AGENTS.md`, `plugins/flow-spec-check/rules/AGENTS.md`, `plugins/flow-spec-check/rules/reliability-loop.md` for shared suite rules).

---

## 1. Slice #0 / Phase 0 Pointer

Use **only** on brand-new repositories with no existing production feature screens/modules (never auto-trigger on populated brownfield repos). Follow `plugins/flow-refactor-audit/rules/day-0-greenfield.md` for the canonical Slice #0 checklist (Universal Core + UI Applications Only + 1 anchor screen `SCR-001` cap). Inspect each item individually so retries bundle **only** missing items.

### Quick Stack Reminders *(Select Matching Stack Only)*
- **Web / React / TS / Firebase**: `tsc --strict` + ESLint (`no-restricted-imports` + `no-restricted-globals` on UI layers) + Node `check-map.mjs`; no secrets in `VITE_*`/`REACT_APP_*`; `AbortController` on async fetches; responsive breakpoints & keyboard a11y; local Firebase Emulator for auth/rules tests.
- **Flutter / Dart / Android**: Strict `analysis_options.yaml` (`strict-casts`, `strict-inference`, `unawaited_futures`, `cancel_subscriptions`) + Dart boundary & `project_map_test.dart` tests; Dart 3 `sealed class`/`enum` state unions; release R8 rules & secure storage.
- **Native Android / Kotlin (Compose)**: Strict Kotlin warnings; Detekt `ForbiddenImport` + `ProjectMapTest.kt`; `sealed interface` UI states; safe-area/IME insets + `collectAsStateWithLifecycle`; Room/DataStore migrations; release R8/ProGuard rules.
- **Python**: Ruff (`TID251` banned-api) + `pytest` `test_project_map.py` alongside `mypy`/`pyright`.

---

## 2. `implementation_plan.md` Cycle Templates

Write to `<appDataDir>/brain/<conversation-id>/implementation_plan.md` (`UserFacing: true`, `RequestFeedback: true`). Select **Light Cycle (`2B`)** automatically when scope fits `<= ~10` prod files, no Phase 0, no `reliability-loop.md` § Risk zones match, no new DB schema/migration, and no new external/shared boundary contract; otherwise use **Standard Cycle (`2A`)**.

### 2A. Standard Cycle Template

```markdown
# Implementation Plan: <Cycle / Slice Title>

## Goal & Cycle Scope
- **Source**: `<docs/specs/<slug>-requirements.md | docs/specs/<slug>-resolution.md | Prompt (zero-spec)>`
- **Active Scope**: `<Slice N / Batched Slices N–M (REQ-*) / Anchor Screen SCR-xxx / Feature Update>`
- **Phase 0 Bundled?**: `<Yes — missing items: ... (Green Checkpoint before Slice 1) | No (existing project / already complete)>`
- **Before Snapshot / Save Guard**: `<First Approve takes a hidden before snapshot (reused on later clicks) | No Git: 2–3 plain lines on limited undo + declinable Git setup line>` · `<Save guard active / Phase 0 | Offer local save guard install as declinable plan line on existing repo>`
- **Top Priority Check (Bucket ①)**: `<None | Top overdue SEC-/REF- review date, unconfirmed ready-* tag ("never confirmed live; say *it's live* if it went out"), or open item read directly from source docs>`
- **One Thing at a Time**: `<Focus on one cohesive cycle (incl. batched small slices <= ~10 prod files) or bug per fresh chat (no card) | Partial slice [ ] in progress: <Slice X> — finish or park it before starting a new slice>`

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

## Review Focus *(Domain & Input-Data Edge Cases — Distinct from `## 3. 4-Point Foundation & Reuse Check`)*
*(List `1–5` domain, boundary, or input-data edge cases that could break this slice—e.g., empty/Unicode strings, timezone midnight, zero/negative values, partial nulls—or write `None — <reason>` for trivial slices. Map each item to a concrete step, automated test, or manual check.)*
- **Edge Case 1**: `<Domain/input failure mode>` -> **Target**: `<Step N / Test case / Manual check>`
- **Riskiest Step & Early Signal**: `<Single step most likely to go wrong + concrete early check/signal | None — <reason> for trivial slices>`

## 4. Ordered Thin-Slice File Changes, Pre-Flight & Sizing
- **`firestore.rules` Pre-Flight**: `<N/A | firestore-rules-author available and delegated | Blocked/split prior to approval>`
- **Cycle Size Check**: `<N prod files (<= ~10-15) | Split/checkpoint recommended if > ~10-15 prod files or Phase 0 + > 1 anchor screen>`
*(Update checkboxes post-`Approve` strictly after observed output: `[ ]` pending, `[/]` in-progress or failing with a 1-line blocker/error note, `[x]` verified—reverting to `[/]` if a later step regresses it, `[~]` descoped.)*
*(Order logic/data acceptance tests BEFORE production code per `reliability-loop.md` § Tests-red. If no test runner exists, first item sets one up; if removed, checks run manually as `"not automated"`. Zero-spec cycles list 1–3 acceptance checks here.)*
- [ ] **Phase 0 *(if bundled)* ** -> **Green Checkpoint**: `<strict lint + 1 smoke test green>`
- [ ] `[TEST]` `<Acceptance test(s) for REQ-* (observe failing -> refs/flow/tests-red/<id>)>`
- [ ] `[NEW/MODIFY] <shared_core / domain / data files>`
- [ ] `[NEW/MODIFY] <state / UI files>`

## 5. Verification Plan
- **Automated Checks**: `<Exact build, lint/analyzer, and unit/integration test commands>`
- **Test Mix *(Include ONLY if lopsided: 0 logic or > 3 click-through tests, per `test-quality.md` §4)***: `<e.g., 0 logic / 1 data / 4 click-through — reason>`
- **Visual / Device Attestation *(if non-automatable UI)* **: `<Explicit UI checks requiring user confirmation>`
```

### 2B. Compact Light Cycle Template (~15–25 Lines)

*(Auto-selected when `<= ~10` prod files, no Phase 0, no `reliability-loop.md` § Risk zones match, no new DB schema/migration, and no new external/shared boundary contract. Automatically upgrades to **Standard Cycle (`2A`)** if a Risk Zone, schema/contract, or `> ~10–15` prod files is discovered.)*

```markdown
# Light Implementation Plan: <Cycle / Slice Title>

## Goal & Scope
- **Source & Active Scope**: `<docs/specs/<slug>-requirements.md | Prompt (zero-spec)>` — `<Slice N / Batched Slices N–M (REQ-*) | Straightforward change (<= ~10 prod files)>` *(Confirm or trim bundled slices at `Approve`.)*
- **Before Snapshot / Save Guard**: `<First Approve takes hidden before snapshot · Save guard active / offer install | No Git: limited undo + declinable Git setup>`
- **Bucket ① / Live Reminder** *(include only if non-empty)*: `<Top Bucket ① item | unconfirmed ready-* tag ("never confirmed live; say *it's live* if it went out")>`

## Ordered Steps & Files (`<= ~10` prod files; logic/data tests before code)
- [ ] `[TEST]` `<Acceptance test(s) for REQ-* / zero-spec 1–3 checks -> refs/flow/tests-red/<id>>`
- [ ] `[NEW/MODIFY]` `<file path> — <what changes>`

## Verification Commands
- `<Exact build, lint, and unit/integration test commands (+ visual attestation if UI)>`

## Reuse, State & Risk Check
- **Front Doors & States**: Reuses `<PROJECT_MAP.md / GEMINI.md modules & tokens>`; handles `<empty/loading/error states>`.
- **Risk & Hard Boundaries**: Zero Risk Zones, DB schema/migrations, or external boundary contracts (`escalates to Standard Cycle if discovered`); `<Hard Boundaries preserved | N/A>`.
```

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

### Light Cycle Compact Close-Out *(Use Instead of Full `Done means...` Bullet List When All Checks Pass Cleanly)*
Present the compact `Change Table` above plus a 1-line pass summary (expanding into full item-by-item `Done means...` lines **only** if any check failed, deviated, or has an active Prototype Shortcut):
```markdown
- **Done means**: All checks green through save guard (`<tests + lint + build + Cheat scan 0 issues>`); `<acceptance tests + UI states verified; map synced/skipped (non-structural); ready to save working checkpoint>`.
```

### Close-Out Gate (3 Options + Mode 2 Tip)
- **Order on Option 1**: green checks + no unresolved `Valid + Actionable` findings (or user chose `Accept as trade-off & save working checkpoint`) + no non-ignored secret changes -> user click -> sync `docs/PROJECT_MAP.md` (skip on non-structural Light Cycles) -> build passes -> save guard passes & save working checkpoint of change-table files + `docs/FLOW_STATUS.md` only (citing slice(s) + REQ IDs; prune >10 old snapshots) -> mark verified slice(s) `[x]` **only** after commit succeeds (on build/guard failure, name failing check, leave spec unchanged, and return to Building).
- **Batched Cycles (`PLAN-REQ-10`)**: Produce **1** Change Table, **1** working checkpoint commit (citing all shipped slices + `REQ-*` IDs), **1** `docs/FLOW_STATUS.md` `slicesSincePass` increment, and check off `[x]` all verified bundled slices together (partial delivery checks off verified slices only and leaves unfinished ones `[ ]`).
- **Options** (plain-language labels; no second card for Mode 3 findings; omit/withhold Option 1's working-checkpoint save if red or secret-like file changed; without Git, use `Update living spec & check off verified slice`):
  1. `Update spec & save working checkpoint` *(on **zero-spec Light Cycles**, defaults to `Save working checkpoint` leaving `docs/specs/` untouched — Quick Outline capture is opt-in only; on zero-spec Standard Cycles, uses `Capture Quick Outline & save working checkpoint`; relabels `Accept as trade-off & save working checkpoint` when open `Valid + Actionable` findings remain; adapts for partial slice `(leave slice [ ] unchecked)` or `*-resolution.md`)*
  2. `Keep tweaking first` *(fix open findings before saving)*
  3. `Skip spec update for now` *(or `Skip for now` on zero-spec Light Cycles)*
- **1-Line Tip**: `*Tip: run /flow-spec-check Mode 2 to verify spec-vs-code drift (or Mode 3 when no spec exists).*`

### Quick Outline Template (Zero-Spec Cycle Close-Out)
When zero-spec mode selects `Capture Quick Outline (docs/specs/<slug>-requirements.md)`, write using `/flow-discuss-design`'s standard template (`docs/specs/<slug>-requirements.md`), then immediately register it in `docs/PROJECT_MAP.md`'s Smart Doc Index (if present):
- **Problem Statement, Goals, Non-Goals, Anti-Goals, Hard Boundaries & Confirmation Gates (when relevant) & Architecture/Stack Context**
- **Functional Requirements, Key Entities & Vertical Slices**: Compact **Key Entities & Rules** table + **`Now (Single Slice)`** *(omitting empty `Next`/`Later` when cohesive scope fits `<= ~10` prod files)* or **`Now (Slice 1 — MVP)` / `Next (Slice 2)` / `Later`** with `[x]`/`[ ]` checkboxes (strictly verified items only) and Given/When/Then scenarios + `REQ-*` IDs
- **Non-Functional Requirements**: `NFR-*` items (security, error states, floor/verification)
- **Decision Rationale Log**
- **Open Questions, Unconfirmed Assumptions & Pending Research** *(including any open Prototype Shortcut cleanup triggers)*
- **Revision History**

### Verification-Backed Checkbox & Heading-Based Spec Sync Rules
- **Automatable criterion**: Check `[x]` only with observed passing build/lint/test output.
- **Non-automatable UI criterion**: Check `[x]` only after explicit user confirmation + inline annotation: `(automated checks + user visual confirmation)`.
- **Open Prototype Shortcut Persistence** *(match target spec's `Open Questions / Unconfirmed Assumptions / Pending Research` heading regardless of section number; append heading if absent)*:
  `- [ ] **Prototype Shortcut Cleanup**: <Rule bent> — <Why needed now> — Trigger: <Cleanup trigger>`
- **Revision History Append** *(match target spec's `Revision History` heading regardless of section number; append heading if absent)*:
  `| YYYY-MM-DD | vX.Y | Shipped <Slice / Cycle summary> via /flow-plan; verified <checks>. |`

### Standardized `Next Steps` & Session Hygiene Footer
```markdown
**Next Steps**: <Logical follow-up: e.g., run `/flow-plan` for Slice 2, `/flow-qa` to verify live journeys, `/flow-refactor-audit` Mode 1 Lock-In, or `/flow-project-map` to initialize the Context Kit.>
**Session Hygiene**: Stay in this warm chat for direct follow-up tweaks in the same files, or run `/compact keep shipped files, decisions, and open shortcuts` / start a fresh chat *(referencing `@<active-spec-or-resolution-path>` when a spec/resolution exists; match next-chat effort/mode cache-safely at Turn 1 or fresh chat — Low/Med for Light Cycles, High/Orchestrator for Risk Zones, `/swarm` for 4+ parallel slices; never switch models mid-chat)*.
```

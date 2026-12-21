---
name: flow-plan
description: >-
  Use when planning and building a vertical feature slice, bootstrapping a
  brand-new repository from a spec, or executing an iterative feature update
  cycle (/flow-plan)
---

# Flow Plan (`/flow-plan`)

Default **"Plan & Build a Cycle"** workflow for Slice #0, vertical slices, and feature updates. *(Built-in `/plan` stays reserved for ad-hoc housekeeping; `flow-plan` ships zero rules and relies on `plugins/flow-research-resolve/rules/AGENTS.md`, `plugins/flow-refactor-audit/rules/day-0-greenfield.md`, `plugins/flow-spec-check/rules/AGENTS.md`, and `plugins/flow-spec-check/rules/reliability-loop.md`.)*

## Hard Guardrails (Non-Negotiable)

1. **Strict Read-Only Before Explicit `Approve` (`PLAN-NFR-02`)**: NEVER create, modify, or delete workspace source, config, tests, or `docs/specs/` files—or run mutating commands—before explicit `Approve` arrives in a subsequent turn (only `<appDataDir>/brain/<conversation-id>/implementation_plan.md` may be written). Post-build tweaks in Step 4 operate under the cycle's existing `Approve` only within the in-cycle tweak limit (`<= 2` cumulative already-touched files, no risk zone, no Shared Front Door, no data-structure change; logic changes allowed).
2. **Hard Floors (Zero Shortcut Exemptions)**: Execution Floor Guard (`plugins/flow-spec-check/rules/AGENTS.md`) and Law 4 Security (`plugins/flow-refactor-audit/rules/AGENTS.md`) may **never** be bent via an *Intentional Prototype Shortcut*.
3. **Firestore Rules Delegation**: Pre-flight `firestore-rules-author` availability in Step 2 whenever `firestore.rules` is in scope, and strictly delegate all `firestore.rules` edits in Step 3 (never edit directly).

---

## Step 1: 1-Hop Orientation, Disambiguation & Slice #0 Check

0. **Workspace Precondition**: Verify an active workspace exists in `<user_information>`; if none is open, stop and ask the user to open a project workspace folder first.
1. **Consult Registries, Map Pre-Flight & Active Specs First**:
   - Check `docs/PROJECT_MAP.md` (when present) and `GEMINI.md` before broad scans. If `docs/PROJECT_MAP.md` exists, run the mechanical map-freshness check and quote its output (hand case-exact check only if none exists); pause via `ask_question` on drift/ghosts before drafting. If absent, offer `/flow-project-map` in `Next Steps`.
   - Load matching `docs/specs/*-requirements.md` / `*-resolution.md`, `docs/lessons.md` (if present, for known dead ends), and bucket ① sources (`docs/security-history.md` / `docs/audit-history.md` overdue `SEC-`/`REF-` dates, unconfirmed `ready-*` tags, open spec/QA/debug items) directly.
2. **Multi-Spec, Bare-Invocation & Auto-Batching (`PLAN-REQ-10`)**: Match via `docs/PROJECT_MAP.md` Smart Doc Index first; if ambiguous, ask via `ask_question`. On bare `/flow-plan`, propose next `[ ]` slice (else ask). Bundle consecutive cohesive `[ ]` slices fitting `<= ~10` prod files (no Phase 0) into **1** plan (listing slices + `REQ-*` IDs) for confirm/trim at `Approve` (zero extra card): straightforward -> **Light Cycle**, mixed-risk/schema/contract -> **1 unsplit Standard Cycle** (w/ Mode 3 if Risk Zone matches).
3. **Zero-Spec Graceful Continuation**: Without a matching spec, proceed from `docs/PROJECT_MAP.md` + prompt (zero-spec Light Cycles default Option 1 to `Save working checkpoint`, Quick Outline opt-in; Standard Cycles offer Quick Outline).
4. **Bundled Slice #0 Phase 0 (Idempotent)**:
   - Triggers **only** on brand-new repos with no existing production feature screens/modules (empty or initial scaffold—**never** on populated brownfield repos missing `docs/PROJECT_MAP.md` or UI overlays).
   - Follow `plugins/flow-refactor-audit/rules/day-0-greenfield.md` for canonical Slice #0 (and [plan-template.md](references/plan-template.md) §1 for stack reminders); inspect items individually so retries bundle **only** missing items as **Phase 0** in Cycle 1, capping Cycle 1 feature scope to **1 anchor screen** (`SCR-001`, deferring screens 2–3 to Cycle 2).

---

## Step 2: `implementation_plan.md`, Pre-Code Alignment & Approval Gate

1. **Draft `implementation_plan.md` & Cycle Tier (`PLAN-REQ-11`)**: Read [plan-template.md](references/plan-template.md) §2 and write `<appDataDir>/brain/<conversation-id>/implementation_plan.md` (`UserFacing: true`, `RequestFeedback: true`). Auto-select **`2B` Light Cycle** (~15–25 lines) when `<= ~10` prod files, no Phase 0, no `reliability-loop.md` § Risk zones match, no new DB schema/migration, and no new external/shared contract; else **`2A` Standard Cycle**:
   - **Plan Header (`Goal & Cycle Scope`)**: Name the top bucket ① item read from source files (`REL-REQ-09`), add a 1-line `"never confirmed live; say *it's live* if it went out"` note when any unconfirmed `ready-*` tag exists (`reliability-loop.md` § Release tags), and recommend one cohesive cycle (incl. batched small slices `<= ~10` prod files) or bug per fresh chat—naming any partially delivered `[ ]` slice first (**no card**, `REL-REQ-08`).
   - **Mini Spec-to-Plan Alignment**: Map `REQ-*`/`NFR-*` (or prompt goals) to steps; propagate `Key Entities & Rules` constraints and 1-line `Boundaries Preserved` when present; add an `Assumed acceptance checks` row for any in-scope REQ lacking testable criteria; flag prompt/`*-resolution.md` contradictions and unrequested scope.
   - **Inline Boundary Contract *(Conditional)***: Include only for external/public API, shared-package interface, or stateful webhook/payment/sync contracts.
   - **4-Point Foundation & Reuse Check**: Follow `plugins/flow-research-resolve/rules/AGENTS.md` §2 (optional 1-line **Intentional Prototype Shortcut**; never Floor Guard or Law 4 Security).
   - **Review Focus**: List `1–5` domain/input edge cases (distinct from 4-Point) mapped to steps/tests/checks + `Riskiest Step & Early Signal` (or `None — <reason>` if trivial).
   - **Ordered Changes, Tests-First & Sizing**: Sequence `shared_core -> app/UI`; per `reliability-loop.md` § Tests-red, order acceptance tests **before** code for logic/data REQs (zero-spec: 1–3 checks; no test runner -> first item sets one up, or manual `"not automated"` if removed), and add a 1-line **Test Mix** (`plugins/flow-spec-check/rules/test-quality.md` §4) **only** when lopsided (`0` logic or `> 3` click-through); pre-flight `firestore-rules-author`; split if `> ~10–15` prod files or Phase 0 + `> 1` screen.
   - **Safety Net & Save Guard**: Note first `Approve` takes a hidden before snapshot (no Git: 2–3 plain lines on limited undo + declinable Git setup line); on existing repos missing the save guard, offer installing it as a declinable plan line (`reliability-loop.md` § Checkpoint recipe, § Save guard).
2. **Mandatory Neutral Approval Gate**: Follow `plugins/flow-research-resolve/rules/AGENTS.md` §3 (Present & Wait, pause/cancel, read-only Plan Mode hand-off; on Step 3/4 re-entry, report prior dirty files and zero *new* edits).

---

## Step 3: Thin-Slice Execution, Phase 0 Checkpoint & Exit Recovery

1. **Wait for Explicit `Approve` & `BeforeSnapshot`**: Begin edits **only** after explicit `Approve` in a subsequent turn. On the cycle's first `Approve`, take `BeforeSnapshot` (`reliability-loop.md` § Checkpoint recipe; reuse later clicks; copy git-ignored files to `.git/flow-backup/<id>/` before editing).
2. **Phase 0 Green Checkpoint**: If bundled, verify strict linter (`0` warnings) + mechanical Front-Door check (`N/A` if unsupported) + map freshness + 1 smoke test green **before** Slice 1 feature files.
3. **Thin-Slice Build, Prove-It & Security Delegation**:
   - Execute in thin increments under `plugins/flow-spec-check/rules/AGENTS.md` (Floor Guard, Prove-It, Stop-the-Line); observe acceptance tests failing and record `refs/flow/tests-red/<id>` before writing code (`reliability-loop.md` § Tests-red, § Cheat scan). Delegate all `firestore.rules` edits to `firestore-rules-author` (if unavailable, halt dependent edits, leave `[ ]`, output manual handoff steps).
   - Cite exact CLI output and update `implementation_plan.md` checkboxes post-`Approve` (`[ ]`, `[/]` with note, `[x]` reverting to `[/]` on regression, `[~]`) strictly after verification.
4. **Explicit Non-Happy-Path Exits**:
   - **Unresolvable Red Check**: Halt, report failing output + modified files, skip Step 4 sync, offer `/flow-debug`, Step 2 revision, or clean halt.
   - **Plan-Invalidating Discovery**: Pause and return to Step 2 with a revised `implementation_plan.md` + Approval Gate (including a Light Cycle discovering a Risk Zone, new schema/external contract, or `> ~10–15` prod files -> upgrade to Standard Cycle).
   - **Mid-Build Cancellation**: Stop, summarize dirty vs. untouched files, skip map/spec sync, and show tip: *Say `revert` to preview and undo agent-touched files* (`reliability-loop.md` § Revert).

---

## Step 4: Cycle Close-Out, Tiered Warm Tweaks & Honest Spec Sync

1. **Conditional `docs/PROJECT_MAP.md` Sync (Before Save Guard)**: Skip on non-structural Light Cycles; otherwise when present, sync structural changes before any save guard (`GEMINI.md` only if Golden Rules changed; boundary allowlists for new Front Doors; segment `docs/maps/<domain>.md` `<= 200` lines if `> 200` lines; 1-line case-exact rows, `GEMINI.md <= ~120`, `PROJECT_MAP.md <= ~200`), then re-run the mechanical map check and quote its output (hand fallback only if none exists). If absent, offer `/flow-project-map` in `Next Steps`.
2. **Change Table, Auto-Review & Done-Means Summary**: Present `reliability-loop.md` § Change table (diffed vs `refs/flow/before/<id>`, riskiest change highlighted, post-`tests-red` test edits flagged `"⚠ Test changed after code"`). If diff hits `reliability-loop.md` § Risk zones (path/keywords), auto-run embedded `/flow-spec-check` Mode 3 (`inherit`+ tier, reasoning-stripped diff + contract + attacker checklist) and include findings inline (no extra card). Summarize deviations, partial status, active Prototype Shortcuts, and `GEMINI.md` `"Done means..."` ([plan-template.md](references/plan-template.md) §3 — Light Cycles use a 1-line pass summary, expanding only on failure, deviation, or Prototype Shortcut).
3. **1-Click Cycle Close-Out Gate (3 Options)**: Follow `reliability-loop.md` § Checkpoint recipe. Call `ask_question` (or plain-text fallback) with <=3 options + 1-line tip (*Tip: run `/flow-spec-check` Mode 2 to check spec drift* — or Mode 3 if no spec exists):
   1. `Update spec & save working checkpoint` *(only when green and no non-ignored secret changed; on zero-spec Light Cycles, defaults to `Save working checkpoint` with Quick Outline opt-in only; relabels `Accept as trade-off & save working checkpoint` on open `Valid + Actionable` Mode 3 findings; adapts for partial slice, `*-resolution.md`, or zero-spec Standard Cycle `Capture Quick Outline & save working checkpoint` via [plan-template.md](references/plan-template.md) §3. Omit save if red/secret changed; without Git, use `Update living spec & check off verified slice`.)*
   2. `Keep tweaking first` *(also fixes open findings before saving)*
   3. `Skip spec update for now` *(or `Skip for now` on zero-spec Light Cycles)*
   On Option 1 click: sync `PROJECT_MAP.md` (when structural) -> run build -> if `>= 1` source/app module exists, idempotently increment `slicesSincePass` once per cycle in `docs/FLOW_STATUS.md` (per `plugins/flow-project-map/skills/flow-project-map/references/readiness-ledger.md`) -> run save guard & save **1** working checkpoint of **only** change-table files + `docs/FLOW_STATUS.md` (citing all shipped slice(s) + REQ IDs; prune >10 snapshots) so `git status --porcelain` stays clean -> mark all verified bundled slices `[x]` **only** after save succeeds (partial delivery leaves unfinished slices `[ ]`; on build/guard fail, name failing check, leave spec unchanged, return to Step 3).
4. **Tiered Warm Live-Tweak Loop (`Keep tweaking first`)**:
   - **In-cycle tweaks** (`<= 2` cumulative already-touched files, no risk zone per `reliability-loop.md` § Risk zones, no Shared Front Door, no data-structure change; logic changes allowed inside approved cycle): permitted under existing `Approve`; re-verify before close-out (Step 3.4 on red/cancel). Append a 1-line text reminder per turn (no `ask_question` cards); when user signals done (`"looks good"`, `"done"`, `"wrap up"`), re-run Step 4.1–4.3.
   - **Escalating tweaks** (any risk zone, Shared Front Door, data-structure/entity/boundary-contract/new-file change, or `> 2` cumulative files): return to Step 2 (`implementation_plan.md` + Approval Gate).
5. **Verification-Backed `[x]` & Immutable-ID Spec Sync (`PLAN-REQ-06`)**:
   - Require observed CLI build/lint/test output before `[x]`; non-automatable UI criteria require user confirmation + `(automated checks + user visual confirmation)` (else leave `[ ]` with verified sub-items noted).
   - On partial delivery, sync `PROJECT_MAP.md` for verified files and update spec notes leaving `[ ]` unchecked; update `RES-*` notes on `*-resolution.md`, or `REQ-*`/`NFR-*` notes on legacy specs without inventing checkboxes.
   - Never renumber `REQ-*`/`NFR-*`/`RES-*` IDs; assign next unused IDs; strikethrough removals (*Deprecated / Superseded*); use heading-based lookup ([plan-template.md](references/plan-template.md) §3) to preserve open questions, persist open Prototype Shortcuts, and append a Revision History row.
6. **Milestone Readiness Check (`RDY-REQ-08`, Only Once Source Code Exists) & Next Steps (`PLAN-REQ-08`)**: After close-out resolves, once `>= 1` source/app module exists (skip on pure doc Day-0 cycles), evaluate `plugins/flow-project-map/skills/flow-project-map/references/readiness-ledger.md` §7: if **either** `REF.slicesSincePass >= 4` (unsnoozed) **or** the close-out just checked the final `[ ]` in any active spec's `Now (Slice 1...` with unready `ReleaseBlocker`/`Failed` gates (unsnoozed), emit **1** combined Milestone Prompt Card via `ask_question` (`Start highest-priority sweep` / `Run Pit-Stop`, `Snooze`, or `Keep building`; **0 cards** on ordinary cycles or active snooze). Then end with:
   - **Next Steps**: Logical follow-up (`/flow-plan` next slice, `/flow-qa`, `/flow-refactor-audit` Mode 1, or `/flow-project-map` if unmapped).
   - **Session Hygiene**: *Stay warm for same-file tweaks, or `/compact` / fresh chat (`@<spec-path>`). Cache-safe routing (Turn-1 / next chat only; never mid-chat): Low/Med for Light Cycles, High/Orchestrator for Risk Zones, `/swarm` for 4+ parallel slices.*

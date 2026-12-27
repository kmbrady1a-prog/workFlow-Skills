# Requirements Specification: `flow-plan` (`/flow-plan`)

## 1. Problem Statement, Goals & Non-Goals

### Problem Statement
Built-in `/plan` is generic and unaware of iterative living outlines (`docs/specs/*-requirements.md`), Slice #0 (`Golden Skeleton`) project foundations, inline entity constraints, pre-code spec-to-plan alignment, or post-build cycle close-out. Conversely, full Spec Kit (`github/spec-kit`) waterfall pipelines introduce excessive ceremony (separate CLI tooling, `.specify/` directories, and multi-file artifacts such as `data-model.md`, `contracts/`, `quickstart.md`, and `tasks.md` per change) that slows down an iterative *"basic idea -> build 2–3 screens -> try & tweak -> repeat"* development workflow.

### Goals
- Deliver `/flow-plan` (`plugins/flow-plan/`, zero always-on rules) as the default iterative **"Plan & Build a Cycle"** workflow covering Slice #0 foundations, new vertical screen slices, and updates to existing features.
- Absorb Spec Kit's highest-value mechanics (vertical-slice focus, constrained-field propagation, conditional boundary contracts, pre-code alignment checks, justified prototype shortcuts, and verification-backed convergence) in a lightweight, zero-bloat form.
- Close the iterative loop cleanly at cycle end by syncing `docs/PROJECT_MAP.md` (when present) and offering a 1-click living-spec update and verified slice check-off (with a safe, verification-backed warm tweaking loop before locking changes).

### Explicit Non-Goals / Deferred Scope
- **No Spec Kit CLI or `.specify/` Engine**: Never require or install the `specify` CLI, `.specify/` directories, or extension-hook scripts.
- **No Multi-File Per-Change Ceremony**: Never generate separate `data-model.md`, `contracts/`, `quickstart.md`, or `tasks.md` files for each feature slice.
- **No 5-Command Idea Assessment**: Do not implement Spec Kit's 5-step `assess` workflow (`intake -> research -> define -> shape -> decide`).
- **No Optional Tests**: Never relax test requirements (Execution Floor Guard and Prove-It verification remain mandatory).
- **Housekeeping Stays in Built-In `/plan`**: Built-in `/plan` remains available for ad-hoc, non-feature housekeeping (dependency bumps, CI tweaks, folder cleanup).

---

## 2. Architecture Context, Recommended Stack & Visual Flows

### Tech Stack & Platform Context
- **Target Platform(s)**: Any workspace opened in Antigravity (Flutter/Dart, Android/Kotlin, Web/TypeScript, Python, Go, Rust, CLI, or Markdown/plugin repositories).
- **Stack / Integration Context**:
  - Native Antigravity plugin bundle at `plugins/flow-plan/` inside `Gemini-Skills`, deployed globally via `scripts/sync-plugins.ps1 -Direction PushToGlobal`.
  - Ships with **zero always-on rules** (`rules/AGENTS.md` omitted); reuses the existing global rules (`flow-project-map/rules/AGENTS.md`, `flow-research-resolve/rules/AGENTS.md`, `flow-spec-check/rules/AGENTS.md`, and `flow-refactor-audit/rules/AGENTS.md`).
  - Uses `skills/flow-plan/SKILL.md` paired with `skills/flow-plan/references/plan-template.md` for progressive disclosure (~~including a self-contained essential Slice #0 checklist so `/flow-plan` has zero workspace-relative path dependency on other plugins~~ *Superseded by `REL-REQ-11` in `docs/specs/flow-reliability-loop-requirements.md`: the `/flow-*` suite is installed as a set and `plan-template.md` §1 points to canonical `plugins/flow-refactor-audit/rules/day-0-greenfield.md`*).
  - **Upstream Schema Companion**: Living-spec optional primitives (`Key Entities & Rules`, prioritized `[ ]`/`[x]` vertical slices, `Quick Outline`, and `Hard Boundaries & Confirmation Gates`) are owned by [flow-discuss-design-requirements.md](file:///c:/Users/User1/Documents/DevProjects/Gemini-Skills/docs/specs/flow-discuss-design-requirements.md) (`REQ-16`..`REQ-21`); `/flow-plan` degrades gracefully on older specs containing only `REQ-*`/`NFR-*` bullets.

### System / Workflow Diagrams

```mermaid
flowchart TD
    Start(["/flow-plan Invoked"]) --> Orient["Step 1: 1-Hop Orient\n(Consult docs/PROJECT_MAP.md, GEMINI.md,\nliving *-requirements.md & *-resolution.md;\ndisambiguate multi-spec or bare call)"]
    Orient --> SpecCheck{"Living spec\nexists?"}
    SpecCheck -- "No" --> ZeroSpec["Proceed gracefully from\ndocs/PROJECT_MAP.md (if present)\n+ user prompt"]
    SpecCheck -- "Yes" --> NewRepo{"Brand-new repo\n(no prod feature code)\nmissing Slice #0 items?"}
    ZeroSpec --> NewRepo
    NewRepo -- "Yes" --> BundleS0["Auto-bundle remaining missing Slice #0\nitems as Phase 0 inside Slice 1 plan\n(recommend 1 anchor screen cap)"]
    NewRepo -- "No" --> DraftPlan
    BundleS0 --> DraftPlan["Step 2: Write implementation_plan.md\n(Alignment Check + entity constraints,\nconditional Boundary Contract,\n4-Point Check, firestore-rules pre-flight,\nPrototype Shortcut w/ Floor/Security lock)"]

    DraftPlan --> Gate{"ask_question:\nApprove or\nMore to discuss?\n(Artifact-Only exit_plan_mode\nor inline fallback)"}
    Gate -- "More to discuss" --> Pause["Quiet free-text pause\n(zero edits/commands;\nclean cancel or revise)"]
    Pause -- "Revise" --> DraftPlan
    Pause -- "Cancel" --> Cancelled(["Cancelled — zero workspace edits"])
    Gate -- "Approve" --> Build["Step 3: Thin-Slice Build & Prove\n(Phase 0 Green Checkpoint if bundled;\nExecution Floor Guard, Prove-It,\nfirestore-rules-author delegation)"]

    Build --> BuildState{"Build outcome?"}
    BuildState -- "Unresolvable red check" --> HaltRed(["Halt — report failing output & dirty files;\nskip sync; offer /flow-debug or Step 2"])
    BuildState -- "Plan-invalidating discovery" --> DraftPlan
    BuildState -- "User cancelled mid-build" --> HaltCancel(["Halt — summarize dirty vs. untouched;\nskip map & spec sync"])
    BuildState -- "Verified green\n(full or partial)" --> CloseOut["Step 4: Cycle Close-Out\n(Sync docs/PROJECT_MAP.md if present,\nsummarize shipped vs. outline/entities\n+ any active Prototype Shortcuts)"]

    CloseOut --> SyncCard{"ask_question 1-Click Close-Out:\nUpdate living spec & check [x]\n(or Capture Quick Outline if zero-spec) /\nKeep tweaking / Skip / Spec-Check Mode 2"}
    SyncCard -- "Keep tweaking first" --> TweakClassify{"Tweak scope?"}
    TweakClassify -- "Micro-tweak\n(<=2 touched files,\nno schema/contract/security)" --> MicroTweak["Apply under cycle Approve,\nre-run targeted verification,\n1-line reminder until user says done"]
    MicroTweak -- "User signals done" --> CloseOut
    TweakClassify -- "Structural / logic tweak\n(>2 files, new screen/entity,\ncontract, or firestore.rules)" --> DraftPlan
    SyncCard -- "Update living spec & check [x]\n(or Capture Quick Outline)" --> UpdateSpec["Verify code/test evidence (or user visual\nattestation for UI) first; update spec w/\nimmutable IDs + persist open shortcuts"]
    SyncCard -- "Run /flow-spec-check Mode 2" --> Mode2(["Hand off to /flow-spec-check Mode 2"])
    SyncCard -- "Skip spec update" --> NextBlock["Emit 2-3 line Next Steps\n& Session Hygiene block"]
    UpdateSpec --> NextBlock
    NextBlock --> Done(["Cycle complete"])
```

---

## 3. Functional Requirements

- **`PLAN-REQ-01` — Plugin Identity, Bundle Layout & Starter Prompts**
  - **Description**: Package `/flow-plan` as a standalone Antigravity plugin under `plugins/flow-plan/` following all `Gemini-Skills` manifest, icon, and documentation conventions (using `plugins/flow-discuss-design/` as the reference bundle layout and SVG tile style).
  - **Acceptance Criteria**:
    - `plugins/flow-plan/plugin.json` uses only supported top-level keys (`name`, `displayName`, `version`, `description`, `logo`, `suggestedPrompts`), with `"name": "flow-plan"`, `"displayName": "Flow Plan"`, `"version": "0.1.0"`, and `"logo": "assets/logo.svg"`.
    - `plugins/flow-plan/plugin.json` includes three `suggestedPrompts` covering:
      1. Bootstrapping Slice #0 and building the first anchor screen on a new project
      2. Planning and building the next slice from a living spec or outline
      3. Planning and building updates to existing features (from chat notes or `*-resolution.md`)
    - `plugins/flow-plan/assets/logo.svg` is a `128x128` SVG matching the suite's dark rounded-tile style (`>=10%` transparent margin around `[14..114]`, matching `plugins/flow-discuss-design/assets/logo.svg` conventions).
    - `plugins/flow-plan/README.md`, `plugins/flow-plan/skills/flow-plan/SKILL.md`, and `plugins/flow-plan/skills/flow-plan/references/plan-template.md` exist and follow the `plugins/flow-discuss-design/` layout structure.

- **`PLAN-REQ-02` — Step 1: 1-Hop Orientation, Empty/Multi-Spec Handling, Zero-Spec Start & Bundled Slice #0 Phase 0**
  - **Description**: Orient rapidly in any workspace without blocking when specs are absent, handle empty/multi-spec invocations unambiguously, and automatically establish Golden Skeleton (Slice #0) foundations on brand-new projects without touching populated brownfield repos.
  - **Acceptance Criteria**:
    - Consults `docs/PROJECT_MAP.md` (when present) and `GEMINI.md` first before broad directory scans, then loads the active living `docs/specs/*-requirements.md` and/or `docs/specs/*-resolution.md` (investigation specs from `/flow-research-resolve`) referenced or matching the task.
    - **Multi-Spec & Bare-Invocation Disambiguation**:
      - Matches candidate specs via `docs/PROJECT_MAP.md`'s Smart Doc Index first; if multiple specs plausibly match and none was named, asks the user which spec governs before drafting the plan.
      - On a bare `/flow-plan` invocation (no prompt): if a single living spec has an unchecked `[ ]` slice, proposes that next unchecked slice; if zero specs exist, multiple specs exist, or all slices are already `[x]`, asks the user what to build or update.
    - **Zero-Spec Graceful Continuation**: If no matching `docs/specs/` file exists yet, `/flow-plan` proceeds smoothly without blocking—planning from `docs/PROJECT_MAP.md` (when present) + the user's prompt, and offering optional **Quick Outline** (lightweight `docs/specs/<slug>-requirements.md` using `/flow-discuss-design` template) capture at close-out.
    - **Bundled Slice #0 Phase 0 (Self-Contained & Idempotent)**:
      - Triggers **only** on brand-new repositories with no existing production feature screens/modules (empty or initial scaffold—**never** auto-triggers on populated brownfield repos missing `docs/PROJECT_MAP.md` or UI overlays).
      - ~~Uses a self-contained essential Slice #0 checklist bundled inside `skills/flow-plan/references/plan-template.md` (maintaining parity with `slice-0-checklist.md` and `day-0-greenfield.md`: Git/`.gitignore` secret hygiene, strict compiler/linter baseline, layer layout, 1 passing smoke test, Environment & Backup Skeleton, Central Security Front Doors, `GEMINI.md` + `docs/PROJECT_MAP.md` scaffold, and—**only** when a UI framework/entrypoint is present—central theme/tokens, `DebugScreenId` [debug screen identifier overlay/const] + Settings toggle, and 3 shared UI primitives) with zero workspace-relative path dependency on `flow-project-map`.~~ *(Superseded by `REL-REQ-11` in `docs/specs/flow-reliability-loop-requirements.md`: canonical Slice #0 checklist items live once in `plugins/flow-refactor-audit/rules/day-0-greenfield.md`, `plan-template.md` §1 points to that rule, and the `/flow-*` suite is installed as a set.)*
      - Checks items individually so retries after interrupted/offline runs bundle **only** the remaining missing Slice #0 items, and recommends capping bundled Cycle 1 feature scope to **1 anchor screen** (deferring screens 2–3 to Cycle 2).

- **`PLAN-REQ-03` — Step 2: `implementation_plan.md`, Pre-Code Alignment Check, Boundary Contracts & Approval Gate**
  - **Description**: Produce an actionable, pre-verified `implementation_plan.md` artifact and pause for explicit user approval before any workspace modification.
  - **Acceptance Criteria**:
    - Writes `<appDataDir>/brain/<conversation-id>/implementation_plan.md` (`UserFacing: true`, `RequestFeedback: true`) containing:
      1. **Mini Spec-to-Plan Alignment Check**: Maps active-slice `REQ-*` / `NFR-*` items (or prompt goals) to ordered implementation steps; when the spec includes `Key Entities & Rules`, propagates field names, types, required/nullable flags, max lengths, enums, and state rules directly into affected steps (and degrades gracefully by mapping `REQ-*`/`NFR-*` directly on older specs lacking that section); explicitly highlights any contradiction between the user prompt / `*-resolution.md` and existing `Key Entities & Rules` so the user confirms precedence before coding; and flags any unrequested scope additions.
      2. **Inline Boundary Contract *(Conditional)***: Included **only** when the slice adds or modifies an external/public API, a shared-library/package interface, or a stateful webhook/payment/sync contract (skipping routine internal UI-to-backend CRUD already covered by the 4-Point Check), defining accepted inputs, outputs, error cases, and idempotency/retry/ordering/versioning expectations.
      3. **4-Point Foundation & Reuse Check**: Covers Front Doors (shared data/API entry points) & UI reuse, explicit state unions, concurrency/interruption safety, and evolution/security sync—plus an optional 1-line **Intentional Prototype Shortcut** (`Rule bent | Why needed now | Cleanup trigger`) when a rapid prototype shortcut is knowingly taken. **Hard Floor**: Execution Floor Guard (`flow-spec-check/rules/AGENTS.md`) and Security / Law 4 (`flow-refactor-audit/rules/AGENTS.md`) may **never** be bent via a Prototype Shortcut.
      4. **Ordered Thin-Slice File Changes, Pre-Flight & Sizing**: Sequenced by dependency (e.g., `shared core package -> app/UI`), runs a **Step 2 pre-flight check** whenever `firestore.rules` is in scope (blocking or splitting rules work prior to approval if the `firestore-rules-author` subagent is unavailable), and applies a soft cycle-size guardrail recommending a split or mid-cycle checkpoint if a cycle exceeds `~10–15` production files or bundles Phase 0 with `> 1` anchor screen.
    - Immediately calls `ask_question` (`"Do you approve this implementation plan?"` with neutral `["Approve", "More to discuss"]`, or plain-text fallback if unavailable), adhering strictly to `plugins/flow-research-resolve/rules/AGENTS.md`:
      - If read-only Plan Mode blocks `write_file`, uses an Artifact-Only `exit_plan_mode` hand-off (or an inline-chat plan fallback if both `write_file` and `exit_plan_mode` fail).
      - On `More to discuss`, enters a quiet free-text pause (zero edits/commands) supporting either plan revision or a clean cancel exit confirming zero workspace files were modified.

- **`PLAN-REQ-04` — Step 3: Thin-Slice Execution, Phase 0 Checkpoint, Error/Cancel Recovery & Security Delegation**
  - **Description**: Execute the approved plan in thin, verifiable increments while isolating Phase 0 failures, enforcing all floor/security rules, and handling non-happy-path interruptions cleanly.
  - **Acceptance Criteria**:
    - Begins workspace edits **only** after explicit `Approve` arrives in a subsequent turn.
    - When Phase 0 is bundled, enforces a **Phase 0 Green Checkpoint** (strict linter + 1 passing smoke test verified green before writing Slice 1 feature files).
    - Executes in thin vertical increments under `flow-spec-check/rules/AGENTS.md`: Execution Floor Guard (zero unapproved suppressions, skipped tests, weakened assertions, empty `catch` blocks, or `TODO` stubs), **Prove-It** (reproduce testable bugs with a failing test before fixing; require observed command output), and Stop-the-Line on red builds/tests.
    - Delegates all `firestore.rules` creation or edits to the `firestore-rules-author` specialist subagent; if runtime delegation fails or becomes unavailable, halts dependent edits, keeps the slice `[ ]` unchecked, and outputs exact manual handoff steps.
    - Reports exact observed command output for builds, linters/analyzers, and tests.
    - **Explicit Non-Happy-Path Exits**:
      1. *Unresolvable Red Check*: Halts edits, reports exact failing command output and modified files, skips Step 4 sync, and offers `/flow-debug`, plan revision (return to Step 2), or clean halt.
      2. *Plan-Invalidating Discovery*: Pauses edits and loops back to Step 2 with a revised `implementation_plan.md` + Approval Gate before continuing.
      3. *Mid-Build User Cancellation*: Stops immediately, summarizes dirty vs. untouched files, and skips `docs/PROJECT_MAP.md` and living-spec sync.

- **`PLAN-REQ-05` — Step 4: Iterative Cycle Close-Out & Tiered Warm Live-Tweak Loop**
  - **Description**: Close each verified build cycle by syncing structural map updates (when present), summarizing shipped vs. planned reality (including active shortcuts), and giving the user effortless 1-click control over living-spec sync and safe live tweaks.
  - **Acceptance Criteria**:
    - **Conditional `PROJECT_MAP.md` Sync**: When `docs/PROJECT_MAP.md` exists, syncs structural changes (and `GEMINI.md` only if workspace architectural **Golden Rules** changed) under the 4 anti-bloat guardrails from `plugins/flow-project-map/rules/AGENTS.md`: (1) structural changes only, (2) 1-line table rows, (3) current truth only (no history), (4) verified disk paths & line caps (`GEMINI.md <= ~120` lines, `docs/PROJECT_MAP.md <= ~200` lines). If `docs/PROJECT_MAP.md` does not exist yet, skips map sync and offers `/flow-project-map` in `Next Steps`.
    - Presents a concise **Shipped vs. Outline / Entities Summary** highlighting any live deviations, partial-slice status, and any active **Intentional Prototype Shortcuts** from Step 2.
    - Calls `ask_question` (or plain-text fallback if unavailable) with a 1-click Cycle Close-Out gate:
      1. When a living spec exists: `Update living spec & check off verified slice` *(or on zero-spec cycles, dynamically relabeled `Capture Quick Outline (docs/specs/<slug>-requirements.md)` drafted directly via `/flow-discuss-design` template)*
      2. `Keep tweaking first`
      3. `Skip spec update for now`
      4. `Run /flow-spec-check Mode 2`
    - **Tiered Warm Live-Tweak Loop (`Keep tweaking first`)**:
      - *Micro-tweaks* (`<= 2` already-touched slice files, zero schema/entity/boundary-contract/security changes): permitted under the cycle's existing `Approve`; must re-run targeted verification before close-out; while tweaking, avoids nagging `ask_question` on every turn—appends a 1-line text reminder instead and re-runs refreshed `PROJECT_MAP.md` + `Shipped vs. Outline` summary + 1-click Close-Out card when the user signals completion (`"looks good"`, `"done"`, `"wrap up"`, or moving on). *(Superseded in part by `REL-REQ-13` in `docs/specs/flow-reliability-loop-requirements.md`: outside an approved `/flow-plan` cycle, the Plan Approval Gate uses the single small & safe test; inside an approved `/flow-plan` cycle, in-cycle tweaks are limited to `<= 2` already-touched files, no risk zone, no Shared Front Door, and no data-structure change, with logic changes permitted within the cycle.)*
      - *Structural/logic tweaks* (new screens/entities, boundary contract edits, `firestore.rules`, or `> 2` files): escalate back to Step 2 (`implementation_plan.md` + Approval Gate).
    - **Partial-Slice Delivery**: When a subset of planned screens/items passes verification and the rest is deferred, syncs `docs/PROJECT_MAP.md` for verified shipped files and updates spec notes while leaving the slice `[ ]` unchecked with remaining criteria listed.
    - **Prototype Shortcut Persistence**: On living-spec sync, persists any still-open `Intentional Prototype Shortcut` cleanup triggers into the target spec's *Open Questions / Unconfirmed Assumptions / Pending Research* section (matched by heading regardless of section number; appended if absent) so they survive across chats.
    - After the 1-click Close-Out resolves (sync, skip, or Mode 2 handoff), emits the standardized 2–3 line `Next Steps` & Session Hygiene block (`PLAN-REQ-08`).

- **`PLAN-REQ-06` — Verification-Backed Checkboxes & Immutable-ID Spec Sync**
  - **Description**: Guarantee that living-spec updates and slice check-offs remain honest, evidence-backed, and traceable across both automatable and visual/device criteria.
  - **Acceptance Criteria**:
    - Treats `[x]` slice checkboxes strictly as unverified claims. Requires directly observed CLI build/lint/test output for all automatable criteria before checking `[x]`. For non-automatable visual/device UI criteria (e.g., physical rendering, gestures, live OAuth), permits `[x]` only after explicit user confirmation + inline annotation `(automated checks + user visual confirmation)` (recognized by `/flow-spec-check` Mode 2 per `SPEC-REQ-09`); otherwise leaves `[ ]` unchecked with verified automated sub-items noted.
    - Degrades gracefully on older living specs that lack `[ ]` slice checkboxes (updates `REQ-*`/`NFR-*` notes and Revision History without inventing unsolicited checkboxes).
    - Preserves all existing `REQ-*` / `NFR-*` IDs immutably whenever updating a living spec: never renumbers existing IDs, assigns next unused sequential IDs to additions, strikes through removed items with a *Deprecated / Superseded* note, preserves unresolved items in the target spec's *Open Questions / Unconfirmed Assumptions / Pending Research* section verbatim (matched by heading regardless of section number; appended if absent), and appends a dated entry to the target spec's *Revision History* section (matched by heading regardless of section number).

- **`PLAN-REQ-07` — Suite-Wide `/flow-plan` Handoff Alignment, Diagram Refresh & Sync Verification**
  - **Description**: Align exact verified suite files, Day-0 guidance, and diagrams so `/flow-plan` is the clear default planning/build entry point across `/flow-*`.
  - **Acceptance Criteria**:
    - Updates `/plan` handoff references (noting built-in `/plan` is reserved for ad-hoc non-feature housekeeping) in exact verified targets:
      - Root `README.md`
      - `plugins/flow-discuss-design/skills/flow-discuss-design/SKILL.md` and `plugins/flow-discuss-design/plugin.json`
      - `plugins/flow-spec-check/skills/flow-spec-check/SKILL.md` and `plugins/flow-spec-check/skills/flow-spec-check/references/report-templates.md`
      - `plugins/flow-research-resolve/skills/flow-research-resolve/SKILL.md` (Choice A) and `plugins/flow-research-resolve/rules/AGENTS.md` (1-line trigger-list update adding `/flow-plan` alongside `/plan`)
      - `plugins/flow-project-map/skills/flow-project-map/SKILL.md` and `plugins/flow-project-map/skills/flow-project-map/references/slice-0-checklist.md` (aligning with Phase 0 bundling)
      - `plugins/flow-refactor-audit/rules/day-0-greenfield.md` (aligning Day-0 wording with Phase 0 bundling inside Cycle 1; `flow-refactor-audit/SKILL.md` has no `/plan` handoff and is not modified for handoffs)
    - Updates `docs/flow-skills-modes-flowchart.svg` (and re-exports `docs/flow-skills-modes-flowchart.png`) to reflect the 9-skill suite and `/flow-plan` cycle loop.
    - Deploys and verifies plugin sync via `powershell -ExecutionPolicy Bypass -File .\scripts\sync-plugins.ps1 -Direction PushToGlobal`.

- **`PLAN-REQ-08` — Suite-Wide End-of-Session `Next Steps` & Session Hygiene Standard**
  - **Description**: Define and roll out a concise 2–3 line `Next Steps` closing block owned by `/flow-plan`'s suite standard (discoverable via `docs/PROJECT_MAP.md` Smart Doc Index) across all 9 `/flow-*` skills (`SKILL.md` only—zero always-on rule overhead) while preserving existing tailored hygiene nudges.
  - **Acceptance Criteria**:
    - Every `/flow-*` skill (`flow-project-map`, `flow-discuss-design`, `flow-spec-check`, `flow-research-resolve`, `flow-plan`, `flow-debug`, `flow-refactor-audit`, `flow-security-audit`, `flow-qa`) ends completed runs with a brief `Next Steps` block naming the logical follow-up `/flow-*` command(s) for the outcome (e.g., `/flow-discuss-design` -> `/flow-plan` or `/flow-spec-check` Mode 1; `/flow-spec-check` Mode 1 -> `/flow-plan`; `/flow-plan` close-out -> next slice, `/flow-qa`, or `/flow-refactor-audit` Mode 1 Lock-In; `/flow-security-audit` Mode 1 -> `/flow-plan`, Modes 2–3 -> `/flow-qa`; `/flow-qa` fails -> `/flow-debug`, all-pass -> audit/ship; `/flow-project-map` Modes 2–3 -> `/flow-discuss-design` or `/flow-plan`; `/flow-refactor-audit` -> `/flow-qa` or `/flow-project-map` Health Check; `/flow-debug` / `/flow-research-resolve` Choice B -> verify/continue).
    - Preserves and harmonizes existing session-hygiene/compaction nudges already present in `flow-debug`, `flow-discuss-design`, `flow-research-resolve`, and `flow-refactor-audit` (no duplicate closing blocks).
    - Includes a 1-line Session Hygiene tip tailored to the outcome (stay warm on the current model for direct follow-up tweaks in the same files vs. `/compact keep <key artifacts/decisions>` or starting a fresh chat referencing `@<saved-doc>`). For next-chat/Turn-1 runs, every skill evaluates the actual next step via the single shared rubric in `plugins/flow-plan/skills/flow-plan/references/model-routing.md` and emits **one** concrete model + thinking-level recommendation with a 1-line reason (honoring an optional `Model Lineup:` root-instruction override or cross-agent install-prompt remapping; never dumping the full table or switching models mid-chat).
    - Lives exclusively inside each skill's `SKILL.md` (zero additions to `rules/AGENTS.md` for `Next Steps`; only `PLAN-REQ-07`'s 1-line `/flow-plan` trigger-list addition touches `flow-research-resolve/rules/AGENTS.md`).

- **`PLAN-REQ-09` — Step 2 Riskiest Step, Early Warning Signal & Spec Hard-Boundary Preservation**
  - **Description**: Strengthen `/flow-plan`'s Step 2 `implementation_plan.md` pre-code verification with two lightweight 1-line checks inside existing sections, degrading gracefully on older specs and trivial slices.
  - **Acceptance Criteria**:
    - **Spec Hard-Boundary Preservation**: When the governing spec includes a `Hard Boundaries & Confirmation Gates` section (`REQ-20`), `## 1. Mini Spec-to-Plan Alignment Check` inside `implementation_plan.md` includes a concise 1-line **`Boundaries Preserved`** check confirming the plan violates none of the spec's `Never` limits or `Never without my yes` confirmation triggers (degrading gracefully / omitted cleanly on older specs lacking that subsection).
    - **Riskiest Step & Early Warning Signal**: `## Review Focus` inside `implementation_plan.md` includes a concise 1-line **`Riskiest Step & Early Signal`** entry naming the single step most likely to go wrong and the concrete early check/signal that catches it (permitting `None — <reason>` for trivial slices).
    - **Zero-Spec Quick Outline Parity**: The Step 4 zero-spec `Quick Outline Template` in `references/plan-template.md` stays aligned with `flow-discuss-design`'s `Hard Boundaries & Confirmation Gates` (included when relevant).

- **`PLAN-REQ-10` — Single-Cycle Auto-Batching of Consecutive Small Slices** *(Implemented & verified in `86bb158` via `validate-suite.ps1 -CheckGlobalParity` + `save-guard.sh`; threshold raised to `<= ~15` prod files in `v1.9`)*
  - **Description**: Prevent tiny-slice churn when an active spec contains multiple small unchecked slices that fit cleanly into a single `/flow-plan` cycle, reducing repeated planning, close-out, and checkpoint overhead without relaxing safety floors.
  - **Acceptance Criteria**:
    - **Auto-Batching Threshold (`<= ~15` prod files, no Phase 0)**: When an active living spec has multiple consecutive, cohesive unchecked `[ ]` slices whose combined estimated scope stays within `<= ~15` production files (and Phase 0 is not bundled), `/flow-plan` proposes them bundled into **one** `implementation_plan.md` (listing all bundled slice headers and `REQ-*` IDs) so the user can confirm or trim the bundle at the standard `Approve` / `More to discuss` gate with **zero** extra pre-plan `ask_question` card.
    - **Mixed-Risk & Size Tiering**: If all bundled slices stay `<= ~10` production files and qualify as straightforward (no Phase 0, no Risk Zone, no new DB schema/migration or external/shared boundary contract), the bundled cycle runs in **Light Cycle** mode (`PLAN-REQ-11`); if combined scope is `~11–15` production files or any bundled slice hits a Risk Zone, DB schema/migration, or external/shared boundary contract, the bundle still runs as **1 unsplit Standard Cycle** (with full Step 2 sections and embedded Mode 3 Risk-Zone Auto-Review) rather than forcing tiny separate cycles.
    - **Header Harmonization**: Updates Step 2's `"One Thing at a Time"` header note so it recommends one cohesive cycle or bug per fresh chat (explicitly permitting batched cohesive slices up to `~15` prod files or user-approved small-tail folds) rather than discouraging bundling.
    - **Single Close-Out & Counter Accounting**: A batched cycle produces **1** Change Table, **1** working checkpoint commit (citing all shipped slices and `REQ-*` IDs), **1** `docs/FLOW_STATUS.md` `slicesSincePass` increment, and checks off `[x]` for all verified bundled slices in one living-spec sync (partial delivery checks off only verified slices and leaves unfinished ones `[ ]`).

- **`PLAN-REQ-11` — Compact Light Cycle Mode, Zero-Spec Checkpoint Default & Escalation Guardrail** *(Implemented & verified in `86bb158` via `validate-suite.ps1 -CheckGlobalParity` + `save-guard.sh`)*
  - **Description**: Add a streamlined **Light Cycle** tier inside `/flow-plan` sitting between Tier 0 (`Small & safe`, `<= 2` files with zero logic/state changes) and Tier 2 (`Standard Cycle`) so straightforward single-cycle changes avoid disproportionate documentation and close-out ceremony while preserving every execution safety floor.
  - **Acceptance Criteria**:
    - **Light Cycle Eligibility**: Triggers automatically when estimated scope is a **straightforward single-cycle fit**: `<= ~10` production files, **no Phase 0**, **no `reliability-loop.md` § Risk zones** path/keyword match, **no new DB schema/migration**, and **no new external/shared boundary contract**. Any cycle failing these checks uses **Standard Cycle** (and still recommends splitting only past `~10–15` prod files or Phase 0 + `> 1` anchor screen).
    - **Compact `implementation_plan.md` Template**: Stored in `plugins/flow-plan/skills/flow-plan/references/plan-template.md` (~15–25 lines), containing: **Goal & Scope** (source, active slice(s), snapshot/save-guard note, bucket ① check if non-empty), **Ordered Steps & Files** (ordering logic/data acceptance tests before code per `tests-red`), **Verification Commands**, and a concise **1–2 line Reuse, State & Risk Check** (confirming reused Front Doors/UI, error/empty states, zero Risk Zones, and preserved spec Hard Boundaries when present—satisfying `flow-research-resolve/rules/AGENTS.md` §2 without full 5-section template boilerplate).
    - **Streamlined Step 4 Close-Out & Zero-Spec Default**: Presents a compact **Change Table** plus a **1-line `Done means` pass summary** (expanding into full item-by-item lines only if any check failed, deviated, or has an active Prototype Shortcut), followed by the 1-click Close-Out Gate. On **zero-spec Light Cycles**, Option 1 defaults to **`Save working checkpoint`** (leaving `docs/specs/` untouched; Quick Outline capture is opt-in only rather than the default Option 1). Non-structural Light Cycles skip `docs/PROJECT_MAP.md` edits.
    - **Unchanged Safety Floors & Automatic Mid-Build Escalation**: Light Cycle NEVER skips explicit `Approve`, `BeforeSnapshot`, Execution Floor Guard, `tests-red` for logic/data REQs, or the local save guard. If planning or Step 3 execution discovers a Risk Zone match, a new DB schema/external boundary contract, or scope growing past `~10–15` production files, `/flow-plan` pauses and upgrades cleanly to a **Standard Cycle** (`implementation_plan.md` + Approval Gate).
    - **Zero Always-On Rule Overhead (`PLAN-NFR-01`)**: Lives exclusively in on-demand `plugins/flow-plan/` (`SKILL.md`, `references/plan-template.md`) plus an optional 1–2 line pointer under `reliability-loop.md` § Small & safe linking Tier 0 (`Small & safe`) to Tier 1 (`/flow-plan` Light Cycle)—adding zero lines to always-on `rules/AGENTS.md`.

- **`PLAN-REQ-12` — Small-Tail Slice Fold Prompt**
  - **Description**: Catch tiny leftover follow-up slices that were not automatically batched by `PLAN-REQ-10` and give the user a 1-click option to fold them into the current cycle before writing `implementation_plan.md`.
  - **Acceptance Criteria**:
    - When the immediately following unchecked `[ ]` slice was *not* auto-batched (for example, loosely coupled slices or combining slightly nudges past `~15` to `~16–18` production files) **and** has only `<= 2–3` items (or `<= ~3–4` estimated production files) **and** folding it in does not break Phase 0's `1`-anchor-screen (`SCR-001`) cap, `/flow-plan` prompts once via `ask_question` before writing `implementation_plan.md`: **`Fold Slice N+1 into this plan`** vs. **`Keep Slice N+1 for the next cycle`**.
    - If folded, uses Standard Cycle whenever combined scope exceeds `~10` production files or hits a Risk Zone, DB schema/migration, or external/shared boundary contract, and follows single-close-out accounting (`PLAN-REQ-10`).
    - Emits no prompt when the slice was already auto-batched, breaks Phase 0's `1`-anchor-screen cap, or is larger than `<= 2–3` items / `<= ~3–4` prod files.

---

## 4. Non-Functional & Engineering Best-Practice Requirements

- **`PLAN-NFR-01` — Zero Always-On Rules (Cache & Quota Protection)**: `plugins/flow-plan/` MUST NOT ship an always-on `rules/AGENTS.md` file; it relies exclusively on existing global rules (`flow-project-map`, `flow-research-resolve`, `flow-spec-check`, `flow-refactor-audit`) to avoid adding per-turn prefix token overhead.
- **`PLAN-NFR-02` — Strict Read-Only Before Explicit `Approve`**: Zero workspace source files, config files, tests, or `docs/specs/` files may be created, modified, or deleted before explicit `Approve` (except `implementation_plan.md` inside `<appDataDir>/brain/<conversation-id>/`). Post-build micro-tweaks in Step 4 (`PLAN-REQ-05`) operate under the cycle's existing `Approve` strictly within the `<= 2` touched-files / non-structural boundary.
- **`PLAN-NFR-03` — Progressive Context Disclosure**: Keep `skills/flow-plan/SKILL.md` concise (`<= ~150–200` lines covering workflow steps, gates, and guardrails) and place multi-section `implementation_plan.md`, Slice #0, Boundary Contract, and Close-Out templates exclusively inside `skills/flow-plan/references/plan-template.md`.
- **`PLAN-NFR-04` — Stack-Agnostic & Zero External Dependencies**: Operate across any language, framework, or OS supported by Antigravity using native Antigravity tools only, requiring no external CLIs, MCP servers, or workspace-relative paths to other plugins.

---

## 5. Domain Knowledge, External Data Sources & References

- **Selectively Adapted Spec-Driven Development Sources**:
  - **GitHub Spec Kit (`github/spec-kit`)** (`https://github.com/github/spec-kit`, MIT License): Source of the selectively adapted lightweight practices—prioritized vertical slices (`spec-template.md`), constrained-field propagation from entity definitions into implementation tasks (`tasks.md` / `analyze.md`), boundary-only contract thinking (`docs/how-to/contract-driven-development.md`), pre-code cross-artifact consistency checking (`analyze.md`), Complexity Tracking for justified rule exceptions (`plan-template.md`), verification-backed convergence treating `[x]` checkboxes as unverified claims (`converge.md`), and living-spec evolution (`docs/how-to/evolving-specs.md`).
  - **Video Reference — "Spec-Driven Development with Spec Kit Explained"** (`https://www.youtube.com/watch?v=Bfbe3BH0fa8`): Informed the explicit non-goal boundaries against spec drift, over-specification, and excessive ceremony on iterative screen-by-screen workflows.

---

## 6. Decision Rationale Log

| Decision Area | Chosen Approach | Rejected Alternative(s) & Trade-Offs | Rationale |
| :--- | :--- | :--- | :--- |
| **Suite Architecture** | **Dedicated zero-rule `/flow-plan` skill** + 1-line `/flow-plan` trigger-list update in `flow-research-resolve/rules/AGENTS.md` | Always-on rule tweaks only (rejected: insufficient multi-step cycle structure within always-on token budget); zero-always-on `trigger: model_decision` rule augmenting built-in `/plan` (rejected: implicit model-decision loading is non-deterministic across bare prompts and cannot provide explicit slash-command starter prompts or 1-click Cycle Close-Out workflows, though `/flow-plan` carries the small trade-off of choosing `/flow-plan` vs. `/plan`); separate `/flow-architect` blueprint skill (rejected: too much upfront waterfall ceremony) | Gives deterministic, zero-always-on-overhead iterative cycle support while keeping built-in `/plan` clean for ad-hoc housekeeping. |
| **Skill & Command Name** | `/flow-plan` (`plugins/flow-plan/`) | `/flow-build`, `/flow-slice`, `/flow-cycle` (rejected: less intuitive as the primary default planning-to-build command) | Clearly signals the `/flow-*` upgrade for generic `/plan` in feature work. |
| **Brand-New Repo Slice #0** | Bundle remaining missing Slice #0 items as **Phase 0** inside Cycle 1 with a mandatory **Phase 0 Green Checkpoint** and 1-anchor-screen cap | Standalone separate Cycle 0 (note: `slice-0-checklist.md` already includes `SCR-001`, so standalone Slice #0 is not strictly empty, but keeping a separate setup workflow forces a manual transition before normal slice cycling); unsegmented Phase 0 + 2–3 screens in one pass (rejected: wide failure blast radius) | Preserves one unified Cycle 1 workflow while isolating toolchain/scaffolding errors at the Phase 0 Green Checkpoint before feature code begins. |
| **Zero-Spec Entry Behavior** | Proceed smoothly without blocking; dynamically offer Quick Outline capture at close-out | Blocking upfront to force `/flow-discuss-design` first (rejected: adds friction on quick feature tweaks) | Respects iterative momentum while still making spec capture effortless afterward. |
| **Cycle Close-Out vs. `/flow-spec-check` Mode 2** | Lightweight single-slice close-out check-off inside `/flow-plan` + Option 4 handoff to `/flow-spec-check` Mode 2 for full audits | Delegating every cycle close-out exclusively to `/flow-spec-check` Mode 2 (rejected: full multi-REQ drift + Floor Guard report generation adds unnecessary latency after a small 1-slice tweak) | Clear division of labor: `/flow-plan` handles fast single-slice sync & warm micro-tweaks; `/flow-spec-check` Mode 2 handles thorough multi-requirement drift & Execution Floor audits. |
| **Warm Live-Tweak Loop** | 1-click close-out card with tiered `Keep tweaking first` loop (micro-tweaks re-verified before deferred sync; structural tweaks escalate to Step 2) | Auto-editing specs silently (rejected: unwanted churn); unguarded warm loop skipping re-verification (rejected: compromises `[x]` honesty and Approval Gate) | Keeps rapid UI iteration effortless without sacrificing verification honesty or map/spec accuracy. |
| **Repo Spec Organization** | 1-spec-per-plugin SSOT (`flow-plan-requirements.md` + companion immutable-ID revisions in `flow-discuss-design`, `flow-spec-check`, `flow-project-map`, and `flow-research-resolve` specs, with `PROJECT_MAP.md` routing suite-wide `Next Steps` edits here) | Single umbrella upgrade spec (rejected: splits plugin specs across two files and breaks `PROJECT_MAP.md` triggers) | Preserves clean 1-to-1 traceability between each plugin and its spec while keeping cross-suite `Next Steps` discoverable. |
| **Excluded Spec Kit Ceremony** | Inline `Key Entities & Rules`, conditional external/shared-boundary contracts, mandatory tests | `.specify/` CLI, separate `data-model.md`/`contracts/`/`tasks.md`, 5-step `assess`, optional tests (rejected: heavy waterfall bureaucracy and weakens Floor Guard) | Captures Spec Kit's engineering safety nets without slowing down screen-by-screen iteration. |
| **Pre-Code Risk & Boundary Checks** | 1-line `Boundaries Preserved` inside `## 1. Alignment Check` + 1-line `Riskiest Step & Early Signal` inside `## Review Focus` (`PLAN-REQ-09`) | Standalone top-level risk section in `implementation_plan.md` (rejected: unnecessary heading bloat); omitting spec boundary checks in `/flow-plan` (rejected: weakens enforcement of `REQ-20` `Never` limits) | Surfaces the highest-risk failure point early and enforces design-time `Never` boundaries with minimal template weight and clean legacy-spec fallback. |
| **3-Tier Sizing Ladder, Auto-Batching & Light Cycle** | 3-tier ladder: Tier 0 `Small & safe` (`<= 2` files, no logic/state) -> Tier 1 `Light Cycle` (`<= ~10` prod files, no Phase 0, no Risk Zone, no new schema/external contract) -> Tier 2 `Standard Cycle`; auto-batch consecutive small slices up to `~10` files (`PLAN-REQ-10`, `PLAN-REQ-11`) | Widening `Small & safe` to bypass the Plan Gate on logic changes (rejected: weakens pre-code review and increases regression risk); tighter `<= 5`-file Light Cycle cap (rejected: leaves 6–10 file straightforward work in heavy ceremony); adding a separate pre-plan `ask_question` card before batching (rejected: adds extra click overhead when the `Approve` gate already lets the user trim scope); forcing Quick Outline spec capture on zero-spec Light Cycles (rejected: creates unnecessary `docs/specs/` clutter for minor changes) | Eliminates tiny-slice churn and heavy template/spec overhead on straightforward changes while preserving `Approve`, `BeforeSnapshot`, `tests-red`, save guard, and full Risk-Zone protections with zero always-on token bloat. |

---

## 7. Open Questions, Unconfirmed Assumptions & Pending Research

### Open Questions
- None

### Unconfirmed Assumptions
- None

### Pending Research
- None

---

## 8. Revision History

| Date | Version | Summary |
| :--- | :--- | :--- |
| 2026-12-14 | `v1.0` | Initial specification created via `/flow-discuss-design`. |
| 2026-12-14 | `v1.1` | Added `PLAN-REQ-08` (Suite-Wide End-of-Session `Next Steps` & Session Hygiene Standard across all 9 `/flow-*` skills) and linked it in `PLAN-REQ-05`. |
| 2026-12-14 | `v1.2` | Applied all `/flow-spec-check` Mode 1 Goldfish revisions (`SC-01`..`SC-16`): bundled self-contained Slice #0 checklist + Phase 0 triggers & Green Checkpoint, added Step 3 error/re-plan/cancel exits, segmented tiered warm-tweak loop w/ re-verification & settlement trigger, added `firestore-rules-author` Step 2 pre-flight & failure recovery, added empty/multi-spec/partial-slice/zero-spec & legacy-spec fallbacks, locked Execution Floor/Security against Prototype Shortcuts w/ Section 7 persistence, narrowed Boundary Contracts, added TRIZ visual-attestation `[x]` rule, corrected `PLAN-REQ-07` exact file targets & `.svg`/`.png` refresh criterion, harmonized `PLAN-REQ-08` hygiene nudges, added inline glosses & sizing bounds, and expanded Section 6 alternatives rationale. |
| 2026-12-14 | `v1.3` | Applied `/flow-refactor-audit` Mode 1 Lock-In hardening (`REF-005`): switched `PLAN-REQ-05` & `PLAN-REQ-06` spec sync targets from hardcoded Section 7/8 numbers to heading-based lookup (*Open Questions / Unconfirmed Assumptions / Pending Research* and *Revision History*, regardless of section number) matching `SPEC-REQ-08`. |
| 2026-12-15 | `v1.4` | Added `PLAN-REQ-09` (1-line `Boundaries Preserved` in Step 2 Alignment Check + 1-line `Riskiest Step & Early Signal` in `## Review Focus` + Quick Outline alignment) linked to `flow-discuss-design` `REQ-20`. |
| 2026-12-17 | `v1.5` | Added superseded notes on self-contained Slice #0 (`L29`, `PLAN-REQ-02`) and old micro-tweak framing (`PLAN-REQ-05`), superseded by `REL-REQ-11` (suite installed as a set; canonical Slice #0 in `day-0-greenfield.md`) and `REL-REQ-13` (single small & safe gate rule + updated in-cycle tweak limits) in `docs/specs/flow-reliability-loop-requirements.md`. All existing `PLAN-REQ-*`/`PLAN-NFR-*` IDs preserved unchanged. |
| 2026-12-17 | `v1.6` | Added `PLAN-REQ-10` (Single-Cycle Auto-Batching of consecutive small slices up to `~10` prod files, 1 close-out & `FLOW_STATUS.md` increment) and `PLAN-REQ-11` (Compact Light Cycle mode, zero-spec `Save working checkpoint` default, automatic escalation on Risk Zones/schema/contracts/`> ~10–15` files, zero always-on rule additions) via `/flow-discuss-design`. |
| 2026-12-17 | `v1.7` | Shipped `PLAN-REQ-10` and `PLAN-REQ-11` in `plugins/flow-plan/` (`SKILL.md`, `references/plan-template.md`) and Tier 0->1 pointer in `plugins/flow-spec-check/rules/reliability-loop.md` via `/flow-plan` (commit `86bb158`); verified `validate-suite.ps1 -CheckGlobalParity` and `save-guard.sh`. |
| 2026-12-24 | `v1.8` | Updated `PLAN-REQ-08` (immutable ID preserved) to replace static Session Hygiene model legends across all 9 `/flow-*` skills with dynamic single-pick model + thinking-level routing backed by `plugins/flow-plan/skills/flow-plan/references/model-routing.md` (with optional `Model Lineup:` override and Universal Install Prompt Question #3). |
| 2026-12-26 | `v1.9` | Updated `PLAN-REQ-10` (immutable ID preserved) to raise auto-batching threshold from `<= ~10` to `<= ~15` prod files (Light Cycle `<= ~10` straightforward; Standard Cycle `~11–15` or Risk Zone/schema/contract) and added `PLAN-REQ-12` (Small-Tail Slice Fold Prompt before `implementation_plan.md`). |

---
name: flow-refactor-audit
description: >-
  Use when auditing code health after prototyping a feature, running periodic
  codebase maintenance, or evaluating architectural, state, concurrency, and data
  quality (/flow-refactor-audit)
---

# Flow Refactor & Health Audit (`/flow-refactor-audit`)

Run a systematic, multi-lens health audit and safe refactoring workflow across any codebase—preserving interactive prototyping speed while preventing structural decay, hidden state bugs, and duplicated plumbing.

---

## Mandatory Safeguards (Non-Negotiable)

1. **Read-Only Assessment (Steps 0–2)**: NEVER create, edit, or delete code, configs, scripts, CI, or rules before scope selection and plan approval—write only `<appDataDir>/brain/<conversation-id>/refactor_audit_report.md` (and `docs/FLOW_STATUS.md` / `docs/audit-history.md` on `Audit Report Only` completion).
2. **Evidence Before Recommendations**: Every `REF-xxx` MUST cite verified `file:///...#Lxx-Lyy` lines, classify honestly (`Confirmed Defect` | `Probable Risk` | `Improvement Opportunity`; oversized file alone = *Opportunity*), and rate **Priority (`P0`–`P3`)**, **Effort (`S`/`M`/`L`)**, and **Regression Risk (`Low`/`Medium`/`High`)** separately.
3. **No Speculative Rewrites & Behavior Preservation**: Never recommend style-only rewrites. Answer *"What existing behavior could this break, and how will we verify it hasn't?"* and add **characterization tests** first whenever critical behavior lacks coverage.
4. **Decision Memory (`docs/audit-history.md`)**: Read `<workspace>/docs/audit-history.md` if present; respect accepted trade-offs under *Previously Accepted Trade-Offs* unless newly broken or worsened.
5. **Install Check**: Confirm the 4 always-on suite rules (*Project Map*, *Plan Gate*, *Floor Guard*, *Front Doors*) are loaded in your instructions and referenced conditional topic rules exist; if any are missing, pause, warn of a partial `SKILL.md`-only install, and offer full setup via https://kmbrady1a-prog.github.io/workFlow-Skills/install.html.

---

## Step 0: Stack, Database, Registry & Mode Discovery ("Universal Core + Stack Overlays")

1. **Inspect Workspace Registries & History**: Read `docs/PROJECT_MAP.md` (`SCR-001`+), `GEMINI.md` (**Screen ID Lookup Table** + **Shared Capabilities Registry**), `docs/audit-history.md`, and legacy `DEBUG_SCREEN_ID_MAP.csv` (if present).
2. **Load Layer 1 (Universal Core) + Layer 2 (Stack Overlays)**:
   - **Always read [universal-core-lenses.md](references/universal-core-lenses.md)** first (**17 lenses**, any language, SQL/NoSQL/Local Files).
   - Inspect manifests (`pubspec.yaml`, `package.json`, `pyproject.toml`, `requirements.txt`, `*.csproj`/`*.sln`, `Cargo.toml`, `go.mod`, `firebase.json`, `firestore.rules`, `supabase/`, `prisma/`, `dataconnect/`, SQL migrations) for language, storage, and build/lint/test commands.
   - Auto-load overlays: **Flutter/Dart/Android/Wear OS** (`pubspec.yaml`, `android/`) → [flutter-android-lenses.md](references/flutter-android-lenses.md); **Web/React/JS/TS/Firebase/Firestore** (`package.json`, `firebase.json`, `firestore.rules`) → [web-firestore-lenses.md](references/web-firestore-lenses.md).
   - **Multi-Package Workspaces**: Scan shared core packages alongside consuming apps and sequence fixes `shared_core -> apps`.
3. **Determine Audit Mode** (from prompt, or `ask_question` if ambiguous; Turn-1 tip: High effort for Mode 3, `/swarm` for 4+ parallel modules, never mid-chat):
   - **Mode 1 — Module Lock-In** *(5-min hardening)*: Single just-prototyped feature, `SCR-xxx` screen, or uncommitted/latest diff + immediate dependencies.
   - **Mode 2 — Pit-Stop Audit** *(every ~4–5 features or pivot)*: Files across last ~5–15 commits + shared front doors, state controllers, security/data boundaries.
   - **Mode 3 — Deep Overhaul Audit**: Exhaustive sweep across all screens, state, shared capabilities, repositories, backend functions, schemas/rules, and release config.

---

## Step 1: Baseline Diagnostics & Parallel 4-Specialist Read-Only Scan

1. **Baseline Diagnostics**: Check `git status --short` (plus recent commits in Pit-Stop), scan source files `>400` LOC (skipping `node_modules`, `.dart_tool`, `build`, `dist`), and run static analyzer/linter + fast baseline tests.
2. **Scan with Specialist Lenses** (pass **only each specialist's `StartLine`–`EndLine` (or section heading)** in [universal-core-lenses.md](references/universal-core-lenses.md) + matching active overlay slice for the subagent to read directly via `read_file`—do not copy-paste rubric prose into subagent prompts. Scale subagents: **Mode 3 / broad Mode 2** = 4 parallel read-only `research` subagents; **focused Mode 2** with `<=5` single-layer files = 2 subagents (`inherit` A+C, `flash` B+D); **1–3 file Mode 1** = direct or 1 subagent. Record failed/timed-out subagents under **Skipped / Incomplete Lenses**, or halt if all fail):
   - **Specialist A** *(Lenses 1, 2, 11-UI, 12 — `Model: "inherit"`)*: Micro UI state, UX, accessibility & concurrency (`universal-core-lenses.md` § Specialist A).
   - **Specialist B** *(Lenses 4, 7, 8, 13, 17 — `Model: "flash"`, unless all-frontier requested)*: Shared Front Doors, barrel-file logic checks, brownfield **Scoped Ratchet** boundary checks, architecture drift & business rules (`universal-core-lenses.md` § Specialist B).
   - **Specialist C** *(Lenses 3, 5, 9, 11-DB — `Model: "inherit"`)*: Data integrity, schema evolution, multi-layer security & resilience (`universal-core-lenses.md` § Specialist C).
   - **Specialist D** *(Lenses 6, 10, 14, 15, 16 — `Model: "flash"`, unless all-frontier requested)*: Regression safety, observability, dependencies & ops/AX (`universal-core-lenses.md` § Specialist D). For map freshness, run the project's mechanical map check and quote its output (hand-check `docs/PROJECT_MAP.md` + `docs/maps/*.md` only if no check exists per `plugins/flow-project-map/skills/flow-project-map/references/mechanical-checks.md`, and flag missing checks).

---

## Step 2: Plain-English Audit Report & User Scope Selection

1. Read [audit-report-template.md](references/audit-report-template.md) and write `<appDataDir>/brain/<conversation-id>/refactor_audit_report.md` (`UserFacing: true`, `RequestFeedback: false`).
   - Translate technical issues into plain-English real-world impact (*what breaks for a user, corrupts data, opens a security hole, or spikes a Firebase/API bill*).
   - If the project lacks a `GEMINI.md` **Shared Capabilities Registry** or **Screen ID Lookup Table**, propose creating one cleanly in Phase 2.
2. Call `ask_question` with clear scope options:
   - `(Recommended) Plan Full Phased Refactor (Phase 1: Characterization Tests & P0/P1 Fixes -> Phase 2: Shared Front Doors, State Unions & Structural Cleanup)`
   - `Plan P0 & P1 Stabilization Only (Critical & High-priority defects/security risks only)`
   - `Audit Report Only (Record any accepted deferrals in docs/audit-history.md — make zero code changes, then close with End-of-Run Next Steps below)`
   - `More to discuss` *(per `"More to discuss"` Pause in `plugins/flow-research-resolve/rules/AGENTS.md`, then return to scope selection or exit)*

---

## Step 3: Phased Plan Approval & Pre-Flight Git Restore Point

If the user opts to proceed with fixes:
1. Follow `plugins/flow-research-resolve/rules/AGENTS.md` (4-Point Check, Present & Wait gate, `"More to discuss"` Pause, Read-Only Plan Mode): write `implementation_plan.md` ordered by dependency (`shared_core -> app`; `Phase 1: Characterization Tests & Surgical P0/P1 Fixes` -> `Phase 2: Shared Capabilities, Explicit State Unions & Modular Splits`), detailing **Verification Cases**, **Migration/Rollback Steps**, and destructive/schema confirmations, then wait for explicit `Approve`.
2. **Post-Approval Git Restore Point**: **Only after** `Approve` and before editing source files, check Git status per affected repo and create `git tag -a pre-refactor-YYYYMMDD -m "Restore point before flow-refactor-audit execution"` (`-HHMM`/`-2` on same-day collisions); warn/confirm first if dirty or non-Git, and never push unless asked. `pre-*` tags are preserved alongside `reliability-loop.md` § Checkpoint recipe.
3. **Firestore Security Rule Mandate**: Whenever `firestore.rules` must be created or modified, strictly delegate rules authoring to the `firestore-rules-author` specialist subagent; if `firestore-rules-author` is unavailable in the environment, stop and report the blocked `firestore.rules` changes rather than editing directly.

---

## Step 4: Test-Gated Execution, Registry Sync & `docs/audit-history.md` Update

1. Execute one sub-phase at a time; run characterization tests *before* splitting fragile modules.
2. End each sub-phase with a green gate (0 static analyzer/linter issues + passing tests) before advancing, or halt with rollback guidance to the restore tag. Between major phases (`Phase 1` → `Phase 2`), suggest `/compact keep pre-refactor tag, Phase 1 verified files, and Phase 2 plan steps` or a fresh chat pointing at `implementation_plan.md`.
3. Sync `docs/PROJECT_MAP.md`, `GEMINI.md` (and legacy `DEBUG_SCREEN_ID_MAP.csv` if present) for added/split/updated modules, and log date, mode, `pre-refactor-YYYYMMDD`, resolved `REF-xxx`, and accepted/deferred items in `<workspace>/docs/audit-history.md`.
4. **Readiness Stamp (Modes 2–3, incl. `Audit Report Only`)**: Follow `plugins/flow-project-map/skills/flow-project-map/references/readiness-stamp.md` to record `REF` in `docs/FLOW_STATUS.md` (`0` open P0/P1 on clean scope -> reset `slicesSincePass` & clear `pit-stop` snooze; open P0/P1 incl. `Audit Report Only` -> `Failed`).

---

## End-of-Run `Next Steps` & Session Hygiene (`PLAN-REQ-08`)

End every completed run (both `Audit Report Only` and Step 4 execution) with this concise 2–3 line block:
- **Next Steps**: *After execution* -> run **`/flow-qa`** to verify end-to-end behavior, or **`/flow-project-map`** (*Mode 3: Health Check*) if files/modules moved; *Audit Report Only* -> revisit deferred items in `docs/audit-history.md` or run **`/flow-plan`** when ready.
- **Session Hygiene**: *Stay warm on the current model for immediate follow-up fixes in the same files, or `/compact keep pre-refactor tag, verified files, and remaining items` / fresh chat: evaluate the next step (incl. `/swarm` if 4+ independent modules remain) via `plugins/flow-plan/skills/flow-plan/references/model-routing.md` and emit **one** concrete next-chat model + thinking-level pick with a 1-line reason (never switch models mid-chat).*

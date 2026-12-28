---
name: flow-project-map
description: >-
  Use when initializing a new project workspace, onboarding onto an unmapped
  repository, or auditing stale paths and screen/module registries in project
  documentation (/flow-project-map)
---

# Flow Project Map (`/flow-project-map`)

Establish and maintain a compact **2-file Project Context Kit** (`GEMINI.md` + `docs/PROJECT_MAP.md`) so independent chats orient quickly without blind searches or rereading unrelated specs.

---

## Step 0: Workspace Precondition

Check `<user_information>` for an active workspace: if none, stop and ask the user to open one; otherwise proceed to **Step 1**.

- **Install Check**: Verify 4 always-on rules (*Project Map*, *Plan Gate*, *Floor Guard*, *Front Doors*) + topic rules. If Skills-Only, proceed without nagging; else pause, note gaps, and offer consent-gated setup (no edits without approval): https://github.com/jigcrafted/workflow-skills#readme

---

## Step 1: Detect Operating Mode

Inspect the workspace root (`GEMINI.md`, `docs/PROJECT_MAP.md`, and directory contents) and route to the matching mode:

1. **Mode 3 — Health Check / Prune (Audit)**:
   - User asks for a health check, audit, prune, refresh, cleanup, to-do/backlog update (`docs/BACKLOG.md`), or readiness check (*"what's left before release?"*, `docs/FLOW_STATUS.md`) — **or** both `GEMINI.md` and `docs/PROJECT_MAP.md` already exist and need verification.
2. **Mode 1 — New Project Scaffold**:
   - Workspace is empty or freshly initialized (no substantive source code or specs yet) and lacks the Context Kit.
3. **Mode 2 — Existing Project One-Time Scan**:
   - Workspace contains existing source code and/or documentation (`docs/`, `README.md`, etc.), and is missing `docs/PROJECT_MAP.md` (or `GEMINI.md` lacks routing rules).

*(If ambiguous when files exist, briefly confirm Health Check vs. fresh scan.)*

---

## Mode 1: New Project Scaffold

1. Read [gemini-template.md](references/gemini-template.md) and [project-map-template.md](references/project-map-template.md).
2. Detect **UI app** vs. **non-UI** (`pubspec.yaml`, `package.json`, `AndroidManifest.xml`, etc., or ask 1 quick question if empty).
3. Ask (only if unknown) for a 1–2 sentence summary and tech stack.
4. Create `GEMINI.md` (non-destructively merging if one already exists) and `docs/PROJECT_MAP.md` (creating `docs/` automatically):
   - Keep **Section 1: UI Screens & Sub-Views (`SCR-001` Standard)** for UI apps; omit Section 1 completely for non-UI projects.
5. Load `plugins/flow-refactor-audit/rules/day-0-greenfield.md` for canonical Slice #0 items (omit UI-only items for non-UI projects) and [slice-0-checklist.md](references/slice-0-checklist.md) for stack-specific notes; delegate map-freshness and boundary checks ([mechanical-checks.md](references/mechanical-checks.md)) to `/flow-plan` Phase 0 inside Cycle 1.
6. Link `GEMINI.md` and `docs/PROJECT_MAP.md`, note that the global rule keeps the map updated on structural changes, and end with `Next Steps` & Session Hygiene.

---

## Mode 2: Existing Project One-Time Scan

Pay the discovery token cost **once** so future independent task conversations don't have to:

1. **Read templates first**: Read [gemini-template.md](references/gemini-template.md) and [project-map-template.md](references/project-map-template.md).
2. **Quiet read-only scan of the codebase and docs**:
   - Check existing `GEMINI.md`, `README.md`, package/build manifests (`package.json`, `pubspec.yaml`, `pyproject.toml`, `build.gradle*`, etc.), and `docs/` (`docs/specs/*.md`, architecture docs).
   - Detect whether the project has a **UI** or is **non-UI**.
   - **If UI app**: Identify top-level screens/pages/routes, their primary UI file, associated logic/state/service files, **screen-owned sub-views** (cards, modals, dialogs, bottom sheets), and any **shared multi-screen components**.
   - Identify **Shared "Front-Door" Modules** (auth, database/API clients, navigation/router, theme/design system, shared utilities).
   - Catalog key docs and `docs/specs/*.md` with 1-line summaries and `"Read ONLY When..."` triggers (**Living Spec Policy — `MAP-REQ-08`**: evolve one living spec per area with immutable IDs + Revision History; use Smart Doc Index instead of per-tweak specs).
3. **Standardize Screen IDs (`SCR-001`+)**:
   - Assign sequential `SCR-001`+ IDs to top-level screens (preserving user-requested legacy debug codes alongside if needed); list screen-owned sub-views under their parent (`Sub-Views`), child IDs (`SCR-006.1`) only for complex standalone modals, and shared multi-screen components once in Section 2.
4. **Verify Paths & Segment**: Confirm every path exists case-exactly on disk; segment maps > `~200` lines into `docs/maps/<domain>.md` sub-maps (`<= 200` lines each).
5. **Write / Merge**:
   - **`GEMINI.md`**: Preserve existing user rules—append only the `Low-Token Search Discipline & Project Map` block (~100–120 lines target), or generate from starter template if absent.
   - **`docs/PROJECT_MAP.md`**: Write 1-line table rows, <= ~200 lines total.
6. **Confirm, Gap Scan & Guided Upgrade**: Summarize mapped items (screens, shared modules, specs, any `GEMINI.md` merge) with clickable links; check on-demand `~/.gemini/flow-lessons.md` by detected stack if present. Run a read-only Gap Scan across Suite, Safety, Verification, and Tracking (suppressing `upgrade-skip` tiers in `docs/FLOW_STATUS.md`); **only** when `gaps > 0`, load [brownfield-upgrade.md](references/brownfield-upgrade.md) for the interactive 3-tier upgrade (zero unapproved config edits), then end with `Next Steps` & Session Hygiene below.

---

## Mode 3: Health Check / Prune (Audit)

Keep existing maps accurate, lean, and ghost-free without touching source code or specs:

1. **Safety Guardrail (`MAP-NFR-03`)**: Never delete or modify application source files or spec documents during Health Check—only inspect them and update `docs/PROJECT_MAP.md`, `docs/BACKLOG.md`, and `docs/FLOW_STATUS.md` (`GEMINI.md` only if out-of-budget or stale). Pure readiness queries (*"what's left before release?"*) evaluate live staleness strictly read-only in memory (`git status --porcelain` stays clean unless seeding/healing missing or malformed `docs/FLOW_STATUS.md`).
2. **Run Map Check & Save-Guard Audit**:
   - Run the repo's configured mechanical map check ([mechanical-checks.md](references/mechanical-checks.md) §1) and **quote its output**; fall back to a manual path check (fixing/removing dead paths, current truth only) and offer §1 recipes only if no check exists.
   - When Git exists, verify local save guard (`scripts/save-guard.sh`, `scripts/check-cheat.sh`, + `# >>> flow save-guard >>>` in active hook/lefthook, executable) per `reliability-loop.md` § Save guard; if missing (e.g., re-clone or older repo), flag it and offer non-destructive upgrade via [save-guard-templates.md](references/save-guard-templates.md) (Plan Gate before editing existing guards).
3. **Drift, Gap, Barrel & Spec-Graveyard Detection (`MAP-REQ-08`)**:
   - Scan broad source roots (`src/`, `lib/`, `app/`), shared service folders, and `docs/` (`docs/specs/*.md`) for newly added structural files missing from `docs/PROJECT_MAP.md` (plus orphaned sub-maps in `docs/maps/`), and spot-check ignored `index.*`/`types.*` files to ensure business logic isn't hiding behind barrel exemptions.
   - Ensure UI screens follow the `SCR-001` standard and parent-owned sub-views are grouped cleanly under their parent screen.
   - Check `docs/specs/` for retired/superseded specs (recommend moving to `docs/specs/archive/`) and check active `docs/lessons.md`, `docs/audit-history.md`, and `~/.gemini/flow-lessons.md` for stale candidates (`fixRef` removed, superseded decision, resolved `REF-`, or `> 20` active entries); move user-confirmed items via append-first sibling archival (`*-archive.md`) per `plugins/flow-spec-check/skills/flow-spec-check/references/release-and-recovery.md` § Lesson card.
   - Regenerate `docs/BACKLOG.md` ([backlog-template.md](references/backlog-template.md)) and evaluate readiness ([readiness-ledger.md](references/readiness-ledger.md)): seed/heal `docs/FLOW_STATUS.md`, register it in `docs/PROJECT_MAP.md`, and stamp `MAP` Mode 3 clean (`openBlockers = 0` when map + save guard pass; else `Failed`). Run the read-only Gap Scan; **only** when unsnoozed `gaps > 0`, load [brownfield-upgrade.md](references/brownfield-upgrade.md) for the 3-tier upgrade.
4. **Size Budget & Always-On Audit**:
   - Keep `GEMINI.md <= ~120` lines (<= ~6 KB; move tables to `docs/PROJECT_MAP.md`), `docs/PROJECT_MAP.md` and each sub-map `<= ~200` lines, 1-line rows, current truth only.
   - Remind user to run `/context` and `/usage` to audit always-on rules and idle MCP tool schemas.
   - Verify the 4 always-on rules (*Project Map*, *Plan Gate*, *Floor Guard*, *Front Doors*) and 7 conditional topic rules are active; flag missing rules with a pointer to `docs/install.html` / `docs/install.js`.
5. **Report Summary**: Quote the map-check output and summarize fixed paths, newly mapped items, trimmed lines, save-guard status, `docs/BACKLOG.md` refresh, plain-language readiness table (`Ready` / `Needs re-check` / `Never run` / `Blocked`), and clickable links, then close below.

---

## End-of-Run `Next Steps` & Session Hygiene (`PLAN-REQ-08`)

End every completed Mode 1, Mode 2, or Mode 3 run with this concise 2–3 line block:
- **Next Steps**: *Mode 1* -> run **`/flow-discuss-design`** (Quick Outline or Deep Spec) or **`/flow-plan`** (auto-bundles remaining Slice #0 items as Phase 0); *Modes 2–3* -> run **`/flow-discuss-design`** for new features or **`/flow-plan`** to build the next slice.
- **Session Hygiene**: *Start `/flow-discuss-design` or `/flow-plan` in a fresh chat now that `GEMINI.md` and `docs/PROJECT_MAP.md` carry your routing context: evaluate the mapped scope via `plugins/flow-plan/skills/flow-plan/references/model-routing.md` and emit **one** concrete next-chat model + thinking-level pick with a 1-line reason (never switch models mid-chat).*

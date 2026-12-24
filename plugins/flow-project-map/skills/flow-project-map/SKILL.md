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

- **Install Check**: Confirm the 4 always-on suite rules (*Project Map*, *Plan Gate*, *Floor Guard*, *Front Doors*) are loaded in your instructions and referenced conditional topic rules exist; if any are missing, pause, warn of a partial `SKILL.md`-only install, and offer full setup via https://kmbrady1a-prog.github.io/workFlow-Skills/install.html.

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
   - Assign sequential hyphenated IDs (`SCR-001`, `SCR-002`, …) to top-level screens (normalizing ad-hoc legacy numbering unless the user explicitly asks to keep specific live debug codes, in which case record both cleanly).
   - List screen-owned cards/popups under their parent's `Sub-Views` column (e.g., `Rest Card (lib/.../rest_card.dart)`); use child IDs (`SCR-006.1`) only for complex standalone modals.
   - List shared dialogs/cards used on multiple screens **once** under Section 2 (**Shared "Front-Door" Modules & Components**).
4. **Verify every file path**: Confirm that every file path written into `docs/PROJECT_MAP.md` exists case-exactly on disk. If the map exceeds `~200` lines on large repos, segment domain tables into `docs/maps/<domain>.md` sub-maps (`<= 200` lines each) linked from `docs/PROJECT_MAP.md`.
5. **Write / Non-Destructively Merge**:
   - **`GEMINI.md`**: If `GEMINI.md` already exists, **never overwrite or delete existing user rules**—merge/append only the `Low-Token Search Discipline & Project Map` block (and Screen ID note if UI) while keeping total file size concise (~100–120 lines target). If none exists, generate from the full starter template.
   - **`docs/PROJECT_MAP.md`**: Write using 1-line table rows, keeping total length <= ~200 lines.
6. **Confirm & Offer Non-Destructive Guardrails**: Summarize mapped items (screens, shared modules, specs, any `GEMINI.md` merge) with clickable links; offer Map Freshness + brownfield **Scoped Ratchet** boundary checks from [mechanical-checks.md](references/mechanical-checks.md) without overwriting linter/CI configs (per `plugins/flow-research-resolve/rules/AGENTS.md` before editing configs/tests), then end with `Next Steps` & Session Hygiene below.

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
   - Check `docs/specs/` for retired, superseded, or duplicate per-tweak spec files; recommend moving retired/superseded specs to `docs/specs/archive/` and prune or update stale Smart Doc Index rows cleanly.
   - Regenerate `docs/BACKLOG.md` using [backlog-template.md](references/backlog-template.md) (including top `## Readiness Summary` above `①`–`⑥` and `SEC` Failed/stale in `①`; omitting done items), and evaluate readiness per [readiness-ledger.md](references/readiness-ledger.md): conservatively seed/heal `docs/FLOW_STATUS.md` if missing/malformed, register it on-demand in `docs/PROJECT_MAP.md`, and stamp `MAP` Mode 3 clean (`openBlockers = 0` when map + save guard pass; else `Failed`).
4. **Size Budget & Always-On Audit**:
   - Check line and byte counts: `GEMINI.md` <= ~120 lines (flag oversized `GEMINI.md` > ~120 lines or > ~6 KB carrying screen/module tables that belong on-demand in `docs/PROJECT_MAP.md`); `docs/PROJECT_MAP.md` (and each linked sub-map) <= ~200 lines.
   - Collapse verbose descriptions into crisp 1-line rows, remove duplicate entries, and strip any appended changelog/history prose.
   - Remind user to run `/context` and `/usage` (CLI) to audit always-on rules and idle raw MCP tool schemas (toggle unused MCPs off between chats).
   - Verify the 4 always-on suite rules (*Project Map*, *Plan Gate*, *Floor Guard*, *Front Doors*) and 7 conditional topic rules are active in the user's harness; flag any missing rules as a partial `SKILL.md`-only install with a pointer to `docs/install.html` / `docs/install.js`.
5. **Report Summary**: Quote the map-check output and summarize fixed paths, newly mapped items, trimmed lines, save-guard status, `docs/BACKLOG.md` refresh, plain-language readiness table (`Ready` / `Needs re-check` / `Never run` / `Blocked`), and clickable links, then close below.

---

## End-of-Run `Next Steps` & Session Hygiene (`PLAN-REQ-08`)

End every completed Mode 1, Mode 2, or Mode 3 run with this concise 2–3 line block:
- **Next Steps**: *Mode 1* -> run **`/flow-discuss-design`** (Quick Outline or Deep Spec) or **`/flow-plan`** (auto-bundles remaining Slice #0 items as Phase 0); *Modes 2–3* -> run **`/flow-discuss-design`** for new features or **`/flow-plan`** to build the next slice.
- **Session Hygiene**: *Start `/flow-discuss-design` or `/flow-plan` in a fresh chat now that `GEMINI.md` and `docs/PROJECT_MAP.md` carry your routing context: evaluate the mapped scope via `plugins/flow-plan/skills/flow-plan/references/model-routing.md` and emit **one** concrete next-chat model + thinking-level pick with a 1-line reason (never switch models mid-chat).*

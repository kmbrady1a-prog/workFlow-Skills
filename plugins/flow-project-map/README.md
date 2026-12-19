# Flow Project Map (`/flow-project-map`)

An Antigravity plugin for **low-token project continuity and code/doc routing** across independent task conversations. It pairs an always-on global rule with a `/flow-project-map` skill to keep a lean 2-file Context Kit (`GEMINI.md` + `docs/PROJECT_MAP.md`) accurate in every new or existing project—without external tools or MCP servers.

## Key Capabilities

- **Automatic Global Detection & Routing Rule (`rules/AGENTS.md`)**: Automatically notices workspaces missing `GEMINI.md` or `docs/PROJECT_MAP.md`, enforces *"check `PROJECT_MAP.md` before broad searches or reading unrelated specs"*, runs the repo's map-freshness check when present, and flags ghost paths rather than guessing.
- **Standardized 2-File Context Kit (Plus Sub-Map Segmentation)**:
  - `GEMINI.md` (workspace root, ~100–120 lines max): Project overview, tech stack, architectural Golden Rules, and Search Discipline.
  - `docs/PROJECT_MAP.md` (~200 lines max; or root router linking `docs/maps/<domain>.md` sub-maps `<= 200` lines each for large repos): Compact 1-line routing tables for UI Screens/Sub-Views, Shared "Front-Door" Modules, and the Smart Doc Index.
- **Universal `SCR-001` Standard & Parent-Owned Sub-Views**: Standardizes top-level screen IDs (`SCR-001`, `SCR-002`, …) across UI apps while listing screen-owned cards/modals under their parent row (keeping minor cards visually uncluttered) and shared components once. Non-UI repos cleanly omit the Screen ID table.
- **Smart Doc Index (`"Read ONLY When..."`) & Living Spec Policy (`MAP-REQ-08`)**: Prevents agents from reading unrelated specs in `docs/specs/` by tagging every doc with an explicit task trigger, favors evolving one living spec per area in place (immutable IDs + Revision History), archives retired specs to `docs/specs/archive/`, and prunes stale rows during Health Check.
- **Continuous Auto-Updates & Mechanical Guardrails (`references/mechanical-checks.md`)**: Automatically updates the map *only* on structural changes using 1-line rows, current truth only, case-exact disk paths, and hard line caps. Provides on-demand recipes for deterministic Map Freshness checks (`watchedDirs` + `ignorePatterns`, wired into `test`/`lint`), Mechanical Front-Door Boundary rules (native linters + unit-test fallback + brownfield **Scoped Ratchet**), and the local save guard (`scripts/save-guard.sh` + POSIX diff-only `scripts/check-cheat.sh`).
- **Three Operating Modes**: New Project Scaffold (delegating check creation to Slice #0 / `/flow-plan` Phase 0), Existing Project One-Time Scan (non-destructive `GEMINI.md` merge + Plan-Gated guardrail offers), and Health Check / Prune audit (running configured map checks first, verifying save guard, refreshing generated `docs/BACKLOG.md`, and spot-checking barrels).

## Usage

Open any project workspace in Antigravity and invoke `/flow-project-map` or use one of the starter prompts:

1. *Initialize `GEMINI.md` and `docs/PROJECT_MAP.md` for this brand-new project*
2. *Scan this existing project and build its `GEMINI.md` and `docs/PROJECT_MAP.md`*
3. *Run a Health Check / Prune audit on `docs/PROJECT_MAP.md`*

## Repository Structure

```text
flow-project-map/
├── plugin.json                                     # Antigravity plugin manifest
├── README.md                                       # Plugin overview
├── assets/logo.svg                                 # Plugin icon
├── rules/
│   └── AGENTS.md                                   # Always-on global detection, routing & update rule
└── skills/
    └── flow-project-map/
        ├── SKILL.md                                # 3-mode setup & audit workflow
        └── references/
            ├── backlog-template.md                   # Generated-only docs/BACKLOG.md template (buckets ①–⑥)
            ├── gemini-template.md                  # GEMINI.md starter & non-destructive merge block
            ├── mechanical-checks.md                # On-demand map-freshness, Front-Door, cheat-scan & save-guard recipes
            ├── project-map-template.md             # docs/PROJECT_MAP.md routing table template
            └── slice-0-checklist.md                # Stack-specific Slice #0 how-to notes (links day-0-greenfield.md)
```

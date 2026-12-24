# Flow Plan (`/flow-plan`)

An Antigravity plugin for the default iterative **"Plan & Build a Cycle"** workflow—spanning brand-new **Slice #0** foundations, new vertical screen slices, and updates to existing features.

`flow-plan` ships with **zero rules** (`rules/` omitted), relying on the suite's shared rules (`plugins/flow-research-resolve/rules/AGENTS.md`, `plugins/flow-refactor-audit/rules/day-0-greenfield.md`, `plugins/flow-spec-check/rules/AGENTS.md`, `plugins/flow-spec-check/rules/reliability-loop.md`, and `flow-project-map`). Built-in `/plan` remains available for ad-hoc, non-feature housekeeping (dependency bumps, CI tweaks, folder cleanup).

## Key Capabilities

1. **1-Hop Orientation, Map Pre-Flight & Automatic Phase 0 Bundling**: Consults `docs/PROJECT_MAP.md` (running configured map checks or fast case-exact path verification first, halting/reconciling drift or gracefully continuing when unmapped) and `GEMINI.md`, disambiguates multi-spec or bare calls, degrades gracefully on zero-spec workspaces, and auto-bundles missing canonical **Slice #0** items (`plugins/flow-refactor-audit/rules/day-0-greenfield.md`) as **Phase 0** on brand-new repos (recommending a 1-anchor-screen cap on Cycle 1).
2. **Pre-Code Alignment, Conditional Contracts & Approval Gate**: Maps `REQ-*`/`NFR-*` and inline `Key Entities & Rules` constraints into `implementation_plan.md` (with a 1-line `Boundaries Preserved` check when specs include `Hard Boundaries & Confirmation Gates`), adds inline **Boundary Contracts** only for external/shared/stateful boundaries, enforces the neutral Plan Approval Gate and 4-Point Check (`plugins/flow-research-resolve/rules/AGENTS.md`) plus **`## Review Focus`** (`1–5` domain/input edge cases + `Riskiest Step & Early Signal`), and pre-flights `firestore-rules-author`.
3. **Thin-Slice Build & Phase 0 Green Checkpoint**: Enforces a green strict linter + mechanical Front-Door boundary check (`N/A` if unsupported) + map-freshness check + smoke test checkpoint before Slice 1 feature files, upholds Execution Floor Guard and **Prove-It** verification, updates compaction-proof `[ ]`/`[/]`/`[x]`/`[~]` step checkboxes post-`Approve`, delegates `firestore.rules` strictly to `firestore-rules-author`, and handles red checks, plan-invalidating discoveries, or mid-build cancellations cleanly.
4. **Cycle Close-Out, Warm Tweak Loop & Honest Spec Sync**: Conditionally syncs `docs/PROJECT_MAP.md` (plus boundary allowlists when registering new Front Doors, segmenting `docs/maps/<domain>.md` if `> 200` lines, and re-running the repo's map check), summarizes shipped vs. planned reality (including active shortcuts), offers 1-click living-spec sync (or Quick Outline capture on zero-spec runs), supports a tiered **Warm Live-Tweak Loop**, and requires verified CLI or user visual attestation before checking `[x]` slices with immutable IDs.

## Usage

Open any project workspace and invoke `/flow-plan` or choose a starter prompt:

1. *Bootstrap Slice #0 and build the first anchor screen for this new project*
2. *Plan and build the next vertical slice from our living spec or outline*
3. *Plan and build updates to an existing feature from my notes or resolution spec*

## Repository Structure

```text
flow-plan/
├── plugin.json                                     # Antigravity plugin manifest (zero always-on rules)
├── README.md                                       # Plugin overview
├── assets/logo.svg                                 # Plugin icon
└── skills/
    └── flow-plan/
        ├── SKILL.md                                # Core 4-step iterative cycle instructions
        └── references/
            ├── plan-light-template.md              # Compact Light Cycle template (<= ~10 prod files, zero Risk Zones)
            ├── plan-template.md                    # Slice #0 stack reminders, plan, contract & close-out templates
            └── model-routing.md                    # Dynamic next-chat model & thinking-level routing table
```

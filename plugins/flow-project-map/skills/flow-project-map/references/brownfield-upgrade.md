# Brownfield Mid-Flight Upgrade Playbook (`flow-project-map`)

> **Strictly On-Demand (`MEM-REQ-08`)**: Load **only** when `/flow-project-map` Mode 2 or Mode 3 Gap Scan finds `gaps > 0` (excluding tiers already snoozed in `docs/FLOW_STATUS.md`). Never add upgrade tracking rows or sections to consumer `docs/PROJECT_MAP.md`.

---

## 1. Read-Only Gap Scan Matrix

Before proposing any edit, present a compact 1-line-per-check Gap Report covering missing or drifted items (`Ready` | `Missing` | `Drifted` | `N/A`) across four layers:
- **Suite**: 4 always-on rules + 7 conditional topic rules active, local `git`/`node` availability.
- **Safety (`Tier 1`)**: Git repository, `.gitignore`, `scripts/save-guard.sh` + `scripts/check-cheat.sh`, and active pre-commit hook (`# >>> flow save-guard >>>` markers).
- **Verification (`Tier 1` / `Tier 2`)**: Context Kit (`GEMINI.md`, `docs/PROJECT_MAP.md`), mechanical map-freshness check, test/lint runner, and brownfield **Scoped Ratchet** Front-Door boundary rule.
- **Tracking (`Tier 1` / `Tier 3`)**: `docs/FLOW_STATUS.md`, `docs/BACKLOG.md`, and living specs (`docs/specs/*-requirements.md`).

Check `docs/FLOW_STATUS.md` `## Waivers & Milestone Snooze` first: suppress any tier with an active `Kind = upgrade-skip` row (`brownfield-tier-1`, `brownfield-tier-2`, or `brownfield-tier-3`) so subsequent runs never nag.

---

## 2. Interactive 3-Tier Walkthrough

Walk the user through **only** the tiers that have unsnoozed gaps, asking explicit approval per tier via `ask_question` (`["Apply Tier N", "Skip & don't ask again", "Cancel"]`; plain-text fallback):

### Tier 1 — Safe Zero-Code Quick Wins (Docs & Append-Only Hooks)
Touches **zero** application source files or existing linter/build configs:
1. Create or non-destructively merge the Context Kit (`GEMINI.md` <= ~120 lines + `docs/PROJECT_MAP.md` <= ~200 lines).
2. Seed `docs/FLOW_STATUS.md` (conservative brownfield seeding per [readiness-ledger.md](readiness-ledger.md)) and generate `docs/BACKLOG.md` ([backlog-template.md](backlog-template.md)).
3. Install `scripts/save-guard.sh` + `scripts/check-cheat.sh` and **append** (never overwrite) the idempotent `# >>> flow save-guard >>>` / `# <<< flow save-guard <<<` block to the active hook manager per [save-guard-templates.md](save-guard-templates.md).

### Tier 2 — Plan-Gated Brownfield-Safe Guardrails
Requires the Plan Approval Gate (`plugins/flow-research-resolve/rules/AGENTS.md`) before editing any config or test file:
1. Add the stack-appropriate mechanical map-freshness check from [mechanical-checks.md](mechanical-checks.md) §1.
2. Add a **Scoped Ratchet** Front-Door boundary check ([mechanical-checks.md](mechanical-checks.md) §2) that enforces boundary rules **only** on newly added or modified files (via legacy ignore/ratchet list) so existing brownfield code never breaks the build on Day 1.

### Tier 3 — Optional Workflow Handoffs (No Edits in This Step)
Offer clean pointers without mutating code:
- **`/flow-discuss-design`**: Import legacy `.md` docs or rough notes into a living spec (`docs/specs/<slug>-requirements.md`).
- **`/flow-refactor-audit`**: Run a Mode 1 or Mode 2 architectural cleanup sweep once safety rails are in place.

---

## 3. Snooze, Decline, Cancel, Partial Failure & Unsnooze Contract

- **Persisting Skipped Tiers (`upgrade-skip`)**: When the user chooses **`Skip & don't ask again`** on Tier 1, 2, or 3, record a row in `docs/FLOW_STATUS.md` `## Waivers & Milestone Snooze`:
  - `Gate / Trigger`: `brownfield-tier-1` | `brownfield-tier-2` | `brownfield-tier-3`
  - `Kind`: `upgrade-skip`
  - `Reason`: concise 1-line reason (`<= 200` chars)
  - `Release Tag` / `Snoozed At Slice` / `Snoozed Until`: `—` / `—` / `manual`
- **Tier 1 Decline Consent**: If the user declines Tier 1 and `docs/FLOW_STATUS.md` does not exist yet, ask explicit consent before creating a minimal `docs/FLOW_STATUS.md` solely to record `brownfield-tier-1` (`upgrade-skip`). If declined, write zero files.
- **Mid-Flow Cancellation**: If the user cancels mid-walkthrough, keep already-completed tiers intact and leave unreached tiers unsnoozed.
- **Fail-Fast Partial Failure**: If any step within a tier fails (e.g., hook permissions or missing tool), halt immediately and report the exact succeeded vs. failed file paths for safe retry.
- **Unsnooze / Re-Run**: Users can re-enable any skipped tier at any time by asking `/flow-project-map` to re-run that tier (e.g., *"re-run brownfield Tier 2"*) or deleting its `upgrade-skip` row in `docs/FLOW_STATUS.md`.

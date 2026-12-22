---
trigger: model_decision
description: "Apply at Approve, Apply fix, small-and-safe/risk-zone checks, checkpoints, tests-red, change table, or cheat scan."
---

# Reliability Loop (`flow-spec-check`)

Canonical `/flow-*` safety recipes. Skills cite headings (`Follow reliability-loop.md § <Name>.`).

## Small & safe
Skip the Plan Gate **only** for read-only work, rerunning checks, already-approved edits within active skill limits (`/flow-debug` `<= 2`-file non-Front-Door/non-risk-zone fix, `/flow-plan` in-cycle tweaks), or **small & safe** edits: `<= 2` files, no risk zone, no Shared Front Door, no data-structure change, and no logic/state change (what the app computes, saves, or allows). Stop and present a plan immediately if an edit outgrows small & safe mid-flow.
*(Beyond small & safe: straightforward `<= ~10`-prod-file logic/state changes w/o Phase 0, Risk Zone, or new schema/external contract use `/flow-plan` **Light Cycle**, keeping `Approve`, `BeforeSnapshot`, `tests-red`, & save guard.)*

## Risk zones
Matched by **path**, **diff keywords**, or `GEMINI.md`:
- **Paths**: auth/login/sessions; security rules (`firestore.rules`, storage); payments/billing; DB schema/migrations; secrets, `.env*`, deploy config; deleting user data; outbound email/SMS/notifications.
- **Diff Keywords (security/data-destructive context only — ignore UI list-item `delete`, CSS/design `token`, drag-and-drop `drop`, or chat-session text)**: `deleteUserAccount`, `removeUser`, SQL `DROP TABLE`/`DROP COLUMN`, account/record bulk deletion, `sendEmail`, `sendSMS`, `stripe`, `charge`, `webhook`, auth/JWT/API `auth`/`session`/`token`/`secret`, `migrate`, `allow read`, `allow write`.
When matched, auto-run embedded `/flow-spec-check` Mode 3 before close-out options on `inherit` or stronger tier (diff + contract + matching `/flow-security-audit` attacker checklist; no builder reasoning).

## Checkpoint recipe
- **States**: `BeforeSnapshot -> Building -> Red/Green -> Held -> WorkingSave -> SpecUpdated`, plus `Reverted` and `GuardFailed`. Never mark `[x]` in `Held` or `GuardFailed`; name the failing check.
- **Before snapshot** (`refs/flow/before/<skill>-<YYYYMMDD-HHMM>`): Take on **first** `Approve`/`Apply fix` click (reuse later; silent on small & safe if Git exists). Keep last 10; prune on working save. Recipe (no hooks; index untouched): temp `GIT_INDEX_FILE` -> `git read-tree HEAD` (if commits) -> `git add -A` (skip/name `>50 MB`) -> `tree=$(git write-tree)` -> unset/delete temp index -> `commit=$(git commit-tree $tree -p HEAD -m "flow before-snapshot")` -> `git update-ref refs/flow/before/<id> $commit`.
- **Ignored files**: Back up edited ignored files (e.g. `.env`) to `.git/flow-backup/<id>/` before editing.
- **No-Git fallback**: Note in 2–3 plain lines that undo covers agent edits only + declinable Git setup line.
- **Working checkpoint**: Offer at close-out **only** when green, zero open `Valid + Actionable` findings, and no non-ignored secret file (`.env*`, `*.pem`, keys). On click: sync map -> build -> stage change-table files only -> commit citing slice + REQ IDs (save guard runs) -> prune >10 snapshots -> mark `[x]` **only** after commit succeeds. Never auto-commit/push. On fail, return to Building (`GuardFailed` -> `Red`).
- **Audits**: Retain visible `pre-*` restore tags in history files.

## Change table
Show a plain-language table diffed against `refs/flow/before/<id>` (untracked included) at `/flow-plan` and `/flow-debug` close-outs (`File | What changed | Risk level`), highlighting the riskiest change. Commit **only** change-table files. Flag tests edited after `refs/flow/tests-red/<id>` as **"⚠ Test changed after code"** with reason.

## Tests-red
For logic/data requirements (calc, save/load, permissions, state), order one acceptance test per REQ (zero-spec: 1–3 checks at Approve) **before** code. Observe failure first and record `refs/flow/tests-red/<id>`. No test runner -> first item sets one up (or `"not automated"` if removed). Flag post-code test edits **"⚠ Test changed after code"** unless approved.

## Cheat scan
Run `sh scripts/check-cheat.sh --diff <base>` when present (or scan diff) + semantic check: (1) suppressions (`@ts-ignore`, `eslint-disable`, `// ignore:`, `# noqa`, `# type: ignore`, `istanbul ignore`); (2) skipped/deleted tests or weakened assertions; (3) empty `catch` or prod `TODO` stubs; (4) silent test edits after `refs/flow/tests-red/<id>`; (5) `--no-verify` or hook edits outside save-guard markers. Report exact matches (or 0 issues); never suppress without explicit user approval.

## Revert / Save guard / Lesson card / Release tags / Hotfix
Cold-path recipes live in `plugins/flow-spec-check/skills/flow-spec-check/references/release-and-recovery.md` — load **only** the needed section (`§ Revert`, `§ Save guard`, `§ Lesson card`, `§ Release tags`, `§ Hotfix`; templates: `save-guard-templates.md`).

## Readiness ledger
Close-out stamps/increments/nudges: `plugins/flow-project-map/skills/flow-project-map/references/readiness-stamp.md`. Full Mode 3/4, staleness, waivers, seeding: `plugins/flow-project-map/skills/flow-project-map/references/readiness-ledger.md`.

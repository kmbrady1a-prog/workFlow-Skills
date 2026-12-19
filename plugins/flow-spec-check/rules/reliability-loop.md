---
trigger: model_decision
description: "Apply at Approve, Apply fix, small-and-safe/risk-zone checks, close-out checkpoints, save guard, tests-red, revert, lessons, readiness, release tags, or hotfixes."
---

# Reliability Loop (`flow-spec-check`)

Canonical `/flow-*` safety recipes. Skills cite headings (`Follow reliability-loop.md § <Name>.`).

## Small & safe
Skip the Plan Gate **only** for read-only work, rerunning checks, already-approved edits within active skill limits (`/flow-debug` `<= 2`-file non-Front-Door/non-risk-zone fix, `/flow-plan` in-cycle tweaks), or **small & safe** edits: `<= 2` files, no risk zone, no Shared Front Door, no data-structure change, and no logic/state change (what the app computes, saves, or allows). Stop and present a plan immediately if an edit outgrows small & safe mid-flow.
*(Beyond small & safe: straightforward `<= ~10`-prod-file logic/state changes w/o Phase 0, Risk Zone, or new schema/external contract use `/flow-plan` **Light Cycle**, keeping `Approve`, `BeforeSnapshot`, `tests-red`, & save guard.)*

## Risk zones
Matched by **path**, **diff keywords**, or `GEMINI.md`:
- **Paths**: auth/login/sessions; security rules (`firestore.rules`, storage); payments/billing; DB schema/migrations; secrets, `.env*`, deploy config; deleting user data; outbound email/SMS/notifications.
- **Diff Keywords**: sensitive logic anywhere (`delete`, `deleteUserAccount`, `removeUser`, `drop`, `sendEmail`, `sendSMS`, `stripe`, `charge`, `webhook`, `auth`, `session`, `token`, `secret`, `migrate`, `allow read`, `allow write`).
When matched, auto-run embedded `/flow-spec-check` Mode 3 before close-out options on `inherit` or stronger tier (diff + contract + matching `/flow-security-audit` attacker checklist; no builder reasoning).

## Checkpoint recipe
- **States**: `BeforeSnapshot -> Building -> Red/Green -> Held -> WorkingSave -> SpecUpdated`, plus `Reverted` and `GuardFailed`. Never mark `[x]` in `Held` or `GuardFailed`; name the failing check.
- **Before snapshot** (`refs/flow/before/<skill>-<YYYYMMDD-HHMM>`): Take on **first** `Approve`/`Apply fix` click of a cycle, reuse on later clicks (small & safe takes one silently if Git exists). Keep last 10; prune older on working save. Take recipe (no hooks; tree/index untouched): `GIT_INDEX_FILE=<temp outside worktree>`; `git read-tree HEAD` (omit if no commits); `git add -A` (skip/name untracked `> 50 MB`); `tree=$(git write-tree)`, unset/delete temp index; `commit=$(git commit-tree $tree -p HEAD -m "flow before-snapshot")` (omit `-p HEAD` if no commits); `git update-ref refs/flow/before/<id> $commit`.
- **Ignored files**: Copy agent-edited ignored files (e.g. `.env`) to `.git/flow-backup/<id>/` before editing.
- **No-Git fallback**: Plan/diagnosis notes in 2–3 plain lines that undo is limited to agent edits and offers Git setup on a declinable line.
- **Working checkpoint**: Offered at close-out **only** when green, no open `Valid + Actionable` finding, and no non-ignored secret-like file (`.env*`, `*.pem`, private keys—withhold with plain reason). On click: sync `docs/PROJECT_MAP.md` -> build -> stage **only** change-table files (list/exclude others) -> commit citing slice + REQ IDs (save guard runs) -> prune >10 snapshots -> mark `[x]` **only** after commit succeeds. Never auto-commit or push. On build/guard fail, keep spec unchanged, name failing check, return to Building (`GuardFailed` -> `Red`).
- **Audits**: Retain visible `pre-*` restore tags in history files.

## Revert
Runs on `"Revert & stop"`, `"say *revert*"`, or `"revert"` in a new chat (new chat lists `refs/flow/before/*` by skill/date/changed count and waits). Restores **only** agent-touched paths; keeps user edits:
1. If `HEAD` moved since snapshot parent, stop and explain; else take a safety snapshot (`Take` recipe).
2. `git reset -q` (unstages new agent files so `clean` removes them); preview removals, overwrites (`git diff --name-only refs/flow/before/<id> -- <paths>`), and kept paths.
3. `git clean -f -- <agent-created>`, `git checkout refs/flow/before/<id> -- <agent-touched>` (never `git restore --source -- .`), restore `.git/flow-backup/<id>/`, `git reset -q`. (No Git: hunk-safe agent undo.)

## Save guard
Zero-dependency `#!/bin/sh` (`scripts/save-guard.sh`) inside `# >>> flow save-guard >>>` / `# <<< flow save-guard <<<` markers in active hooks path (`.git/hooks`, `.husky/`, lefthook, `core.hooksPath`). Required on new repos; offered as plan line and **appended** (never overwriting) on existing ones. Runs fail-fast: **map freshness -> cheat scan -> lint -> type check -> tests** (skip duplicate map check; build runs at close-out/release). Exit `0` pass; non-zero blocks naming failing check. `N/A` **only** if unconfigured; missing tool (e.g. `node` off PATH) is a **failure**. Agent never runs `--no-verify` / `FLOW_ALLOW_CHEAT=1` or edits hooks outside markers; if user asks to save unfinished work, explain and label "unfinished".

## Change table
Show a plain-language table diffed against `refs/flow/before/<id>` (untracked included) at `/flow-plan` and `/flow-debug` close-outs (`File | What changed | Risk level`), highlighting the riskiest change. Working saves commit **only** change-table files. Flag tests edited after `refs/flow/tests-red/<id>` as **"⚠ Test changed after code"** with reason.

## Tests-red
For logic/data requirements (calculations, save/load, permissions, state rules), order one acceptance test per REQ (from Given/When/Then; zero-spec cycles list 1–3 checks at Approve) **before** code. Visual UI keeps automated checks + user confirmation. Observe failure first and record `refs/flow/tests-red/<id>`. If no test runner exists, first plan item sets one up; if removed, checks run manually (`"not automated"`). At close-out, diff tests against `refs/flow/tests-red/<id>` and flag post-code test edits **"⚠ Test changed after code"** unless approved.

## Cheat scan
Run `sh scripts/check-cheat.sh --diff <base>` when present (or scan diff directly) + semantic check: (1) suppressions (`@ts-ignore`, `eslint-disable`, `// ignore:`, `# noqa`, `# type: ignore`, `istanbul ignore`); (2) skipped/deleted tests or weakened assertions; (3) empty `catch` or production `TODO` stubs; (4) silent test edits after `refs/flow/tests-red/<id>`; (5) `--no-verify` or hook edits outside save-guard markers. Report exact matches (or 0 issues); never suppress/defer without explicit user approval.

## Lesson card
- **When**: After a `/flow-debug` fix of an **escaped bug** (existed in the last working checkpoint or live version, or reported by user), a failed `/flow-qa` journey, or a fixed `/flow-security-audit` vulnerability, draft a 1-line lesson and show the **"Save lesson?"** card (`["Yes", "Edit", "Skip"]`). For a **same-session bug** (introduced and fixed before a checkpoint in this session), show a 1-line `"say *save lesson*"` tip instead (no card).
- **Record (`docs/lessons.md`)**: On `Yes` or `Edit`, append **one line per lesson** containing required fields `date | symptom | category | escapedPast | fixRef | liveUsers`:
  - `category` (8): `Dates/timezones | Empty/missing data | Permissions/auth | Timing/async | Layout/styling | Config/env | Outside service/API | Other`
  - `escapedPast` (4): `save guard | acceptance test | risk review | no check existed`
  - `liveUsers`: `true` if reached live users, else `false`.
- **Repeat-pattern tip**: On the **2nd saved lesson** matching both `category` **and** `escapedPast`, show a 1-line `"say *add rule*"` tip offering to add a `"Done means…"` line in `GEMINI.md`, a test pattern in `docs/lessons.md` (`Rules`), or a lint rule (via the plan gate, appended—never overwriting configs). Use plain language only (`REL-NFR-01`).

## Release tags
- **Tags (local only, NEVER pushed)**: `ready-YYYY-MM-DD[-HHMM]` and `live-YYYY-MM-DD[-HHMM]`; append `-HHMM` if today's tag already exists instead of overwriting. Never auto-deploy or roll back.
- **Ready**: On a passing `/flow-qa` Mode 4 check with a clean working tree, tag that exact commit `ready-...` and draft plain-language change notes from working checkpoints since the last `live-*` tag.
- **Live (`"it's live"`)**: Place `live-...` on the confirmed `ready-*` commit (never on newer checkpoints) and append a dated `docs/CHANGELOG.md` entry (`checked by tool` / `confirmed by you` per item). If multiple `ready-*` tags are unconfirmed, list them and ask in plain text which went out before tagging. A confirmed hotfix gets its own `live-*` tag on the hotfix commit. While any `ready-*` tag is unconfirmed, `/flow-plan` and `/flow-debug` headers show `"never confirmed live; say *it's live* if it went out"` (newer `ready-*` supersedes older ones in reminders only).

## Hotfix
When `/flow-debug` recognizes a live-app bug (user wording or redacted host/Sentry log):
1. Show a host-specific rollback tip in the Diagnosis Card (explain only; never deploy, roll back, or push).
2. Protect half-built/dirty work with a `BeforeSnapshot` (`§ Checkpoint recipe`).
3. State the latest `live-*` tag date and newer working checkpoints, and ask **"Is this still what's live?"** before editing (if no `live-*` tag exists, list unconfirmed `ready-*` tags and recent working checkpoints with dates and ask which is live).
4. Create `hotfix/<YYYYMMDD-HHMM>` from the **confirmed live commit** (never newer unshipped checkpoints), fix, and save there under the save guard (fix-only commit).
5. Cherry-pick/carry the verified fix to the working branch **before** restoring in-progress dirty work; on any conflict, stop, keep both versions, and explain plainly.
6. Explain how to deploy the hotfix branch (explain only); when confirmed `"it's live"`, tag the hotfix commit `live-...`. Flag any resulting `§ Lesson card` with `liveUsers: true`.

## Readiness ledger
On-demand project skill tracking (`docs/FLOW_STATUS.md`), staleness, waivers, and milestone nudges follow `plugins/flow-project-map/skills/flow-project-map/references/readiness-ledger.md` (load strictly on demand at qualifying pass completion, Mode 3 Health Check, `/flow-plan` milestone close-out, or `/flow-qa` Mode 4 Release Check).

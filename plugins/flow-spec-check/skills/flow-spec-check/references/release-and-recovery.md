# Release & Recovery Recipes (`flow-spec-check`)

Cold-path canonical `/flow-*` recipes extracted from `plugins/flow-spec-check/rules/reliability-loop.md` so routine build/debug turns don't pay for them. Load strictly on demand when reverting, installing/checking save guards, capturing lessons, tagging releases, or running live hotfixes.

## Revert
Runs on `"Revert & stop"`, `"say *revert*"`, or `"revert"` in a new chat (new chat lists `refs/flow/before/*` by skill/date/changed count and waits). Restores **only** agent-touched paths; keeps user edits:
1. If `HEAD` moved since snapshot parent, stop and explain; else take a safety snapshot (`reliability-loop.md` § Checkpoint recipe).
2. `git reset -q` (unstages new agent files so `clean` removes them); preview removals, overwrites (`git diff --name-only refs/flow/before/<id> -- <paths>`), and kept paths.
3. `git clean -f -- <agent-created>`, `git checkout refs/flow/before/<id> -- <agent-touched>` (never `git restore --source -- .`), restore `.git/flow-backup/<id>/`, `git reset -q`. (No Git: hunk-safe agent undo.)

## Save guard
Zero-dependency `#!/bin/sh` (`scripts/save-guard.sh`) inside `# >>> flow save-guard >>>` / `# <<< flow save-guard <<<` markers in active hooks path (`.git/hooks`, `.husky/`, lefthook, `core.hooksPath`). Required on new repos; offered as plan line and **appended** (never overwriting) on existing ones. Runs fail-fast: **map freshness -> cheat scan -> lint -> type check -> tests** (skip duplicate map check; build runs at close-out/release). Exit `0` pass; non-zero blocks naming failing check. `N/A` **only** if unconfigured; missing tool (e.g. `node` off PATH) is a **failure**. Agent never runs `--no-verify` / `FLOW_ALLOW_CHEAT=1` or edits hooks outside markers; if user asks to save unfinished work, explain and label "unfinished". Templates & hook-manager install steps: `plugins/flow-project-map/skills/flow-project-map/references/save-guard-templates.md`.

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
2. Protect half-built/dirty work with a `BeforeSnapshot` (`reliability-loop.md` § Checkpoint recipe).
3. State the latest `live-*` tag date and newer working checkpoints, and ask **"Is this still what's live?"** before editing (if no `live-*` tag exists, list unconfirmed `ready-*` tags and recent working checkpoints with dates and ask which is live).
4. Create `hotfix/<YYYYMMDD-HHMM>` from the **confirmed live commit** (never newer unshipped checkpoints), fix, and save there under the save guard (fix-only commit).
5. Cherry-pick/carry the verified fix to the working branch **before** restoring in-progress dirty work; on any conflict, stop, keep both versions, and explain plainly.
6. Explain how to deploy the hotfix branch (explain only); when confirmed `"it's live"`, tag the hotfix commit `live-...`. Flag any resulting `§ Lesson card` with `liveUsers: true`.

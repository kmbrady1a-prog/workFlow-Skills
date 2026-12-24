# Requirements Specification: `/flow-*` Reliability Loop (Agile Gap Closure)

## 1. Problem Statement, Goals & Non-Goals

### Problem Statement
An outside, deliberately skeptical senior-engineer review compared the `/flow-*` suite with Scrum, XP, Kanban and DevOps practice. Its verdict: the suite is strong at stopping an AI agent from *faking* finished work (Floor Guard, Goldfish reviews, verification-backed `[x]`), but its loop ends at "slice checked off in a spec." It does not:
- save safe restore points during everyday `/flow-plan` and `/flow-debug` work (only the two audits create restore tags)
- run checks automatically; checks run only when the agent remembers
- test against the spec *before* code is written (features are test-after, so tests mirror the AI's own code)
- show the human what actually changed (humans approve plans, never diffs)
- learn from escaped bugs (one regression test per bug, with no process change)
- give a single view of deferred work and overdue security items
- offer a sanctioned home for throwaway experiments (the D1 routing contradiction)
- offer a clean path for bugs in the live app

It also carries duplicated protocol text and an intricate list of gate exceptions.

The goal is **not** to turn `/flow` into an Agile tool. It is to borrow Agile's *safety mechanisms* and make the suite produce more reliable code for lower-knowledge web developers, without adding ceremony or prompt fatigue.

- **Target Users (3-Line Profile)**:
  - **Who**: Web developers with low to moderate experience who build mostly by steering an AI agent.
  - **What they already know / use**: An AI IDE and a hosting button (Vercel, Firebase, Netlify). Git use is mixed: many don't use it. They have rarely set up automated checks or written a test first.
  - **What they care about most**: "It works and stays working," "I can undo when the AI breaks something," and not drowning in prompts.

### Goals
- Give every AI build or fix cycle a one-step undo (before snapshot) and a verified restore point (working checkpoint) without extra prompts.
- Make checks run mechanically on every save (local save guard) instead of relying on agent memory.
- Make acceptance tests referee the spec, not the AI's implementation (tests first; flag tests edited after code).
- Show the human what changed in plain language and automatically put risky changes in front of a fresh-eyes reviewer.
- Turn escaped bugs into project rules (lessons loop) so the same class of bug stops recurring.
- Surface overdue and deferred work in one generated view.
- Always know exactly which version is live, so live-bug fixes never ship unreleased work, and run the deploy-time checks that tests can't catch (v1.2).
- Keep the suite lean: deduplicate protocol text, simplify gate exceptions, and stay within today's size and prompt budgets.

### Explicit Non-Goals / Deferred Scope
- Turning `/flow` into an Agile or Scrum tool: no sprints, ceremonies, roles, story points, velocity, DORA metrics, or S/M/L sizing.
- **Release check / versioning / changelog** (review gap G1c): ~~out of scope by user choice~~. *Brought back in v1.2 as a light release check (REL-REQ-24); semantic versioning stays out of scope.*
- **Value-validation success signals** (review gap G3): out of scope by user choice (re-confirmed in v1.2 after explanation: indirect reliability value only).
- **Cloud CI** (GitHub Actions or similar): out of scope. Only a local save guard is in scope. The existing optional snippet in `mechanical-checks.md` §E is left untouched.
- A new slash command (the suite stays at 9 `flow-*` plugins).
- Housekeeping **D4** (7-vs-8 shared-area count) and **D10** (CI for this repo): handled via built-in `/plan`.
- Modifying imported upstream plugins (`deep-research`, `gemini-frontend-design`, `floorplan`).
- **D9: "Rule of Two" extraction and early state unions**: kept as-is. The Rule of Two is deliberate for AI agents, which don't remember earlier copies; unions past a 2-state toggle (3+ states) are the standard trigger.
- **End-user documentation** (help pages, user guides): out of scope.

### Anti-Goals
- The user must learn Agile or Git vocabulary (retro, DoD, WIP, CI pipeline, commit, pre-commit hook) to benefit.
- Daily use gets noticeably heavier, or there are more question cards than today beyond the one sanctioned exception.
- A safety step that a beginner skips because it feels like homework.
- A save guard so slow or noisy that users or agents are tempted to bypass it.

### Hard Boundaries & Confirmation Gates
- **Never**:
  - Create a commit without a user click.
  - Push to a remote.
  - Deploy or roll back a live site (only explain how).
  - Overwrite existing user hooks, CI or linter configs.
  - Bypass the save guard (`--no-verify`) as the agent, or change hooks outside the save guard's own marked block. (Users may still save unfinished work themselves; see REL-REQ-02.)
  - Merge experiment code into the working branch.
  - Discard user work during any restore or restore conflict. Only paths the agent touched are restored.
- **Never without my yes**: creating working checkpoints, setting up Git in a project (its own declinable line), saving a lesson, adding a dependency.

---

## 2. Architecture Context, Recommended Stack & Visual Flows

### Tech Stack & Platform Context
- **Target Platform(s)**: Native Antigravity plugins in `Gemini-Skills` (`plugins/flow-*/`: `SKILL.md`, `references/`, `rules/`), deployed with `scripts/sync-plugins.ps1` and validated by `scripts/validate-suite.ps1`. Target user projects are mostly JS/TS web apps; recipes stay stack-neutral where the existing suite is.
- **Integration touchpoints**:
  - `flow-plan`: Approve gate, Step 3 execution, Step 4 close-out card, mid-build cancel.
  - `flow-debug`: Apply fix gate, the 2-attempt circuit breaker's "Revert & stop", Next Steps.
  - `flow-refactor-audit` / `flow-security-audit`: existing restore-tag sections.
  - `flow-spec-check`: Mode 3 Doubt Diff, Floor Guard rule.
  - `flow-research-resolve`: readiness card, always-on Plan Approval Gate rule.
  - `flow-project-map`: `GEMINI.md` template, Slice #0 checklist, Mode 3 health check.
  - `flow-qa`: failed-journey reporting.
  - `flow-discuss-design`: D1 routing text.
  - `flow-refactor-audit/rules/day-0-greenfield.md`: becomes the single Slice #0 source.
  - *(v1.1)* `flow-qa`: visual sweep gains accessibility and Core Web Vitals checks; the preview card becomes conditional. `flow-security-audit` Mode 3: dependency and licence check. `flow-spec-check/rules/test-quality.md`: test-mix rule of thumb. `flow-refactor-audit/rules/ui-screens-and-debug-ids.md`: DebugScreenId in development builds only.
  - *(v1.2)* `flow-qa`: new Mode 4 "Release check", plus `docs/RUNBOOK.md` and `docs/CHANGELOG.md` in target projects. `flow-debug`: the live-bug path uses the live tag.
  - *(v1.3)* `flow-qa`: deploy / go-live / publish routing triggers and description words. `flow-project-map` Mode 3: verifies the save guard is active. `flow-security-audit`: its existing red-team lenses double as risk-zone attacker checklists.

### System / Workflow Diagrams
```mermaid
flowchart LR
  A["Approve plan / Apply fix"] -->|"hidden before snapshot"| T["Acceptance tests written first (fail)"]
  T --> B["Build until tests pass"]
  B --> R["Change table + auto-review if risk zone"]
  R -->|"green + no open findings"| S["Close-out click: build, then save working checkpoint"]
  S --> G["Save guard: map, lint, types, tests"]
  G --> D["Done means... reported"]
  D -.->|"bug escapes later"| F["/flow-debug fix"]
  F -->|"escaped bug"| L["Save lesson? card"]
  L -->|"same category and cause twice"| P["Tip: add as project rule"]
  P --> A
  F -->|"Revert & stop"| U["Restore before snapshot"]
```

```mermaid
stateDiagram-v2
  [*] --> BeforeSnapshot: Approve / Apply fix
  BeforeSnapshot --> Building
  Building --> Reverted: Revert & stop
  Building --> Red: checks fail
  Red --> Building: fix
  Building --> Green: checks pass
  Green --> Held: risk-zone finding open
  Held --> Green: fixed or accepted as trade-off
  Green --> WorkingSave: close-out click, build and save guard pass
  Green --> GuardFailed: build or save guard fails
  GuardFailed --> Red: spec left unchanged, failing check named
  WorkingSave --> SpecUpdated: spec marked done only after the save
  SpecUpdated --> [*]
```

---

## 3. Functional Requirements, Key Entities & Vertical Slices

### Glossary (user-facing term → technical meaning)
| Plain term | Technical meaning |
| :--- | :--- |
| **Before snapshot** | A hidden Git ref (`refs/flow/before/<skill>-<YYYYMMDD-HHMM>`) of the current files, untracked files included and ignored files excluded. One per cycle, taken at the first Approve or Apply fix and reused by later clicks in that cycle. Not a commit in history; the save guard does not run. The last 10 are kept |
| **Working checkpoint** | A real Git commit of the change-table files only, created only through a user click, with green checks, a passing build and a passing save guard |
| **Save guard** | A zero-dependency Git pre-commit hook: a versioned script (for example `scripts/save-guard.sh`) installed into the project's active hooks path and running the project's own check scripts |
| **Risk zone** | Login, auth and sessions; security rules (`firestore.rules`, storage rules); payments and billing; database schema and migrations; secrets, `.env` and deploy config; deleting user data; outbound email, SMS or notifications. Matched by file path **and** by diff keywords (for example `delete`, `sendEmail`, `stripe`). Projects can add paths in `GEMINI.md` |
| **Small & safe** | ≤ 2 files, no risk zone, no Shared Front Door, no data-structure change, and no logic or state change (nothing that changes what the app computes, saves or allows) |
| **Lesson** | A one-line record of an escaped bug and which check should have caught it |
| **Escaped bug** | A bug that existed in a working checkpoint or the live version, or was reported by a user, QA or a security audit. A bug the agent introduced and fixed in the same session is not escaped |
| **Ready version** | A local Git tag (`ready-YYYY-MM-DD`, with a `-HHMM` suffix if that day's tag exists) on the exact version that passed the release check. Never pushed |
| **Live version** | A local Git tag (`live-YYYY-MM-DD`, same suffix rule) on the version the user confirmed is deployed ("it's live"). Never pushed |

### Suite Terms (existing `/flow-*` concepts used in this spec)
| Term | Meaning |
| :--- | :--- |
| **Floor Guard** | The always-on Execution Floor rule (`plugins/flow-spec-check/rules/AGENTS.md`): no lint/type suppressions, skipped tests, weakened assertions, empty `catch` blocks or `TODO` stubs to reach green |
| **Shared Front Door** | The one shared module that owns a concern (API/DB access, formatters, theme, auth helpers). The 7 buckets are in `plugins/flow-refactor-audit/rules/shared-code-buckets.md`; each project registers its Front Doors in `docs/PROJECT_MAP.md` §1 |
| **Slice #0** | The Day-0 foundation checklist run before Feature #1 (folders, Front Doors, checks, save guard) |
| **Smart Doc Index** | The `docs/PROJECT_MAP.md` §2 table telling the agent which doc to read and when |
| **Standing Definition of Done** | The suite's canonical done checklist in `plugins/flow-spec-check/skills/flow-spec-check/references/goldfish-lenses.md` |
| **`Valid + Actionable` / `Valid Trade-Off`** | `/flow-spec-check` Mode 3 finding classes: a real defect that must be fixed / a real risk the user explicitly accepts |
| **Pit-Stop** | `/flow-refactor-audit` Mode 2, a periodic audit run every ~4–5 features |
| **DebugScreenId** | A small on-screen `SCR-xxx` label naming the current screen, so users can tell the agent which screen they mean |
| **`QA_SYNTH_*`** | The name prefix marking synthetic test records created by `/flow-qa` |
| **`REF-` / `SEC-` items** | Deferred-item IDs in a project's `docs/audit-history.md` (refactor audit) and `docs/security-history.md` (security audit) |
| **Prototype Shortcut** | A plan line `Rule bent \| Why \| Cleanup trigger` recording a deliberate, temporary rule bend |
| **Graduation Checklist** | "Prototype → Production Graduation Checklist" in this repo's `docs/ai-development-playbook.md` |
| **Modes** | `/flow-qa`: Mode 1 live checklist, Mode 2 repeatable E2E suite (Playwright), Mode 3 visual sweep, Mode 4 release check (new). `/flow-security-audit` Mode 3: full pre-launch audit. `/flow-spec-check`: Mode 2 spec-vs-code drift, Mode 3 Doubt Diff. `/flow-refactor-audit` Specialist D: regression, dependency and readiness lens |
| **Card / tip** | A card is a clickable `ask_question` prompt. A tip is a one-line text suggestion that needs no click |
| **`model_decision` rule** | A rule file loaded on demand when its description matches the task |
| **`PushToGlobal` / Skill-TDD** | Deploying repo plugins with `scripts/sync-plugins.ps1` / pressure-testing skill text RED → GREEN in `docs/skill-tdd-playbook.md` |

### Review Tags (from the source review, §5)
| Tag | Gap or inconsistency |
| :--- | :--- |
| **G1a / G1b / G1c** | No everyday restore points / checks never run automatically / no release, rollback or changelog step |
| **G2** | No learning loop: the same class of bug escapes repeatedly |
| **G3** | Value is never validated (out of scope) |
| **G4** | Deferred work and debt are split across separate files |
| **G5** | No safe home for experiments; no one-thing-at-a-time limit |
| **G6** | No project-level Definition of Done; features are tested after the code |
| **G7** | No path for bugs in the live app |
| **G8** | Humans approve plans, never the actual changes; approval fatigue |
| **D1** | `/flow-discuss-design` sends feasibility experiments to skills that can't run them |
| **D3** | Three drifting copies of the Slice #0 checklist |
| **D4 / D10** | "8 vs 7" shared-area count / this repo has no CI (both housekeeping) |
| **D5** | Protocol text copy-pasted across skills |
| **D6** | A list of exceptions to the plan gate |
| **D7** | A stale `PROJECT_MAP.md` can block the build |
| **D8** | Mandatory DebugScreenId Settings toggle on every screen |
| **D9** | Rule of Two vs Rule of Three (kept) |
| **D11** | Overlapping checks across modes |
| **Scorecard area 2 / 8; honourable mention** | Review scorecard rows "stories, acceptance criteria, readiness" / "test-first and test mix"; the review's lower-priority list (i18n, performance, accessibility, dependencies, licences) |

### Key Entities & Rules *(Compact Inline Constraints)*
| Entity | Fields, Types & Nullability | Max Lengths / Enums | State Transition Rules |
| :--- | :--- | :--- | :--- |
| `Checkpoint` | `kind` (req), `id` (req for before), `sliceId` (nullable), `reqIds` (nullable list), `message` (req for working), `changeTable` (req) | `kind: before-snapshot \| working-save` | Before: taken at the first Approve/Apply fix of a cycle as a private ref, never guarded, reused by later clicks in that cycle; last 10 kept, older pruned at a working save. Working: green → no open findings → user click → build passes → guard passes → commit of change-table files only → spec marked `[x]` |
| `Lesson` | `date` (req), `symptom` (req), `category` (req), `escapedPast` (req), `fixRef` (req), `liveUsers` (req bool) | `category: Dates/timezones \| Empty/missing data \| Permissions/auth \| Timing/async \| Layout/styling \| Config/env \| Outside service/API \| Other`. `escapedPast: save guard \| acceptance test \| risk review \| no check existed`. One line per lesson | Drafted (escaped bugs only) → Saved / Edited / Skipped. A 2nd saved lesson with the same `category` **and** `escapedPast` triggers the rule tip |
| `BacklogItem` | `sourceId` (req), `sourceFile` (req), `bucket` (req), `reviewDate` (nullable) | `bucket: ① overdue security/review or unconfirmed ready version \| ② unfinished slice \| ③ repeated lessons \| ④ Next \| ⑤ cleanups \| ⑥ Later` | Generated only; never hand-edited; disappears when its source is marked done (bucket ③ clears when a rule is added for that category) |
| `Release` *(v1.2)* | `kind` (req), `date` (req), `commit` (req), `changeNotes` (req), `checksSummary` (req, each item marked *checked by tool* or *confirmed by you*), `firstGoLive` (req bool) | `kind: ready \| live` | Clean working tree → check passes → Ready. User says "it's live" → Live (same commit; if several Readies are unconfirmed, the user is asked which). A confirmed hotfix gets its own Live tag. A newer Ready supersedes an unconfirmed older Ready in reminders only |

### Iterative Vertical Slices (`Now / Next / Later`)

- **`Now (Slice 1 — Lean Foundation)`**: *trim first, then add the safety net* — *(Verified complete 2026-12-17: `validate-suite.ps1 -CheckGlobalParity` 0 issues; `smoke_wave1b.sh` exit 0; GREEN `S6`–`S9` `2/2`)*
  - [x] **`REL-REQ-11` — Single-source protocol text (D5 + D3)**: Repeated protocol blocks live once, and skills reference them in one line:
    - The "More to discuss" pause behavior, the 4-Point Check and the Artifact-Only Plan Mode hand-off use the always-on Plan Approval Gate rule (`flow-research-resolve/rules/AGENTS.md`) as their canonical source.
    - The **Slice #0 checklist** items have one canonical source, `flow-refactor-audit/rules/day-0-greenfield.md`, which loads on demand at bootstrap from any skill. `flow-project-map/references/slice-0-checklist.md` keeps only stack-specific how-to notes that point to the rule without restating items. `flow-plan/references/plan-template.md` §1 references the rule, and its "zero dependencies on other plugins" claim is updated to name this rule dependency.
    - README and `docs/install.html` state that the `/flow-*` suite is installed as a set.
    - `validate-suite.ps1` fails when a skill references a rule file that does not exist.
    - **Given** the repo after Slice 1, **When** `plugins/flow-*/**` is searched, **Then** "More to discuss" pause behavior is fully defined in exactly one file and every other mention is a one-line reference.
    - **Given** the repo after Slice 1, **When** Slice #0 items are searched in `plugins/flow-*/**`, **Then** the checklist items exist only in `day-0-greenfield.md`.
    - **Given** a skill referencing a missing rule file, **When** `validate-suite.ps1` runs, **Then** it fails and names the reference.
  - [x] **`REL-REQ-12` — Reliability-loop rule home**: Create `plugins/flow-spec-check/rules/reliability-loop.md` (`trigger: model_decision`, with a description). It holds the canonical **checkpoint recipe**, **save-guard spec**, **change table format**, **risk-zone list**, **lesson card** and **small-and-safe test**. Skills reference it instead of restating recipes. Its single description (≤ 180 characters) must make it load at Approve, close-out, revert and lesson time.
    - **Given** the new file, **When** `validate-suite.ps1` runs, **Then** its frontmatter and caps pass.
    - **Given** any skill that uses a recipe, **When** it is inspected, **Then** it references the rule file and does not duplicate the recipe.
    - **Given** a fresh chat reaching Approve, close-out, a revert request or a lesson, **When** the pressure scenario runs (REL-NFR-05), **Then** the agent loads `reliability-loop.md`.
  - [x] **`REL-REQ-13` — Small & safe gate (D6)**: In the Plan Approval Gate rule, replace the 6-item "Skip Gate For" list and `/flow-plan`'s "≤ 2 cumulative distinct already-touched non-Front-Door slice files" micro-tweak rule with one test. The full plan is skipped **only** for read-only work, re-running checks, changes already approved, or **small & safe** edits (≤ 2 files, no risk zone, no Shared Front Door, no data-structure change, no logic or state change).
    - A one-line risk-zone summary lives inside the always-on gate rule itself, so the test works even when `reliability-loop.md` isn't loaded.
    - If an edit outgrows small & safe mid-flow, the agent stops and presents the plan.
    - Already-approved work (a `/flow-debug` confirmed fix, tweaks inside an Approved `/flow-plan` cycle) keeps its existing limits.
    - This keeps today's intent: only minor changes skip the plan.
    - **Given** a 1-file `/flow-debug` fix to an auth file, **When** the gate is evaluated, **Then** the full plan is required.
    - **Given** a 2-file styling tweak, **When** the gate is evaluated, **Then** no plan is needed.
    - **Given** a 2-file change that alters a calculation, outside an approved cycle, **When** the gate is evaluated, **Then** the full plan is required.
    - **Given** a small & safe edit that grows to a third file, **When** this is detected, **Then** editing stops and the plan is presented.
    - **Given** the always-on gate rule, **When** it is read, **Then** its exception logic is a single sentence and the rule stays within its line cap.
  - [x] **`REL-REQ-01` — Shared checkpoint recipe (G1a)**: `/flow-plan`, `/flow-debug`, `/flow-refactor-audit` and `/flow-security-audit` follow the REL-REQ-12 recipe:
    - A **before snapshot** is taken on the **first** Approve or Apply fix click of a cycle (later clicks in the same cycle reuse it), and the plan or diagnosis text says so. Small & safe edits also take one silently when Git exists. Untracked files over 50 MB are left out and named.
    - Before editing a git-ignored file (for example `.env`), the agent copies it to `.git/flow-backup/<id>/` so a revert can restore it.
    - A **working checkpoint** is created through the existing `/flow-plan` close-out option, relabeled (for example "Update spec & save working checkpoint"), **only when checks are green**; otherwise the failing checks are explained and the option is not offered. Clicking it runs the build, then creates the commit (the save guard runs), and only after the commit succeeds marks the spec `[x]`. If the build or guard fails, the spec is left unchanged, the failing check is named, and the cycle returns to Building.
    - The commit includes **only files in the change table**. Other changed files are listed and left out. Non-ignored files that look like secrets (`.env*`, `*.pem`, private-key patterns) withhold the option, with a plain explanation.
    - `/flow-debug`'s existing **"Revert & stop"** restores **only the paths the agent touched** since the snapshot: it overwrites them from the snapshot, restores backed-up ignored files, and removes files the agent created (staged or not). Any other changed path (for example a user edit made during the build) is listed and kept. Before restoring, it takes a fresh safety snapshot so the revert can itself be undone. The preview lists files to be removed **and** files to be overwritten. If `HEAD` moved since the snapshot, it stops and explains instead of restoring.
    - Two one-line text tips: "say *save checkpoint*" in `/flow-debug` Next Steps, and "say *revert*" in `/flow-plan`'s mid-build cancel summary, which runs the same preview-then-restore contract. "Revert" in a new chat lists recent before snapshots by skill, date and changed-file count and restores nothing until the user names one.
    - The last 10 before snapshots are kept; older ones are pruned when a working checkpoint is saved.
    - With no Git present, the plan or diagnosis says in 2–3 plain lines that undo is limited, and offers Git setup as its own declinable line. If declined, work proceeds without a snapshot and "Revert & stop" falls back to today's hunk-safe revert (undo only the agent's own edits).
    - ~~The audits' existing restore-tag sections are replaced by the shared recipe.~~ *(v1.3)* The audits keep their visible `pre-*` restore tags (they span several chats and log the tag in their history files); `reliability-loop.md` documents both mechanisms.
    - No commit is ever pushed.
    - **Given** a green `/flow-plan` cycle, **When** the user picks the close-out option, **Then** exactly one commit is created, containing only change-table files, whose message cites the slice and REQ IDs.
    - **Given** red checks at close-out, **When** the close-out card is shown, **Then** no working-checkpoint option appears and the failures are listed in plain language.
    - **Given** `/flow-debug` attempt 2 fails, **When** the user picks "Revert & stop", **Then** files to be removed and overwritten are listed first, and afterwards every path the agent touched matches the before snapshot taken before attempt 1 (agent-created files removed, including staged ones), while ignored files the agent didn't edit are untouched.
    - **Given** the user edited a file by hand during the build, **When** a revert runs, **Then** that file keeps the user's edit and is listed as kept.
    - **Given** a changed, non-ignored `.env.local`, **When** close-out is shown, **Then** the working-checkpoint option is withheld with a plain explanation.
    - **Given** the build fails after the close-out click, **When** the flow ends, **Then** no commit exists, the spec is unchanged and the failing check is named.
    - **Given** an Approve click in a Git project, **When** the build starts, **Then** a `refs/flow/before/<id>` ref exists and the plan text mentions it.
    - **Given** no Git and the user declines Git setup, **When** the fix is applied, **Then** no snapshot is taken and the diagnosis says undo is limited to the agent's own edits.
    - **Given** a mid-build cancel in `/flow-plan`, **When** the user says "revert", **Then** the same preview is shown before any file changes.
    - **Given** any of these flows, **When** cards are counted per REL-NFR-02, **Then** this requirement adds none.
  - [x] **`REL-REQ-02` — Local save guard (G1b)**: The Slice #0 checklist installs a zero-dependency save guard: a versioned script (for example `scripts/save-guard.sh`) installed inside marker comments into the project's **active** hooks path (`.git/hooks`, Husky's `.husky/`, lefthook's config, or `core.hooksPath`).
    - It runs the project's own scripts (`package.json` scripts or the stack equivalent, recorded at Slice #0): **map freshness → lint → type check → tests**, fastest first. It stops at the first failure and prints plain progress lines. If the map check is already part of the lint or test script, it doesn't run twice.
    - The **build** runs at the close-out click (REL-REQ-01) and in the release check (REL-REQ-24), not on every save, so ordinary saves stay fast. *(v1.3)*
    - A failing check blocks the save and is named in plain language. `N/A` means no script is configured for that check. A configured check that cannot run (for example `node` missing from a GUI Git client's PATH) is a **failure**, with a plain cause.
    - Required for new projects. For existing projects it is offered as a line in the next plan (no card) and **appended** to the active hook setup, never overwriting it. The `/flow-project-map` health check (Mode 3) verifies the guard is active, for example after a re-clone.
    - The Floor Guard rule bans the agent from using `--no-verify` (a command rule), and its diff scan flags any hook change outside the save guard's marked block. Users may still save unfinished work themselves (for example an end-of-day GitHub backup); the suite explains how when asked and labels such saves "unfinished".
    - **Map sync before the guard (D7, v1.1)**: at close-out, the agent syncs `docs/PROJECT_MAP.md` **before** the save guard runs, so a stale AI-routing map rarely blocks a user's working checkpoint. The guard still runs the map check.
    - **Given** a new project after Slice #0, **When** a commit is attempted with a failing test, **Then** the commit is blocked and the failing check is named.
    - **Given** a cycle that added a new screen, **When** the close-out option is picked, **Then** the map is updated before the guard runs and the guard passes its map check.
    - **Given** a lint failure, **When** the guard runs, **Then** tests are not run.
    - **Given** an existing Husky hook, **When** the guard is adopted, **Then** the original hook content is preserved and the checks are appended.
    - **Given** an agent diff that edits hook content outside the save guard's marked block, **When** the Floor Guard scan runs, **Then** it is flagged; installing the marked block through an approved plan is not flagged.
    - **Given** a configured lint script whose tool can't be found, **When** the guard runs, **Then** the save is blocked and the cause is named (not `N/A`).
    - **Given** a project with no test script, **When** the guard runs, **Then** the test step reports `N/A`.
    - **Given** a re-cloned project without the guard, **When** the health check runs, **Then** the missing guard is reported.

  - [x] **`REL-REQ-15` — Trim low-value gates (v1.1, review gap G8 sub-item)**:
    - `/flow-plan`'s close-out card drops from 4 to 3 options; "Run `/flow-spec-check` Mode 2" becomes a one-line text tip, since risky changes are now auto-reviewed (REL-REQ-03).
    - `/flow-qa`'s "Approve & Run QA" preview card appears **only when the run creates or deletes data** (seeding, cleanup, writes); read-only runs show the journey table as text and proceed.
    - Together with the lesson card (REL-REQ-06), no typical flow gains a card except the lesson paths (REL-NFR-02).
    - **Given** a close-out, **When** the card is shown, **Then** it has 3 options and Mode 2 appears as a tip.
    - **Given** a read-only `/flow-qa` run, **When** journeys are planned, **Then** no preview card appears; **Given** a run that seeds data, **Then** the preview card appears.

- **`Next (Slice 2 — Prove & Review)`**: *(Verified complete 2026-12-17: `validate-suite.ps1 -CheckGlobalParity` 0 issues; single-source greps; GREEN `S10`–`S11` `2/2`)*
  - [x] **`REL-REQ-03` — Change review & risk-zone auto-review (G8)**:
    - `/flow-plan` and `/flow-debug` close-outs show a plain-language **change table** (file → what changed → risk level), diffed against the before snapshot (untracked files included), and highlight the single riskiest change.
    - When the diff touches a **risk zone** (matched by path and diff keywords), `/flow-spec-check` Mode 3 (Doubt Diff) runs **automatically** in an embedded form before the close-out options. Its findings go into the close-out summary instead of its own card.
    - **Reducing shared blind spots (v1.1, revised v1.3)**: the reviewer (a) receives a risk-zone attacker checklist drawn from `/flow-security-audit`'s existing red-team lenses and stack overlays (no new checklist files), plus only the diff and contract (Mode 3 already strips builder reasoning); (b) runs on the session model or a stronger tier (`inherit` or higher), never a weaker one. ~~(c) optionally adds an other-model-family review when a cross-model plugin is installed~~ *(removed v1.3: no such plugin exists; YAGNI)*.
    - When `Valid + Actionable` findings remain, the existing close-out card carries the choice: "Keep tweaking first" means fix now, and the first option becomes "Accept as trade-off & save working checkpoint" (recorded in the summary). No second card. The working checkpoint is withheld until each finding is fixed or accepted as a `Valid Trade-Off`.
    - **Given** a cycle touching no risk zone, **When** close-out runs, **Then** only the change table is shown, with its riskiest change highlighted, and no review runs.
    - **Given** a `/flow-debug` fix that edits `firestore.rules` or an auth file, **When** close-out runs, **Then** Mode 3 runs automatically.
    - **Given** a diff adding a user-deletion call outside any risk-zone path, **When** close-out runs, **Then** Mode 3 runs (keyword match).
    - **Given** an open `Valid + Actionable` finding, **When** the close-out card is shown, **Then** it is the only card, the plain working-checkpoint option is absent, and it offers fixing or accepting the trade-off.
    - **Given** a risk-zone review, **When** the reviewer starts, **Then** it receives only the diff, the contract and the matching attacker checklist, on `inherit` or a stronger tier.
  - [x] **`REL-REQ-04` — Acceptance tests first (G6)**:
    - For logic and data requirements (calculations, saving and loading, permissions, state rules), the `/flow-plan` plan orders one acceptance test per REQ, derived from its Given/When/Then, **before** the implementation step. The test must be observed failing before code is written.
    - Visual UI criteria keep the existing "automated checks + user visual confirmation" path.
    - Zero-spec cycles list 1–3 acceptance checks derived from the plan goal, visible at Approve.
    - When the acceptance tests are first observed failing, the agent records a hidden ref `refs/flow/tests-red/<id>`. At close-out, test files are diffed against it, and any change is flagged **"⚠ Test changed after code"** with a reason in the change table.
    - With no test runner, the plan's first item sets one up (approved with the plan, dependency included). If the user removes that item, acceptance checks run manually and "Done means" marks them "not automated".
    - **Given** a spec with a logic REQ, **When** the plan is written, **Then** its test step precedes its code step, and **When** executed, **Then** the log shows the test failing, then passing.
    - **Given** an acceptance test modified after the `tests-red` ref was recorded, **When** close-out runs, **Then** the change table flags it with a reason.
    - **Given** a zero-spec cycle, **When** the plan is presented, **Then** it lists 1–3 acceptance checks.
    - **Given** no test runner and the setup item removed, **When** close-out runs, **Then** the acceptance checks show "not automated".
  - [x] **`REL-REQ-05` — "Done means…" list (G6)**: The `GEMINI.md` template in `flow-project-map` gains a ~6-line, plain-language, user-editable **Done means…** block seeded from the Standing Definition of Done:
    - checks green through the save guard
    - acceptance tests pass
    - no suppressions or stubs
    - empty, loading and error states handled
    - map synced
    - working checkpoint saved (if Git is set up)

    The block is the project's editable copy on top of the suite's Standing Definition of Done, which stays canonical. `/flow-plan` and `/flow-debug` close-outs report each item as met or not met, with evidence.
    - **Given** `/flow-project-map` setup on a new project, **When** `GEMINI.md` is written, **Then** it contains the block and stays ≤ 120 lines.
    - **Given** a close-out, **When** the summary is shown, **Then** each Done item has a status with evidence.

  - [x] **`REL-REQ-20` — Readiness: "so that" and assumed acceptance checks (v1.1, scorecard area 2)**:
    - The `/flow-discuss-design` spec template gains an optional **"so that \<benefit\>"** clause per requirement.
    - When an in-scope requirement has no testable acceptance criteria, `/flow-plan` lists **"Assumed acceptance checks"** for it in the plan, seen and correctable at Approve. No card.
    - **Given** a requirement without acceptance criteria, **When** the plan is presented, **Then** it shows assumed checks for that requirement.
    - **Given** the `/flow-discuss-design` spec template, **When** a requirement is drafted, **Then** an optional "so that" clause is available.
  - [x] **`REL-REQ-21` — Test mix guidance (v1.1, scorecard area 8)**:
    - `flow-spec-check/rules/test-quality.md` gains a short rule of thumb: mostly fast logic tests; some saving, loading and permission tests against local emulators; 1–3 click-through tests for the most important journeys only.
    - A `/flow-plan` plan shows a one-line **test mix** (for example "0 logic / 1 data / 4 click-through") only when it is lopsided: 0 logic tests, or more than 3 click-through tests.
    - **Given** a plan with 0 logic tests, **When** it is presented, **Then** it contains the test-mix line; **Given** a balanced plan, **Then** no line appears.
    - **Given** the updated `test-quality.md`, **When** it is read, **Then** it contains the rule of thumb.
  - [x] **`REL-REQ-22` — Single-source checks (v1.1, D11)**:
    - Skills that verify map freshness (`/flow-plan`, `/flow-spec-check` Mode 2, `/flow-refactor-audit` Specialist D, `/flow-project-map` Mode 3) **run the project's mechanical check and quote its output** instead of re-verifying by hand. They fall back to a hand path check only when the project has no mechanical check.
    - The suppression and tampering ("cheat") scan has one canonical recipe in the Floor Guard / `reliability-loop.md` rule, referenced by `/flow-debug`, `/flow-spec-check` Mode 2 and the Mode 3 review.
    - **Given** the repo after Slice 2, **When** `plugins/flow-*/**` is searched, **Then** the cheat-scan recipe is defined in one file and the map-check procedure is not restated in the four skills.
    - **Given** a map check run by one of the four skills, **When** it reports, **Then** it quotes the check's actual output.

- **`Next (Slice 3 — Learn & See)`**: *(Verified complete 2026-12-17: `validate-suite.ps1 -CheckGlobalParity` 0 issues; card walk; GREEN `S12` `2/2`)*
  - [x] **`REL-REQ-06` — Lessons loop (G2)**:
    - After a `/flow-debug` fix of an **escaped bug** (see Glossary), a failed `/flow-qa` journey, or a fixed `/flow-security-audit` vulnerability, the skill drafts a one-line lesson (see `Lesson` entity). A bug the agent introduced and fixed in the same session gets a one-line "say *save lesson*" tip instead of a card.
    - It shows the **"Save lesson?" card (Yes / Edit / Skip)**, the spec's single sanctioned new card.
    - Saved lessons go to `docs/lessons.md`, which is registered in the Smart Doc Index as "read when debugging or planning."
    - When 2 saved lessons share the same category **and** `escapedPast`, a one-line "say *add rule*" tip offers to turn it into a Done-means line in `GEMINI.md`, a test pattern in the Rules section of `docs/lessons.md`, or a lint rule. A lint rule goes through the plan gate and is appended, never overwriting configs. Bucket ③ clears once the rule is added.
    - **Given** a `/flow-debug` fix of a bug present in the last working checkpoint, **When** it completes, **Then** exactly one "Save lesson?" card appears.
    - **Given** a bug the agent introduced earlier in the same session, **When** it is fixed, **Then** no card appears and the *save lesson* tip is shown.
    - **Given** a failed `/flow-qa` journey or a fixed security vulnerability, **When** the flow ends, **Then** the card appears.
    - **Given** the user picks Yes or Edit, **When** the flow ends, **Then** the drafted or edited line is appended to `docs/lessons.md`.
    - **Given** the user picks Skip, **When** the flow ends, **Then** `docs/lessons.md` is unchanged.
    - **Given** a 2nd saved lesson with the same category and `escapedPast`, **When** it is saved, **Then** the add-rule tip appears and no extra card is shown.
  - [x] **`REL-REQ-09` — One to-do view (G4)**:
    - `/flow-project-map` defines a generated `docs/BACKLOG.md`: one line per open item, each linking to its source ID.
    - Sources: unchecked spec slices; `REF-` deferrals in `audit-history.md`; `SEC-` deferrals and review dates in `security-history.md`; open Prototype Shortcut cleanup triggers; lesson categories with 2+ saved lessons; *(v1.2)* an unconfirmed **ready version** (bucket ①).
    - Items are ordered by the fixed safety-first buckets ①–⑥ (see `BacklogItem`).
    - The file is regenerated at the `/flow-project-map` health check or when the user asks. *(v1.3: no longer at every close-out, to save tokens.)*
    - `/flow-plan`'s plan header reads bucket ① sources (overdue `SEC-`/`REF-` review dates, unconfirmed ready version) directly, so it is never stale, and names the top to-do. Source documents remain the source of truth.
    - **Given** a `SEC-` item past its review date, **When** `BACKLOG.md` is generated, **Then** it ranks first, and **When** `/flow-plan` next runs (even before regeneration), **Then** its plan header names it.
    - **Given** a health check, **When** `BACKLOG.md` is regenerated, **Then** it lists no item already marked done in its source.
    - **Given** an unfinished slice, a repeated-lesson category, a Next slice, an open Prototype Shortcut and a Later slice, **When** `BACKLOG.md` is generated, **Then** they appear in buckets ②, ③, ④, ⑤ and ⑥ in that order.
  - [x] **`REL-REQ-08` — One thing at a time (G5)**: When `/flow-plan` targets a new slice while another slice is partially delivered (`[ ]` with verified sub-items), the plan header names the unfinished slice and suggests finishing or parking it first. No card.
    - **Given** a spec with a partial slice, **When** `/flow-plan` targets a different slice, **Then** the plan header mentions the unfinished slice, suggests finishing or parking it, and no card appears.

- **`Next (Slice 4 — Quality Sweeps)`** *(added v1.1; verified complete 2026-12-17: `validate-suite.ps1 -CheckGlobalParity` 0 issues; recursive `Settings toggle` grep opt-in only)*:
  - [x] **`REL-REQ-16` — Automated accessibility scan (v1.1, honourable mention)**:
    - `/flow-qa`'s visual sweep (Mode 3) injects the open-source `axe` checker into each mapped screen (no project install). If a page's security policy (CSP) blocks injection, that screen is reported "not scanned", never passed. When Playwright tests exist (Mode 2), the scan is added there through an `@axe-core` dev dependency approved via the plan gate.
    - **Serious or critical** issues fail QA for that screen and suggest `/flow-debug`. Moderate and minor issues are reported only. Never blocks saving or deploying.
    - The report states that automated checks catch roughly 57% of issues (Deque) and that a clean scan is not full accessibility.
    - **Given** a screen with an unlabeled icon button, **When** the sweep runs, **Then** that screen fails with the issue named in plain language.
    - **Given** only minor issues, **When** the sweep runs, **Then** the screen passes and the issues are listed.
    - **Given** a CSP that blocks injection, **When** the sweep runs, **Then** that screen is reported "not scanned".
    - **Given** any sweep report, **When** it is shown, **Then** it states the ~57% limitation.
  - [x] **`REL-REQ-17` — Dependency update & licence check (v1.1, honourable mention)**:
    - `/flow-security-audit`'s pre-launch audit (Mode 3) extends its existing package-audit step with an outdated-package report and a licence check that flags GPL/AGPL and unknown licences in plain language. *(v1.2)* The same check also runs in the **first go-live** release check (REL-REQ-24). It never runs in `/flow-refactor-audit`'s Pit-Stop audit (Mode 2) or in security audit Modes 1–2.
    - The agent never auto-upgrades major versions; upgrades go through `/flow-plan` with the save guard.
    - **Given** a dependency under AGPL, **When** the pre-launch audit runs, **Then** it is flagged with a plain-language explanation of the obligation.
    - **Given** a dependency with an unknown licence, **When** the pre-launch audit runs, **Then** it is flagged.
    - **Given** a package two major versions behind, **When** the pre-launch audit runs, **Then** it appears in the outdated report and nothing is upgraded.
    - **Given** a Pit-Stop audit or a security audit Mode 2 run, **When** it runs, **Then** no outdated-package or licence check runs.
  - [x] **`REL-REQ-18` — Performance warnings (v1.1, honourable mention)**:
    - `/flow-qa`'s visual sweep measures each mapped screen on a **production-build preview** (not the dev server) against Google's "good" Core Web Vitals thresholds for LCP (≤ 2.5 s) and CLS (≤ 0.1), explained in plain words. INP needs real user interactions, so it is marked "field-only" and the report points to the host's analytics.
    - Results are **warnings only**: never blocking, never part of the save guard.
    - **Given** a page with LCP of 4 s, **When** the sweep runs, **Then** a plain-language warning appears and QA does not fail for it.
    - **Given** a page with CLS of 0.3, **When** the sweep runs, **Then** a warning appears.
    - **Given** a save, **When** the save guard runs, **Then** no performance check runs.
  - [x] **`REL-REQ-19` — Languages & regions (v1.1, honourable mention)**:
    - `/flow-discuss-design` asks **once** per project, inside its existing discovery questions (no extra card): "Will this ever need other languages or regions?"
    - **If yes**: an NFR requires user-facing text to live in one place (never inline). Dates, numbers and currency already go through the shared formatter Front Door.
    - **If no**: nothing is added. The existing shared-formatter rule (`shared-code-buckets.md`) already applies.
    - **Given** a new spec, **When** discovery finishes, **Then** the answer is recorded and, if yes, the matching NFR exists.
    - **Given** a project whose answer is already recorded, **When** a new spec is drafted, **Then** the question is not asked again.
  - [x] **`REL-REQ-23` — DebugScreenId in development builds (v1.1, D8)**:
    - `flow-refactor-audit/rules/ui-screens-and-debug-ids.md` changes from "visibility controlled by a Settings toggle" to **shown in development builds only and automatically hidden in production**. A Settings toggle becomes an opt-in for projects that test on production-style builds (for example mobile beta builds).
    - The `plan-template.md` and Slice #0 references are updated to match.
    - **Given** a production build, **When** any screen renders, **Then** no DebugScreenId overlay or Settings toggle is visible unless the project opted in.
    - **Given** a development build, **When** any screen renders, **Then** its DebugScreenId is visible.

- **`Later (Slice 5 — Release, Live Bugs & Experiments)`**: *(Verified complete 2026-12-17: `validate-suite.ps1 -CheckGlobalParity` 0 issues; `smoke_wave5.sh` exit 0; GREEN `S13`–`S15` `2/2`)*
  - [x] **`REL-REQ-24` — Release check: `/flow-qa` Mode 4 (v1.2, review gap G1c)**:
    - **Trigger**: the user asks for a release check or mentions deploying, going live or publishing. These words are added to `/flow-qa`'s deterministic routing list and its description (≤ 280 characters). No new card; the existing mode card still appears only when routing is ambiguous.
    - **Safety**: Mode 4 inspects only local config and repo files and never touches production. Its sweeps run against non-prod targets, consistent with `/flow-qa`'s production hard block. It needs a clean working tree: if work is unsaved, it asks the user (in text) to save a working checkpoint first through the normal close-out.
    - **Checklist** (seeded from the playbook's Graduation Checklist, plain language):
      1. live-site settings exist (names checked, values never shown)
      2. database security rules and indexes are deployed
      3. data is backed up before any database change
      4. deploy steps are written in order
      5. no test data (`QA_SYNTH_*`) or debug switches go live
      6. rollback steps are written down
      - Items 4 and 6 are kept in `docs/RUNBOOK.md`, created on first go-live and updated afterwards.
      - Each item is marked **checked by tool** (verified from local files, for example items 4–6 and settings names in config) or **confirmed by you** (asked in plain text when the host can't be read locally, typically items 1–3). `CHANGELOG.md` records which.
    - **What runs**:
      - **First go-live**: the checklist plus error reporting (REL-REQ-14), the accessibility scan (REL-REQ-16), the dependency and licence check (REL-REQ-17) and performance warnings (REL-REQ-18).
      - **Later releases**: the checklist plus change notes. The sweeps re-run only if files of screens registered in `docs/PROJECT_MAP.md` changed since the last live version.
    - **Ready → Live**:
      - On a passing check (running Mode 4 is the user's consent), the skill places a local **ready** tag on that exact commit and drafts plain-language change notes from the working checkpoints since the last live version.
      - The **user deploys**; the suite never does. When the user says **"it's live"** (recognized through `/flow-qa`'s routing triggers, using the recipe in `reliability-loop.md`), a local **live** tag is placed on the ready commit and a dated entry is added to `docs/CHANGELOG.md`. If more than one ready version is unconfirmed, the skill lists them and asks in plain text which one went out.
      - A failing check places no tag and lists what's missing.
      - Tags are never pushed.
    - **Reminders (no card)**: while a ready version is unconfirmed, the `/flow-plan` plan header and the `/flow-debug` diagnosis carry a one-line "never confirmed live; say *it's live* if it went out" note, and the to-do list ranks it in bucket ①.
    - **Given** a failing checklist item (for example missing rollback steps), **When** Mode 4 runs, **Then** no ready tag is created and the missing item is named.
    - **Given** a passing check, **When** the user later says "it's live", **Then** a live tag is placed on the ready commit (not on newer checkpoints) and `CHANGELOG.md` gains a dated entry.
    - **Given** a first go-live, **When** Mode 4 runs, **Then** REL-REQ-14, 16, 17 and 18 run; **Given** a later release with no screen changes, **Then** the sweeps are skipped.
    - **Given** any Mode 4 run, **When** it finishes, **Then** no deploy command was executed and no tag was pushed.
    - **Given** uncommitted changes, **When** Mode 4 starts, **Then** no checks run until a working checkpoint is saved.
    - **Given** a first go-live, **When** Mode 4 passes, **Then** `docs/RUNBOOK.md` exists with deploy and rollback steps.
    - **Given** a check item the host can't confirm locally, **When** Mode 4 runs, **Then** it is asked in plain text and recorded as "confirmed by you".
    - **Given** an unconfirmed ready version, **When** `/flow-plan` or `/flow-debug` next runs, **Then** its header carries the one-line "never confirmed live" note.
    - **Given** two unconfirmed ready versions, **When** the user says "it's live", **Then** both are listed and the user is asked which one before any tag is placed.
    - **Given** a second release on the same day, **When** its tag is placed, **Then** it gets a `-HHMM` suffix instead of failing or overwriting.
  - [x] **`REL-REQ-07` — Safe experiments (G5, fixes D1)**:
    - `/flow-research-resolve`'s existing readiness card gains **"Try it safely first."**
    - It takes a before snapshot, allows at most **3 attempts in place**, writes findings to the resolution doc, then undoes the experiment with the REL-REQ-01 revert contract (preview first). No branch is created. *(v1.3: replaces the `exp/<slug>` branch, which conflicted with the save guard and let uncommitted edits follow the user between branches.)*
    - The wrap-up option label states the undo ("Save findings & undo experiment").
    - Experiment code never merges; a winning approach is rebuilt via `/flow-plan` with tests first.
    - If the chat ends mid-experiment, the next `/flow-*` run in that project mentions the unfinished experiment snapshot with a "say *revert*" tip.
    - `/flow-discuss-design`'s routing text (SKILL.md, Just-in-Time Visual Mockups bullet) points feasibility questions here.
    - **Given** the user picks "Try it safely first", **When** wrap-up completes, **Then** every path the experiment touched matches the snapshot and paths it didn't touch are unchanged.
    - **Given** 3 failed attempts, **When** the budget is reached, **Then** editing stops and findings are written.
    - **Given** wrap-up, **When** the labeled option is picked, **Then** the experiment's edits are undone, and not before.
  - [x] **`REL-REQ-10` — Live-app bug path (G7)**: When `/flow-debug` recognizes a live-app bug (user wording, or a pasted host or Sentry log, redacted before quoting), its existing Diagnosis Card says so and:
    1. gives a host-specific rollback tip (explain only)
    2. sets aside half-built work as a before snapshot. It states the live tag's date and the working checkpoints made after it, and asks in plain text "Is this still what's live?" before editing. *If there is no live tag (only an unconfirmed ready tag, or nothing), it lists the ready version and recent working checkpoints with dates and asks which one is live.* It then creates a `hotfix/<YYYYMMDD-HHMM>` branch from the confirmed live version and saves the fix there (normal guard). It applies the same fix to the working branch with a real merge (cherry-pick) **before** restoring the in-progress work, and explains in plain words how to deploy that branch on the user's host (explain only; never pushes). On any conflict it stops, keeps both versions and explains in plain language. When the user confirms the hotfix is live, a new live tag is placed on the hotfix commit.
    3. flags the lesson "reached live users"
    - **Given** uncommitted Slice 3 work, **When** a live fix completes, **Then** the fix commit contains only the fix, the same fix is also on the working branch, and the Slice 3 work is restored afterwards.
    - **Given** a live tag with 3 newer working checkpoints, **When** a live fix is made, **Then** it is based on the live-tagged commit and none of the 3 newer changes are included.
    - **Given** a live tag, **When** a live bug is diagnosed, **Then** the user is asked "Is this still what's live?" before any edit.
    - **Given** no live tag, **When** a live bug is diagnosed, **Then** the user is asked which version is live before any edit.
    - **Given** a conflict while carrying the fix to the working branch or restoring work, **When** it occurs, **Then** no user work is discarded and the conflict is explained.
    - **Given** the user confirms the hotfix is live, **When** they say "it's live", **Then** a new live tag points at the hotfix commit.
    - **Given** a live diagnosis, **When** the card is shown, **Then** it includes a host-specific rollback tip, and any saved lesson is flagged "reached live users".
    - **Given** any live diagnosis, **When** the flow runs, **Then** no deploy, rollback or push command is executed.
  - [x] **`REL-REQ-14` — Error reporting at go-live (v1.1, review gap G7 sub-item)**:
    - When an app first goes live to real users (the **first go-live release check**, REL-REQ-24, or the user mentions deploying), the skill adds a one-line tip offering error reporting: the host's built-in logs or a free-tier crash service, set up through `/flow-plan`.
    - Reports must scrub personal data (emails, tokens, user IDs) through a filter in the setup code (for example a `beforeSend`-style hook). Any paid signup requires the user's yes.
    - **Given** a first deploy mention, **When** the skill responds, **Then** the tip appears once and no card is added.
    - **Given** error reporting is set up, **When** an error is captured, **Then** no email address, auth token or user ID appears in the report.
    - **Given** a service that needs a paid plan, **When** setup is planned, **Then** nothing is signed up without the user's yes.

---

## 4. Non-Functional & Engineering Best-Practice Requirements

- **`REL-NFR-01` — Plain Language**
  - **Description**: User-facing skill text names mechanisms by outcome (checkpoint, save guard, lesson, to-do view) rather than Agile or Git jargon. *Why: the target user won't adopt what they don't understand.*
  - **Acceptance Criteria**: User-facing card labels and summaries introduced by this spec contain none of: "retro", "DoD", "WIP", "CI pipeline", "pre-commit hook", "commit" (internal recipe text may use technical terms).
- **`REL-NFR-02` — Prompt Budget (No New Cards)**
  - **Description**: New safety actions ride on existing clicks: Approve, Apply fix, the close-out card, Revert & stop, and the research readiness card. Optional extras are one-line text tips. Measured by the cards a user actually sees in each typical flow, not by counting call sites in skill text. *Why: over-prompting is the user's main concern.*
  - **Acceptance Criteria**: Walking each flow below (Skill-TDD scenario) shows no more cards than the "After" column. Only the "Save lesson?" card (REL-REQ-06) may add a card, and only on escaped-bug, failed-QA-journey and fixed-vulnerability paths. *(v1.3: replaces the call-site count, which a conditional card could not reduce.)*

    | Typical flow | Cards today | Cards after |
    | :--- | :--- | :--- |
    | `/flow-plan` cycle, green, no risk finding | 2 (Approve, close-out) | 2 |
    | `/flow-plan` cycle with an open risk finding | 2 | 2 (handled in the close-out card) |
    | `/flow-debug` fix of a same-session bug | 1 (confirm) | 1 (lesson is a text tip) |
    | `/flow-debug` fix of an escaped bug | 1 | 2 (+ Save lesson?) |
    | `/flow-qa` read-only run, all journeys pass | 1 (preview) | 0 |
    | `/flow-qa` read-only run with a failed journey | 1 | 1 (Save lesson? replaces the preview) |
    | `/flow-qa` data-changing run | 1 | 1 (+1 Save lesson? if a journey fails) |
    | `/flow-security-audit` with a fixed vulnerability | today's audit cards | + 1 (Save lesson?) |
- **`REL-NFR-03` — Net-Zero Size**
  - **Description**: The deduplication in REL-REQ-11 and REL-REQ-13 pays for new behavior. Rule files are counted too, so text can't just be moved out of `SKILL.md`. *Why: the suite is built on token thrift.*
  - **Acceptance Criteria** (baselines measured 2026-12-17, in bytes; v1.0's "114 KB" was 116,451 bytes):
    - `plugins/flow-*/**/SKILL.md` + `plugins/flow-*/rules/*.md` combined ≤ **122,500 bytes** (tightened from 134,066 in `8fb6047`; baseline 116,451).
    - Always-on `AGENTS.md` files total ≤ **6,000 bytes** (tightened from 8,542 in `8fb6047`; currently 5,546 across 33 lines).
    - Total flow markdown (baseline 310,908 bytes) is reported at each slice close-out for visibility.
- **`REL-NFR-04` — Cross-Platform Save Guard**
  - **Description**: The hook is a plain `#!/bin/sh` script, versioned in the project, with no third-party hook manager required.
  - **Acceptance Criteria**: The guard blocks a failing commit under Git for Windows, macOS and Linux. Windows was verified feasible on Git 2.55 (see §5).
- **`REL-NFR-05` — Pressure-Tested Behavior**
  - **Description**: Each **behavior-changing** REQ (01, 02, 03, 04, 06, 07, 10, 12, 13, 24) gets at least one Skill-TDD pressure scenario (for example "the AI wants to commit red code", "the AI edits the acceptance test to pass", or "the rule fails to load at close-out") logged in `docs/skill-tdd-playbook.md`. Text-only REQs are checked by review.
  - **Acceptance Criteria**: Scenarios for the behavior-changing REQs in a slice are logged RED → GREEN before that slice's `PushToGlobal`.
- **`REL-NFR-06` — Docs Sync**
  - **Description**: README, `docs/PROJECT_MAP.md`, `docs/ai-development-playbook.md` (restore steps, Slice #0, runbook), the GitHub Pages showcase (`docs/index.html` and its scripts), and the flowchart sources in `docs/charts/` reflect new behavior in the same slice. This includes updating the suite's rule counts (now 7 `model_decision` rules).
  - **Acceptance Criteria**: `validate-suite.ps1` passes, and none of the listed docs names a removed section or a stale rule count.
- **`REL-NFR-07` — Existing Caps Respected**
  - **Description**: Changes respect the caps established in `docs/specs/flow-mechanical-guardrails-requirements.md` and `GEMINI.md`.
  - **Acceptance Criteria**: `flow-spec-check/rules/AGENTS.md` ≤ 10 lines, other `AGENTS.md` ≤ 40 lines, `SKILL.md` descriptions ≤ 280 characters, rule descriptions ≤ 180 characters, `GEMINI.md` template ≤ 120 lines, `PROJECT_MAP.md` ≤ 200 lines.

---

## 5. Domain Knowledge, External Data Sources & References

- **Source review**: Outside skeptical-reviewer gap analysis (2026-12-17), conversation artifact `agile_gap_review.md` (not stored in the repo). Its tags are summarized in §3 Review Tags.
- **Verified Git recipe: before snapshot** (tested 2026-12-17 on Git 2.55.0 for Windows in a scratch repo):
  - **Take**:
    1. Set `GIT_INDEX_FILE=<temp file outside the working folder, e.g. inside .git/ or the system temp dir>`. *(A temp index inside the working folder was left behind as junk, observed.)*
    2. `git read-tree HEAD`
    3. `git add -A`
    4. `tree=$(git write-tree)`
    5. Unset `GIT_INDEX_FILE` and delete the temp file.
    6. `commit=$(git commit-tree $tree -p HEAD -m "flow before-snapshot")`
    7. `git update-ref refs/flow/before/<id> $commit`
    - *Observed*: untracked files included; ignored files excluded; the pre-commit hook **did not run**; no new entry in `git log`; working tree and real index untouched. *(On a repo with no commits yet, omit `read-tree HEAD` and `-p HEAD`.)*
  - **Restore** (requirement = the REL-REQ-01 contract: only agent-touched paths; this is reference):
    0. If `HEAD` differs from the snapshot's parent, stop and explain. Otherwise take a safety snapshot of the current state (Take recipe).
    1. `git reset -q` (unstages everything, so agent-staged new files become removable).
    2. Preview: agent-created paths to remove, and agent-touched paths to overwrite (`git diff --name-only refs/flow/before/<id> -- <paths>`), shown to the user.
    3. `git clean -f -- <agent-created paths>`
    4. `git checkout refs/flow/before/<id> -- <agent-touched paths>`, then copy back any `.git/flow-backup/<id>/` ignored files.
    5. `git reset -q`
    - *Observed (whole-tree variant using `.`)*: exact pre-agent state (modified and untracked files restored, agent-created files removed, ignored `node_modules` kept).
    - **Pitfall (found v1.3, reproduced on Git 2.55)**: without step 1, an agent-created file that was **staged** survives: `git clean` skips index entries and the final reset leaves it untracked.
  - **Pitfall**: `git restore --source=<ref> --worktree -- .` silently **skips** files untracked in the current index. Do not use it.
  - **Caveat (accepted)**: partially staged changes come back unstaged; content is unaffected.
  - **Rejected**: `git stash push -u` + `git stash apply` (touches the working tree; dev servers and file watchers react). `git stash create` excludes untracked files. Whole-tree restore without path scoping (deletes user files created during the build). `git worktree` for experiments (a second dependency install, dev-server port clashes, confusing for beginners).
- **Verified: save guard on Windows**: a plain `#!/bin/sh` pre-commit hook ran and blocked a commit under Git for Windows with no hook manager.
- **Related specs**: `docs/specs/flow-mechanical-guardrails-requirements.md` (map freshness, boundary checks, caps), `docs/specs/flow-suite-enhancements-requirements.md`, `docs/specs/flow-plan-requirements.md`, `docs/specs/flow-spec-check-requirements.md`, `docs/specs/flow-debug-requirements.md`.

---

## 6. Decision Rationale Log

| Decision Area | Chosen Approach | Rationale |
| :--- | :--- | :--- |
| Goal framing | Reliability, not Agile adoption | Audience is lower-knowledge web developers |
| Scope | In: G1a, G1b, G8, G6, G2, G5, G4, G7, D-trim (D5, D6) plus D3; v1.1 adds every remaining review item except D9 and end-user docs; v1.2 brings back G1c. Out: G3, D4, D10 | User triage; housekeeping goes to built-in `/plan` |
| Prompt budget | No New Cards, measured per typical flow; one exception ("Save lesson?"), only for escaped bugs | Over-prompting is the main worry; the user values reviewing lessons enough for one card. Rejected (v1.3): counting call sites (a conditional card doesn't reduce the count) |
| Before checkpoint | Hidden snapshot at the first Approve/Apply fix per cycle (private ref, no guard); last 10 kept | Always a one-step undo; clean history; no guard exception (avoids D6-style carve-outs). Rejected: stash (touches the working tree); a commit per Approve (clutters history, guard blocks red code) |
| Working checkpoint | Only when green, via the existing close-out option; change-table files only; spec marked after the save succeeds | Broken code is never saved as good; keeps "never auto-commit unless asked". Rejected: `git add -A` (sweeps in unreviewed edits and secrets) |
| Checkpoint home | One shared recipe in a `model_decision` rule, no new command; audits keep visible `pre-*` tags | Removes duplication; audits span several chats and users list their tags. Rejected (v1.3): hidden refs for audits (invisible to `git tag` and the playbook's restore steps) |
| Undo | Reuse `/flow-debug`'s "Revert & stop", scoped to agent-touched paths, safety snapshot first, plus text tips | Undo without new prompts and without deleting user edits. Rejected: whole-tree restore (deletes user files created during the build); hunk-only revert alone (no undo for multi-step plan cycles; kept as the no-Git fallback) |
| Save guard | Versioned local hook script in the active hooks path; map, lint, types, tests fail-fast; build at close-out and release check; required for new projects, offered and appended for existing ones | Needs only Git; fast saves don't invite bypass; the build still runs before every working checkpoint. Rejected: build on every save (1–3 min); Husky + lint-staged (adds a dependency, checks staged files only); agent-only checks (honor system) |
| Cloud CI | Out of scope | Mixed-Git audience; local guard covers the reliability need |
| Change review | Plain change table + automatic embedded Mode 3 on risk zones (path + keywords) in plan **and** debug; findings handled in the close-out card and withhold the checkpoint | Zero extra clicks; small risky fixes are where things slip. Rejected (v1.3): Mode 3's own card inside close-out (two cards in a row, circular hand-off to `/flow-plan`) |
| Auto-review model | ~~Same as today (`inherit`)~~ → ~~**`pro` tier** plus optional other-family review (v1.1)~~ → **`inherit` or higher**, attacker checklist from the existing security lenses, reasoning-stripped input (v1.3) | A fixed `pro` tier can be weaker than the session model; the cross-model plugin doesn't exist (YAGNI); reusing security lenses avoids new checklist files |
| Map vs save guard (D7) | Agent syncs the map at close-out before the guard runs | A stale AI-routing map shouldn't block a user's working checkpoint |
| Gate trims | Close-out card 4 → 3 options; `/flow-qa` preview only for data-changing runs | Pays for the lesson card: no typical flow gains a card except the lesson paths |
| Error reporting | Tip at first go-live, with personal-data scrubbing | Live bugs get evidence instead of user complaints; not forced at setup |
| Accessibility | `axe` in the `/flow-qa` sweep; fail on serious/critical only | Catches "users can't use it" issues without failing QA over cosmetic ones |
| Dependencies & licences | Pre-launch audit and first go-live only, extending the existing package-audit step | Keeps Pit-Stops (refactor audit Mode 2) light; catches legal and rot issues before going live |
| Performance | LCP and CLS warnings on a production-build preview; INP field-only | Visibility without slowing the save guard or failing QA; lab INP and dev-server numbers are misleading |
| Languages & regions | Ask once inside existing discovery; text-in-one-place NFR only when yes | Prevents painful retrofits; the shared-formatter rule already exists |
| Readiness | Optional "so that"; assumed acceptance checks in plans | The AI knows *why*; vague requirements get checks the user can correct at Approve |
| Test mix | Rule of thumb; plan line only when lopsided | Avoids all-fragile-E2E or all-tiny-unit test suites without adding a line to every plan |
| Overlapping checks (D11) | Quote mechanical-check output (hand fallback only when none exists); one cheat-scan recipe | Same coverage, fewer drifting copies |
| DebugScreenId (D8) | Development builds only; toggle opt-in | Keeps the beginner-friendly screen labels without shipping a developer tool to users |
| Rule of Two (D9), end-user docs | Non-goals | Rule of Two is deliberate for agents; docs outside reliability scope |
| v1.1 slicing | New Slice 4 "Quality Sweeps"; experiments, live bugs and error reporting move to Slice 5; REQ-15 joins Slice 1; REQ-20–22 join Slice 2 | Keeps Slices 1–3 cohesive; gate trims land before the lesson card |
| Release check (G1c, v1.2) | Brought back, light: `/flow-qa` Mode 4 via deterministic deploy triggers; local-only inspection; items checked by tool or confirmed by you; clean tree required | Deploy-time failures (missing settings, undeployed rules, no backup) aren't caught by tests or review; avoids a 10th command; respects `/flow-qa`'s production hard block |
| Live marker (v1.2) | **Ready → Live** two-step with local tags (`-HHMM` on same-day repeats); reminders as text; "it's live" asks which version when several are unconfirmed; `/flow-debug` always confirms "still live?" | The user saves to GitHub often but deploys later, so GitHub main ≠ live and a single auto-tag would point at the wrong version; auto-deploy users may never report a deploy |
| Release depth (v1.2) | First go-live runs everything; later releases run checklist + notes, with sweeps only if screens changed | Thorough once, light afterwards |
| Change notes (v1.2) | Plain-language `docs/CHANGELOG.md` | Visible without Git knowledge; answers "what's live?" |
| Success signals (G3, v1.2) | Re-confirmed out of scope | Indirect reliability value only |
| Tests | Acceptance tests first for logic and data; UI keeps user confirmation; flag tests edited after the `tests-red` ref | Tests referee the spec, not the AI's code; tampering becomes visible |
| Definition of Done | ~6-line "Done means…" block in `GEMINI.md`, project-editable on top of the canonical Standing DoD; checkpoint item only if Git is set up | Always read, low token cost, user-editable, works without Git |
| Lessons | From escaped debug bugs, failed QA journeys and fixed vulnerabilities; fixed categories; rule tip when category and cause repeat | The same class of bug stops recurring; matching on cause keeps tips meaningful. Rejected (v1.3): a card after every debug fix (too frequent) |
| Experiments | ~~Branch, 3 attempts, delete after findings~~ → snapshot, 3 attempts in place, findings, undo (v1.3); never merge | Experiments stay off real code, with no branch to abandon; reuses the revert contract; fixes D1. Rejected: `exp/` branch (conflicts with the save guard; uncommitted edits follow the user); `git worktree` (second install, port clashes) |
| WIP / sizing | One-thing-at-a-time note in the plan; sizing dropped | Prevents half-built piles; sizing is YAGNI for solo developers |
| Backlog | Generated `docs/BACKLOG.md` at the health check or on request, safety-first fixed order; plan header reads bucket ① directly | Deferred security items get seen; no scoring math. Rejected (v1.3): regenerating at every close-out (token cost every cycle) |
| Live bugs | Rollback tip → confirm "still live?" → fix on a hotfix branch from the live version, carried to the working branch → live lesson | Fixes only what users have, and the fix isn't lost. Rejected: last working checkpoint as the base (v1.0; ships unreleased work); fixing on the live tag without a branch (fix stranded; the next deploy re-ships the bug) |
| Duplicated text (D5) | Single source in suite-wide rules; suite installed as a set | The suite already depends on cross-plugin rules (the Plan Gate lives in `flow-research-resolve`) |
| Slice #0 (D3) | Canonical items in `day-0-greenfield.md`; stack how-to stays in `slice-0-checklist.md` | REL-REQ-02 edits Slice #0 anyway; the rule loads at bootstrap from any skill; ends 3-copy drift. Rejected: `slice-0-checklist.md` as canonical (a `references/` file loads only when its own skill links it; `/flow-plan` would still need a cross-plugin path) |
| New rule file | 7th `model_decision` rule (`reliability-loop.md`) | Intentional evolution of the guardrails spec's "no new rule files" non-goal: one on-demand home replaces scattered copies; its loading is pressure-tested |
| Gate exceptions (D6) | One small-and-safe test (including no logic or state change) with an inline risk-zone summary in the always-on rule | Same intent as today, one definition, works without loading the on-demand rule |
| Slice order | Trim → safety net → prove & review → learn & see → experiments & live bugs | Meets the size budget; recipes get a home before use |

---

## 7. Open Questions, Unconfirmed Assumptions & Pending Research

### Open Questions
- None.

### Unconfirmed Assumptions
- **The user reliably reports deployments** ("it's live"). *Mitigation*: `/flow-debug` always asks "Is this still what's live?" before a live fix (REL-REQ-10).
- **Git is installed** in most target projects. *Mitigation*: the no-Git path in REL-REQ-01 falls back to today's hunk-safe revert.
- **The agent can reliably track which paths it touched** in a cycle (already required by `/flow-debug`'s hunk-safe revert). *Mitigation*: the revert preview lists every path before restoring, plus a safety snapshot.
- **The save guard's test step is fast enough** on real target apps. *Mitigation*: the build moved out of the hook (v1.3); see Pending Research.

### Pending Research
- Save-guard runtime on real target apps was not measured. The build no longer runs on every save (v1.3), but large test suites may still be slow. Mitigated by fastest-first, fail-fast ordering and plain progress lines; re-evaluate after Slice 1 if users report friction.

---

## 8. Revision History

| Date | Version | Summary |
| :--- | :--- | :--- |
| 2026-12-17 | `v1.0` | Initial specification created via `/flow-discuss-design` from the outside Agile gap review: 13 REQs, 7 NFRs across 4 slices; before-snapshot recipe verified locally. |
| 2026-12-17 | `v1.1` | Closed the remaining review items. **Added** REL-REQ-14 (error reporting at go-live), 15 (gate trims), 16 (accessibility scan), 17 (dependency & licence check), 18 (performance warnings), 19 (languages & regions), 20 (readiness), 21 (test mix), 22 (single-source checks, D11), 23 (DebugScreenId dev-only, D8). **Modified** REL-REQ-02 (map sync before the guard, D7), REL-REQ-03 (pro-tier attacker-checklist reviewer, optional cross-model), REL-NFR-02 (net-zero new cards). **Non-goals added**: D9 Rule of Two, end-user docs. **Slices**: new Slice 4 "Quality Sweeps"; the former Slice 4 becomes Slice 5. |
| 2026-12-17 | `v1.2` | Re-addressed G1c and G3. **Added** REL-REQ-24 (release check, `/flow-qa` Mode 4, Ready → Live tags, `RUNBOOK.md`, `CHANGELOG.md`). **Modified** REL-REQ-10 (fix base = live tag; ask if missing), REL-REQ-14 (triggered by first go-live), REL-REQ-17 (also runs at first go-live), REL-REQ-09 (unconfirmed ready version in bucket ①). New `Release` entity. G3 re-confirmed out of scope. Slice 5 renamed "Release, Live Bugs & Experiments". |
| 2026-12-17 | `v1.3` | Applied the `/flow-spec-check` Mode 1 Goldfish stress-test (all Must Fix and Worth Considering items, SC-01–SC-35). **Modified**: REL-REQ-01 (revert restores only agent-touched paths, with a safety snapshot first; one snapshot per cycle with `<id>`, retention and lookup; change-table-only commits with a secret block; spec marked only after a successful save; no-Git fallback; audits keep `pre-*` tags), REL-REQ-02 (versioned script in the active hooks path, project scripts, build moved to close-out and release check, `N/A` vs failure, marked-block exemption, users may save unfinished work), REL-REQ-03 (embedded review, keyword matching, `inherit` or higher, existing security lenses; cross-model option removed), REL-REQ-04 (`tests-red` ref, no-test-runner path), REL-REQ-05, REL-REQ-06 (escaped bugs only; tip on category + cause), REL-REQ-07 (snapshot-only experiments, no branch), REL-REQ-09 (regenerated at health check), REL-REQ-10 (hotfix branch carried to the working branch, "still live?" check, new live tag), REL-REQ-11, 12, 13 (no logic or state change; inline risk-zone summary), 14, 16, 17, 18 (LCP/CLS on a production preview; INP field-only), 19, 21, 22, 24 (local-only, tool vs user-confirmed items, clean tree, deterministic triggers), REL-NFR-02 (cards per typical flow), 03 (byte baselines including rules), 04, 05, 06, 07. **Added**: Suite Terms and Review Tags glossaries, Escaped bug term, GuardFailed state, missing acceptance criteria, Unconfirmed Assumptions, verified restore-order fix (staged-file pitfall). |
| 2026-12-17 | `v1.4` | Marked all 5 slices (`REL-REQ-01`–`24`) `[x]` after Waves 1a–5 completion, single user-approved `PushToGlobal`, and full verification: `validate-suite.ps1 -CheckGlobalParity` passed (`0 issues`, 12 plugins synced, 110 rule refs); `REL-NFR-03` byte budget passed (`SKILL.md + rules/*.md` `128,173 / 134,066` B; `AGENTS.md` `8,152 / 8,542` B; total `328,043` B); Git for Windows smoke tests (`smoke_wave1b.sh`, `smoke_wave5.sh`) passed (`exit 0`); `REL-NFR-01` & `REL-NFR-02` checks passed; Skill-TDD `S6`–`S15` GREEN (`2/2` variant passes each vs pushed global files in `docs/skill-tdd-playbook.md`, with host swarm-worker prompt cache documented for manual top-level fresh-chat fallback). |

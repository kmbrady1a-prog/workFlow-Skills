# Part 4 Technical Deep Dive: `/flow-project-map` — Low-Token Spatial Routing, Readiness Ledger & Backlog

> **Series Context**: Part 4 of the 11-part WorkFlow-Skills Technical Deep Dive Series. Examines how `plugins/flow-project-map/` (`v0.2.0`, **"Flow Project Map"**) preserves architectural continuity across independent single-purpose AI chats using a 2-file Project Context Kit (`GEMINI.md` + `docs/PROJECT_MAP.md`), deterministic map-freshness and boundary recipes, an on-demand release readiness ledger (`docs/FLOW_STATUS.md`), and a generated-only prioritized backlog (`docs/BACKLOG.md`).

---

## 1. Problem Framing, Plugin Surface & Setup Prerequisites

In AI-assisted engineering, most conversations are **independent and single-purpose**—one fresh chat per feature, bug, or refactor rather than sequential continuations of a previous chat (`docs/specs/flow-project-map-requirements.md` §1). Without a structured routing kit, every cold-start conversation burns tokens in two ways:
1. **Blind codebase wandering**: Listing directories and opening unrelated source files to discover where a screen, modal, or service lives.
2. **Spec/doc over-reading**: Reading unrelated specifications inside `docs/specs/` just to confirm invariants.

### Plugin Surface & Token Discipline (`plugins/flow-project-map/`)
- **Manifest (`plugin.json`)**: Registers `flow-project-map` (`v0.2.0`, `"Flow Project Map"`) with three suggested prompts covering Mode 1 (New Project), Mode 2 (Existing Scan), and Mode 3 (Health Check).
- **Always-On Rule (`rules/AGENTS.md`)**: Strictly `6` lines of plain Markdown with **zero YAML frontmatter**, keeping always-on prompt overhead minimal.
- **Skill Workflow (`skills/flow-project-map/SKILL.md`)**: `96` lines with a trigger-only description (`<= 280` chars per `scripts/validate-suite.ps1`) orchestrating Step 0 workspace validation, Step 1 mode detection, Modes 1–3, and the mandatory `Next Steps` + `Session Hygiene` footer.
- **Progressive-Disclosure References (`6` files)**:
  - `references/gemini-template.md` — `GEMINI.md` full starter template and non-destructive merge block.
  - `references/project-map-template.md` — `docs/PROJECT_MAP.md` 1-line table layout and `SCR-001` standard.
  - `references/slice-0-checklist.md` — Stack-specific Slice #0 notes linking `plugins/flow-refactor-audit/rules/day-0-greenfield.md`.
  - `references/mechanical-checks.md` — Deterministic map freshness, Front-Door AST linters, Scoped Ratchet, and `scripts/save-guard.sh`.
  - `references/readiness-ledger.md` — Canonical `RDY-REQ-01`–`08` / `RDY-NFR-01`–`05` protocol for `docs/FLOW_STATUS.md`.
  - `references/backlog-template.md` — Generated-only `docs/BACKLOG.md` template (`## Readiness Summary` + buckets `①`–`⑥`).

### Setup Prerequisites & Declined External Tools (`MAP-NFR-01`)
- **Zero-Install Core**: Installing the plugin requires only native Antigravity plugin sync (`scripts/sync-plugins.ps1 -Direction PushToGlobal`). No Python runtime, Node daemon, or MCP server is required for core mapping.
- **Optional Tooling for Full Guardrails**: Local Git enables `refs/flow/experiment/<id>` detection, `scripts/save-guard.sh` pre-commit hooks, and diff-based `docs/FLOW_STATUS.md` staleness; stack linters/runners (`Node`, `ESLint`, `pytest`, `Ruff`, `Detekt`, `flutter_test`) are required only when enabling §1/§2 recipes in `references/mechanical-checks.md`.
- **Declined AST/MCP Alternatives (`docs/specs/flow-project-map-requirements.md` §5)**:
  - [`Graphify`](https://github.com/Graphify-Labs/graphify) requires Python CLI + MCP/rules setup, consumes LLM tokens indexing Markdown docs, produces noisy Git diffs, and does not enforce `"Read ONLY When..."` spec triggers.
  - [`RepoMesh`](https://repomesh.app/) requires a local desktop app + MCP server and restricts deep AST graphing to TS/JS, Python, Go, and Java—omitting Dart/Flutter and Kotlin while leaving architectural Golden Rules and spec triggers unsolved.

---

## 2. Always-On Global Rule (`rules/AGENTS.md`) — 4 Invariants

Because `plugins/flow-project-map/rules/AGENTS.md` is injected into every workspace conversation, it enforces only **4 high-signal invariants**:

1. **Auto-Detection (Once/Chat)**: In an active workspace missing `GEMINI.md` or `docs/PROJECT_MAP.md`, briefly offer once (non-blocking) to run `/flow-project-map`.
2. **Low-Token 1-Hop Routing & `/flow-debug` Carve-Out**: Consult `docs/PROJECT_MAP.md` **before** directory listings, broad greps, or opening `docs/specs/`. Jump directly to mapped `SCR-001`+ Screen IDs, parent-owned sub-views, and Shared Front Doors; open `docs/specs/*.md` **only** when its `"Read ONLY When..."` trigger matches. *Carve-out*: During active `/flow-debug` triage, Path A direct error-anchor lookups (`<= 4` reads) and Path B's bounded 1-check live probe may execute before reading `docs/PROJECT_MAP.md`.
3. **Auto-Update Guardrails (4 Rules)**: At task completion, update `docs/PROJECT_MAP.md` (and `GEMINI.md` only when Golden Rules change) **only** for structural changes (added, renamed, or removed screens, notable sub-views, shared Front Doors, specs, or Golden Rules—never minor bugfixes, copy edits, styling tweaks, or internal refactors). Run the repo's map-freshness check when configured and flag ghost paths rather than guessing:
   - *Rule 1*: Structural changes only.
   - *Rule 2*: Strictly 1-line table rows (no prose essays).
   - *Rule 3*: Current truth only (replace or delete stale rows in place; zero appended changelog history).
   - *Rule 4*: Verify every path exists **case-exactly** on disk, keeping `GEMINI.md <= ~120` lines (`~6 KB`) and `docs/PROJECT_MAP.md <= ~200` lines.
4. **Unfinished Experiment Notice (Once/Chat)**: If `refs/flow/experiment/<id>` exists in Git, surface a one-time `"say *revert*"` reminder so unmerged experiment snapshots are never forgotten.

---

## 3. The 2-File Project Context Kit & `SCR-001` Standard

### File 1: `GEMINI.md` (Hot-Memory Constitution, `<= ~120` Lines)
`GEMINI.md` holds only universal session invariants:
- **Project Overview & Tech Stack**: 1–2 plain-language sentences plus frameworks, state management, database, and target platforms.
- **Architectural Golden Rules**: Shared Front Doors (e.g., routing all auth/DB writes through a single client), layer boundaries, optional **Layer 3 Project-Specific Guardrail Overrides** (such as exempting public marketing pages from `DebugScreenId`), and prohibited shortcuts.
- **Standing `"Done means..."` Checklist**: Save guard green, acceptance tests pass, no suppressions/stubs, empty/loading/error states handled, `docs/PROJECT_MAP.md` synced, and working checkpoint saved.
- **Low-Token Search Discipline**: Mirrors the 4 routing and auto-update rules.
- **Non-Destructive Merge (`references/gemini-template.md` §2)**: When onboarding an existing repo that already has a `GEMINI.md`, `/flow-project-map` preserves every existing user-authored rule verbatim and appends only the missing `Low-Token Search Discipline & Project Map` block (plus `Done means...` and Screen ID conventions if applicable).

### File 2: `docs/PROJECT_MAP.md` (On-Demand Spatial Router, `<= ~200` Lines)
When a large repository outgrows `200` lines, `docs/PROJECT_MAP.md` becomes a root router linking domain sub-maps at `docs/maps/<domain>.md` (`<= 200` lines each):
1. **Section 1 — UI Screens & Sub-Views (`SCR-001` Standard)**:
   - Maps `Screen ID | Name | Primary UI File | Logic / Data File(s) | Sub-Views (Cards / Modals) | Related Spec`.
   - Top-level screens use sequential hyphenated IDs (`SCR-001`, `SCR-002`, ...); ad-hoc legacy numbers are normalized unless the user explicitly asks to keep live debug codes (in which case both are recorded cleanly).
   - Screen-owned cards, modals, dialogs, and bottom sheets live inside their parent row's `Sub-Views` column (e.g., `Rest Card (lib/.../rest_card.dart)`), giving 1-hop lookup without cluttering minor cards with visible ID badges. Optional child IDs (`SCR-006.1`) apply only to complex standalone modals.
   - **Visible `DebugScreenId` Overlay**: Top-level screens wrap their root UI in a shared `DebugScreenId` marker styled with a **red background and bright white text**, shown **only in development builds** (`kDebugMode`, `__DEV__`, `NODE_ENV !== 'production'`) and automatically hidden in production (Settings toggle opt-in only for beta builds).
   - **Non-UI Clean Omission**: CLI tools, backend APIs, libraries, and skill/doc repos omit Section 1 completely.
2. **Section 2 — Shared "Front-Door" Modules & Components**: Registers centralized auth, database/API clients, navigation/router, theme tokens, utilities, and multi-screen UI components once (`Module / Component | File Path | Purpose / Reuse When...`).
3. **Section 3 — Smart Doc Index & Living Spec Policy (`MAP-REQ-08`)**: Maps `Doc Path | 1-Line Summary | Read ONLY When...`. Favors evolving **one living specification per app or feature area** in place (immutable requirement IDs + Revision History) instead of creating per-tweak spec files; moves retired/superseded specs to `docs/specs/archive/`; registers `docs/lessons.md` and `docs/FLOW_STATUS.md` strictly on-demand.

```markdown
# Project Map & Smart Doc Index (<= 200 lines; 1-line rows only)

## 1. UI Screens & Sub-Views (`SCR-001` Standard — omitted on non-UI repos)
| Screen ID | Name | Primary UI File | Logic / Data File(s) | Sub-Views (Cards / Modals) | Related Spec |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `SCR-001` | `Workout Timer` | `lib/screens/timer_screen.dart` | `lib/state/timer_ctrl.dart` | `Rest Card (lib/widgets/rest_card.dart)` | `docs/specs/workout-requirements.md` |

## 2. Shared "Front-Door" Modules & Components
| Module / Component | File Path | Purpose / Reuse When... |
| :--- | :--- | :--- |
| `AuthGateway` | `lib/services/auth_gateway.dart` | All login, session, and token operations |

## 3. Smart Doc Index
| Doc Path | 1-Line Summary | Read ONLY When... |
| :--- | :--- | :--- |
| `docs/specs/workout-requirements.md` | Core timer & rest-card requirements | Touching workout timer or rest-card logic |
| `docs/FLOW_STATUS.md` | On-demand skill pass ledger & waivers | Checking release readiness or stamping a sweep |
```

---

## 4. Three Skill Operating Modes (`SKILL.md`, `MAP-REQ-06`)

- **Mode 1 — New Project Scaffold**:
  1. Detects UI vs. non-UI (`pubspec.yaml`, `package.json`, `AndroidManifest.xml`), asks at most 1 clarifying question if empty, and scaffolds `GEMINI.md` + `docs/PROJECT_MAP.md`.
  2. Loads `plugins/flow-refactor-audit/rules/day-0-greenfield.md` (11 canonical Slice #0 items, omitting UI-only items 9–11 for CLI/backend repos) alongside `references/slice-0-checklist.md` (stack notes for Web/React/TS/Firebase, Flutter/Dart, Kotlin/Compose, and Python).
  3. Delegates deterministic map-freshness, boundary linter, and `scripts/save-guard.sh` creation to `/flow-plan` Phase 0 inside Cycle 1.
- **Mode 2 — Existing Project One-Time Scan**:
  1. Pays repo discovery cost **once** via a quiet read-only scan of manifests, screens, shared Front Doors, and `docs/specs/*.md`.
  2. Standardizes `SCR-001`+ IDs, groups parent-owned sub-views, verifies every path **case-exactly** on disk, and segments `docs/maps/<domain>.md` if `> ~200` lines.
  3. Non-destructively merges `GEMINI.md` and writes `docs/PROJECT_MAP.md`, then offers Plan-Gated (`plugins/flow-research-resolve/rules/AGENTS.md`) map-freshness checks and brownfield **Scoped Ratchet** boundary rules without overwriting existing linter or CI configs.
- **Mode 3 — Health Check / Prune (Audit)**:
  1. Enforces `MAP-NFR-03`: **never** modifies or deletes application source files or spec documents. Pure readiness queries (*"what's left before release?"*) evaluate live staleness strictly in memory so `git status --porcelain` stays clean unless seeding/healing missing or malformed `docs/FLOW_STATUS.md`.
  2. Runs the configured mechanical map check (`references/mechanical-checks.md` §1) and **quotes its output**; verifies `scripts/save-guard.sh` and `# >>> flow save-guard >>>` hook presence/executability (`reliability-loop.md` § Save guard).
  3. Scans `src/`, `lib/`, `app/`, and `docs/specs/` for unmapped structural files, orphaned sub-maps in `docs/maps/`, **barrel smuggling** inside ignored `index.*`/`types.*` files, and retired per-tweak specs to archive into `docs/specs/archive/`.
  4. Audits line/byte budgets (`GEMINI.md <= ~120` lines / `~6 KB`; `PROJECT_MAP.md` & sub-maps `<= ~200` lines), reminds the user of CLI `/context` and `/usage`, regenerates `docs/BACKLOG.md`, and stamps `MAP` in `docs/FLOW_STATUS.md`.

---

## 5. Mechanical Guardrails (`references/mechanical-checks.md`)

1. **Deterministic Map Freshness (`scripts/check-map.mjs`, `tests/test_project_map.py`, `flutter_test`, JUnit, `validate-suite.ps1` `# 6`)**:
   - Strips fenced code blocks first so illustrative snippets never trigger false positives.
   - Extracts backticked tokens containing `/` (plus `ROOT_ALLOWLIST` such as `README.md`, `GEMINI.md`, `package.json`), strips `#L...` / `:line` anchors, normalizes `\` to `/`, and skips web URLs and placeholders (`*`, `<`, `>`, `...`).
   - Traverses `docs/maps/*.md` recursively, checks `<= 200` lines per map file, verifies **case-exact** parent directory entries (`fs.readdirSync` / `Path.iterdir`) so Windows/macOS casing mismatches fail locally before Linux CI, and checks `watchedDirs` (`src`, `docs/specs`) minus `ignorePatterns` (`archive/`, `*.test.*`, `*.spec.*`, `index.*`, `types.*`, `*.d.ts`).
2. **Mechanical Front-Door Boundaries & Scope Honesty**:
   - **JS/TS**: ESLint `no-restricted-imports` + `no-restricted-globals` (`fetch`, `localStorage`).
   - **Python**: Ruff `TID251` (`flake8-tidy-imports.banned-api`) + `per-file-ignores`.
   - **Kotlin/Android**: Detekt `ForbiddenImport` + `detekt-baseline.xml`.
   - **Dart/Flutter & Generic**: ~30-line `flutter_test` regex test over `lib/screens/`.
   - **Brownfield Scoped Ratchet**: New/modified files fail at `error` immediately while legacy offenders sit in an explicit allowlist (`overrides`, `per-file-ignores`, `detekt-baseline.xml`) that shrinks during Phase 2 refactoring and rejects new entries.
   - **Scope Honesty**: Import/global rules cannot detect **inline domain/business math** or **hardcoded `#hex` visual literals**; those remain governed by `/flow-debug`, `/flow-spec-check` Mode 3 Doubt Diff, and `/flow-refactor-audit` Specialist B. Pure Markdown repos record boundaries as `N/A`.
3. **Local Save Guard (`scripts/save-guard.sh`)**:
   - Fail-fast POSIX `#!/bin/sh` runner executing `map freshness -> lint -> type check -> tests` (keeping full `build` out until close-out/release).
   - Reports `N/A` **only** when `CMD_*=""`; if a configured command's binary is missing from `PATH`, it exits `1` naming the missing tool.
   - Installed append-only inside `# >>> flow save-guard >>>` / `# <<< flow save-guard <<<` markers in precedence order: `core.hooksPath` -> `.husky/pre-commit` -> `lefthook.yml` -> `.git/hooks/pre-commit`.

```sh
# Excerpt from references/mechanical-checks.md §3 (scripts/save-guard.sh)
CMD_MAP="node scripts/check-map.mjs"
CMD_LINT="npm run lint"
CMD_TYPECHECK="npx tsc --noEmit"
CMD_TEST="npm test"

run_step "map freshness" "$CMD_MAP"
run_step "lint" "$CMD_LINT"
run_step "type check" "$CMD_TYPECHECK"
run_step "tests" "$CMD_TEST"
```

---

## 6. On-Demand Readiness Ledger (`docs/FLOW_STATUS.md`) & Generated Backlog (`docs/BACKLOG.md`)

### Why Extracted to `references/readiness-ledger.md` (`RDY-NFR-02`)
`scripts/validate-suite.ps1` enforces hard ceilings of `122,500` bytes for `SKILL.md + rules/*.md`, `6,000` bytes for `flow-* AGENTS.md`, `180` chars for rule descriptions, and `9` `flow-*` plugins. Housing the readiness schema, dynamic staleness rules, and waiver state machine inside `references/readiness-ledger.md` (`RDY-REQ-01`–`08`, `RDY-NFR-01`–`05`) keeps `SKILL.md + rules/*.md` headroom intact and adds **zero** always-on tokens.

### Persisted Facts vs. In-Memory Live Evaluation (`RDY-REQ-01`–`05`)
`docs/FLOW_STATUS.md` is registered on-demand in `docs/PROJECT_MAP.md` §3 and stores **recorded facts and decisions only** across `4` fixed sections:
1. `## Project Profile` + `### User Overrides`: Auto-detected `hasUI`, `hasRiskSurface`, `hasSpecs`, `hasGit`, `lastDetected`, and user overrides.
2. `## Gate Passes (Recorded Facts)`: Tracks `5` fixed gates—`ReleaseBlocker` (`SEC` M2/M3 with `hasFullSecurityPass` requiring M3 for first go-live; `QA` M1/M2; `MAP` M3) and `MilestoneTracked` (`REF` M2/M3; `SPEC` M2, blocking `ready-*` only if `Failed`). Situational skills (`/flow-discuss-design`, `/flow-plan`, `/flow-debug`, `/flow-research-resolve`) are excluded.

| Gate ID | Skill | Release Policy | Profile Trigger | Qualifying Modes & First Go-Live Floor |
| :--- | :--- | :--- | :--- | :--- |
| `SEC` | `/flow-security-audit` | `ReleaseBlocker` | `hasRiskSurface = true` | Mode 2 or Mode 3 (never Mode 1); first go-live requires **Mode 3** (`hasFullSecurityPass = true`). |
| `QA` | `/flow-qa` | `ReleaseBlocker` | `hasUI = true` | Mode 1 (Live Walkthrough) or Mode 2 (E2E); never Mode 3 visual-only alone. |
| `MAP` | `/flow-project-map` | `ReleaseBlocker` | Codebase has `>= 1` module | Mode 3 (Health Check + mechanical map check + `save-guard.sh` verified). |
| `REF` | `/flow-refactor-audit` | `MilestoneTracked` *(blocks only if `Failed`)* | Codebase has `>= 1` module | Mode 2 (Pit-Stop) or Mode 3 (Deep Overhaul); staleness triggers at `slicesSincePass >= 4`. |
| `SPEC` | `/flow-spec-check` | `MilestoneTracked` *(blocks only if `Failed`)* | `hasSpecs = true` | Mode 2 (Spec-vs-Code Drift & Floor Check); exempts routine app bugfix edits. |
3. `## Waivers & Milestone Snooze`: Tracks `permanent-na`, `one-release-risk`, and milestone snooze rows (`pit-stop` at `REF.slicesSincePass >= 4`; `mvp-complete`).
4. `## History / Notes`: Recovery notices (malformed blocks quarantined to `docs/FLOW_STATUS.md.bak` while preserving valid `User Overrides` and `Waivers`).

On read (*"what's left before release?"*, Mode 3 preview, `BACKLOG.md` refresh, `/flow-qa` Mode 4), live status evaluates **strictly in memory** (`NotApplicable > Waived > Failed > NeverRun > Stale > Fresh`):
- Checks committed diff (`git diff --name-only <Pass Commit>..HEAD`), staged/unstaged dirtiness (`git diff --name-only HEAD`), untracked files (`git ls-files --others --exclude-standard`), missing/rebased commits (`git cat-file -e <Pass Commit>^{commit}`), and partial Mode 2 `Audited Scope` coverage.
- Exempts non-risk CSS/copy/non-dependency `package.json` edits from `SEC` staleness, exempts routine app bugfixes from `SPEC` staleness, and auto-reopens `permanent-na` gates whenever matching capabilities (`firebase.json`, auth, DB, UI, specs) newly appear.
- `one-release-risk` waivers reject blank/whitespace reasons, commit cleanly alongside `docs/CHANGELOG.md` before `ready-*` tagging, and expire deterministically on `"it's live"` back to `Failed` (`openBlockers > 0`), `NeverRun`, or `Stale`.

### Generated-Only `docs/BACKLOG.md` (`REL-REQ-09`, `references/backlog-template.md`)
Never hand-edited; regenerated in Mode 3 with `## Readiness Summary` immediately above `6` fixed buckets:
- **① Urgent & Overdue**: Failed/stale `SEC` items, overdue `SEC-`/`REF-` review dates, and unconfirmed `ready-*` tags lacking `live-*`.
- **② Unfinished Slice**: Strictly unchecked `[ ]` vertical slices in `docs/specs/*-requirements.md`.
- **③ Repeated Lessons**: `2+` entries in `docs/lessons.md` sharing `category` and `escapedPast` with no rule added yet.
- **④ Next**: Open `Next` slices and non-overdue deferrals.
- **⑤ Cleanups**: Open Prototype Shortcut cleanup triggers.
- **⑥ Later**: Open `Later` spec slices.

---

## 7. Enforcement Matrix (3 Tiers Across Lifecycle)

| Mechanism & Owner | Tier | Lifecycle Stage | How Enforced | Failure / Bypass Boundary |
| :--- | :--- | :--- | :--- | :--- |
| Case-exact map freshness & `200`-line check (`scripts/check-map.mjs` / `test_project_map.py`) | Hard Mechanical | Pre-commit / Test & CI | Parses non-fenced backticked `/` paths, traverses `docs/maps/*.md`, checks `fs.readdirSync` / `Path.iterdir`, and fails on unmapped `watchedDirs` files. | Files matching `ignorePatterns` (`index.*`, `types.*`, `*.test.*`) can hide smuggled domain logic unless Mode 3 or PR review inspects barrels. |
| Local Save Guard & hook marker (`scripts/save-guard.sh` + `# >>> flow save-guard >>>`) | Hard Mechanical | Git Pre-Commit (`save-guard`) | Runs `map freshness -> lint -> type check -> tests` fail-fast; missing configured `PATH` binary exits `1`; appends non-destructively to active hooks. | Bypassable if user runs `git commit --no-verify`, has no `.git` repo (`hasGit = false`), or deletes hook files on re-clone before Mode 3. |
| Native AST Front-Door boundary checks (`no-restricted-imports`, `TID251`, `ForbiddenImport`, `flutter_test`) | Hard Mechanical | Lint / Test (`Slice #0` & CI) | Rejects forbidden raw SDK/DB imports and globals (`fetch`, `localStorage`) in UI layers while isolating legacy files in a Scoped Ratchet. | Cannot detect inline duplicated business math or hardcoded `#hex` visual literals; pure Markdown repos record boundaries as `N/A`. |
| `docs/FLOW_STATUS.md` live staleness & `ReleaseBlocker` gate (`readiness-ledger.md` + `release-check.md`) | Hard Mechanical | Mode 4 Release Check (`ready-*` tag) | Evaluates `<Pass Commit>..HEAD`, `git diff HEAD`, untracked files, and `git cat-file -e` fail-closed; blocks `ready-*` on missing/stale `SEC`/`QA`/`MAP` or any `Failed` gate. | Requires Git for diff freshness (`hasGit = false` falls back to timestamp notice); explicit `one-release-risk` waiver can intentionally defer a non-blank reason for one release. |
| Non-destructive Mode 2 Plan Gate & Mode 3 Read-Only Guard (`SKILL.md`, `MAP-NFR-03`) | Human / Zero-History Gate | Mode 2 Scan & Mode 3 Health Check | Mode 2 offers guardrail configs under `flow-research-resolve` Plan Approval Gate; Mode 3 & `"what's left?"` keep `git status --porcelain` clean and never edit app source. | A careless agent ignoring `MAP-NFR-03` could still mutate files mid-turn unless caught by `git diff` inspection or Skill-TDD pressure tests. |
| Two-Tier Waivers & Milestone Prompt Cards (`RDY-REQ-07`, `RDY-REQ-08`) | Human / Zero-History Gate | `/flow-plan` Close-Out & Mode 4 | Requires non-empty `<= 200`-char reason before `one-release-risk` commit; fires interactive `ask_question` cards only on `pit-stop` (`>= 4` slices) or `mvp-complete`. | Prompt-level confirmation relies on agent invoking `ask_question` and rejecting whitespace reasons; unseeded repos without Mode 3/4 cannot block pre-tag manually. |
| Always-on 1-hop routing & 4 auto-update guardrails (`rules/AGENTS.md`) | Probabilistic Prompt | Every Workspace Turn | Instructs agent to check `docs/PROJECT_MAP.md` first (with `/flow-debug` anchor carve-out), use 1-line current-truth rows, and notice `refs/flow/experiment/<id>`. | Agent may still run broad greps under context pressure or skip minor structural updates until caught by `check-map.mjs` on commit. |
| `SCR-001` `DebugScreenId` wrapper & `docs/BACKLOG.md` bucket routing (`gemini-template.md`, `backlog-template.md`) | Probabilistic Prompt | UI Authoring & Mode 3 Refresh | Guides dev-only red-bg/white-text `DebugScreenId` wrapping, Living Spec archiving (`docs/specs/archive/`), and `①`–`⑥` backlog sorting. | Minor UI cards or new spec files outside `watchedDirs` can drift from `SCR-001` conventions until `/flow-project-map` Mode 3 or `/flow-qa` audits them. |

---

## 8. Adversarial "Shortcut vs. Enforcement" Traces

### Trace 1: Windows-to-Linux Ghost Path & Barrel Smuggling During Mode 3 Audit
- **Context**: An agent renames `src/screens/LoginPage.tsx` to `src/screens/loginPage.tsx` on case-insensitive Windows and hides a new billing calculation inside `src/services/index.ts`.
- **Shortcut Attempt**: Agent leaves `docs/PROJECT_MAP.md` pointing to `` `src/screens/LoginPage.tsx` `` and relies on `ignorePatterns` skipping `index.*` so `watchedDirs` does not complain.
- **Enforcement Result**: `node scripts/check-map.mjs` calls `fs.readdirSync` on `src/screens` and exits `1` with `Ghost path in docs/PROJECT_MAP.md: src/screens/LoginPage.tsx`, blocking `scripts/save-guard.sh`. During `/flow-project-map` Mode 3 Step 3, the agent spot-checks ignored `index.*` barrels and flags the smuggled billing logic for extraction into a named Front Door.

### Trace 2: Rebased Pass Commit & Narrow `SEC` Scope Masking Unaudited Changes
- **Context**: `SEC` passed Mode 3 at commit `a1b2c3d`. Later, the developer modifies `src/auth.ts`, `src/payments.ts`, and `firestore.rules`, runs a targeted `/flow-security-audit` Mode 2 on `src/auth.ts` only, and interactively rebases the branch.
- **Shortcut Attempt**: Agent stamps `SEC` as `Ready` (`Fresh`) because the targeted `src/auth.ts` sweep returned `0` blockers.
- **Enforcement Result**: `readiness-ledger.md` §3 checks `Audited Scope` (`src/auth.ts`) against all changed risk-zone paths (`src/payments.ts`, `firestore.rules`) and verifies `git cat-file -e <Pass Commit>^{commit}`. Because `payments.ts` and `firestore.rules` remain uncovered (and any missing rebased hash fails closed), `docs/FLOW_STATUS.md` live evaluation keeps `SEC` at `Needs re-check` (`Stale`) and blocks `ready-*` in `/flow-qa` Mode 4.

### Trace 3: Auto-Reopening a `permanent-na` Static Site After Adding Firebase Auth
- **Context**: A static marketing site initially had `hasUI = true`, `hasRiskSurface = false`, and an explicit `permanent-na` override for `SEC` (*"Static HTML/CSS only"*). Weeks later, the developer adds `firebase.json`, `firestore.rules`, and `src/auth/login.ts`.
- **Shortcut Attempt**: Agent preserves the old `permanent-na` row in `docs/FLOW_STATUS.md` and skips security gating before launch.
- **Enforcement Result**: Under `RDY-REQ-02` (`readiness-ledger.md` §2), Mode 3 / close-out / Mode 4 manifest detection detects newly added risk-zone files (`firebase.json`, `firestore.rules`, auth), flips `hasRiskSurface = true`, promotes `SEC` from `NotApplicable` to `NeverRun`, resets `hasFullSecurityPass = false` (requiring Mode 3 before `ready-*`), and logs the auto-reactivation in `## History / Notes`.

### Trace 4: Read-Only `"What's Left Before Release?"` Query & Blank Waiver Rejection
- **Context**: A builder with uncommitted UI edits asks *"what's left before release?"*, then tries to push through `/flow-qa` Mode 4 with a blank `one-release-risk` waiver.
- **Shortcut Attempt**: Agent rewrites `docs/FLOW_STATUS.md` with `Stale` badges during the status question, then accepts `""` as the waiver reason to place `ready-2026-12-18`.
- **Enforcement Result**: `MAP-NFR-03` and `RDY-NFR-04` evaluate `git diff HEAD` and `git ls-files --others --exclude-standard` strictly in memory, leaving `git status --porcelain` untouched by the query. At Mode 4, `readiness-ledger.md` §6 rejects blank/whitespace waiver input, keeping `ready-*` blocked until a non-empty reason (`<= 200` chars) is saved in `docs/FLOW_STATUS.md` + `docs/CHANGELOG.md` and committed cleanly.

---

## 9. External Empirical Evidence & Architectural Trade-Offs

| Axis | Stance | Primary Source | Author & Date | Empirical Finding | /flow-* Architectural Response |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Spatial Tree Routing vs. Open-Ended Shell Exploration | Supporting | [Agentless: Demystifying LLM-based Software Engineering Agents](https://arxiv.org/abs/2407.01489) | Chunqiu Steven Xia, Yinlin Deng, Soren Dunn, Lingming Zhang — UIUC (Jul 2024) | Hierarchical localization over a compact repository directory/file map and concise skeletons before opening full source files resolved `32.00%` of SWE-bench Lite tasks at `~$0.70` per issue, outperforming autonomous shell-wandering agents at far lower token cost. | `rules/AGENTS.md` and `docs/PROJECT_MAP.md` amortize repo discovery once in Mode 2 and route fresh task chats in 1 hop to `SCR-001` screens, parent-owned sub-views, and Shared Front Doors before directory scans or broad greps. |
| Hot-Memory Constitution vs. Trigger-Gated Cold Specs | Supporting | [Codified Context: Infrastructure for AI Agents in a Complex Codebase](https://arxiv.org/abs/2602.20478) | Aristidis Vasilopoulos (Feb 2026) | Across `283` tracked agentic sessions on a `108,000`-line C# distributed system, monolithic instruction files failed to scale; separating an always-loaded hot-memory constitution and trigger table from `34` cold-memory specs (`~16,250` lines) preserved cross-session architectural coherence without context overflow. | Splits continuity into an always-loaded `GEMINI.md` (`<= ~120` lines of Golden Rules and Search Discipline) and on-demand `docs/PROJECT_MAP.md` (`<= 200` lines, segmentable into `docs/maps/<domain>.md`) whose Smart Doc Index gates `docs/specs/*.md` and `docs/FLOW_STATUS.md` behind `"Read ONLY When..."` triggers. |
| Token Ceilings & Spec-Graveyard Distractor Pruning | Supporting | [Context Rot: How Increasing Input Tokens Impacts LLM Performance](https://research.trychroma.com/context-rot) | Kelly Hong, Anton Troynikov, Jeff Huber — Chroma Research (Jul 2025) | Benchmarking `18` frontier LLMs (including GPT-4.1, Claude 4, Gemini 2.5, and Qwen3) proved reasoning accuracy degrades non-uniformly as input tokens grow—dropping sharply when semantically similar distractors sit in context—even well inside million-token windows. | Enforces hard line/byte ceilings (`GEMINI.md <= ~120` lines / `~6 KB`, `PROJECT_MAP.md <= 200` 1-line rows, `AGENTS.md` at `6` lines) plus `MAP-REQ-08` Living Spec retention (archiving superseded per-tweak specs to `docs/specs/archive/` in Mode 3) so stale distractor specs never pollute task prompts. |
| Always-On Repository Overview Tax | Contradicting / Nuance | [Evaluating AGENTS.md: Are Repository-Level Context Files Helpful for Coding Agents?](https://arxiv.org/abs/2602.11988) | Thibaud Gloaguen, Niels Mündler, Mark Niklas Müller, Veselin Raychev, Martin Vechev — ETH Zurich (Feb 2026) | Evaluating LLM-generated and developer-committed context files across SWE-bench and real-world repos found verbose codebase overviews generally failed to improve (and often reduced) issue solve rates while increasing token usage and inference costs by `> 20%` on average. | Bans prose codebase overviews from always-on files: `plugins/flow-project-map/rules/AGENTS.md` is `6` lines, Mode 3 strips module/screen tables out of `GEMINI.md` into on-demand `docs/PROJECT_MAP.md`, and `/flow-debug` anchor-first probes bypass map reads on direct stack traces. |
| Static Map Drift & Hidden Documentation Debt | Contradicting / Nuance | [When Instruction Files Go Stale: Documentation Debt and Hidden Cost in Coding Agents](https://arxiv.org/abs/2611.09802) | Tural Mehtiyev, Biruk Tadesse, Lawrence Arkoh, Wesley Assunção — NC State University (Nov 2026) | Across `732` execution trajectories on `22` maintenance tasks in open-source repos, agents followed stale paths/commands in drifted context files—incurring `~33%` extra tool-call effort—while `0%` of evaluated agents autonomously repaired the stale context file without explicit checks. | Enforces Guardrail 3 (`Current truth only`) mechanically via case-exact map-freshness scripts (`check-map.mjs` / `test_project_map.py` checking ghost paths + `watchedDirs` omissions inside `save-guard.sh`), Mode 3 barrel-smuggling audits, and Git diff + dirty/untracked/rebased staleness evaluation on `docs/FLOW_STATUS.md`. |
| Coarse File-Level Tables vs. Line-Level AST Call Graphs | Contradicting / Nuance | [RepoGraph: Enhancing AI Software Engineering with Repository-level Code Graph](https://arxiv.org/abs/2410.14684) | Siru Ouyang, Wenhao Yu, Kaixin Ma, Zilin Xiao, Zhihan Zhang, Mengzhao Jia, Jiawei Han, Hongming Zhang, Dong Yu — UIUC & Tencent AI Lab (Oct 2024) | Building a Tree-sitter line-level symbol definition/reference graph with k-hop ego-graph retrieval yielded a `32.8%` average relative resolve-rate gain on SWE-bench Lite across procedural and agentic baselines, showing file-level maps miss fine-grained cross-file call chains. | Declines language-restricted AST/MCP daemons (`Graphify`, `RepoMesh`) for zero-install cross-stack setup, offsetting file-level granularity via `SCR-001` UI-to-logic pairing, AST import linters (`no-restricted-imports`, `TID251`, `ForbiddenImport`), and `/flow-research-resolve` `file:line` call-chain traces when deep symbol traversal is needed. |

---

## 10. Break-Even Decision Matrix: When to Skip vs. Run Full Workflow

| Project / Task Profile | Pure Vibe / Without Skill | Lightweight / Fast-Path | Full Skill Workflow | Recommended Choice |
| :--- | :--- | :--- | :--- | :--- |
| Throwaway script, single-session spike, or micro-repo (`< 10` files, zero specs) | Opening 5–10 files directly costs minimal tokens with zero maintenance ceremony. | Hand-written 15-line `GEMINI.md` notes non-obvious build/run quirks only if shared. | Running `/flow-project-map` Mode 1 + wiring `check-map.mjs` + `save-guard.sh` costs more setup tokens than total project lifetime reads (`> 20%` context overhead per `arXiv:2602.11988`). | **Pure Vibe / Without Skill** — skip Context Kit setup until the prototype survives past Day 1 or grows beyond `~10–15` files. |
| Active crash or failing test with a direct `file:line` stack-trace anchor | Jumping straight to the stack-trace file resolves localized typos quickly but risks missing Shared Front-Door invariants on structural fixes. | `/flow-debug` Path A error-anchor carve-out (`rules/AGENTS.md` #2) opens the anchored `file:line` immediately (`<= 4` reads), consulting `PROJECT_MAP.md` only if structural files change. | Reading `GEMINI.md` + `docs/PROJECT_MAP.md` + sub-maps upfront adds avoidable prefix tokens before reproducing an obvious one-line exception. | **Lightweight / Fast-Path** — use `/flow-debug` anchor-first bypass for triage, then apply Guardrail 1 (skip map edit on non-structural bugfixes). |
| Greenfield multi-slice application (`>= 15` files, UI screens, Shared Front Doors, living specs) | Each new task chat re-scans directories and re-reads all docs, compounding token burn and spawning duplicate helpers across sessions. | Starter `GEMINI.md` + `docs/PROJECT_MAP.md` without mechanical `check-map` scripts eventually drifts silently (`0%` self-repair on stale paths per `arXiv:2611.09802`). | `/flow-project-map` Mode 1 + `/flow-plan` Phase 0 (`check-map.mjs` / `test_project_map.py` + `save-guard.sh` + Front-Door linter rules) locks 1-hop routing and blocks ghost paths pre-commit. | **Full Skill Workflow (Mode 1 + Phase 0)** — breaks even within `3–4` independent feature chats and prevents early architectural drift. |
| Brownfield multi-module codebase (`50–500+` files, legacy screens, multiple `docs/specs/*.md`) | Cold-start chats burn thousands of exploration tokens wandering `src/` and reading superseded specs (`Context Rot` distractor penalty). | Manual `PROJECT_MAP.md` without case-exact disk verification or sub-map segmentation (`docs/maps/<domain>.md`) bloats past `200` lines and breaks on Windows-to-Linux CI casing. | `/flow-project-map` Mode 2 pays discovery tokens once, merges `GEMINI.md` non-destructively, segments `<= 200`-line sub-maps, and wires Plan-Gated **Scoped Ratchet** boundary checks. | **Full Skill Workflow (Mode 2 + Scoped Ratchet)** — highest token ROI across independent single-purpose task chats without breaking legacy builds. |
| Pre-release readiness audit or post-refactor milestone (`"what's left before release?"`) | Scattered audit logs and unverified dirty/rebased Git trees hide skipped security/QA sweeps or dead paths left by module moves. | Read-only `"what's left before release?"` query evaluates `docs/FLOW_STATUS.md` live Git-diff + dirty/untracked staleness in memory without dirtying `git status --porcelain`. | `/flow-project-map` Mode 3 runs mechanical map + save-guard checks, prunes spec graveyards and barrel smuggling, refreshes `docs/BACKLOG.md` (`①`–`⑥`), and stamps `MAP` in `docs/FLOW_STATUS.md`. | **Full Skill Workflow (Mode 3 Health Check)** before `/flow-qa` Mode 4 `ready-*` tagging; **Lightweight Read-Only Query** for mid-milestone status checks. |

---

## Upstream Attribution & Credits

- **Spec-Driven Development Talk** (`Reference`) — [https://www.youtube.com/watch?v=Bfbe3BH0fa8](https://www.youtube.com/watch?v=Bfbe3BH0fa8): Inspired trigger-gated Smart Doc Index routing, evolving living specifications in place (`MAP-REQ-08`), and archiving superseded per-tweak docs to prevent spec graveyards.
- **AI with Surya** (`Video Guide`) — [https://www.youtube.com/watch?v=Xj8qsdO79SU](https://www.youtube.com/watch?v=Xj8qsdO79SU): Informed always-on prefix budget discipline (`6`-line `rules/AGENTS.md`, `/context` and `/usage` audits, and extracting `readiness-ledger.md` out of always-loaded rule bytes).

# On-Demand Project Readiness & Skill Ledger (`flow-project-map` / `/flow-*` Suite)

> **Canonical Full Protocol (`RDY-REQ-01`–`08`, `RDY-NFR-01`–`04`)**: Load **only** during `/flow-project-map` Mode 3 Health Check, readiness queries (*"what's left before release?"*), or `/flow-qa` Mode 4 Release Check. For routine close-out stamping, `/flow-plan` `slicesSincePass` increments, or Milestone Prompt Cards, load the compact [readiness-stamp.md](readiness-stamp.md) instead. Reuse `plugins/flow-spec-check/rules/reliability-loop.md` § Risk zones, § Checkpoint recipe, § Save guard, and § Release tags rather than inventing parallel rules.

---

## 1. Plain-Language Status Glossary & Schema Pointer (`RDY-REQ-01`, `RDY-NFR-01`)

For the `5` fixed tracked gates table, `docs/FLOW_STATUS.md` 4-section schema, length caps, and Smart Doc Index registration rule, follow [readiness-stamp.md](readiness-stamp.md). Situational skills (`/flow-discuss-design`, `/flow-plan`, `/flow-debug`, `/flow-research-resolve`) are excluded from gate rows; `/flow-qa` Mode 3, `/flow-spec-check` Mode 1, and `/flow-security-audit` Mode 1 are non-blocking recommendations.

### Plain-Language Status Glossary & Precedence
Compute live status **in memory** in strict precedence order (`NotApplicable` > `Waived` > `Failed` > `NeverRun` > `Stale` > `Fresh`):
- **`Not applicable`** (`NotApplicable`): Capability absent in `ProjectProfile` or active `permanent-na` override.
- **`Accepted risk (this release)`** (`Waived`): Active `one-release-risk` waiver with non-empty reason (expires on `"it's live"` or newer Mode 4 check).
- **`Blocked (open findings)`** (`Failed`): Last run recorded `openBlockers > 0` (**always overrides `Stale`**).
- **`Never run`** (`NeverRun`): Applicable gate has no recorded qualifying run (`lastPassedCommit == null` and `lastPassedTimestamp == null`).
- **`Needs re-check`** (`Stale`): Passed previously (`openBlockers == 0`), but scoped committed/dirty/untracked changes, missing/rebased commit hash, partial Mode 2/QA coverage, or `slicesSincePass >= 4` (`REF`) occurred since.
- **`Ready`** (`Fresh`): Qualifying pass (`openBlockers == 0`) with clean/complete audited scope.

---

## 2. Auto-Detected, Editable `ProjectProfile` & Capability Re-Activation (`RDY-REQ-02`)

Re-check `ProjectProfile` at `/flow-project-map` Mode 3, `/flow-plan` milestone close-out, and `/flow-qa` Mode 4 using existing suite detection:
1. **`hasUI`**: Reuse `/flow-project-map` UI detection (frontend/mobile frameworks in `package.json`, `pubspec.yaml`, `android/`, `ios/`, `SCR-xxx` routes/screens, or HTML entrypoints like `index.html`). **Pure CLI tools or backend APIs** (`package.json` with CLI/server deps only and no UI/HTML/screen modules) set `hasUI = false` (`QA = NotApplicable`), while **static HTML/CSS sites** set `hasUI = true`.
2. **`hasRiskSurface`**: Reuse `/flow-security-audit` manifest & risk detection (`firebase.json`, `firestore.rules`, `storage.rules`, auth/login/sessions, DB/Supabase/Prisma/SQL/DataConnect, backend APIs/functions, payments/Stripe, user data, or secrets/deploy config). Static HTML/CSS sites with none of these set `hasRiskSurface = false` (`SEC = NotApplicable`).
3. **`hasSpecs`**: `true` when any `docs/specs/*-requirements.md` exists, else `false`.
4. **`hasGit`**: `true` when `.git` / Git worktree exists, else `false`.
5. **User Overrides & Capability Re-Activation Rules**:
   - **Preserve Unchanged Overrides**: If `## Project Profile` -> `### User Overrides` (e.g., `hasSpecs = false` *"No spec docs intended"*) or a `permanent-na` row exists and its underlying capability did **not** newly appear in the repo, keep the override and rationale intact.
   - **Capability Added -> Auto-Reopen (`permanent-na` Overridden)**: If risk-zone capability (`firebase.json`, `firestore.rules`, auth, payments, DB), UI capability, or living specs newly appear in the repo while that flag was `false` or gated with `permanent-na`, flip the capability flag to `true`, promote the gate from `NotApplicable` -> `NeverRun` (superseding the old override tied to the prior static/CLI/no-spec state), and note the auto-reactivation in `## History / Notes`. If a major new risk capability (e.g., auth or payments) is added **after** an earlier `live-*` tag, reset `hasFullSecurityPass = false` so **Mode 3** is required again before the next `ready-*` tag.
   - **Capability Removed**: If a previously auto-detected capability disappears cleanly (with no override holding it `true`), flip its flag to `false` and gate to `NotApplicable`.

---

## 3. Read-Only Live Staleness Evaluation (`RDY-REQ-03`, `RDY-NFR-04`)

During inspection (*"what's left before release?"*, Mode 3 preview, `BACKLOG.md` generation, Mode 4 pre-check), evaluate staleness **strictly in memory without modifying `docs/FLOW_STATUS.md` or source code** (`git status --porcelain` stays unchanged):
1. **No-Git Fallback (`hasGit = false`)**: Never build a custom `mtime` diff engine. Display recorded ISO-8601 `Timestamp (ISO-8601)` + `Slices Since Pass`, surface the suite's existing declinable Git-init offer, and state plainly: **`"Git required for diff freshness & release tagging"`**.
2. **Missing / Rebased Commit Fail-Closed**: Verify `git cat-file -e <Pass Commit>^{commit}`. If missing (rebase/amend/squash) and `openBlockers == 0`, treat as **`Needs re-check` (`Stale`)** naming `"missing/rebased pass commit <hash>"`.
3. **Committed + Dirty + Untracked Diff Set**: Collect all changed paths across:
   - `git diff --name-only <Pass Commit>..HEAD` (committed since pass)
   - `git diff --name-only HEAD` (unstaged + staged working-tree dirtiness)
   - `git ls-files --others --exclude-standard` (untracked files)
   - **Never evaluate `Ready` (`Fresh`) while dirty or untracked files exist inside the gate's audited scope.**
4. **Per-Gate Staleness Rules & Exemptions**:
   - **`SEC`**: Diff against `reliability-loop.md` § Risk zones, `firestore.rules`/`storage.rules`/auth/deploy configs, and dependency manifests/lockfiles (`package.json` deps, lockfiles, `pubspec.*`, `requirements*.txt`, `pyproject.toml`, `go.mod`, `Cargo.toml`). Exempt pure CSS, docs, and non-dep `package.json` edits.
   - **`QA`**: Inspect changed paths for mapped `SCR-xxx` files, screen/page/component/router/UI-state files, or UI HTML/template entrypoints.
   - **`MAP`**: Stale if structural source/spec/plugin files were added/moved/deleted without syncing `docs/PROJECT_MAP.md`, mechanical map check fails, or local save guard (`scripts/save-guard.sh` + `# >>> flow save-guard >>>`) is missing/failing.
   - **`REF`**: Evaluates **`Needs re-check` (`Stale`)** ONLY when codebase has `>= 1` source/app module AND `slicesSincePass >= 4` (stays `0` on pure spec-only Day-0 repos).
   - **`SPEC`**: Evaluates **`Needs re-check` (`Stale`)** ONLY if any `docs/specs/*-requirements.md` was modified OR a new spec slice was checked `[x]` since `Pass Commit` (**exempts** routine application bugfix/code edits so bugfix releases are never deadlocked).
5. **Full-Scope Mode 2 / QA Coverage**: When `SEC` (Mode 2) or `QA` (Mode 1/2) completes cleanly on a **subset** of changed scoped files (e.g., audited `src/auth.ts` while `src/payments.ts` and `firestore.rules` also changed since `Pass Commit`), record `Audited Scope` accurately (`src/auth.ts`), **keep `SEC`/`QA` live status as `Needs re-check` (`Stale`) listing the remaining uncovered changed paths**, and only treat the gate as `Ready` (`Fresh`) once all changed scoped paths have been audited cleanly.

---

## 4. Verified Pass Criteria & Atomic Stamping (`RDY-REQ-01`, `RDY-REQ-04`)

Canonical stamping rules (`openBlockers` per gate, clean-scope check, atomic pass/fail field updates, `SEC` `Has Full Security Pass` preservation, and `/flow-plan` idempotent `Slices Since Pass` increment) live in [readiness-stamp.md](readiness-stamp.md).

---

## 5. Conservative Brownfield Seeding & `BACKLOG.md` Top Summary (`RDY-REQ-05`)

- **Conservative Seeding (When `docs/FLOW_STATUS.md` Is Missing)**:
  1. Detect `ProjectProfile` (§2).
  2. Inspect `docs/security-history.md` and `docs/audit-history.md` for restore tags (`pre-security-*`, `pre-refactor-*`) or nearest Git commit on/before recorded audit dates:
     - Default `SEC` / `REF` to **`Needs re-check` (`Stale`)** if only a date exists (no verified commit/tag) OR if scoped files changed since that commit/tag.
     - Set `openBlockers > 0` (`Blocked`) if unresolved Critical/High/`P0`/`P1` deferrals remain open in those logs.
     - Mark commit-verified untouched (`Fresh`) **ONLY** when exact restore tag/commit resolves cleanly in Git, `0` open severe findings exist, and zero scoped committed/dirty/untracked changes occurred since.
     - Set unrecorded `QA`, `SPEC`, and `MAP` to **`Never run`** (`Last Pass Mode = —`, `Pass Commit = —`).
  3. Update `MAP` only after `/flow-project-map` Mode 3 itself passes clean (`0` map/save-guard failures), then register `docs/FLOW_STATUS.md` on-demand in `docs/PROJECT_MAP.md`.
- **`/flow-plan` Mode 3 / `BACKLOG.md` Summary**: When regenerating `docs/BACKLOG.md`, insert `## Readiness Summary` immediately above `## ① Urgent & Overdue` whenever any applicable `ReleaseBlocker` is unready or any `MilestoneTracked` gate is `Failed`/overdue, route `SEC` `Failed`/stale items into `①`, and keep `## ② Unfinished Slice` for `[ ]` spec slices only.

---

## 6. Two-Tier Auditable Waivers & Expiration (`RDY-REQ-07`)

1. **`permanent-na`** *(Profile / Applicability Override)*: Requires a non-empty 1-line `Reason` (`<= 200` chars). Recorded in `## Waivers & Milestone Snooze` (and/or `### User Overrides`). Persists across releases **unless** a new matching capability appears in the repo (§2 auto-reopens `SEC` / `QA` / `SPEC` to `NeverRun`).
2. **`one-release-risk`** *(Single-Release Exception at Mode 4)*:
   - **Strict Non-Empty Validation**: Prompt the user explicitly for a 1-line reason (`<= 200` chars). **Reject blank, whitespace-only, or cancelled input—if empty or cancelled, keep `ready-*` strictly blocked.**
   - **Clean-Tree Commit Order**: Write `one-release-risk`, `Reason`, and target `ready-YYYY-MM-DD[-HHMM]` into `docs/FLOW_STATUS.md`, summarize active gates + waivers in `docs/CHANGELOG.md` (creating minimal `docs/CHANGELOG.md` if absent), and **commit `docs/FLOW_STATUS.md` + `docs/CHANGELOG.md` cleanly BEFORE `plugins/flow-qa/skills/flow-qa/references/release-check.md` §1 verifies empty `git status --porcelain` and places `ready-*`**.
   - **Deterministic Expiration**: On `"it's live"` (`plugins/flow-qa/skills/flow-qa/references/release-check.md` §4) **or** when a newer Mode 4 Release Check starts on a later release, expire active `one-release-risk` rows in `docs/FLOW_STATUS.md` by clearing the waiver and restoring exact underlying gate state:
     - **`Blocked` (`Failed`)** if `openBlockers > 0` *(never mask open blockers as `Stale`)*;
     - **`Never run` (`NeverRun`)** if `Pass Commit` is `—` / `null`;
     - **`Needs re-check` (`Stale`)** if `openBlockers == 0` and previously passed.

---

## 7. Interactive Milestone Prompt Cards & Snooze (`RDY-REQ-08`, `RDY-NFR-03`)

Canonical Milestone Prompt Card triggers (`pit-stop` / `mvp-complete`), merged dual-trigger behavior, options, and auto-clear rules live in [readiness-stamp.md](readiness-stamp.md).

---

## 8. Safe Malformed-Ledger Recovery (`RDY-NFR-04`)

If `docs/FLOW_STATUS.md` is missing or contains corrupted/unparseable tables/sections:
1. **Missing File**: Trigger conservative brownfield seeding (§5) cleanly (on disk during Mode 3/Mode 4/pass stamping, or in memory during read-only inspection so Git stays clean).
2. **Corrupted File**: Parse section-by-section defensively. Preserve valid `### User Overrides` and `Waivers` rows; back up unparseable blocks to `docs/FLOW_STATUS.md.bak` (on mutating runs) or warn under `## History / Notes`; treat unparseable gate rows conservatively (never `Ready`).

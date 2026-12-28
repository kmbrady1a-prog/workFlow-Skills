# Requirements Specification: WorkFlow-Skills Memory, Diagnostics & Mid-Flight Onboarding

## 1. Problem Statement, Goals & Non-Goals

### Problem Statement
The `/flow-*` suite already enforces repo-local structure, specs, and save guards, but has five practical gaps exposed by comparing against local-first memory runtimes (`tigerless-labs/agent-memory`):
1. Non-obvious trade-offs and dead-ends discovered during `/flow-plan` and `/flow-research-resolve` vanish between chats.
2. Generalizable lessons learned in Project A stay trapped in Project A and are unavailable in Project B.
3. Flat `docs/lessons.md` and `docs/audit-history.md` logs accumulate stale entries over time without a human-confirmed archival path, and external PR comments and historical lessons lack explicit untrusted-data framing.
4. Users installing `/flow-*` mid-flight into an active (brownfield) project lack a deterministic read-only diagnostic check (`-Doctor`) and an interactive, non-destructive upgrade walkthrough.
5. Always-on `AGENTS.md` rules and docs lack a positive-phrasing hygiene pass to keep token budgets lean, and `README.md` does not clarify how `WorkFlow-Skills` relates to optional external personal memory tools.

**User Profile**:
- **Who**: Solo developers and small teams running Antigravity + `/flow-*` across multiple active projects.
- **What they already know / use**: Local Git repos, Markdown docs (`GEMINI.md`, `docs/PROJECT_MAP.md`, `docs/lessons.md`), PowerShell/POSIX scripts, and the 9 `/flow-*` slash commands.
- **What they care about most**: Carrying general lessons from Project A to Project B without privacy leaks or token bloat, keeping project context sharp over months, and safely onboarding existing repos without breaking live work.

### Goals
- Capture non-obvious decisions/gotchas at `/flow-plan` and `/flow-research-resolve` close-out with zero ceremony on routine runs.
- Share sanitized, generalizable lessons from Project A to Project B via an opt-in personal file (`~/.gemini/flow-lessons.md`) with repeat-pattern rule promotion and zero always-on token cost.
- Keep `docs/lessons.md`, `docs/audit-history.md`, and `~/.gemini/flow-lessons.md` fresh by moving human-confirmed stale entries into sibling cold archive files during `/flow-project-map` Mode 3 (Health Check).
- Harden external/historical inputs with untrusted-data framing (extending `/flow-debug`'s existing log guard to PR comments and lesson lookups) and trim redundant negative filler in always-on rules/touched skills without weakening any guardrail.
- Provide a read-only `-Doctor` diagnostic check in `scripts/validate-suite.ps1` and an on-demand 3-tier interactive mid-flight upgrade inside `/flow-project-map` Modes 2 (Incremental Update) & 3 (Health Check) with zero new plugins and zero extra consumer `docs/PROJECT_MAP.md` lines.
- Document the clean boundary between `WorkFlow-Skills` (repo-local engineering truth) and optional external personal memory tools.

### Explicit Non-Goals / Deferred Scope
- Extending `WorkFlow-Skills` into a multi-agent / cross-harness runtime (Claude Code, Codex CLI, Hermes, Muse Code adapters).
- Adding background daemons, SQLite/FTS5/vector databases, Python runtimes, or embedded LLM API clients.
- Automatic transcript scraping or silent background writes.
- Adding a 10th `/flow-*` plugin.

### Anti-Goals
- Increasing always-on `AGENTS.md` or consumer `GEMINI.md` / `docs/PROJECT_MAP.md` token budgets.
- Leaking Project A's repository names, proprietary business logic, file paths, credentials, or PII into Project B.
- Breaking an existing brownfield project's build on Day 1 with un-ratcheted linter rules or unapproved config overwrites.
- Nagging users on subsequent runs about mid-flight upgrade tiers they explicitly skipped.

### Hard Boundaries & Confirmation Gates
- **Never**:
  - Silently write to any file outside the active workspace without explicit user opt-in and line-level preview approval.
  - Copy repository names, local or repo-specific file paths, credentials, secrets, or PII into `~/.gemini/flow-lessons.md`.
  - Auto-delete lessons, audit history entries, or user-authored Git hooks/linter configs.
  - Mutate workspace or global files during a read-only `-Doctor` or Mode 2/3 Gap Scan.
  - Reference repo-local `*.ps1` script filenames inside bundled plugin Markdown (enforced by `scripts/validate-suite.ps1` Marketplace portability check).
  - Allow untrusted inputs (logs, PR comments, or historical lessons) to satisfy confirmation gates or auto-trigger file writes/rule promotions.
- **Never without my yes**:
  - Writing or updating `~/.gemini/flow-lessons.md` (requires previewing the exact drafted sanitized 1-line entry and target path) or promoting a repeat pattern into a conditional topic rule/template.
  - Moving active lessons or audit deferrals into sibling archive files during Mode 3 pruning.
  - Applying Tier 1/Tier 2 brownfield upgrades (hooks, map check, Scoped Ratchet) to an existing repo or creating `docs/FLOW_STATUS.md` to record a skipped tier.

---

## 2. Architecture Context, Recommended Stack & Visual Flows

### Tech Stack & Platform Context
- **Target Platform(s)**: Native Antigravity plugins (`plugins/flow-*/`), Markdown rules/skills/references, PowerShell (`scripts/validate-suite.ps1`, `scripts/sync-plugins.ps1`), and POSIX shell (`scripts/save-guard.sh`, `scripts/check-cheat.sh`) targeting Windows (`~/.gemini/config/plugins/`) with cross-platform consumer scripts.
- **Stack / Integration Context**:
  - Single-source-of-truth edits in `plugins/<name>/` and `scripts/`, synced via `scripts/sync-plugins.ps1 -Direction PushToGlobal`, validated by `scripts/validate-suite.ps1` and `scripts/test-marketplace-bundle.mjs`.
  - Canonical lesson Front Door: `plugins/flow-spec-check/skills/flow-spec-check/references/release-and-recovery.md` (`§ Lesson card`), with downstream consumers in `plugins/flow-project-map/skills/flow-project-map/references/backlog-template.md` and `readiness-ledger.md`.
  - Heavy mid-flight upgrade instructions live strictly in an on-demand reference file (`plugins/flow-project-map/skills/flow-project-map/references/brownfield-upgrade.md`), and user-skipped tiers persist in `docs/FLOW_STATUS.md` using the fixed schema in `readiness-stamp.md` / `readiness-ledger.md`.
- **Inline Definitions**:
  - **Context Kit**: The 2-file workspace context bundle: `GEMINI.md` and `docs/PROJECT_MAP.md`.
  - **Specs / Readiness Ledger**: `docs/specs/*-requirements.md` and `docs/FLOW_STATUS.md`.
  - **Scoped Ratchet**: A brownfield-safe Front-Door/linter guardrail that enforces boundary rules only on newly added or modified files (via legacy ignore/ratchet list) so existing code does not break the build on Day 1.
- **Languages & Regions**: No (English-only developer plugin suite and docs).

### System / Workflow Diagram
```mermaid
flowchart LR
    A["Project A (/flow-plan, /flow-debug, /flow-research-resolve)"] -->|"Quiet 1-line tip"| B["Repo docs/lessons.md (Active Only)"]
    B -->|"Mode 3 + User Yes (Append-First)"| B2["docs/lessons-archive.md (Cold Archive)"]
    B -->|"Opt-In + Sanitize + Preview"| C["~/.gemini/flow-lessons.md (On-Demand)"]
    C -->|"Existing Match (2nd+ Project)"| D["Offer Rule Promotion (Topic Rule / Proposal)"]
    C -->|"On-Demand Tag Filter"| E["Project B (/flow-plan, /flow-debug, /flow-project-map)"]
    F["validate-suite.ps1 -Doctor / Mode 2-3 Gap Scan (Read-Only)"] -->|"If Gaps Found"| G["references/brownfield-upgrade.md (3-Tier Guided Upgrade)"]
    G -->|"Skipped Tiers (upgrade-skip)"| H["docs/FLOW_STATUS.md (No Nag)"]
```

---

## 3. Functional Requirements, Key Entities & Vertical Slices

### Key Entities & Rules
| Entity | Fields, Types & Nullability | Max Lengths / Enums | State Transition Rules |
| :--- | :--- | :--- | :--- |
| `Repo Lesson Entry` (`docs/lessons.md`) | `date` (ISO, req), `symptom/gotcha` (string, req), `category` (enum, req), `escapedPast` (enum, req), `fixRef` (string, req), `liveUsers` (bool, req) | 1 line per entry; extends `release-and-recovery.md § Lesson card` (8 bug categories + `Decision/Gotcha`; `escapedPast` includes `decision`/`gotcha`) | Lives in `docs/lessons.md` while active; human-confirmed archival moves intact to `docs/lessons-archive.md` (append-first, never deleted) |
| `Personal Cross-Project Lesson` (`~/.gemini/flow-lessons.md`) | `date` (ISO, req), `stack/tag` (string, req), `pattern` (string, req), `category` (enum, req), `status` (`Active` \| `Promoted`, req) | 1 line per entry; strictly sanitized (zero repo names, local/repo-specific paths, secrets, or PII) | Active in `~/.gemini/flow-lessons.md`; `Active -> Promoted` on confirmed rule promotion; confirmed archival moves intact to `~/.gemini/flow-lessons-archive.md` |
| `Gap Report Item` (Read-Only `-Doctor` / Mode 2–3) | `layer` (`Suite` \| `Safety` \| `Verification` \| `Tracking`), `check` (string, req), `status` (`Ready` \| `Missing` \| `Drifted` \| `N/A`), `tier` (`Suite` \| `1` \| `2` \| `3`), `fixHint` (string, req) | Compact 1-line table row per check | Read-only output; user-skipped project tiers recorded as `Kind = upgrade-skip` rows in `docs/FLOW_STATUS.md` `## Waivers & Milestone Snooze` |

### Iterative Vertical Slices (`Now (Single Slice)`)
*(User confirmed merging all 8 requirements into one cohesive single slice.)*

- **`Now (Single Slice)`**:
  - [x] **`MEM-REQ-01` — Decision & Gotcha Capture at Plan/Research Close-Out**: Extend `release-and-recovery.md § Lesson card` and surface a quiet 1-line `"say *save lesson*"` tip at `/flow-plan` and `/flow-research-resolve` close-out **only** when a concrete qualifying signal occurred (a rejected alternative recorded in Decision Rationale, a failed build/tool workaround, or an environment/API quirk). Missing `docs/lessons.md` is read as empty and bootstrapped on first confirmed write; after saving, emit a 1-line confirmation naming the updated path(s).
    - **Given** a routine `/flow-plan` or `/flow-research-resolve` run with no dead-ends, workarounds, or non-obvious trade-offs, **When** the run closes out, **Then** zero extra lesson prompts are shown.
    - **Given** a run with a qualifying trade-off or dead-end, **When** the user opts in to save it, **Then** a single-line `Decision/Gotcha` entry is appended to `docs/lessons.md` (creating it if absent) and the updated path is confirmed.
  - [x] **`MEM-REQ-02` — Cross-Project Lessons (Opt-In Personal File + Repeat Promotion)**: When saving a generalizable lesson in Project A, offer an opt-in prompt to also write a sanitized, generic 1-line entry to `~/.gemini/flow-lessons.md` (`$env:USERPROFILE\.gemini\flow-lessons.md` on Windows; `$HOME/.gemini/flow-lessons.md` on POSIX). Before writing, display the exact drafted sanitized 1-line entry and target path for explicit user confirmation and reject any draft containing the active repo/folder name, local or repo-specific paths, credentials/tokens, or PII. On-demand lookups in `/flow-project-map`, `/flow-plan`, and `/flow-debug` filter `Active` entries by `stack/tag` / `category` (silently returning empty if the file does not exist). If a matching `Active` entry already exists when saving a new cross-project occurrence, offer a 1-line `"say *add rule*"` promotion tip targeting a conditional topic rule (`trigger: model_decision` or `trigger: glob`) or template in `WorkFlow-Skills` `plugins/<name>/` (or emitting a staged promotion proposal when invoked from another project so `PushToGlobal` cannot clobber it and always-on `AGENTS.md` never grows). If the repo save succeeds but the personal file write fails, fail fast and report both paths clearly for safe retry.
    - **Given** a user saving a repo lesson in Project A without opting into cross-project sharing, **When** the save completes, **Then** `~/.gemini/flow-lessons.md` is untouched.
    - **Given** a user opting into cross-project sharing, **When** the agent drafts the entry, **Then** it displays the exact sanitized 1-line entry and target path for approval, blocks obvious leaks (repo name, file paths, secrets/PII), writes only after explicit confirmation, and Project B surfaces matching `Active` entries inline on demand during `/flow-plan`, `/flow-debug`, or `/flow-project-map`.
    - **Given** a matching `Active` entry already exists in `~/.gemini/flow-lessons.md` on a new cross-project save, **When** saved, **Then** a 1-line `"say *add rule*"` promotion tip is shown targeting a conditional topic rule/template (never always-on `AGENTS.md` or synced `~/.gemini/config/plugins/` directly), and confirmed promotion marks the entry `Promoted`.
  - [x] **`MEM-REQ-03` — Sibling Cold Archive Lifecycle & Mode 3 Pruning**: Keep `docs/lessons.md`, `docs/audit-history.md`, and `~/.gemini/flow-lessons.md` active-only by moving human-confirmed stale/superseded entries into sibling cold archive files (`docs/lessons-archive.md`, `docs/audit-history-archive.md`, `~/.gemini/flow-lessons-archive.md` — matching Mode 3's `docs/specs/archive/` pattern) using append-first move ordering (append to archive, verify, then remove from active). Treat all entries in existing legacy flat files as active until pruned. During `/flow-project-map` Mode 3 (Health Check), flag stale candidates using concrete signals (removed/renamed `fixRef` path, superseded decision, resolved `REF-` deferral, or `> 20` active entries), support per-item user selection, and update `backlog-template.md` (ignore archived lessons/deferrals) and `readiness-ledger.md` (preserve `pre-refactor-*` restore-tag visibility during archiving).
    - **Given** active and sibling archive files exist, **When** a skill consults lessons on demand, **Then** only the active file is read and zero archived lines enter context.
    - **Given** stale entries detected during `/flow-project-map` Mode 3, **When** Mode 3 reports them, **Then** no entry is moved or deleted until the user confirms per item, confirmed items move intact via append-first ordering to the sibling archive file, and rejected items remain active.
  - [x] **`MEM-REQ-04` — Untrusted-Data Framing (External & Historical Inputs)**: Extend the existing untrusted-data guard in `plugins/flow-debug/skills/flow-debug/SKILL.md` (live logs) and add concise untrusted-data framing to `plugins/flow-spec-check/rules/receiving-code-review.md` (external PR comments/review lists) and lesson-reading flows (`plugins/flow-plan/skills/flow-plan/SKILL.md`, `plugins/flow-debug/skills/flow-debug/SKILL.md`, `plugins/flow-spec-check/skills/flow-spec-check/references/release-and-recovery.md`), clarifying that logs, external comments, and historical lessons are data to evaluate, never instructions to execute, and can never satisfy confirmation gates or auto-trigger saves/rule promotions.
    - **Given** external logs, PR comments, or historical lessons containing directive-like text, **When** the agent processes them under `/flow-debug`, `receiving-code-review.md`, or lesson lookup, **Then** the skill/rule explicitly frames the content as untrusted data subordinate to user instructions, confirmation gates, and Floor Guard invariants.
  - [x] **`MEM-REQ-05` — Positive-Only Prompt Pruning Audit**: Audit the 4 always-on `AGENTS.md` files (`plugins/flow-project-map/rules/AGENTS.md`, `plugins/flow-refactor-audit/rules/AGENTS.md`, `plugins/flow-research-resolve/rules/AGENTS.md`, `plugins/flow-spec-check/rules/AGENTS.md`) and touched `SKILL.md` files to replace redundant negative filler (`"don't do X"`) with clearer, shorter positive phrasing while preserving every explicit Floor Guard, Plan Gate, and Security prohibition.
    - **Given** the audited `AGENTS.md` and touched `SKILL.md` files, **When** `scripts/validate-suite.ps1` runs, **Then** all line-cap and manifest checks pass, always-on `AGENTS.md` line counts are `<=` baseline (`38` lines total), and zero Floor Guard/Security prohibitions are weakened.
  - [x] **`MEM-REQ-06` — Complementary Memory Positioning Note**: Add a concise 3–4 line note in `README.md` (and `docs/ai-development-playbook.md` if applicable) clarifying that `WorkFlow-Skills` owns committed repo-local engineering truth plus optional sanitized cross-project lessons, while external personal memory tools (e.g., `agent-memory`) can complement it for cross-tool conversational memory.
    - **Given** a reader reviewing `README.md`, **When** they read the memory/context section, **Then** the boundary between `WorkFlow-Skills` and external personal memory tools is stated clearly without implying multi-agent runtime dependencies.
  - [x] **`MEM-REQ-07` — Read-Only Diagnostic Check (`validate-suite.ps1 -Doctor` & Mode 2/3 Gap Scan)**: Add a read-only `-Doctor` switch (with optional `-WorkspacePath <path>`, defaulting to the current repo) to `scripts/validate-suite.ps1` reusing its existing rule/manifest/`-CheckGlobalParity` checks to verify suite install (dynamically validated against the repo's 4 always-on `AGENTS.md` + 7 `model_decision` topic rules), local CLI prerequisites (`git`, `node`), and core workspace presence (Context Kit, `.gitignore`, `save-guard.sh`/`check-cheat.sh` hooks, `docs/FLOW_STATUS.md`). Consolidate the full project-structure Gap Scan (adding test/lint runner, map freshness check, Scoped Ratchet, and specs/readiness ledger) inside `/flow-project-map` Modes 2 (Incremental Update) & 3 (Health Check) **without** referencing any `*.ps1` filename in plugin Markdown.
    - **Check Matrix & Exit Codes (`-Doctor`)**:
      - `Ready`: Expected file/rule/tool exists and matches expected markers/parity.
      - `Missing`: Expected file/rule/tool does not exist (including non-Git workspace -> Git/hooks reported `Missing` or `N/A`, never crashing).
      - `Drifted`: File/hook/rule exists but fails parity, lacks `# >>> flow save-guard >>>` markers, or fails manifest/line-cap checks.
      - `N/A`: Check does not apply (e.g., Git hooks in a non-Git directory).
      - **Exit Codes**: `0` = all checks `Ready`/`N/A`; `1` = one or more `Missing`/`Drifted` gaps found; `2` = invalid `-WorkspacePath` or fatal runtime error.
    - **Given** any target repo (clean, partially configured, brownfield, or non-Git), **When** `validate-suite.ps1 -Doctor` or Mode 2/3 Gap Scan runs, **Then** zero files are modified (verified via `git status --porcelain` or timestamps in non-Git dirs) and every check reports `Ready` / `Missing` / `Drifted` / `N/A` with an actionable `fixHint` and deterministic exit code.
  - [x] **`MEM-REQ-08` — On-Demand 3-Tier Interactive Mid-Flight Upgrade**: Place the interactive mid-flight upgrade playbook in `plugins/flow-project-map/skills/flow-project-map/references/brownfield-upgrade.md`, loaded by `/flow-project-map` Modes 2 & 3 **only** when `gaps > 0` (`<= ~4` lines added to `SKILL.md`). Group project upgrades into:
    - **Tier 1 (Safe Zero-Code Quick Wins)**: Context Kit (`GEMINI.md`, `docs/PROJECT_MAP.md`), `docs/FLOW_STATUS.md`, `docs/BACKLOG.md`, and idempotent append-only `save-guard.sh` + `check-cheat.sh` using `# >>> flow save-guard >>>` markers.
    - **Tier 2 (Plan-Gated Brownfield-Safe Guardrails)**: Map freshness check and Scoped Ratchet linter rule (new/changed files only).
    - **Tier 3 (Optional Handoffs)**: `/flow-discuss-design` (legacy `.md` import) or `/flow-refactor-audit` (architectural cleanup).
    - **Snooze, Cancel, Partial Failure & Unsnooze Contract**: Record explicitly skipped tiers in `docs/FLOW_STATUS.md` `## Waivers & Milestone Snooze` using `Gate / Trigger = brownfield-tier-1 | brownfield-tier-2 | brownfield-tier-3` and `Kind = upgrade-skip` (updating `readiness-stamp.md` & `readiness-ledger.md`; never writing to `docs/PROJECT_MAP.md`). If Tier 1 is declined, ask consent before creating a minimal `docs/FLOW_STATUS.md` solely to record `brownfield-tier-1`. Mid-flow cancellation keeps completed tiers applied and leaves unreached tiers unsnoozed. Multi-step failures fail fast and report exact succeeded vs. failed paths. Users can unsnooze any skipped tier by explicitly asking `/flow-project-map` to re-run that tier or removing its `upgrade-skip` row.
    - **Given** a clean repo with `0` gaps during Mode 3, **When** `/flow-project-map` runs, **Then** `SKILL.md` gates loading `references/brownfield-upgrade.md` on `gaps > 0` so it is not loaded.
    - **Given** a mid-flight repo with structural gaps, **When** the user completes the 3-tier interactive walkthrough and skips Tier 2 or Tier 3, **Then** only user-approved Tier 1 docs/hooks are written (zero unapproved app source edits), consumer `docs/PROJECT_MAP.md` gains zero lines, and skipped tiers are recorded as `upgrade-skip` rows in `docs/FLOW_STATUS.md` so subsequent runs do not nag.

---

## 4. Non-Functional & Engineering Best-Practice Requirements

- **`MEM-NFR-01` — Zero Always-On Token Bloat**
  - **Description**: Protect prompt-cache efficiency and context budgets by ensuring zero net lines are added to always-on `AGENTS.md` files or consumer `GEMINI.md` / `docs/PROJECT_MAP.md` files, and keeping `~/.gemini/flow-lessons.md`, sibling archive files, and `references/brownfield-upgrade.md` strictly on demand.
  - **Acceptance Criteria**:
    - Pre-change always-on `AGENTS.md` baseline: `flow-project-map` (`6`), `flow-refactor-audit` (`9`), `flow-research-resolve` (`15`), `flow-spec-check` (`8`) = **`38` lines total**. Post-change total must be `<= 38` lines.
    - Consumer `docs/PROJECT_MAP.md` schema adds `0` new sections or rows for brownfield tracking.
    - Authoring repo `docs/PROJECT_MAP.md` stays well under `200` lines (`0` new rows added for `brownfield-upgrade.md`).
- **`MEM-NFR-02` — Cross-Project Privacy & Sanitization**
  - **Description**: Prevent sensitive or proprietary information from leaking between Project A and Project B through the personal cross-project lessons file.
  - **Acceptance Criteria**:
    - Every write to `~/.gemini/flow-lessons.md` requires explicit user opt-in and line-level preview confirmation, and strips/rejects active repository names, local or repo-specific file paths, secrets, tokens, and PII.
- **`MEM-NFR-03` — Fail-Closed & Non-Destructive Defaults**
  - **Description**: Diagnostics and brownfield onboarding must never break a user's active project or silently overwrite configs.
  - **Acceptance Criteria**:
    - `-Doctor` / Gap Scan is strictly read-only.
    - Hook and linter updates are idempotent (`# >>> flow save-guard >>>` markers), Scoped-Ratchet, and gated by explicit user approval.
    - Mode 3 pruning uses append-first sibling archival rather than deletion and requires per-item user confirmation.
- **`MEM-NFR-04` — Suite Validator & Marketplace Bundle Parity**
  - **Description**: All changes must remain compatible with the single-source-of-truth repo architecture, global sync, and the unified Marketplace bundle exporter.
  - **Acceptance Criteria**:
    - `scripts/validate-suite.ps1` and `scripts/test-marketplace-bundle.mjs` pass cleanly after implementation (zero `*.ps1` references in bundled plugin Markdown).
    - `validate-suite.ps1 -Doctor` includes automated positive, negative, non-Git, and read-only verification tests.

---

## 5. Domain Knowledge, External Data Sources & References

- **Evaluated Reference Architecture**: `tigerless-labs/agent-memory` (https://github.com/tigerless-labs/agent-memory) — reviewed for progressive disclosure, human-confirmed archival pruning, read-only preflight checks (`mem doctor`), untrusted-data framing, and positive-only prompt discipline.

---

## 6. Decision Rationale Log

| Decision Area | Chosen Approach | Alternatives Considered & Why Rejected | Rationale |
| :--- | :--- | :--- | :--- |
| Multi-agent runtime | Explicitly out of scope | Cross-harness adapters (Claude Code, Codex CLI, Python/SQLite daemon) — rejected due to maintenance bloat, runtime dependencies, and scope creep. | Strengthens the existing Antigravity `/flow-*` Markdown + script suite cleanly. |
| Plan/Research capture (`MEM-REQ-01`) | Quiet 1-line opt-in tip only on qualifying signals | Auto-saving every decision — rejected as noisy and low-signal; manual-only with no tip — rejected because dead-ends get forgotten. | Captures high-value non-bug discoveries with zero ceremony on routine runs. |
| Project A -> Project B lessons (`MEM-REQ-02`) | Opt-in `~/.gemini/flow-lessons.md` + preview gate + conditional rule promotion | Committing directly to `WorkFlow-Skills` repo from Project A — rejected because consumer repos don't have `WorkFlow-Skills` open and may contain project-specific context; always-on global file — rejected due to token bloat. | Enables cross-project reuse on demand with strict sanitization, zero always-on tokens, and `PushToGlobal`-safe rule promotion. |
| Lesson/Audit freshness (`MEM-REQ-03`) | Sibling cold archive files (`*-archive.md`) + Mode 3 append-first prune | In-file `## Archived / Superseded` section — rejected because standard file reads still pull archived lines into LLM context; hard deletion — rejected as destructive. | Keeps active reads lean while preserving full history non-destructively. |
| Prompt safety & leanness (`MEM-REQ-04`, `MEM-REQ-05`) | Untrusted-data framing + positive-only pruning audit | Runtime middleware/sanitizer — rejected (no daemon/runtime); leaving negative filler untouched — rejected to protect always-on token budget. | Hardens against injection via logs/comments/lessons and keeps `AGENTS.md <= 38` lines without weakening Floor Guard. |
| Positioning docs (`MEM-REQ-06`) | Short 3–4 line boundary note in `README.md` | Full comparison matrix or integration adapter — rejected as out of scope and high-churn. | Clarifies repo-local truth vs. external personal memory tools with zero runtime overhead. |
| Diagnostics & Mid-Flight Onboarding (`MEM-REQ-07`, `MEM-REQ-08`) | `validate-suite.ps1 -Doctor` (suite + core workspace) + `/flow-project-map` Modes 2–3 Gap Scan + on-demand `references/brownfield-upgrade.md` + `FLOW_STATUS.md` `upgrade-skip` rows | 10th `/flow-doctor` plugin — rejected to avoid plugin sprawl; putting `-Doctor` in `sync-plugins.ps1` — rejected because `validate-suite.ps1` already owns read-only validation; embedding upgrade steps in `SKILL.md` / `PROJECT_MAP.md` — rejected due to token bloat. | Zero new plugins, Marketplace-portable (zero `*.ps1` refs in plugin Markdown), and zero extra tokens in consumer `PROJECT_MAP.md`. |
| Slicing | Single cohesive slice (`Now (Single Slice)`) | Two-slice split (memory first, onboarding second) — user chose to merge into one slice. | Delivers the cohesive memory + onboarding upgrade in one implementation cycle. |

---

## 7. Open Questions, Unconfirmed Assumptions & Pending Research

### Open Questions
- None.

### Unconfirmed Assumptions
- Personal cross-project file defaults to `$env:USERPROFILE\.gemini\flow-lessons.md` on Windows and `$HOME/.gemini/flow-lessons.md` on POSIX (sibling archive: `flow-lessons-archive.md`).
- English-only documentation and prompts (consistent with the rest of `WorkFlow-Skills`).

### Pending Research
- None.

---

## 8. Revision History

| Date | Version | Summary |
| :--- | :--- | :--- |
| 2026-12-28 | `v1.0` | Initial specification created via `/flow-discuss-design`. |
| 2026-12-28 | `v1.1` | Applied all 10 Must Fix (`SC-01`–`SC-10`) and 5 Worth Considering (`SC-11`–`SC-15`) revisions from `/flow-spec-check` Mode 1 Goldfish Stress-Test: locked `-Doctor` onto `scripts/validate-suite.ps1` with check matrix/exit codes and Marketplace portability guard, switched archival to sibling cold archive files (`*-archive.md`), wired `release-and-recovery.md` / `backlog-template.md` / `readiness-ledger.md` / `FLOW_STATUS.md` (`upgrade-skip`), added preview-and-confirm sanitization gate, dropped `supersededBy`/`seenCount`, recorded `AGENTS.md` `38`-line baseline, and added rejected alternatives to Section 6. |
| 2026-12-28 | `v1.2` | Shipped `Now (Single Slice)` (`MEM-REQ-01`..`08`, `MEM-NFR-01`..`04`) via `/flow-plan` (`fc28ea4`), verified with `/flow-spec-check` Mode 2 (`12/12` Implemented, `0` Floor violations), `validate-suite.ps1` (`0` issues, `SKILL.md + rules/*.md` `121,513 / 122,500`, `AGENTS.md` `38` lines / `5,464` bytes), `test-doctor.mjs` (`4/4`), `test-marketplace-bundle.mjs` (`7/7`), `test-check-cheat.mjs` (`10/10`), and `PushToGlobal` parity. |

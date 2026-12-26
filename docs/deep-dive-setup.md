# Technical Deep Dive (Part 0): Setup, Sync, Day-0 Harness & Prefix Hygiene

> **Audience & Scope**: Written for experienced vibe coders, senior engineers, and evaluators bootstrapping `kmbrady1a-prog/workFlow-Skills` in Google Antigravity or porting it to Claude Code, Codex CLI, Cursor, Windsurf, or OpenCode. Rather than repeating the quickstart steps on [Install & Cross-Agent Setup](./install.html), this paper dissects the five operational layers that determine whether your harness stays deterministic and cache-warm or drifts into broken global mirrors, unguarded pre-commit hooks, and 4x quota burn.

---

## Executive Thesis: Setup Is Part of the Enforcement Boundary

Most AI coding setups fail before the first feature prompt—not because the model cannot write code, but because the **environment** leaks state and tokens across turns:

1. **Partial Plugin Installs Break Cross-Plugin Rules**: The `9` `/flow-*` plugins share cross-plugin rule references (`plugins/flow-research-resolve/rules/AGENTS.md` for the Plan Approval Gate, `plugins/flow-refactor-audit/rules/day-0-greenfield.md` for Slice `#0`, and `plugins/flow-spec-check/rules/reliability-loop.md` for checkpoints, risk zones, and cheat scans). Installing a subset leaves dangling rule pointers.
2. **Client-Side Git Hooks Are Opt-Out Unless Tracked**: `.git/hooks/` does not clone. Without a versioned script (`scripts/save-guard.sh`), explicit `# >>> flow save-guard >>>` markers, and the `--no-verify` / hook-diff ban in `plugins/flow-spec-check/rules/AGENTS.md`, pre-commit verification silently vanishes on fresh clones.
3. **Always-On Bloat & Mid-Chat Toggles Destroy Prompt Caching**: Antigravity re-sends `system prompt -> enabled MCP tool schemas -> always_on rules -> skill descriptions -> conversation history` every turn. Mutating the prefix mid-chat or leaving stack MCPs enabled globally can burn **4x** more 5-hour quota for identical output.

---

## Domain 1: Antigravity Plugin Install, `sync-plugins.ps1` & `validate-suite.ps1`

### 1.1 Unified Suite Topology (Strictly `9` `/flow-*` Plugins)

`workFlow-Skills` packages strictly the `9` custom workflow plugins (`flow-discuss-design`, `flow-spec-check`, `flow-project-map`, `flow-plan`, `flow-research-resolve`, `flow-debug`, `flow-refactor-audit`, `flow-security-audit`, `flow-qa`) under `plugins/flow-*/`—zero bundled third-party plugins. All `9` `/flow-*` plugins install and enable **as a set**, create **zero** Front Doors or application code edits on install, and never touch existing team rules. On existing codebases, `/flow-project-map` catalogs existing shared modules without moving or overwriting them.

### 1.2 Staging-Atomic Bidirectional Sync & Safe Uninstall (`scripts/sync-plugins.ps1`)

`scripts/sync-plugins.ps1` implements `[CmdletBinding(SupportsShouldProcess = $true)]` (supporting `-WhatIf` and `-Confirm`) targeting `$env:USERPROFILE\.gemini\config\plugins` strictly for the `9` `flow-*` allowlist:

- **`-Direction PushToGlobal` *(default)***: Copies only the `9` `flow-*` directories into `~/.gemini/config/plugins/*`, then prints a disclosure summary naming the `4` plugins that ship `rules/AGENTS.md` (`flow-project-map`, `flow-research-resolve`, `flow-spec-check`, `flow-refactor-audit`), confirming zero workspace files were modified, and showing the `-Uninstall` command.
- **`-Direction PullFromGlobal`**: Copies the `9` `flow-*` directories from `~/.gemini/config/plugins/` back into `plugins/` before committing live tweaks.
- **`-Uninstall` (Approval-Gated Rollback)**: Rejects `-Direction PullFromGlobal`, previews dry-run actions with `-WhatIf`, moves installed `flow-*` folders to a timestamped backup directory outside `~/.gemini/config/plugins/` with a 1-line restore command, and leaves all user rules and project docs untouched.
- **Migration Cleanup Switches (`PushToGlobal`)**: `-RemoveLegacyUnprefixed` removes legacy `discuss-design` and `refactor-audit` folders, and `-RemoveLegacyMyPrefixed` deletes superseded `my-*` folders so duplicate slash commands and duplicate global rules cannot load together.

Inside `Sync-PluginDirectory`, swaps are **PID-scoped staging-atomic** to prevent half-copied plugin folders on interruption:
1. Copy `$SourcePath` to `$TargetPath.staging.$PID`.
2. Inside `try`, move existing `$TargetPath` to `$TargetPath.bak.$PID`, move `$stagePath` to `$TargetPath`, and delete `$backupPath`.
3. Inside `catch`, if `$TargetPath` is missing and `$backupPath` exists, restore `$backupPath` back to `$TargetPath` and delete `$stagePath` before rethrowing.

```powershell
# Initial install or update (pushes the 9 flow-* plugins with 4-rule disclosure)
powershell -ExecutionPolicy Bypass -File .\scripts\sync-plugins.ps1 -Direction PushToGlobal -RemoveLegacyUnprefixed -RemoveLegacyMyPrefixed

# Sync live global edits back into Git before committing
powershell -ExecutionPolicy Bypass -File .\scripts\sync-plugins.ps1 -Direction PullFromGlobal

# Preview or safely uninstall the 9 flow-* plugins (backup outside plugins/ + restore command)
powershell -ExecutionPolicy Bypass -File .\scripts\sync-plugins.ps1 -Uninstall -WhatIf
powershell -ExecutionPolicy Bypass -File .\scripts\sync-plugins.ps1 -Uninstall
```

### 1.3 Read-Only Suite Validator (`scripts/validate-suite.ps1`)

Accepting `-CheckGlobalParity` and `-RootPath`, `scripts/validate-suite.ps1` executes `9` read-only mechanical checks with zero workspace mutations:

1. **PowerShell AST Parse**: Parses all `scripts/*.ps1` via `[System.Management.Automation.Language.Parser]::ParseFile` (`0` parse errors required).
2. **Manifest Allowlist & Logo Existence**: Checks every `plugins/*/plugin.json` against the strict `6`-key allowlist (`name`, `displayName`, `version`, `description`, `logo`, `suggestedPrompts`), folder-name equality, and on-disk `logo` path.
3. **Zero-Rule & Progressive-Disclosure Caps**: Asserts `plugins/flow-plan/rules` does not exist (`PLAN-NFR-01`) and `plugins/flow-plan/skills/flow-plan/SKILL.md` is `<= 200` lines.
4. **3-Layer Rule Hygiene**: Verifies `rules/AGENTS.md` files contain **zero** YAML frontmatter and stay within strict line caps (`<= 10` lines for `flow-spec-check`; `<= 40` lines for `flow-project-map`, `flow-research-resolve`, and `flow-refactor-audit`; `5` `/flow-*` skills ship zero `rules/`). Verifies all `7` non-`AGENTS.md` topic rules (`day-0-greenfield.md`, `shared-code-buckets.md`, `storage-data-integrity.md`, `ui-screens-and-debug-ids.md`, `test-quality.md`, `receiving-code-review.md`, `reliability-loop.md`) declare `trigger: model_decision` (`description <= 180` chars) or `trigger: glob`.
5. **Trigger-Only `SKILL.md` Descriptions**: Verifies all `9` `flow-*` `SKILL.md` files match folder `name`, start `description` with `Use when`, stay `<= 280` chars, end with `(/flow-<name>)`, and include `Next Steps` and `Session Hygiene`.
6. **Context Kit Caps & Case-Exact Map Integrity**: Enforces `GEMINI.md <= 120` lines and `docs/PROJECT_MAP.md <= 200` lines, strips fenced code blocks, validates every backticked path case-exactly against parent directory entries (`Test-CaseExactRepoPath` catching Windows/Linux casing drift), and fails on unmapped watched structural files (`SKILL.md`, `flow-*/rules/*.md`, `scripts/*.ps1`, `docs/specs/*.md`).
7. **SVG XML Well-Formedness**: Parses all `plugins/**/assets/*.svg` and `docs/*.svg` as `[xml]`.
8. **Cross-Plugin Rule References & Byte Budgets**: Resolves every `rules/*.md` reference (`REL-REQ-11`) and enforces suite byte budgets (`SKILL.md + rules/*.md <= 122,500` bytes; `flow-* AGENTS.md <= 6,000` bytes, `REL-NFR-03`).
9. **Global Mirror SHA-256 Parity (`-CheckGlobalParity`)**: Runs `Compare-Object` on relative file lists and `Get-FileHash -Algorithm SHA256` across every file between `plugins/*` and `$env:USERPROFILE\.gemini\config\plugins\*`.

---

## Domain 2: Day-0 / Slice `#0` Workspace Bootstrap

`plugins/flow-refactor-audit/rules/day-0-greenfield.md` (`trigger: model_decision`) scaffolds brand-new greenfield repositories before Feature `#1`—auto-bundled as Phase `0` in Cycle `1` of `/flow-plan` or immediately after `/flow-project-map` Mode `1`. Retries bundle only missing checklist items and cap Cycle `1` feature scope to **`1` anchor screen (`SCR-001`)**.

### 2.1 The `8` Universal Core Items + `3` UI-Only Items

- **Universal Core (`8` items across all project types)**:
  1. **Git & Secret Hygiene**: Initialized Git repo, `.gitignore` blocking `.env*`, private keys, and build/cache artifacts, plus a clean initial checkpoint commit.
  2. **Strict Linter / Static Analyzer (`0` Warnings)**: Compiler, type-checker, and static analyzer failing immediately on warnings and errors.
  3. **Layer Boundaries + Mechanical AST Gate**: Unidirectional routing (`UI/Entry -> State/Controller -> Front-Door Service/Repo -> DB/API`), first Shared Front Door registered in `docs/PROJECT_MAP.md`, and built-in AST import/global bans—ESLint `no-restricted-imports` + `no-restricted-globals` (JS/TS), Ruff `TID251` (Python), Detekt `ForbiddenImport` (Kotlin), or unit-test fallback such as `flutter_test` (Dart), using a **Scoped Ratchet** on brownfield codebases. *Honest blind spot*: AST import bans cannot catch inline domain math or hardcoded `#hex` literals; those rely on semantic review and `/flow-debug` / `/flow-spec-check` Doubt Diff.
  4. **2-File Context Kit & Map Freshness**: `GEMINI.md` (`<= 120` lines) + `docs/PROJECT_MAP.md` (`<= 200` lines, scaling via `docs/maps/<domain>.md`) from `/flow-project-map`, paired with a zero-dependency case-exact map check (`scripts/check-map.mjs`, `pytest`, or `flutter test` with `watchedDirs` and `ignorePatterns`) wired into `test` or `lint`.
  5. **Local Save Guard (`scripts/save-guard.sh`)**: Tracked POSIX `#!/bin/sh` script invoked inside `# >>> flow save-guard >>>` / `# <<< flow save-guard <<<` markers in the active Git `pre-commit` hook.
  6. **Smoke Test & Fixtures**: `1` passing unit/smoke test plus `test/fixtures/` for frozen sample payloads.
  7. **Env & Backup Skeleton**: Explicit `dev` vs. `prod` configuration separation and a verified recovery/backup skeleton.
  8. **Central Security Front Doors *(By App Scope)***: Shared auth/role guards (client UX + server enforcement + default-deny DB rules on multi-user apps), input validation/sanitization, central secret loader, outbound rate-limit/abuse guards, and redacted error/log helpers.
- **UI Applications Only (`3` additional items; omitted for CLI / backend / libraries)**:
  9. **Central Theme & Tokens**: Single `theme/` or tokens source (zero hardcoded hex colors or inline style literals in screens).
  10. **3 UI Primitives + Dev-Only `DebugScreenId`**: Shared confirmation modal, error/success banner, busy button, and red-background/white-text `DebugScreenId` badge rendered strictly in dev builds (`kDebugMode` / `__DEV__` / `NODE_ENV !== 'production'`, hidden in prod behind an opt-in Settings toggle), all registered in `docs/PROJECT_MAP.md`.
  11. **1 Anchor Screen (`SCR-001`)**: Minimal post-Phase-`0` Cycle `1` screen wrapped in `DebugScreenId` with an explicit state union (`idle / loading / ready / error`), registered in `docs/PROJECT_MAP.md`.

### 2.2 Fail-Fast Mechanics of `scripts/save-guard.sh`

`scripts/save-guard.sh` executes `4` sequential stages fastest-first and fail-fast: `CMD_MAP` -> `CMD_LINT` -> `CMD_TYPECHECK` -> `CMD_TEST` (keeping full production builds out until close-out/release). Only an empty `CMD_*=""` prints `N/A (not configured)` and skips; if a configured binary (`command -v "$tool"`) is missing from `PATH` or exits non-zero, it prints `Save guard BLOCKED` and returns `exit 1`.

```sh
# .git/hooks/pre-commit (existing user hook steps outside markers stay untouched)
# >>> flow save-guard >>>
sh scripts/save-guard.sh || exit 1
# <<< flow save-guard <<<
```

Paired with `plugins/flow-spec-check/rules/AGENTS.md`, agents are banned from using `--no-verify` or modifying hook files outside the `# >>> flow save-guard >>>` markers without explicit user approval.

#### Brownfield Adaptation: Scoped Ratchet Over Big-Bang Rewrites

On legacy repositories with dozens of existing screens violating Layer 1 boundaries, enabling repo-wide AST bans on Day 0 breaks CI immediately. Instead, Day-0 and `/flow-refactor-audit` apply a **Scoped Ratchet**:
- **ESLint**: Restrict `no-restricted-imports` and `no-restricted-globals` via `overrides` / `files` globs targeting newly created or refactored slice directories first.
- **Python Ruff / Kotlin Detekt**: Exempt legacy paths via `[tool.ruff.lint.per-file-ignores]` or `detekt-baseline.xml` so touched and new modules stay `0`-violation clean while legacy debt shrinks incrementally.

---

## Domain 3: Per-Skill Prerequisites, Optional Toolchains & Model-Tier Pinning

### 3.1 Baseline Runtimes vs. On-Demand Overlays

| Runtime / Toolchain | Required By | Role & Graceful Fallback When Absent |
| :--- | :--- | :--- |
| **Git** | `/flow-plan`, `/flow-debug`, `/flow-research-resolve`, `/flow-refactor-audit`, `/flow-security-audit`, `/flow-qa` | Manages off-index `refs/flow/before/<id>` and `refs/flow/tests-red/<id>` snapshots, `pre-refactor-YYYYMMDD` / `pre-security-YYYYMMDD` restore tags, `ready-*` / `live-*` release tags, and `hotfix/<YYYYMMDD-HHMM>` branches. |
| **PowerShell `5.1+` & POSIX `sh` (`Git Bash`)** | `sync-plugins.ps1`, `validate-suite.ps1`, `render-charts.ps1`, `save-guard.sh` | PowerShell executes Windows sync/validator/4K chart scripts; POSIX `sh` runs `scripts/save-guard.sh` across Windows, macOS, and Linux. |
| **Node.js `>= 18`** | `scripts/check-deep-dive-parity.mjs`, `scripts/check-map.mjs`, `save-guard.sh` | Zero-dependency parity/bundle checks, `node --check` JS syntax lint, and JS/TS map-freshness verification. |
| **Playwright + `@axe-core/playwright`** | `/flow-qa` (`web-playwright-overlay.md`) | Loaded on demand for Web apps: Mode `2` E2E suites (gated behind `implementation_plan.md` + `Approve` before installing `@axe-core`) and Mode `3` `1280x800` + `390x844` sweeps (fails only on `serious`/`critical` axe violations, logs `"not scanned"` on CSP blocks, notes `~57%` coverage, enforces Production Hard Block + PID teardown). Falls back to `mobile-flutter-overlay.md`, `firebase-emulator-overlay.md`, or native CLI/HTTP runners. |
| **Firebase Local Emulator Suite (`@firebase/rules-unit-testing`)** | `/flow-security-audit` (`web-firebase-security-overlay.md`) & `/flow-qa` | Optional local-only rule verification under `/flow-security-audit` Strict Local-Only Safety Boundary (`localhost`/local files only; read-only Mode `3` CVE/outdated/licence checks, never `npm audit fix --force`). Missing emulators log under *Skipped / Incomplete Lenses & Coverage Gaps*; `firestore.rules` edits delegate strictly to `firestore-rules-author`. |

### 3.2 Subagent Model-Tier Pinning (`Model: "flash"` vs. `"inherit"` / `all-frontier`)

Multi-subagent skills avoid burning frontier quota on literal parsing while protecting adversarial critique (unless the user explicitly requests `all-frontier`):
- **`/flow-spec-check`**: Mode `1` pins `Goldfish A` (literal comprehension, no codebase search) to `"flash"`, while `Goldfish B` (YAGNI/Front-Door search) and `Goldfish C` (edge cases/TRIZ) run on `"inherit"`. Mode `3` Doubt Diff **always** runs on `"inherit"` (or stronger—never weaker).
- **`/flow-refactor-audit`**: Pins `Specialist B` (Shared Front Doors, barrels, Scoped Ratchet) and `Specialist D` (regression, ops, mechanical map check) to `"flash"`, keeping `Specialist A` (UI state, concurrency) and `Specialist C` (data integrity, security) on `"inherit"`.
- **`/flow-security-audit` Mode `3`**: Pins `Red-Team 3` (secrets, supply chain, wallet-drain/DoS) to `"flash"`, keeping `Red-Team 1` (auth/RBAC/business logic) and `Red-Team 2` (injection, SSRF, uploads, AI safety) on `"inherit"`.

---

## Domain 4: Cross-Agent Portability & 6-Layer Conversion (`docs/install.js`)

Rather than maintaining stale per-IDE forks in Git, `docs/install.js` ships `UNIVERSAL_PROMPT` targeting the clean release repository (`https://github.com/jigcrafted/workflow-skills`) so **Claude Code**, **Codex CLI**, **Cursor**, **Windsurf**, **OpenCode**, or **Cline** can ask **four** setup questions (install scope, Firebase/Firestore scope, model lineup, and **Always-On Rules Consent**: `isolated-file`, `fenced-append` inside `<!-- >>> workflow-skills always-on rules >>> -->` / `<!-- <<< workflow-skills always-on rules <<< -->`, or `skills-only` with `Install Check` nagging suppressed), enforce a **Pre-Write Permission Gate** before creating or modifying any rule file, print an **Uninstall Summary**, and port all `9` `/flow-*` skills across `6` deterministic layers:

1. **Package & Skill Discovery Layout**: Drops Antigravity-only `plugin.json`, `assets/logo.svg`, `~/.gemini/config/plugins/`, and PowerShell sync/validator scripts; moves each `SKILL.md` + `references/` into the target agent's native skills/commands path.
2. **Always-On Rules**: Keeps the `5` zero-rule skills (`flow-plan`, `flow-debug`, `flow-qa`, `flow-discuss-design`, `flow-security-audit`) empty and merges only the `4` lean `rules/AGENTS.md` files into `CLAUDE.md`, `AGENTS.md`, or `.cursor/rules/`.
3. **Conditional Topic Rules**: Converts the `7` `trigger: model_decision` rules (`4` in `flow-refactor-audit/rules/`, `3` in `flow-spec-check/rules/`) into native path/glob rules or on-demand `references/` files.
4. **Project Context Kit & Artifacts**: Maps `GEMINI.md` (`<= 120` lines) to the harness's root instruction file (`CLAUDE.md` / `AGENTS.md`) while keeping `docs/PROJECT_MAP.md` (`<= 200` lines), `docs/maps/<domain>.md`, `scripts/save-guard.sh`, `docs/BACKLOG.md`, `docs/FLOW_STATUS.md`, `docs/lessons.md`, `docs/RUNBOOK.md`, and `docs/CHANGELOG.md` verbatim.
5. **Tools, Plan Gate & Subagent Isolation**: Maps `ask_question` to native interactive prompts (or numbered plain-text options), maps `<appDataDir>/brain/<conversation-id>/implementation_plan.md` + `ArtifactMetadata` + `exit_plan_mode` to native Plan Mode or `.agent-plans/implementation_plan.md` (preserving the hard **no edits before `Approve`** gate), maps `invoke_subagent` (`"flash"`/`"inherit"`) to native zero-history subagents (or sequential isolated self-review passes with explicit disclosure), maps `firestore-rules-author`, and keeps plain-Git recipes (`refs/flow/before/*`, `refs/flow/tests-red/*`, `ready-*`, `live-*`) verbatim.
6. **Operational Hygiene & Verification**: Strips Gemini caching/CLI notes, verifies every internal Markdown link resolves on disk, and checks that zero unmapped Antigravity tokens (`ask_question`, `exit_plan_mode`, `invoke_subagent`, `appDataDir`, `ArtifactMetadata`, `model_decision`) remain.

| Conversion Layer | Antigravity Source | Portable Target Equivalent |
| :--- | :--- | :--- |
| **1. Package Layout** | `plugins/flow-*/` (`plugin.json`, `assets/logo.svg`) | Native skills/commands dir (`SKILL.md` + `references/`) |
| **2. Always-On Rules** | `4` `rules/AGENTS.md` (`5` skills have zero rules) | Merged into `CLAUDE.md`, `AGENTS.md`, or `.cursor/rules/` |
| **3. Topic Rules** | `7` `trigger: model_decision` files | Native path/glob rules or on-demand `references/` |
| **4. Context Kit** | `GEMINI.md` (`<= 120`) + `docs/PROJECT_MAP.md` (`<= 200`) | Native root file + preserved `PROJECT_MAP.md` / `save-guard.sh` |
| **5. Tools & Gates** | `ask_question`, `exit_plan_mode`, `invoke_subagent` | Native prompt/Plan Mode/`.agent-plans/` + zero-history subagents |
| **6. Hygiene Check** | Gemini caching tips + `validate-suite.ps1` | Stripped Gemini-only notes + disk link & token check |

---

## Domain 5: Quota, Prompt-Cache Prefix Hygiene & Between-Chat Toggle Discipline

Antigravity sends the active prefix (`system prompt -> enabled MCP tool schemas -> always_on rules -> skill descriptions -> conversation history`) every turn. Keeping the early prefix byte-identical activates Gemini implicit/explicit prompt caching (`~90–95%` cached-input token savings), whereas bloated always-on rules or mid-chat prefix mutations invalidate the KV cache and can burn **4x** more of a 5-hour quota for identical engineering output.

### 5.1 Five Daily Quota & Cache Habits (`README.md`)

1. **Monitor & Right-Size Effort**: Check `/usage` and `/context` (CLI) or Settings (App); match `/effort` (`low`, `medium`, `high`, `extra`) to task complexity (e.g., `low`/`medium` for routine `/flow-debug` fixes).
2. **Keep Long Chats Clean & Cache-Warm**: Pin exact files with `@file` or `Ctrl+L` (`Cmd+L`) + `docs/PROJECT_MAP.md` 1-hop routing; isolate tangents with `/btw <question>`; use **Hover -> Undo to this point** instead of arguing across polluted turns.
3. **Compact Deliberately at Milestones**: Disable surprise auto-compaction in CLI and run `/compact` at clean handoffs (post-spec export, post-resolution, or between `/flow-refactor-audit` phases) with explicit retention instructions.
4. **Avoid Manual Mid-Chat Model Switches**: Switching models mid-chat breaks the cached prefix and re-ingests history at base rates; select **Orchestrator** upfront when pairing frontier planning with fast execution.
5. **Keep Always-On Context Ultra-Lean**: Cap `GEMINI.md <= 120` lines, keep lookup tables in `docs/PROJECT_MAP.md <= 200` lines, cap all `4` `AGENTS.md` files under `6,000` bytes total, and store topic guidance in `model_decision` / `glob` rules.

### 5.2 Three-Tier Between-Chat Plugin & MCP Toggle Discipline

Toggle plugins or MCP servers (`Customizations -> Installed`, `config.json`, or `agy plugin enable|disable`) **strictly between conversations**:
- **Core Always-On**: Keep all `9` `flow-*` plugins enabled together as a set (`0` MCP servers, `5` zero-rule plugins, `4` compact `AGENTS.md` files).
- **Stack-Specific (Toggle Between Chats)**: `firebase` (`~2.5 KB` always-on rule), `gemini-api` (injects MCP tool schemas), `chrome-devtools-plugin`, `android-cli-plugin`, `flutter`, `modern-web-guidance-plugin`, `google-antigravity-sdk`, and `gdrive`.

---

## 3-Tier Enforcement Matrix Across Setup & Harness Bootstrap

| Mechanism & Owner | Tier | Lifecycle Stage | How Enforced | Failure / Bypass Boundary |
| :--- | :--- | :--- | :--- | :--- |
| **Plugin Staging-Atomic Swap & Parity** (`scripts/sync-plugins.ps1`, `scripts/validate-suite.ps1`) | Hard Mechanical | Install / Sync | PID-scoped `.staging.$PID` / `.bak.$PID` swap with `catch` rollback, `6`-key `plugin.json` allowlist, byte budgets (`6,000` / `122,500`), and SHA-256 mirror check. | Unsynced edits live only in `~/.gemini/config/plugins/` if `-Direction PullFromGlobal` or `-CheckGlobalParity` is skipped. |
| **Day-0 Context & Map Freshness** (`scripts/validate-suite.ps1`, `scripts/check-map.mjs`) | Hard Mechanical | Pre-Commit / Test | Fails `exit 1` on `GEMINI.md > 120` lines, `PROJECT_MAP.md > 200` lines, case-mismatched paths (`Test-CaseExactRepoPath`), or unmapped structural files. | Unwatched directories or files matched by `ignorePatterns` are excluded unless added to `watchedDirs`. |
| **AST Layer Boundaries & Save Guard** (`day-0-greenfield.md`, `scripts/save-guard.sh`) | Hard Mechanical | Pre-Commit / Lint | Built-in `no-restricted-imports`/`globals`, `TID251`, `ForbiddenImport`, and 4-stage fail-fast `save-guard.sh` (`exit 1` on missing tools or failing checks). | Does not catch inline domain math or `#hex` literals; bypassed locally by `git commit --no-verify` unless mirrored in CI. |
| **Hook Tamper & `--no-verify` Ban** (`plugins/flow-spec-check/rules/AGENTS.md`) | Probabilistic Prompt | Commit / Review | Always-on rule bans `--no-verify`, suppression comments, and hook edits outside `# >>> flow save-guard >>>` markers without explicit user approval. | Soft model instruction—effective only while followed in context; requires `git diff` review or CI checks to enforce hard. |
| **Plan Approval Gate & `Mode 3` Doubt / `@axe` Installs** (`flow-research-resolve/rules/AGENTS.md`, `/flow-qa`) | Human / Zero-History Gate | Pre-Edit / Pre-Install | Halts before writing tests, installing `@axe-core/playwright`, or editing workspace files until `implementation_plan.md` receives explicit `Approve`; routes Mode `3` Doubt to `"inherit"`. | Effective when the harness blocks edits until `Approve`; automated `axe` detects only `~57%` of WCAG issues and skips CSP-blocked pages. |
| **Cross-Agent Conversion Parity** (`docs/install.js` `UNIVERSAL_PROMPT`) | Human / Zero-History Gate | Porting / Setup | Prompts user for `global vs. project` and `Firebase` scope, maps `6` layers, and verifies zero leftover Antigravity tokens (`ask_question`, `exit_plan_mode`, `appDataDir`). | Harnesses without subagent isolation or Plan Mode fall back to sequential self-review and scratch files with explicit gaps. |
| **Model-Tier Pinning & Between-Chat Toggles** (`README.md`, `/flow-spec-check`, `/flow-refactor-audit`, `/flow-security-audit`) | Probabilistic Prompt | Session / Subagent Dispatch | Pins literal/mechanical subagents (`Goldfish A`, `Specialist B/D`, `Red-Team 3`) to `"flash"`, keeps critique on `"inherit"`, and avoids mid-chat MCP/plugin toggles. | Enabling MCP-heavy stack plugins or switching models mid-chat is a user/CLI action that silently breaks KV cache prefix reuse. |

---

## Setup & Misconfiguration Traces

### Trace 1: Partial `flow-*` Install Breaks Cross-Plugin Gate & Fails Parity

- **Context**: A developer manually copies only `flow-plan` and `flow-debug` into `~/.gemini/config/plugins/` to "keep things minimal," skipping `sync-plugins.ps1`.
- **Raw Misconfiguration**: Only `2` of `9` `flow-*` folders exist in `~/.gemini/config/plugins/`, and an older unprefixed `refactor-audit` folder still sits alongside them.
- **Harness / Validator Rejection**: `flow-plan` tries to resolve `day-0-greenfield.md` and `reliability-loop.md`, while `flow-research-resolve/rules/AGENTS.md` (Plan Approval Gate) is absent. Running `powershell -ExecutionPolicy Bypass -File .\scripts\validate-suite.ps1 -CheckGlobalParity` fails immediately (`[FAIL] Global plugin missing: ...\flow-discuss-design`), and `sync-plugins.ps1 -Direction PushToGlobal -RemoveLegacyUnprefixed -RemoveLegacyMyPrefixed` restores the full `9`-plugin set atomically while purging duplicate legacy folders.

### Trace 2: Empty `.git/hooks/pre-commit` vs. Marked `scripts/save-guard.sh`

- **Context**: A fresh clone initializes `.git/` without copying hooks, and the developer also leaves `CMD_LINT="ruff check ."` configured on a machine where `ruff` is not installed.
- **Raw Misconfiguration**: `.git/hooks/pre-commit` does not exist (so `save-guard.sh` never fires on commit), and when invoked manually, `ruff` is absent from `PATH`.
- **Harness / Validator Rejection**: Unlike silent skips, `scripts/save-guard.sh` treats `CMD_*=""` as `N/A (not configured)` **only** when unconfigured. Because `CMD_LINT` is non-empty and `command -v ruff` fails, `save-guard.sh` outputs `Save guard BLOCKED: lint failed — 'ruff' not found on PATH.` and exits `1`. Wiring `sh scripts/save-guard.sh` inside `# >>> flow save-guard >>>` / `# <<< flow save-guard <<<` in `.git/hooks/pre-commit` restores pre-commit gating while preserving any existing user hook logic outside the markers.

### Trace 3: Case-Mismatched Path in `docs/PROJECT_MAP.md` Passes Windows FS, Fails Validator

- **Context**: On Windows (case-insensitive NTFS), an engineer logs `Scripts/Save-Guard.sh` instead of `scripts/save-guard.sh` in `docs/PROJECT_MAP.md` and adds a new spec `docs/specs/new-spec.md` without registering it.
- **Raw Misconfiguration**: `Test-Path scripts/save-guard.sh` returns `$true` on Windows even with wrong casing, so naive scripts pass locally and break Linux CI or case-exact tools.
- **Harness / Validator Rejection**: `scripts/validate-suite.ps1` calls `Test-CaseExactRepoPath` against parent directory entries (`GetFileSystemEntries` with `-cnotcontains`) and reports `[FAIL] docs/PROJECT_MAP.md references missing or case-mismatched path: Scripts/Save-Guard.sh` plus `[FAIL] Unmapped structural file missing from docs/PROJECT_MAP.md: docs/specs/new-spec.md` (`exit 1`).

### Trace 4: Mid-Chat MCP Plugin Toggle & `Model: "flash"` Misuse Break Cache and Doubt Rigor

- **Context**: Mid-way through a multi-turn `/flow-plan` session, a user enables `gemini-api` (which injects MCP tool schemas) and asks `/flow-spec-check` Mode `3` Doubt Diff to run on `"flash"` to save quota.
- **Raw Misconfiguration**: Injecting `gemini-api` mid-chat mutates the `enabled MCP tool schemas` block near the start of the prompt prefix, invalidating the KV cache across the entire conversation history (triggering up to `4x` quota burn). Simultaneously, downgrading Mode `3` Doubt Diff violates `flow-spec-check` guardrails.
- **Harness / Validator Rejection**: `flow-spec-check` `SKILL.md` enforces `Model: "inherit"` (or stronger—never weaker) for Mode `3` Doubt Diff, while `README.md` restricts `gemini-api` / `firebase` toggles strictly to **between-chat** boundaries so the early prompt prefix stays byte-identical and retains `~90–95%` cached-input savings.

---

## Supporting vs. Contradicting External Evidence

| Axis | Stance | Primary Source | Author & Date | Empirical Finding | /flow-* Architectural Response |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Prompt-Cache Prefix Stability & Token Economics (Domain 5) | Supporting | [Context caching — Gemini API Docs](https://ai.google.dev/gemini-api/docs/caching) | Google AI for Developers (2025–2026) | Gemini implicit and explicit context caching reuse precomputed KV states only when shared tokens (system instructions, tool schemas, and prior turns) match at the exact beginning of the prompt prefix, cutting cached input token costs by up to 90–95% while any early-prefix mutation forces a full re-prefill. | `/flow-*` locks prefix stability by shipping 5 zero-rule plugins, capping all 4 always-on `AGENTS.md` files under 6,000 bytes total, avoiding mid-chat model switches, and restricting plugin or MCP toggles strictly to between-chat boundaries. |
| MCP Tool-Schema Bloat & Selection Degradation (Domain 5) | Supporting | [RAG-MCP: Mitigating Prompt Bloat in LLM Tool Selection via Retrieval-Augmented Generation](https://arxiv.org/abs/2505.03275) | Tiantian Gan & Qiyao Sun (May 2025) | Front-loading external MCP tool schemas into agent prompts inflates per-turn token overhead and drops baseline LLM tool-selection accuracy to 13.62% under scale, whereas filtering active schemas to task-relevant subsets cuts prompt tokens by >50% and raises selection accuracy to 43.13%. | `/flow-*` ships zero MCP servers across all 9 core plugins, enforces `<= 280`-char trigger-only `SKILL.md` descriptions with on-demand `references/`, and isolates MCP-bearing stack plugins (`gemini-api`, `firebase`) into between-chat toggle tiers. |
| Cross-Agent Instruction Portability (Domain 4) | Supporting | [AGENTS.md — Open Format for Coding Agents](https://agents.md/) | OpenAI & Agentic AI Foundation / Linux Foundation (Aug–Dec 2025) | Converging on schema-free plain-Markdown `AGENTS.md` instructions across Codex CLI, Cursor, Windsurf, OpenCode, and peer coding agents eliminates brittle per-IDE rule duplication while keeping build, test, and architectural boundary rules portable across harnesses. | `docs/install.js` uses a 6-layer conversion architecture that strips Antigravity-only `plugin.json` wrappers, merges the 4 plain-Markdown `rules/AGENTS.md` files into native `AGENTS.md` or `CLAUDE.md`, and keeps `docs/PROJECT_MAP.md` and plain-Git recipes harness-agnostic. |
| Cost-Quality Trade-Offs in Multi-Tier Model Routing (Domain 3) | Contradicting / Nuance | [RouteLLM: Learning to Route LLMs with Preference Data](https://arxiv.org/abs/2406.18665) | Isaac Ong et al., UC Berkeley & LMSYS (ICLR 2025) | Routing routine prompts to smaller, faster models lowers inference costs by >2x on MT-Bench without losing aggregate score, **but** misrouting complex multi-step reasoning or adversarial evaluation to weaker models causes sharp accuracy drops relative to frontier tiers. | `/flow-*` pins only bounded literal or mechanical subagents (`Goldfish A`, `Specialist B/D`, `Red-Team 3`) to `Model: "flash"`, while locking architectural, security, and risk-zone Doubt reviewers (`Goldfish B/C`, `Specialist A/C`, `Red-Team 1/2`, Mode 3 Doubt) to `"inherit"` frontier models (with an `all-frontier` override). |
| Advisory Limits of Client-Side Git Pre-Commit Hooks (Domain 2) | Contradicting / Nuance | [Git Documentation — githooks](https://git-scm.com/docs/githooks) | Git Project Official Documentation (2024–2026) | Client-side `.git/hooks/pre-commit` scripts are excluded from `git clone` by security design and can be bypassed trivially on any commit via `git commit --no-verify` (`-n`), making standalone local hooks insufficient as a sole enforcement boundary. | Day-0 Slice `#0` tracks `scripts/save-guard.sh` in version control, wires `# >>> flow save-guard >>>` hook markers explicitly during bootstrap, pairs local hooks with `flow-spec-check/rules/AGENTS.md` (`--no-verify` ban + hook-diff tamper check), and mirrors map/lint/test checks in CI. |
| Automated Accessibility Detection Ceiling in E2E Suites (Domain 3) | Contradicting / Nuance | [Accessibility testing — Playwright Docs](https://playwright.dev/docs/accessibility-testing) | Microsoft Playwright Documentation (2024–2026) | Integrating `@axe-core/playwright` (`AxeBuilder`) catches common DOM/WCAG violations with near-zero false positives, **but** automated rule engines detect only a subset of real-world accessibility defects (~57% by issue volume in Deque audits) and cannot validate logical keyboard flow or screen-reader usability. | `/flow-qa` loads `@axe-core/playwright` on demand in Modes 2–3 (failing only on `serious` or `critical` violations, logging `"not scanned"` on CSP blocks, and explicitly disclosing `~57%` automated coverage) while routing keyboard, assistive, OAuth, and passkey verification to interactive Mode 1/3 human checkpoints. |

---

## Practical Break-Even Matrix: When Setup Ceremony Loses vs. Wins

| Project / Task Profile | Pure Vibe / Without Skill | Lightweight / Fast-Path | Full Skill Workflow | Recommended Choice |
| :--- | :--- | :--- | :--- | :--- |
| **Throwaway 1-File Script, Scratch Demo, or `< 2`-Hour Spike** | Zero bootstrap ceremony; fastest time-to-first-output when code will be discarded after one session and carries no production secrets or multi-module boundaries. | Keep the 9 `/flow-*` global rules enabled passively (`<= 8.5 KB` cached prefix) for basic clarify-first and test rigor, or use `/flow-research-resolve` `"Try it safely first"` without scaffolding Slice `#0`. | Full Day-0 Slice `#0` (`GEMINI.md`, `PROJECT_MAP.md`, AST boundary linters, `save-guard.sh` hook wiring, `SCR-001` anchor screen) costs more setup turns than the script's entire lifespan. | **Pure Vibe / Passive Rules Only** — skip Day-0 Slice `#0` and optional QA/emulator toolchains until the prototype graduates into a persistent repo. |
| **Ad-Hoc Non-Feature Housekeeping (Dependency Bump, Typo Fix, Single CI Tweak)** | Direct edit works for trivial 1-line changes, though unguarded commits risk silent path drift or broken syntax if pre-commit checks are absent. | Use Antigravity's built-in `/plan` (or direct edit) while letting pre-wired `scripts/save-guard.sh` automatically verify map freshness, syntax/lint, and fast tests on commit. | Running full `/flow-discuss-design` + `/flow-spec-check` + `/flow-plan` cycle ceremony over-engineers non-feature maintenance that introduces zero new `REQ-*` behaviors. | **Lightweight / Fast-Path** — rely on existing `scripts/save-guard.sh` + built-in `/plan` (explicitly carved out in `README.md` for ad-hoc housekeeping). |
| **Greenfield Multi-Session Application (`>= 2` Sessions, UI Screens, Auth, or Database)** | High early velocity collapses within 3–5 sessions into duplicated Front Doors, unredacted `.env` leaks, broken imports, and 4x quota burn from blind directory scanning and mid-chat MCP toggles. | Running `/flow-project-map` Mode 1 alone gives 1-hop file routing (`GEMINI.md` + `PROJECT_MAP.md`) but leaves layer boundaries and pre-commit regressions unguarded without `save-guard.sh` and AST linters. | Syncing the 9 `/flow-*` plugins (`PushToGlobal` + `-CheckGlobalParity`), bootstrapping Slice `#0` (`day-0-greenfield.md` + `save-guard.sh` + AST boundary rules), and enabling Playwright/axe or Firebase Emulator overlays as stack scope demands amortizes setup within 2–3 feature cycles. | **Full Skill Workflow** — complete native `PushToGlobal` + parity check once per machine, then run Slice `#0` Phase 0 before Feature `#1` (`SCR-001`). |
| **Existing Brownfield Repo or Non-Antigravity Harness (Claude Code, Codex, Cursor, Windsurf)** | Manually rewriting prompts per IDE or enforcing strict `0`-violation global import bans on day one either fragments team rules or triggers hundreds of legacy lint failures. | Run `docs/install.js` `UNIVERSAL_PROMPT` once to port all 9 `/flow-*` skills natively, then run `/flow-project-map` Mode 2 (`Existing Project Scan`) + **Scoped Ratchet** boundary rules on touched modules only. | Retrofitting greenfield-only Slice `#0` items (`SCR-001` anchor cap or immediate repo-wide `DebugScreenId` wrapping across dozens of legacy screens) stalls delivery unnecessarily. | **Lightweight Brownfield Fast-Path** — convert suite via `UNIVERSAL_PROMPT` (if off-Antigravity), scaffold `PROJECT_MAP.md` via Mode 2, wire `save-guard.sh`, and apply **Scoped Ratchet** boundaries incrementally. |

---

## Upstream Attribution & Credits

- **AI with Surya (Quota & Prefix Hygiene)** — [`https://www.youtube.com/watch?v=Xj8qsdO79SU`](https://www.youtube.com/watch?v=Xj8qsdO79SU) *(Video Guide)*: 4x quota-burn comparison and the 5 daily prompt-caching, compaction, and between-chat plugin/MCP toggle habits adapted in Domain 5 and `README.md`.
- **Built, Not Coded** — [`https://builtnotcoded.com/free`](https://builtnotcoded.com/free) *(Reference)*: Pre-build sanity framing, blast-radius scoping, and Day-0 simplicity discipline informing Slice `#0` and break-even guidance.

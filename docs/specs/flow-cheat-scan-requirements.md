# Requirements Specification: Deterministic Cheat Scan in Save Guard (`scripts/check-cheat.sh`)

## 1. Problem Statement, Goals & Non-Goals

### Problem Statement
Close a concrete verification gap in the `/flow-*` Reliability Loop: today, `plugins/flow-spec-check/rules/reliability-loop.md` § Cheat scan relies on the AI agent eyeballing its own diff to catch quality/security shortcuts (lint/type suppressions, skipped tests, debugger stops, empty `catch` blocks, production `TODO` stubs, and leaked secrets). Because native linters and test runners are *designed* to obey mute comments (`@ts-ignore`, `eslint-disable`, `# noqa`, `# type: ignore`) and skip markers (`.skip()`, `@pytest.mark.skip`), an agent under pressure can make `save-guard.sh` pass green while silently violating the Execution Floor Guard.

- **Target Users (3-Line Profile)**:
  - **Who**: Solo and small-team AI-assisted developers running `/flow-*` across JS/TS, Python, Flutter/Dart, Kotlin/Android, and doc/skill repositories (plus maintainers of `Gemini-Skills`).
  - **What they already know / use**: An AI IDE, Git, local `scripts/save-guard.sh` (`#!/bin/sh`), and native stack linters/tests.
  - **What they care about most**: Mechanically catching silent AI shortcuts before a save succeeds—without slowdowns, extra toolchains, or noisy false alarms on existing brownfield code or docs.

### Goals
- Move the mechanical pattern-matching subset of `§ Cheat scan` into a fast, zero-dependency, diff-only POSIX helper script (`scripts/check-cheat.sh`) wired directly into `scripts/save-guard.sh` (`CMD_CHEAT`), while keeping semantic checks (weakened assertions, deleted tests, silent post-`tests-red` test edits, hook tampering) in agent review.
- Hard-block 6 concrete newly added diff pattern classes (suppressions, high-confidence secrets, skipped/focused tests, debugger stops, single-line empty catches, and production `TODO`/`FIXME` stubs) with context-aware path exclusions so docs, fixtures, test-file `TODO`s, and untouched brownfield lines never trigger false positives.
- Provide a narrow, human-approved one-shot escape hatch (`FLOW_ALLOW_CHEAT=1`) that skips code-shortcut patterns only—**never** bypassing high-confidence secret scanning, map freshness, lint, type checking, or tests—and bar AI agents from invoking it without explicit user approval.
- Dogfood `scripts/check-cheat.sh` inside `Gemini-Skills`'s own `scripts/save-guard.sh` with an automated positive/negative `node:test` suite, and sync lightweight Markdown docs (`README.md`, `docs/ai-development-playbook.md`, and affected plugin READMEs).

### Explicit Non-Goals / Deferred Scope
- Bundling third-party CLI scanners (such as `masboyalexandria/code-review-lite`) as a plugin or requiring Node 22+ / Python at runtime in target repos.
- Regex-blocking `console.log` / `print(` (legitimate in CLI scripts, Node tooling, and loggers).
- Replacing semantic agent/critic review for weakened assertions, deleted tests, silent post-`tests-red` edits, or Front-Door domain math duplication.
- Re-rendering 4K flowchart PNGs (`docs/charts/*.html` -> `docs/*.png`) or updating GitHub Pages showcase JS (`docs/data.js`, deep-dive pages) — deferred to `Later`.
- Adding a 10th `/flow-*` plugin or any new always-on (`AGENTS.md`) or `model_decision` rule files.

### Anti-Goals
- Whole-repo scanning that breaks everyday commits on pre-existing untouched brownfield debt.
- False-positive spam on Markdown documentation (`*.md`, `docs/**`), frozen fixtures (`**/fixtures/**`), lockfiles/build outputs, test-file `TODO`s, or `scripts/check-cheat.sh` itself.
- Leaking raw secret values into terminal output, CI logs, or AI chat transcripts.
- Always-on prompt/token bloat exceeding existing rule caps (`flow-spec-check/rules/AGENTS.md <= 10` lines).

### Hard Boundaries & Confirmation Gates
- **Never**: Print raw matched secret values in scan output (report `file:line [secret: <type>] (redacted)` only); allow `FLOW_ALLOW_CHEAT=1` to bypass secret scanning; allow an AI agent to run `FLOW_ALLOW_CHEAT=1` or `--no-verify` without explaining the diagnostic and getting explicit user approval; silently overwrite an existing repo's `scripts/save-guard.sh`; exceed always-on `AGENTS.md` line caps.
- **Never without my yes**: Applying `FLOW_ALLOW_CHEAT=1` for a specific approved exception; modifying an existing repo's `save-guard.sh` during brownfield upgrades; running `PushToGlobal` before `validate-suite.ps1` passes.

---

## 2. Architecture Context, Recommended Stack & Visual Flows

### Tech Stack & Platform Context
- **Target Platform(s)**: Native Antigravity plugins (`plugins/flow-*/`: `SKILL.md`, `references/`, `rules/`) + portable POSIX `#!/bin/sh` + `git diff` + POSIX `awk` (`scripts/check-cheat.sh`, `scripts/save-guard.sh`) running on Windows Git Bash, macOS, and Linux + zero-dependency Node `node:test` (`scripts/test-check-cheat.mjs`) for automated verification in `Gemini-Skills`.
- **Stack / Integration Context**:
  - `plugins/flow-project-map/skills/flow-project-map/references/mechanical-checks.md`: Canonical copy-ready template for `scripts/check-cheat.sh` and updated `scripts/save-guard.sh` (`CMD_CHEAT`).
  - `plugins/flow-spec-check/rules/AGENTS.md`: Line 3 Floor Guard extended from `--no-verify` to `(--no-verify / FLOW_ALLOW_CHEAT=1)` while remaining `<= 10` lines (`8` lines).
  - `plugins/flow-spec-check/rules/reliability-loop.md`: `§ Save guard` updated (`map freshness -> cheat scan -> lint -> type check -> tests` + `FLOW_ALLOW_CHEAT=1` rule) and `§ Cheat scan` split into deterministic `scripts/check-cheat.sh` (`--staged` / `--diff <base>`) + semantic agent-reviewed remainder.
  - `plugins/flow-refactor-audit/rules/day-0-greenfield.md`: Slice #0 Item 5 updated with cheat scan in save-guard order.
  - `plugins/flow-project-map/skills/flow-project-map/SKILL.md` & `references/slice-0-checklist.md`: Mode 3 audits `scripts/check-cheat.sh` / `CMD_CHEAT` alongside `scripts/save-guard.sh` (non-destructive upgrade offer on older repos); Slice #0 checklist references `check-cheat.sh`.
  - `Gemini-Skills` dogfooding & docs: `scripts/check-cheat.sh`, `scripts/save-guard.sh`, `scripts/test-check-cheat.mjs`, `docs/PROJECT_MAP.md`, `README.md`, `docs/ai-development-playbook.md`, and affected plugin READMEs (`flow-project-map`, `flow-spec-check`).
- **Languages & Regions**: No — English-only developer tooling and plugin suite.

### System / Workflow Diagrams
```mermaid
flowchart TD
    Trigger["Save Commit (--staged) OR On-Demand Review (--diff base)"] --> Diff["git diff -U0 --no-color (added '+' lines only)"]
    Diff --> Parse["POSIX awk: track file path + new line number"]
    Parse --> Sec{"All staged files: High-confidence secret? (ignore placeholders)"}
    Sec -->|"Match"| FailSec["Print file:line [secret: type] (redacted) -> EXIT 1 (NEVER bypassed)"]
    Sec -->|"Clean"| Bypass{"FLOW_ALLOW_CHEAT=1 set?"}
    Bypass -->|"Yes"| WarnPass["Print bypass notice -> EXIT 0"]
    Bypass -->|"No"| Scope{"Scoped path exclusions: docs, fixtures, lockfiles, self"}
    Scope -->|"Match in 5 shortcut classes"| FailShort["Print file:line [category] + fix guidance -> EXIT 1"]
    Scope -->|"Clean"| Pass["Cheat scan PASSED -> continue Lint / Types / Tests"]
```

---

## 3. Functional Requirements, Key Entities & Vertical Slices

### Key Entities & Rules *(Compact Inline Constraints — omit separate `data-model.md`)*
| Entity | Fields, Types & Nullability | Max Lengths / Enums | State Transition Rules |
| :--- | :--- | :--- | :--- |
| `scripts/check-cheat.sh` CLI | `mode`: `--staged` (default) \| `--diff <base>` (opt); `FLOW_ALLOW_CHEAT`: `"1"` (opt env) | Pure POSIX `#!/bin/sh` + `git` + POSIX `awk` (no `grep -P`, no Node/Python runtime); skips binary hunks and `+++` headers; handles empty diffs and initial-commit repos (no `HEAD`) | `Clean -> exit 0`; `Bypassed Shortcuts + 0 Secrets -> warn + exit 0`; `Any Secret OR Un-bypassed Shortcut OR Missing git / Invalid <base> -> exit 1` |
| Hard-Block Pattern Matrix (6 Classes) | `category: enum`, `regex: POSIX ERE`, `pathScope: enum`, `bypassable: bool`, `redactLine: bool` | (1) `suppression` (`@ts-ignore`, `@ts-nocheck`, `eslint-disable`, `# noqa`, `# type: ignore`, `// ignore:`, `istanbul ignore` — code only, bypassable); (2) `secret` (`BEGIN ... PRIVATE KEY`, `sk_live_`, `AIza[0-9A-Za-z_-]{20,}`, `ghp_[0-9A-Za-z]{20,}`, `://[^/\s:@]+:[^/\s@]+@` — all files minus obvious placeholders, `bypassable=false`, `redactLine=true`); (3) `skipped-test` (`.skip(`, `.only(`, `xit(`, `xdescribe(`, `xtest(`, `@pytest.mark.skip`, `@Ignore` — code + tests, bypassable); (4) `debugger` (`debugger`, `pdb.set_trace`, `breakpoint()` — code only, bypassable); (5) `empty-catch` (single-line `catch (...) {}`, `catch {}`, `except.*: pass` — code only, bypassable); (6) `prod-todo` (`TODO`, `FIXME` — prod code only, excluding tests, bypassable) | Excluded paths for shortcut classes (1,3,4,5,6): `*.md`, `*.txt`, `docs/*`, `*/fixtures/*`, `*.lock`, `package-lock.json`, `dist/*`, `build/*`, `scripts/check-cheat.sh`, `scripts/test-check-cheat.*`; class (6) additionally excludes `*.test.*`, `*.spec.*`, `*_test.*`, `tests/*`, `test/*` |
| `scripts/save-guard.sh` `CMD_CHEAT` | `CMD_CHEAT: string (opt)` | Default `"sh scripts/check-cheat.sh --staged"`; `""` reports `N/A (not configured)` | Executed in fail-fast order: `map freshness -> cheat scan -> lint -> type check -> tests` |

### Iterative Vertical Slices (`Now (Single Slice)`)
- **`Now (Single Slice)`**:
  - [x] **`CHEAT-REQ-01` — `mechanical-checks.md` Template & `save-guard.sh` Wiring**: Add a copy-ready, zero-dependency POSIX `scripts/check-cheat.sh` recipe to `plugins/flow-project-map/skills/flow-project-map/references/mechanical-checks.md` and update its `scripts/save-guard.sh` template (`§3`) to include `CMD_CHEAT="sh scripts/check-cheat.sh --staged"` running fail-fast right after `CMD_MAP` (`map freshness -> cheat scan -> lint -> type check -> tests`).
    - **Given** `plugins/flow-project-map/skills/flow-project-map/references/mechanical-checks.md` after edits, **When** inspected, **Then** it contains both the portable `scripts/check-cheat.sh` template and the updated `scripts/save-guard.sh` template with `CMD_CHEAT` and the `FLOW_ALLOW_CHEAT=1` human-only note.

  - [x] **`CHEAT-REQ-02` — 6 Hard-Block Patterns, Path Scoping, Secret Redaction & Override Contract**: Implement `scripts/check-cheat.sh` with `--staged` (default) and `--diff <base>` modes, scanning added `+` diff lines only via POSIX `awk` with exact `file:line` reporting across all 6 pattern classes, enforcing path-context exclusions (docs, fixtures, lockfiles, scanner self/tests, and test-file exclusion for `prod-todo`), redacting all secret findings (`file:line [secret: <type>] (redacted)` with zero raw secret text printed), handling empty diffs and initial commits (no `HEAD`) cleanly, and honoring `FLOW_ALLOW_CHEAT=1` solely for code-shortcut classes (printing a clear bypass notice while still hard-blocking any secret hit).
    - **Given** staged or `--diff <base>` changes containing each of the 6 shortcut/secret classes, excluded doc/fixture/test paths, untouched legacy lines, or `FLOW_ALLOW_CHEAT=1`, **When** `sh scripts/check-cheat.sh` runs, **Then** it exits `1` on un-bypassed matches with redacted secret output, exits `0` on excluded/untouched/clean diffs, and under `FLOW_ALLOW_CHEAT=1` exits `0` for code shortcuts while still exiting `1` for any high-confidence secret.

  - [x] **`CHEAT-REQ-03` — Core Plugin & Rule Integration (Single Source of Truth)**:
    - Update `plugins/flow-spec-check/rules/AGENTS.md` Line 3 to cover `(--no-verify / FLOW_ALLOW_CHEAT=1)` without exceeding the `<= 10`-line cap (`8` lines).
    - Update `plugins/flow-spec-check/rules/reliability-loop.md` `§ Save guard` (order `map freshness -> cheat scan -> lint -> type check -> tests`, plus agent ban on `FLOW_ALLOW_CHEAT=1` without user approval) and `§ Cheat scan` (instruct running `sh scripts/check-cheat.sh --diff <base>` when present for mechanical patterns, plus semantic agent review for weakened assertions, deleted tests, silent post-`tests-red` test edits, and hook tampering outside save-guard markers).
    - Update `plugins/flow-refactor-audit/rules/day-0-greenfield.md` Item 5 Local Save Guard order, `plugins/flow-project-map/skills/flow-project-map/SKILL.md` Mode 3 (audit `scripts/check-cheat.sh` / `CMD_CHEAT` alongside `scripts/save-guard.sh` and offer non-destructive upgrade if absent), and `plugins/flow-project-map/skills/flow-project-map/references/slice-0-checklist.md`.
    - **Given** the updated rules and skill files across `flow-spec-check`, `flow-refactor-audit`, and `flow-project-map`, **When** inspected and validated via `scripts/validate-suite.ps1`, **Then** all references align with `mechanical-checks.md`, `flow-spec-check/rules/AGENTS.md` remains `<= 10` lines, and zero duplicate script code appears outside `mechanical-checks.md`.

  - [x] **`CHEAT-REQ-04` — `Gemini-Skills` Dogfooding & Automated Positive/Negative Test Suite**:
    - Commit `scripts/check-cheat.sh` in this repo (matching `mechanical-checks.md`), wire `CMD_CHEAT="sh scripts/check-cheat.sh --staged"` into `scripts/save-guard.sh`, and add `scripts/test-check-cheat.mjs` (zero-dependency `node:test`, wired into `CMD_TEST` in `scripts/save-guard.sh`).
    - Cover in `scripts/test-check-cheat.mjs` using isolated temporary Git repos (cleaned up after tests): (a) positive `exit 1` hits for all 6 classes; (b) secret-redaction assertion verifying raw test secret tokens NEVER appear in stdout or stderr; (c) negative `exit 0` checks for untouched legacy lines, `*.md`/`docs/**`/fixtures mentioning `@ts-ignore` or `TODO`, test-file `TODO`s, placeholder secrets (`REDACTED`/`EXAMPLE`/`YOUR_KEY`), `console.log`/`print(`, and multi-line non-empty `catch`; (d) `FLOW_ALLOW_CHEAT=1` bypassing code shortcuts with notice while STILL exiting `1` on secrets; (e) `--diff <base>`, empty diff, and initial-commit (no `HEAD`) handling.
    - Register `scripts/check-cheat.sh`, `scripts/test-check-cheat.mjs`, and `docs/specs/flow-cheat-scan-requirements.md` in `docs/PROJECT_MAP.md`.
    - **Given** `Gemini-Skills` after Slice 1 edits, **When** running `node --test scripts/test-check-cheat.mjs` (or `node scripts/test-check-cheat.mjs`), `sh scripts/save-guard.sh`, and `scripts/validate-suite.ps1 -CheckGlobalParity`, **Then** all automated tests pass (`0` failures), `save-guard.sh` exits `0`, and `PROJECT_MAP.md` stays `<= 200` lines with zero ghost/unmapped paths.

  - [x] **`CHEAT-REQ-05` — Lightweight Markdown Docs Sync**: Update `README.md`, `docs/ai-development-playbook.md`, and affected plugin READMEs (`plugins/flow-project-map/README.md`, `plugins/flow-spec-check/README.md`) with concise plain-English mentions of the deterministic `check-cheat.sh` step inside `save-guard.sh` and `FLOW_ALLOW_CHEAT=1`—without duplicating the script recipe or re-rendering 4K flowchart PNGs.
    - **Given** the updated Markdown docs, **When** inspected and validated via `scripts/validate-suite.ps1`, **Then** save-guard step order and Cheat Scan mechanical/semantic split match shipped Slice 1 behavior and zero PNG/HTML chart files were modified.

- **`Later`**:
  - [ ] Sync GitHub Pages showcase JS (`docs/data.js`, relevant deep-dive parts) and re-render 4K flowchart PNGs (`docs/charts/*.html` -> `docs/*.png`) if desired during a future doc refresh.

---

## 4. Non-Functional & Engineering Best-Practice Requirements

- **`CHEAT-NFR-01` — Zero Always-On Token Bloat & Strict Cap Compliance**
  - **Description**: Keep the suite lean so deterministic cheat scanning adds zero per-turn prompt bloat across unrelated chats.
  - **Acceptance Criteria**:
    - Suite remains `9` personal `flow-*` plugins, `4` always-on `AGENTS.md` rules, and `7` `model_decision` rules (zero new plugins or rule files).
    - `plugins/flow-spec-check/rules/AGENTS.md` stays `<= 10` lines; all other `AGENTS.md` stay `<= 40` lines; all `model_decision` descriptions stay `<= 180` chars; `validate-suite.ps1` exits `0`.

- **`CHEAT-NFR-02` — Portable POSIX Execution, Speed & Secret Redaction**
  - **Description**: Ensure `scripts/check-cheat.sh` works reliably across developer machines without external runtimes and never leaks credentials into logs.
  - **Acceptance Criteria**:
    - Uses `#!/bin/sh`, `git`, and POSIX `awk` only (zero GNU-only `grep -P`, zero Node/Python dependency inside `scripts/check-cheat.sh`).
    - Runs cleanly under Windows Git Bash (`sh scripts/check-cheat.sh`) in `< 1s` on typical staged diffs.
    - Automated test asserts raw secret values are absent from both `stdout` and `stderr` when secret patterns trigger.

- **`CHEAT-NFR-03` — Non-Destructive Brownfield Upgrade & Global Parity**
  - **Description**: Protect existing user repos and keep `Gemini-Skills/plugins/*` synchronized with `~/.gemini/config/plugins/*`.
  - **Acceptance Criteria**:
    - Pre-edit `powershell -ExecutionPolicy Bypass -File .\scripts\validate-suite.ps1 -CheckGlobalParity` exits `0` before plugin edits; post-edit `PushToGlobal` + `validate-suite.ps1 -CheckGlobalParity` exits `0`.
    - `/flow-project-map` Mode 3 treats missing `check-cheat.sh` on existing repos as a non-destructive upgrade recommendation (requiring Plan Gate before modifying existing `save-guard.sh`).

---

## 5. Domain Knowledge, External Data Sources & References
- **External Inspiration & Calibrated Pitfalls**: `masboyalexandria/code-review-lite` (MIT) — specifically its v1.2.0 independent audit finding that whole-repo scans generated high false positives on test fixtures, documentation examples, generated files, and untracked local `.env` files, while missing credential-bearing database URIs (`://user:pass@`). This directly shaped our diff-only scanning, path-exclusion matrix, placeholder ignore list, and DB-URI secret rule.
- **Prior Suite Baselines**:
  - `docs/specs/flow-mechanical-guardrails-requirements.md` (established `mechanical-checks.md`, `validate-suite.ps1` dogfooding, and non-destructive brownfield adoption).
  - `docs/specs/flow-reliability-loop-requirements.md` (established `scripts/save-guard.sh`, `reliability-loop.md` § Save guard / § Cheat scan, and anti-goals against noisy/slow save guards).

---

## 6. Decision Rationale Log

| Decision Area | Chosen Approach | Rationale |
| :--- | :--- | :--- |
| Placement & Scope | Diff-only step inside `save-guard.sh` (staged/added lines only) | Mechanically closes the AI self-audit loophole on every save while ignoring untouched brownfield legacy debt. |
| Hard-Block Patterns | All 6 classes (suppressions, redacted secrets, skipped tests, debugger stops, single-line empty catches, prod `TODO`/`FIXME`) | Covers every concrete mechanical shortcut in `§ Cheat scan`; path-scoping (excluding docs/fixtures/test-`TODO`s) keeps noise minimal. |
| Human Escape Hatch | One-shot `FLOW_ALLOW_CHEAT=1` (skips code-shortcut checks only, NEVER secrets; AI barred without explicit approval) | Gives humans a surgical release valve for approved edge cases without turning off secrets, lint, or tests via `--no-verify`. |
| Script Layout & Runtime | Dedicated POSIX helper `scripts/check-cheat.sh` called by `save-guard.sh` (`CMD_CHEAT`) | Zero extra runtime across all stacks (JS, Python, Flutter, Android, docs), keeps `save-guard.sh` short, and allows `--diff <base>` reuse by `/flow-spec-check`. |
| Dogfooding & Docs | Dogfood in `Gemini-Skills` with `node:test` fixture suite + lightweight README/playbook text updates (defer 4K PNGs/showcase JS) | Proves Windows Git Bash portability and redaction guarantees immediately without unnecessary chart churn. |
| Spec Home | New focused spec (`docs/specs/flow-cheat-scan-requirements.md`, `CHEAT-REQ-*`) | Clean traceability without cluttering already-completed umbrella specs. |

---

## 7. Open Questions, Unconfirmed Assumptions & Pending Research

### Open Questions
- None

### Unconfirmed Assumptions
- Target repos using `save-guard.sh` have `git` and POSIX `sh`/`awk` available on `PATH` (already required by `scripts/save-guard.sh`).

### Pending Research
- None

---

## 8. Revision History

| Date | Version | Summary |
| :--- | :--- | :--- |
| 2026-12-19 | `v1.0` | Initial Quick Outline specification created via `/flow-discuss-design`. |
| 2026-12-19 | `v1.1` | Implemented and verified Slice 1 (`CHEAT-REQ-01`..`05`, commit `168711f`): added `scripts/check-cheat.sh` + `scripts/test-check-cheat.mjs` (`10/10` pass), wired `CMD_CHEAT` into `scripts/save-guard.sh` (`5/5` parity pass, `Save guard PASSED.`), synced `mechanical-checks.md` (`TEMPLATE_PARITY=EXACT`) + rules/skills/READMEs/playbook + `docs/PROJECT_MAP.md`, resolved all embedded Mode 3 Doubt Diff findings, and passed `PushToGlobal` + `validate-suite.ps1 -CheckGlobalParity` (`0` issues across 12 plugins). |

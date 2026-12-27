# Requirements Specification: WorkFlow Skills — Antigravity Plugin Marketplace Publishing

## 1. Problem Statement, Goals & Non-Goals

### Problem Statement
Publish the 9 personal `/flow-*` Antigravity workflow plugins in this repository as a single unified, self-contained Marketplace plugin (`workflow-skills`, display name **WorkFlow Skills**) under the clean `jigcrafted` GitHub Organization (`https://github.com/jigcrafted`) with zero impact on the live `main` branch, live GitHub Pages showcase, or active `~/.gemini/config/plugins/flow-*` (`$env:USERPROFILE\.gemini\config\plugins\`) environment until Google Marketplace approval is granted.

- **Who**: Antigravity developers (solo devs and teams) discovering and installing the WorkFlow Skills suite via the Antigravity Plugin Marketplace or CLI, plus the suite maintainer (`JigCrafted`).
- **What they already know / use**: Antigravity App, CLI (`agy`), and IDE extensions on macOS, Linux, or Windows; Git/GitHub; slash commands (`/flow-*`).
- **What they care about most**: 1-click installation of the complete `/flow-*` workflow with zero broken paths, clear documentation of always-on rules, and zero disruption to existing environments before cutover.

### Goals
- Assemble all 9 `/flow-*` skills (`flow-discuss-design`, `flow-spec-check`, `flow-research-resolve`, `flow-refactor-audit`, `flow-security-audit`, `flow-project-map`, `flow-debug`, `flow-qa`, `flow-plan`) + merged always-on rules + 7 `model_decision` rules into one unified `workflow-skills` Marketplace bundle (keeping all 9 `/flow-*` slash commands unchanged).
- Keep the 9 `plugins/flow-*` folders as the sole authoring source during Google's Marketplace review window (export-time assembly via `scripts/export-marketplace-bundle.ps1`) to avoid dual-layout branch drift, then consolidate natively into `plugins/workflow-skills/` in Slice 3 after Marketplace approval.
- Publish a clean, root-level public GitHub repository (`https://github.com/jigcrafted/workflow-skills`) with no personal username (`kmbrady1a-prog`) or personal email in URLs, skills, rules, manifest, license, or Git commit metadata.
- Centralize all repo and bundle validation in `scripts/validate-suite.ps1`, pass `agy plugin validate --strict`, and prepare a complete Marketplace submission package.
- Keep `main`, live GitHub Pages, and local `~/.gemini/config/plugins/flow-*` 100% untouched until Marketplace approval via an isolated feature branch (`feat/marketplace-unified-plugin`).

### Explicit Non-Goals / Deferred Scope
- Publishing the 3 imported upstream plugins (`deep-research`, `gemini-frontend-design`, `floorplan`) — explicitly excluded.
- Publishing individual per-skill Marketplace listings (distribution is suite-only).
- Updating the GitHub Pages Technical Deep Dive series (`docs/deep-dive*.html`) or `docs/index.html` hero/matrix copy — deferred to a post-approval follow-up.

### Anti-Goals
- Breaking or mutating the active `main` branch, live showcase site, or local `~/.gemini/config/plugins/flow-*` setup before Marketplace approval (including during `agy plugin install` verification).
- Shipping broken cross-plugin paths (`plugins/flow-*`, `../flow-*`, bare `flow-<name>/{rules,skills}/`) or Windows-only scripts inside the Marketplace plugin bundle.
- Leaking the maintainer's personal GitHub username (`kmbrady1a-prog`) or personal email into any exported file or public Git commit metadata.

### Hard Boundaries & Confirmation Gates
- **Never**:
  - Never include `deep-research`, `gemini-frontend-design`, or `floorplan` in the exported `workflow-skills` bundle.
  - Never leave legacy cross-plugin paths (`plugins/flow-*`, `../flow-*`, bare `flow-<name>/{rules,skills}/`) or `kmbrady1a-prog` URLs inside shipped skills, references, or rules.
  - Never modify `main` or active `~/.gemini/config/plugins/` (`$env:USERPROFILE\.gemini\config\plugins\`) during pre-approval work.
  - Never auto-submit the Marketplace form or push public releases without explicit approval.
- **Never without my yes**:
  - Pushing to `https://github.com/jigcrafted/workflow-skills`.
  - Submitting the Antigravity Marketplace form.
  - Merging `feat/marketplace-unified-plugin` (or Slice 3 cutover branch) into `main`.
  - Running `-RemoveLegacyFlowPlugins` against `~/.gemini/config/plugins/`.

---

## 2. Architecture Context, Recommended Stack & Visual Flows

### Tech Stack & Platform Context
- **Target Platform(s)**: Cross-platform Antigravity App, CLI (`agy`), and IDE extensions on macOS, Linux, and Windows.
- **Stack / Integration Context**: Existing `workFlow-Skills` repository (`plugins/`, `scripts/*.ps1`, `docs/`, `GEMINI.md`, `README.md`, MIT `LICENSE`). Authoring, validation, and export tooling remains in PowerShell; static Marketplace root assets (`plugin.json`, `assets/logo.svg`, `README.md`, `LICENSE`) are staged in `marketplace/` during review and assembled with `plugins/flow-*` by `scripts/export-marketplace-bundle.ps1`. The published plugin bundle contains pure Markdown, JSON, and SVG with zero runtime script dependencies.
- **Languages & Regions**: No (English-only developer workflow suite).

### System / Workflow Diagrams
```mermaid
flowchart LR
    A["workFlow-Skills (branch: feat/marketplace-unified-plugin)\nplugins/flow-* + marketplace/*"] --> B["export-marketplace-bundle.ps1\n(temp staging + path rewrite + AGENTS merge)"]
    B --> C["validate-suite.ps1 -MarketplaceBundlePath\n+ agy plugin validate --strict"]
    C --> D["github.com/jigcrafted/workflow-skills\n(root plugin.json + isolated agy install test)"]
    D --> E["Antigravity Marketplace Review"]
    E -->|Changes Requested| A
    E -->|Rejected / Cancelled| F["Archive Public Repo & Close Branch"]
    E -->|Approved| G["Slice 3: Native plugins/workflow-skills/\n+ Docs Cutover + Merge main + Backup-Safe Local Sync"]
```

---

## 3. Functional Requirements, Key Entities & Vertical Slices

### Key Entities & Rules
| Entity | Fields, Types & Nullability | Max Lengths / Enums | State Transition Rules |
| :--- | :--- | :--- | :--- |
| `plugin.json` | `$schema: string (req)`, `name: string (req)`, `displayName: string (req)`, `version: string (req)`, `description: string (req)`, `author: { name: string, url: string } (req)`, `homepage: string (req)`, `repository: string (req)`, `logo: string (req)`, `suggestedPrompts: string[] (req)` | `name: "workflow-skills"`, `displayName: "WorkFlow Skills"`, `version: "1.0.0"`, `description <= 200` chars, `suggestedPrompts`: exactly 3 non-empty strings each `<= 100` chars, `logo: "assets/logo.svg"` | Authored in `marketplace/plugin.json` during Slices 1–2; copied to exported repo root and moved to `plugins/workflow-skills/plugin.json` in Slice 3 |
| `rules/AGENTS.md` | Plain Markdown (NO YAML frontmatter), merged from 4 always-on rules (`flow-project-map`, `flow-research-resolve`, `flow-spec-check`, `flow-refactor-audit`) | Total `<= 6000` bytes | Assembled at export time in Slices 1–2; committed natively at `plugins/workflow-skills/rules/AGENTS.md` in Slice 3; unconditionally active when plugin is enabled |
| `rules/<topic>.md` | 7 `model_decision` rules (`test-quality.md`, `receiving-code-review.md`, `reliability-loop.md`, `shared-code-buckets.md`, `storage-data-integrity.md`, `ui-screens-and-debug-ids.md`, `day-0-greenfield.md`) | Valid YAML `trigger: model_decision`; `description <= 180` chars | Loaded on demand by agent |
| `skills/flow-<name>/SKILL.md` | 9 skills preserving exact `/flow-*` names: `flow-discuss-design`, `flow-spec-check`, `flow-research-resolve`, `flow-refactor-audit`, `flow-security-audit`, `flow-project-map`, `flow-debug`, `flow-qa`, `flow-plan` + their `references/*.md` | `description` starts with `Use when`, ends with `(/flow-<name>)`, `<= 280` chars; `SKILL.md <= 12500` bytes; `references/*.md <= 12000` bytes | Invoked by slash command or trigger match; `Install Check` URL sanitized to `https://github.com/jigcrafted/workflow-skills#readme` in shipped bundle |
| `Exported Bundle` | Root contents (`plugin.json`, `README.md`, `LICENSE`, `assets/logo.svg`, `rules/`, `skills/`) | Zero upstream plugins, zero `scripts/`, zero `docs/`, zero `kmbrady1a-prog` or unallowlisted emails | Staged in clean temp dir -> validated -> mirrored to target repo preserving `.git/` -> pushed to `jigcrafted/workflow-skills` -> reviewed -> live |

### Iterative Vertical Slices (`Now / Next / Later`)

- **`Now (Slice 1 — Branch-Isolated Packaging Assets, Unified Validator & Local Validation)`**:
  - [x] **`MKT-REQ-01` — Isolated Feature Branch**: All pre-approval packaging, validator, and script changes happen exclusively on branch `feat/marketplace-unified-plugin`; `main` and active `~/.gemini/config/plugins/` (`$env:USERPROFILE\.gemini\config\plugins\`) remain completely untouched.
    - **Given** the repository starts on `main` with 9 `plugins/flow-*` folders and active local plugins in `~/.gemini/config/plugins/` (`$env:USERPROFILE\.gemini\config\plugins\`), **When** Slice 1 work executes, **Then** all commits land on `feat/marketplace-unified-plugin`, `main` HEAD is unchanged, and active `~/.gemini/config/plugins/` file contents/hashes are unchanged.
  - [x] **`MKT-REQ-02` — Unified Bundle Assembly & `AGENTS.md` Merge Rules**: Define and verify deterministic assembly of all 9 `flow-*` skills (`flow-discuss-design`, `flow-spec-check`, `flow-research-resolve`, `flow-refactor-audit`, `flow-security-audit`, `flow-project-map`, `flow-debug`, `flow-qa`, `flow-plan`, plus each skill's `references/`), 1 merged plain-Markdown `rules/AGENTS.md` (`<= 6000` bytes, no YAML frontmatter), and all 7 `model_decision` rules in `rules/`, excluding `deep-research`, `gemini-frontend-design`, and `floorplan`. During Slices 1–2, the 9 `plugins/flow-*` directories (and their 9 per-plugin `README.md` files) remain the sole authoring source and are assembled into the unified bundle at export time; native replacement with `plugins/workflow-skills/` (and removal of the 9 legacy folders + per-plugin `README.md` files) executes in Slice 3 after Marketplace approval.
    - **Merge & Parity Rules for `rules/AGENTS.md`**: Concatenate the 4 source `AGENTS.md` files in fixed order (`flow-project-map`, `flow-refactor-audit`, `flow-research-resolve`, `flow-spec-check`), strip duplicate headings/preambles only without dropping any mandatory invariant, and if raw merged output ever exceeds `6000` bytes, fail validation unless non-invariant prose is explicitly demoted to `rules/<topic>.md`. Maintain an invariant checklist confirming every mandatory rule from all 4 source files is preserved with zero contradictions.
    - **Given** the 9 `plugins/flow-*` plugins and 3 imported upstream plugins exist in `plugins/`, **When** bundle assembly runs, **Then** the assembled output contains all 9 `skills/flow-*/` directories, 1 merged `rules/AGENTS.md` passing the invariant checklist (`<= 6000` bytes), and 7 `rules/<topic>.md` files, and contains zero files from `deep-research`, `gemini-frontend-design`, or `floorplan`.
  - [x] **`MKT-REQ-03` — Self-Contained Intra-Plugin Paths**: Rewrite every legacy cross-plugin path reference (`plugins/flow-*`, `../flow-*`, and bare `flow-<name>/{rules,skills}/`) across `skills/`, `references/`, and `rules/` in the assembled bundle (and post-cutover `plugins/workflow-skills/`) to valid intra-plugin relative paths resolved from each referencing file's parent directory (e.g., `../../rules/reliability-loop.md` from `skills/flow-*/SKILL.md`, `../../../rules/reliability-loop.md` from `skills/flow-*/references/*.md`, `../flow-plan/references/model-routing.md`), staying strictly within the plugin root with zero `..` escapes.
    - **Given** source files reference `plugins/flow-*`, `../../../flow-*`, or `flow-<name>/rules/...`, **When** bundle assembly and validation run across `**/*.md`, **Then** zero legacy cross-plugin paths remain and every relative link resolves on disk inside the plugin root.
  - [x] **`MKT-REQ-04` — Marketplace Manifest, Logo, README & License** *(automated checks + user visual confirmation)*: Author static Marketplace root assets in `marketplace/` (`plugin.json`, `assets/logo.svg`, `README.md`, `LICENSE`) conforming to `§3 Key Entities` (`$schema: "https://antigravity.google/schemas/v1/plugin.json"`, `name: "workflow-skills"`, `displayName: "WorkFlow Skills"`, `version: "1.0.0"`, `author: { "name": "JigCrafted", "url": "https://github.com/jigcrafted" }`, `homepage: "https://github.com/jigcrafted"`, `repository: "https://github.com/jigcrafted/workflow-skills"`, `logo: "assets/logo.svg"`, `description <= 200` chars, 3 `suggestedPrompts` each `<= 100` chars). Create a new dedicated square `assets/logo.svg` (`>= 128×128`, transparent background, high contrast for light/dark themes, ~10% inner margin), a user-facing `README.md` (documenting all 9 `/flow-*` commands and all 4 always-on rule sets), and MIT `LICENSE` attributed solely to `Copyright (c) 2026 JigCrafted`.
    - **Given** `marketplace/` assets are assembled into the bundle, **When** `scripts/validate-suite.ps1 -MarketplaceBundlePath` inspects the bundle, **Then** all required manifest fields and length bounds pass, `assets/logo.svg` passes automated XML checks (valid XML, square `viewBox`, dimensions `>= 128`, no opaque full-canvas background `<rect>`) plus user visual confirmation of light/dark contrast and ~10% margin, `README.md` lists all 9 commands and always-on rules, and `LICENSE` attributes copyright solely to `JigCrafted`.
  - [x] **`MKT-REQ-05` — Single Validation Front Door & Backup-Safe Sync Script Updates**: Centralize all repo and Marketplace bundle validation in `scripts/validate-suite.ps1` by adding a `-MarketplaceBundlePath <dir>` mode alongside existing repo checks (supporting expanded Marketplace `plugin.json` keys + length caps, merged `AGENTS.md <= 6000` bytes without tripping the legacy 2100-byte per-file cap, zero upstream plugins, zero legacy cross-plugin path forms, zero `kmbrady1a-prog`/unallowlisted email leaks across `**/*`, SVG XML checks, and objective `docs/PROJECT_MAP.md` parity — verifying every path listed in `docs/PROJECT_MAP.md` exists on disk and every structural plugin/script/spec is registered). Update `scripts/sync-plugins.ps1` to: (a) add opt-in `-RemoveLegacyFlowPlugins` using an explicit 9-name allowlist (never wildcard `flow-*`), (b) move removed legacy folders to a timestamped backup directory with a printed restore command instead of hard deletion, (c) reject `-RemoveLegacyFlowPlugins` unless `-Direction PushToGlobal` succeeds and `workflow-skills/plugin.json` is verified on disk, (d) report clear retry instructions if Windows file locks block any folder move, and (e) remove the hardcoded `flow-*` wildcard from `PullFromGlobal` so legacy global plugins are not pulled back after cutover. Register `docs/specs/flow-marketplace-publishing-requirements.md` in `docs/PROJECT_MAP.md` on the branch.
    - **Given** `scripts/validate-suite.ps1` and `scripts/sync-plugins.ps1` are updated on `feat/marketplace-unified-plugin`, **When** `powershell -ExecutionPolicy Bypass -File .\scripts\validate-suite.ps1` runs on the repo and `-MarketplaceBundlePath <staged>` runs on an assembled bundle, **Then** both exit `0` with zero failures, `-RemoveLegacyFlowPlugins` rejects `-Direction PullFromGlobal`, and `sync-plugins.ps1 -Direction PushToGlobal -WhatIf -RemoveLegacyFlowPlugins` previews backup-move cleanup without modifying files.
  - [x] **`MKT-REQ-06` — Strict Antigravity CLI Validation**: Locate or install the `agy` CLI on Windows per `https://antigravity.google/docs/plugins` (checking standard Antigravity app install paths and `PATH`) and validate the assembled bundle with `agy plugin validate --strict <staged-bundle-dir>`.
    - **Contingency / Stop-Gate**: If `agy` CLI cannot be installed or executed natively on this Windows host, halt before Slice 2 push and run `agy plugin validate --strict` in WSL or a Linux CI runner; do not push to `jigcrafted/workflow-skills` without a passing `--strict` run.
    - **Given** `agy` CLI is available (locally, in WSL, or CI), **When** `agy plugin validate --strict <staged-bundle-dir>` executes, **Then** it exits `0` with zero errors and zero warnings.

- **`Next (Slice 2 — Clean Public Release Repo, Isolated Install Test & Marketplace Submission Prep)`**:
  - [x] **`MKT-REQ-07` — Idempotent Root-Level Export Script**: Add `scripts/export-marketplace-bundle.ps1` to assemble `marketplace/*`, the 9 `plugins/flow-*` skills + references, the merged `rules/AGENTS.md`, the 7 `rules/<topic>.md` files, rewritten intra-plugin relative paths, and sanitized `Install Check` URLs into a clean temporary directory first; delegate all verification to `scripts/validate-suite.ps1 -MarketplaceBundlePath <temp>` and `agy plugin validate --strict <temp>`; and ONLY on exit `0` mirror into the target export directory while preserving `.git/` and pruning stale/deleted files outside `.git/`.
    - **Given** a target export directory (empty or containing an existing `.git/` checkout) is passed to `scripts/export-marketplace-bundle.ps1`, **When** the script completes, **Then** `plugin.json`, `README.md`, `LICENSE`, `assets/`, `rules/`, and `skills/` sit directly at export root, failed validation leaves the target directory untouched, and successful re-runs preserve `.git/` while removing stale files.
  - [x] **`MKT-REQ-08` — Public GitHub Release Repo (`https://github.com/jigcrafted/workflow-skills`) & Isolated Install Test**: After the user creates the empty public `workflow-skills` repo under `https://github.com/jigcrafted` and explicitly approves pushing, initialize/update the export repo with repo-local `user.name` (`JigCrafted`) and allowlisted org/noreply `user.email` (fresh clean commit history, unsigned or org-scoped signing key), push to `https://github.com/jigcrafted/workflow-skills`, and verify `agy plugin install https://github.com/jigcrafted/workflow-skills` inside an **isolated verification environment** (temporary `USERPROFILE`/`HOME`, isolated `agy` profile, or clean container/CI runner) followed by teardown so active `~/.gemini/config/plugins/` remains completely untouched.
    - **Given** the user approves pushing the exported bundle, **When** pushed to `https://github.com/jigcrafted/workflow-skills` and tested in an isolated environment, **Then** the public default branch has `plugin.json` at root, `git log --format="%an <%ae> %cn <%ce> %B"` passes `MKT-NFR-04`, isolated `agy plugin install` succeeds cleanly, and active `~/.gemini/config/plugins/` hashes remain unchanged.
  - [x] **`MKT-REQ-09` — Marketplace Submission Checklist & Payload**: Write `docs/marketplace-submission-checklist.md` (kept in this authoring repo only; never exported to `jigcrafted/workflow-skills`) containing verified metadata from `marketplace/plugin.json`, the exact repo URL, explicit disclosure of the 4 always-on rule sets, concrete privacy/security posture (**zero telemetry, zero external network calls, zero bundled runtime scripts or binaries — pure local Markdown, JSON, and SVG**), and the manual submission link (`https://antigravity.google/docs/plugins`).
    - **Given** Slice 2 validation and isolated install testing pass, **When** `docs/marketplace-submission-checklist.md` is generated, **Then** every form field maps to verified metadata and requires manual user confirmation before submission.
  - [ ] **`MKT-REQ-12` — Marketplace Rejection, Revision & Cancellation Lifecycle**: Define and support non-happy-path review outcomes:
    - **Revision Loop**: If Google requests changes, edit source files in `plugins/flow-*` or `marketplace/` on the branch -> re-run `export-marketplace-bundle.ps1` (which re-validates via `validate-suite.ps1` + `agy plugin validate --strict`) -> push a clean revision commit (or patch version bump `1.0.1` if tagged) after user confirmation -> resubmit.
    - **Cancellation / Permanent Rejection**: If rejected permanently or cancelled by the user, archive or delete `jigcrafted/workflow-skills` (with user confirmation) and close `feat/marketplace-unified-plugin` with zero impact on `main` or local `~/.gemini/config/plugins/`.
    - **Given** Marketplace review returns change requests or cancellation, **When** the revision or cleanup workflow executes, **Then** re-exports remain idempotent and clean, and cancellation leaves `main` and local plugins untouched.

- **`Later (Slice 3 — Post-Approval Native Consolidation & Cutover, Gated on Google Marketplace Approval)`**:
  - [ ] **`MKT-REQ-10` — Cutover `README.md`, `docs/install.html` & `docs/install.js` Updates**: On the Slice 3 post-approval cutover branch right before merging to `main`, update `README.md`, `docs/install.html`, and `docs/install.js` (`PATHS`, `AGY_COMMANDS`, `MAPPING_ROWS`, `UNIVERSAL_PROMPT`, and hardcoded `kmbrady1a-prog/workFlow-Skills` links in `docs/install.html`) to feature `agy plugin install https://github.com/jigcrafted/workflow-skills` and the `antigravity://plugin/workflow-skills` 1-click Marketplace deep link paired with visible CLI fallback instructions (`agy plugin install`).
    - **Given** Google approves the listing, **When** the Slice 3 cutover branch is reviewed prior to merge, **Then** `README.md`, `docs/install.html`, and `docs/install.js` reflect the unified `workflow-skills` layout, pair the `antigravity://` button with visible CLI fallback, and contain accurate install commands.
  - [ ] **`MKT-REQ-11` — Post-Approval Native Consolidation, Merge & Local Cutover**: Only after Google approves the Marketplace listing and the user explicitly approves cutover: (1) materialize the unified `plugins/workflow-skills/` layout natively in the repo, removing the 9 legacy `plugins/flow-*` directories, their 9 per-plugin `README.md` files, and the temporary `marketplace/` staging directory; (2) update `GEMINI.md`, `docs/PROJECT_MAP.md`, and `scripts/validate-suite.ps1` default repo mode to target `plugins/workflow-skills/`; (3) merge into `main` (updating live GitHub Pages); and (4) run `scripts/sync-plugins.ps1 -Direction PushToGlobal -RemoveLegacyFlowPlugins` locally so `workflow-skills` is active and legacy `flow-*` folders are safely backed up and removed.
    - **Given** Marketplace approval is confirmed and the user approves cutover, **When** native consolidation, merge, and local sync complete, **Then** `main` contains `plugins/workflow-skills/` with zero legacy `plugins/flow-*` folders, `validate-suite.ps1` exits `0`, and `~/.gemini/config/plugins/` contains `workflow-skills` with zero legacy `flow-*` directories remaining (and a timestamped backup exists for rollback).

---

## 4. Non-Functional & Engineering Best-Practice Requirements

- **`MKT-NFR-01` — Zero Pre-Approval Environment Impact**
  - **Description**: Protect the active authoring repo (`main`), live GitHub Pages showcase, and local `~/.gemini/config/plugins/flow-*` (`$env:USERPROFILE\.gemini\config\plugins\`) setup from any change until Marketplace approval is received.
  - **Acceptance Criteria**:
    - All Slice 1–2 changes remain on `feat/marketplace-unified-plugin` or an external export directory.
    - `git diff main` shows zero commits merged to `main`, isolated `agy plugin install` testing uses a temporary environment with teardown, and active `~/.gemini/config/plugins/` remains untouched prior to Slice 3.
- **`MKT-NFR-02` — Cross-Platform Portability**
  - **Description**: Ensure the published plugin works identically on macOS, Linux, and Windows Antigravity installations without relying on Windows-only paths, PowerShell, or repo-local scripts.
  - **Acceptance Criteria**:
    - Zero references to `sync-plugins.ps1`, `validate-suite.ps1`, `export-marketplace-bundle.ps1`, or Windows drive/UNC path patterns (`[A-Za-z]:\`, `\\<host>\`) inside the assembled Marketplace bundle (and post-cutover `plugins/workflow-skills/`).
- **`MKT-NFR-03` — Always-On Context Budget & Progressive Disclosure**
  - **Description**: Preserve token efficiency when merging the 4 always-on `AGENTS.md` files into a single plugin rule file.
  - **Acceptance Criteria**:
    - `rules/AGENTS.md <= 6000` bytes with zero YAML frontmatter.
    - Every `SKILL.md <= 12500` bytes; every `references/*.md <= 12000` bytes.
    - Total combined size of all 9 `skills/flow-*/SKILL.md` files plus all 8 `rules/*.md` files (`AGENTS.md` + 7 `<topic>.md`, excluding `references/*.md`) is `<= 122500` bytes.
- **`MKT-NFR-04` — Brand & Maintainer Privacy**
  - **Description**: Remove personal identifiers from all publicly published Marketplace plugin files and Git commit history.
  - **Acceptance Criteria**:
    - Case-insensitive scan across **all** files in the exported bundle (`**/*`, including all 9 `SKILL.md` files where `https://kmbrady1a-prog.github.io/workFlow-Skills/install.html` is replaced with `https://github.com/jigcrafted/workflow-skills#readme`) returns `0` matches for `kmbrady1a-prog` and `0` unallowlisted email addresses (regex `@` matches permitted only for explicitly allowlisted project/noreply addresses or placeholder examples).
    - `git log --format="%an <%ae> %cn <%ce> %B"` in the exported repo returns `0` matches for `kmbrady1a-prog` or unallowlisted emails, and commits are either unsigned or signed with an org-scoped key.
- **`MKT-NFR-05` — Upstream License & Scope Isolation**
  - **Description**: Prevent redistributing third-party imported plugins inside the WorkFlow Skills Marketplace listing.
  - **Acceptance Criteria**:
    - Zero files or directories from `deep-research`, `gemini-frontend-design`, or `floorplan` exist in the assembled Marketplace bundle, `jigcrafted/workflow-skills`, or post-cutover `plugins/workflow-skills/`.
- **`MKT-NFR-06` — Backup-Safe Rollback & Non-Destructive Local Cutover**
  - **Description**: Make retiring the 9 legacy local `flow-*` plugin folders safe, previewable, guarded, and reversible so the user is never left without working `/flow-*` skills.
  - **Acceptance Criteria**:
    - `scripts/sync-plugins.ps1 -RemoveLegacyFlowPlugins` operates strictly on an explicit 9-name allowlist (never wildcard `flow-*`), supports `-WhatIf` / `ShouldProcess`, and rejects execution unless `-Direction PushToGlobal` succeeds and `workflow-skills/plugin.json` is verified on disk.
    - Legacy folders are moved to a timestamped backup directory (with a printed restore command) rather than hard-deleted, and Windows file-lock errors report the locked path with clear retry instructions.

---

## 5. Domain Knowledge, External Data Sources & References

- **Antigravity Plugin Documentation**: `https://antigravity.google/docs/plugins` (raw Markdown mirror: `https://antigravity.google/docs/plugins.md`).
- **Antigravity Plugin Manifest Schema**: `https://antigravity.google/schemas/v1/plugin.json`.
- **CLI Commands**: `agy plugin validate --strict <dir>`, `agy plugin install https://github.com/jigcrafted/workflow-skills`, `agy plugin list`.
- **Marketplace Deep Link**: `antigravity://plugin/workflow-skills` (active after Marketplace approval).
- **Eligibility & Hosting**: Independent developers and project brands are eligible to publish to the Antigravity Plugin Marketplace with no mandatory business incorporation or hosting fees. Free GitHub Organization (`https://github.com/jigcrafted`) with private membership keeps maintainer identity off the public org page.

---

## 6. Decision Rationale Log

| Decision Area | Chosen Approach | Rejected Alternatives & Trade-Offs | Rationale |
| :--- | :--- | :--- | :--- |
| Distribution shape | Suite-only unified plugin | **9 individual plugins** (9x review overhead, users miss always-on rules or install partial suites); **core + optional rule packs** (extra Marketplace listings and install friction). | Delivers a 1-click install, single Marketplace listing, and single review cycle; accepts bundling all 4 always-on rules (`~5.5 KB`). |
| Plugin name & slash commands | `workflow-skills` (`WorkFlow Skills`), `/flow-*` unchanged | **Renaming slash commands to `/workflow-*`** (breaks user muscle memory and existing docs). | Matches the repository brand while keeping all 9 slash commands intact. |
| Source-of-truth layout during review | **Export-time assembly** from `plugins/flow-*` + `marketplace/` during review; native `plugins/workflow-skills/` consolidation in Slice 3 after approval | **Immediate native consolidation on a long-lived feature branch** (creates dual-layout merge conflicts if `/flow-*` fixes land on `main` during Google's unbounded review window, or forces a `main` freeze). | Keeps `main` and active plugins 100% editable with zero branch drift during review; accepts temporary assembly logic in `export-marketplace-bundle.ps1` until post-approval cutover. |
| Validation architecture | Single Front Door in `scripts/validate-suite.ps1` (`-MarketplaceBundlePath` mode) | **Duplicated validation checks inside `export-marketplace-bundle.ps1`** (drifting regexes, duplicate maintenance). | Maintains all manifest, byte-cap, path-leak, and privacy checks in one place; `export-marketplace-bundle.ps1` delegates directly to it. |
| GitHub release hosting & export | Separate clean public repo `https://github.com/jigcrafted/workflow-skills` populated via idempotent `export-marketplace-bundle.ps1` | **Publishing directly from `workFlow-Skills` repo** (exposes `docs/`, `scripts/`, upstream plugins, and `kmbrady1a-prog` history); **Git subtree push** (cannot reshape 9 folders into root-level `plugin.json` or strip personal history). | Places `plugin.json` at repository root for direct `agy plugin install` and Marketplace review while isolating personal history and non-plugin files. |
| Author & homepage identity | `JigCrafted` org (`https://github.com/jigcrafted`) | **Personal GitHub account (`kmbrady1a-prog`)** (exposes personal handle in public listing); **custom domain website** (unnecessary hosting/maintenance cost). | Removes personal username from public URLs, manifest, and license at zero cost. |
| Marketplace logo | New dedicated square `assets/logo.svg` | **Reusing existing banner PNGs or per-skill icons** (wrong aspect ratio or single-skill focus). | Provides a high-contrast transparent mark (`>= 128×128`) with ~10% inner margin optimized for light and dark UI themes. |
| Showcase & Deep Dive docs | Update `README.md`, `docs/install.html`, `docs/install.js`, `GEMINI.md`, and `PROJECT_MAP.md` on Slice 3 cutover; defer Deep Dive series | **Rewriting all 11 Deep Dive pages pre-approval** (churns `scripts/check-deep-dive-parity.mjs` assertions before approval is certain). | Keeps submission focused and ready to flip live on approval without blocking on long-form documentation rewrites. |

---

## 7. Open Questions, Unconfirmed Assumptions & Pending Research

### Open Questions
- None.

### Unconfirmed Assumptions
- `agy` CLI was not found on `PATH` on this Windows machine during discovery; Slice 1 must locate or install `agy` CLI (or run in WSL/Linux CI per `MKT-REQ-06`) so `agy plugin validate --strict` can execute before Slice 2.
- `https://github.com/jigcrafted` is an active GitHub Organization controlled by the user where the new public `workflow-skills` repo will be created.

### Pending Research
- None.

---

## 8. Revision History

| Date | Version | Summary |
| :--- | :--- | :--- |
| 2026-12-25 | `v1.0` | Initial specification created via `/flow-discuss-design`. |
| 2026-12-25 | `v1.1` | Applied `/flow-spec-check` Mode 1 Goldfish stress-test revisions (`SC-01`–`SC-16`): adopted Option B export-time assembly during review + Slice 3 native consolidation, centralized validation in `validate-suite.ps1`, enumerated all 9 skills, expanded privacy (`**/*` + `SKILL.md` Install Check + `%cn <%ce> %B`) and cross-plugin path leak checks, isolated `agy plugin install` verification, added backup-safe 9-name allowlist cutover, added `docs/install.js` + `MKT-REQ-12` (rejection/revision/cancellation lifecycle), tightened manifest/SVG/Windows portability checks, and added rejected alternatives to §6. |
| 2026-12-25 | `v1.2` | Shipped Slice 1 (`MKT-REQ-01`–`06`) + early `MKT-REQ-07` via `/flow-plan` on `feat/marketplace-unified-plugin` (`04885fe`); verified `validate-suite.ps1` (repo & `-MarketplaceBundlePath`), `agy plugin validate --strict` (`agy 1.6.4`), `test-marketplace-bundle.mjs` (5/5), `save-guard.sh`, Mode 2 `/flow-spec-check` (`0` blockers, `0` Floor violations), and user visual confirmation of `marketplace/assets/logo.svg`. Noted built-but-unspecified additions: `test-marketplace-bundle.mjs` wired into `save-guard.sh`, exporter switches (`-StageOnly`, `-SkipAgyValidate`, `-SourceRoot`, `-KeepStageDir`), and validator refinements (fenced-code stripping, `file://` template skip, RFC 2606 `example.test`, literal `\\attacker\share` doc example). |
| 2026-12-25 | `v1.3` | Shipped Slice 2 (`MKT-REQ-08`, `MKT-REQ-09`) via `/flow-plan` on `feat/marketplace-unified-plugin` (`97ca86d`); pushed clean root-level bundle (`85b8c2f`, `54` files, `JigCrafted <jigcrafted@users.noreply.github.com>`) to `https://github.com/jigcrafted/workflow-skills`, passed remote `agy plugin validate --strict`, isolated `agy plugin install`, `agy plugin list`, and `save-guard.sh`, and authored `docs/marketplace-submission-checklist.md`. `MKT-REQ-12` activates post-submission; Slice 3 remains gated on Google Marketplace approval. |

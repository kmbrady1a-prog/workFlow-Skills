# Requirements Specification: Install Transparency, Org-Safe Front Doors & Approval-Gated Uninstall

## 1. Problem Statement, Goals & Non-Goals

### Problem Statement
Existing development organizations evaluating **WorkFlow-Skills** need clear assurance before installing that the suite will not silently modify their existing AI rules (`CLAUDE.md`, `AGENTS.md`, `.cursor/rules/`), will not create or overwrite their established architecture (theme tokens, shared UI libraries, API/auth wrappers), and can be cleanly uninstalled if they decide not to keep it. Today, the showcase site explains *what* Shared Front Doors are but not *how* they are created or enforced, the cross-agent install prompt merges 4 always-on rules without a pre-write permission gate, there is no approval-gated uninstall workflow, and `scripts/sync-plugins.ps1` silently syncs 3 third-party imported plugins alongside the 9 `/flow-*` plugins.

- **Who**: Engineering leaders (VPs, Staff/Principal Engineers, Tech Leads) and developers evaluating or piloting `/flow-*` in an existing organization.
- **What they already know / use**: Established codebases with existing design systems, theme tokens, shared UI libraries, linters, CI, and team AI rules across Google Antigravity, Claude Code, Codex CLI, Cursor, Windsurf, OpenCode, or Cline.
- **What they care about most**: Zero uninformed changes to their environment, zero conflict with existing shared architecture, honest explanation of trade-offs, and verifiable, clean reversibility.

### Goals
- Inform users upfront—before any install action—what changes on disk, why the 4 always-on rules matter, and what happens if they choose to skip them.
- Make clear across the website that **installing the suite creates zero Front Doors and touches zero application code**; on existing repos, `/flow-project-map` catalogs the org's *existing* shared modules so AI agents reuse them instead of bypassing them.
- Require explicit user permission before creating or modifying any rule/instruction file during install, preferring isolated rule files or clearly fenced markers.
- Provide an **approval-gated Uninstall Plan + suggested agent prompt** (plus a safe Antigravity `-Uninstall` / `-WhatIf` command) that cleanly reverses suite installation while guaranteeing existing team rules and project docs remain untouched.
- Restrict the repository and sync tooling strictly to the **9 `/flow-*` plugins** by removing the 3 third-party imported plugins (`deep-research`, `gemini-frontend-design`, `floorplan`) in Slice 2.

### Explicit Non-Goals / Deferred Scope
- Building a GUI installer, npm CLI package, or automated cross-agent binary installer.
- Auto-deleting user-generated project documentation (`GEMINI.md`, `docs/PROJECT_MAP.md`, `docs/specs/`, `docs/lessons.md`, `docs/FLOW_STATUS.md`, `docs/BACKLOG.md`, `scripts/save-guard.sh`) during uninstall.
- Multi-language / localized versions of the showcase website (English-only).

### Anti-Goals
- Silently editing, appending to, or overwriting a team's existing `CLAUDE.md`, `AGENTS.md`, `.cursor/rules/`, or workspace files during install or uninstall.
- Implying that installing WorkFlow-Skills scaffolds new theme tokens, UI components, or code folders over an organization's existing architecture.
- Hiding or downplaying the ramifications of skipping the 4 always-on rules, or forcing an all-or-nothing install without informed consent.
- Leaving behind unnamed/unfenced rule text that an engineer cannot easily identify and remove later.

### Hard Boundaries & Confirmation Gates
- **Never**:
  - Never create, edit, overwrite, or delete a team's existing rule/instruction files (`CLAUDE.md`, `AGENTS.md`, `.cursor/rules/*`, etc.) silently.
  - Never create Front-Door code folders, theme tokens, UI components, or modify application code during suite installation.
  - Never delete or alter a team's existing project docs (`docs/specs/`, `docs/PROJECT_MAP.md`, etc.) or existing team rules during suite uninstall.
  - Never sync unannounced third-party plugins outside the 9 `/flow-*` plugins by default.
- **Never without my yes**:
  - Never write or modify any rule/instruction file on disk during cross-agent install without first presenting the exact file paths and receiving explicit user approval.
  - Never delete skill folders or strip rule blocks during agent-driven uninstall without first presenting an explicit Removal Plan and receiving user approval.

---

## 2. Architecture Context, Recommended Stack & Visual Flows

### Tech Stack & Platform Context
- **Target Platform(s)**: Static GitHub Pages showcase website (`docs/*.html`, `docs/*.js`, `docs/styles.css`), GitHub `README.md`, and Windows PowerShell sync/validation scripts (`scripts/sync-plugins.ps1`, `scripts/validate-suite.ps1`) with Node.js `node:test` verification (`scripts/test-marketplace-bundle.mjs`, `scripts/check-deep-dive-parity.mjs`).
- **Stack / Integration Context**: Zero-dependency vanilla JS reusing `window.FlowShowcase` (`docs/showcase-shared.js`, safe `textContent` DOM helpers, zero `innerHTML`) and existing `docs/styles.css` tokens/components (`.callout-row`, `.callout-card`, `.prompt-grid`, `.prompt-item`, `.table-wrap`). External distribution and user-facing install/uninstall flows target the clean unified release repository `https://github.com/jigcrafted/workflow-skills` (`skills/flow-*/`, merged `rules/AGENTS.md`, 7 `rules/<topic>.md`, and `marketplace/README.md`), while this authoring repo holds the showcase site (`docs/`), source plugins (`plugins/flow-*`), `marketplace/`, and `scripts/`.
- **Languages & Regions**: No (English-only static documentation and CLI tooling).

### System / Workflow Diagrams

```mermaid
flowchart TD
    Read["Org Leader / Engineer Reads Web Pages"] --> Understand["Understands: 0 Code Changed on Install, Front Doors Catalog Existing Architecture, 4 Rules & Ramifications"]
    Understand --> Preview["Install Prompt / -WhatIf Previews Exact File Plan & Asks Rule Mode Consent"]
    Preview --> Approve{"User Explicitly Approves?"}
    Approve -- "No" --> Stop["Zero Files Touched"]
    Approve -- "Yes" --> Install["Installs Isolated Files or Fenced Marker Block + Prints Uninstall Summary"]
    Install --> Remove["Later: User Runs Uninstall Prompt (or sync-plugins.ps1 -Uninstall -WhatIf)"]
    Remove --> RemovePlan["Agent Presents Removal Plan (Suite Files & Fenced Blocks Only; Org Rules & Docs Untouched)"]
    RemovePlan --> RemoveApprove{"User Approves Removal Plan?"}
    RemoveApprove -- "Yes" --> Clean["Clean Removal + Verification Summary"]
```

---

## 3. Functional Requirements, Key Entities & Vertical Slices

### Key Entities & Rules
| Entity | Fields, Types & Nullability | Max Lengths / Enums | State Transition Rules |
| :--- | :--- | :--- | :--- |
| `RuleConsentMode` | `mode: enum (req)` | `isolated-file \| fenced-append \| skills-only` | `Unselected -> Chosen -> Approved -> Installed` |
| `FencedRuleBlock` | `startMarker: string (req)`, `endMarker: string (req)` | Exact markers: `<!-- >>> workflow-skills always-on rules >>> -->` / `<!-- <<< workflow-skills always-on rules <<< -->` | `Absent -> Appended (with approval) -> Stripped cleanly on uninstall` |
| `RamificationRow` | `rule: string (req)`, `withRule: string (req)`, `ifSkipped: string (req)` | 4 rows matching the 4 always-on `AGENTS.md` rules | Static display data in `docs/install.js` |
| `FlowPluginAllowlist` | `names: string[] (req)` | Exact 9 `flow-*` plugin names | Used by `scripts/sync-plugins.ps1` for `PushToGlobal` and `-Uninstall` |

### Iterative Vertical Slices (`Now / Next / Later`)

#### `Now (Slice 1 — MVP): Install Transparency, Org-Safe Front-Door Education & Approval-Gated Uninstall`

- [x] **`INST-REQ-01` — Explicit "How Front Doors Are Created & Enforced" Education on Home Page (`docs/index.html`)** *(automated checks + user visual confirmation)*
  - Clarify directly inside `#front-doors` on `docs/index.html` that: (1) installing WorkFlow-Skills creates **zero** Front Doors and touches **zero** application code, theme tokens, or shared UI; (2) on existing codebases, `/flow-project-map` *discovers and catalogs* the team's existing shared modules into `docs/PROJECT_MAP.md` without moving or overwriting them (while brand-new repos only create Front Doors when the team approves a plan or hits the Rule of Two); (3) enforcement works via Layer 1 routing, Plan Approval Gate, optional opt-in mechanical checks, and on-demand audits—with Layer 3 org rules always taking precedence; and (4) include a concise *"Safe for Existing Teams & Easy to Remove"* callout linking to `install.html#uninstall`.
  - **Given** an engineering leader reading `#front-doors` on `docs/index.html`, **When** they review how Front Doors work, **Then** they see explicit confirmation that install creates zero code/Front Doors, existing org theme tokens/UI/wrappers are cataloged rather than overwritten, how enforcement works across layers, and a direct link to clean uninstall instructions.

- [x] **`INST-REQ-02` — Upfront Install Disclosure & Org-Focused Ramifications Table (`docs/install.html`, `docs/install.js`)** *(automated checks + user visual confirmation)*
  - Add an upfront *"Before you install: Safe for existing teams, always-on rules & ramifications"* section on `docs/install.html` (and data-driven rendering in `docs/install.js`) covering:
    1. Zero code / design-system changes on install, and exact file-impact differences between Google Antigravity (isolated `~/.gemini/config/plugins/` folders, zero edits to user rule files) and Other Agents (permission-gated isolated rule files or fenced append).
    2. A 4-row **Ramifications Table** explaining what each of the 4 always-on rules (*Project Map*, *Plan Approval Gate*, *Execution Floor & Test Quality*, *Architectural Guardrails / Front Doors*) enforces continuously vs. what stops firing automatically if skipped in Skills-Only mode, plus a 1-line note that the 7 conditional topic rules load only on demand.
  - **Given** a visitor opening `docs/install.html`, **When** they scan the page before copying any command or prompt, **Then** they immediately see what files are touched, why the 4 always-on rules matter to how the suite runs, and the concrete ramifications of skipping them.

- [x] **`INST-REQ-03` — Consent-Gated Cross-Agent Install Prompt (`UNIVERSAL_PROMPT` in `docs/install.js`)**
  - Upgrade `UNIVERSAL_PROMPT` (and matching copy in `docs/install.html` / `PATHS` / `MAPPING_ROWS`) to:
    1. Point at the clean unified release repository `https://github.com/jigcrafted/workflow-skills` instead of `kmbrady1a-prog/workFlow-Skills`, reading the 9 `skills/flow-*/` folders, merged `rules/AGENTS.md`, and 7 `rules/<topic>.md` directly (zero imported third-party plugins, zero `scripts/`/`docs/`).
    2. Ask **4** pre-install questions, adding Question 4 (**Always-On Rules Consent**) explaining why the 4 always-on rules are core to how the suite runs and letting the user choose: `(a) Isolated dedicated rule file(s)` where supported (e.g., `.cursor/rules/workflow-skills.mdc`, `.claude/rules/workflow-skills.md` — zero edits to existing files), `(b) Fenced append` to existing `CLAUDE.md` / `AGENTS.md` wrapped inside `<!-- >>> workflow-skills always-on rules >>> -->` and `<!-- <<< workflow-skills always-on rules <<< -->` markers, or `(c) Skills-only` (skip always-on rules, note which guardrails become manual, and adapt/remove `Install Check` nagging in the converted skills so intentional Skills-Only users are not repeatedly warned).
    3. Enforce a **Pre-Write Permission Gate**: list the exact file paths to be created or edited and wait for explicit user confirmation before writing or modifying any rule/instruction file; never overwrite or delete existing team rules.
    4. Require an **Uninstall Summary** at completion listing every created file and fenced marker block.
  - **Given** a developer pasting `UNIVERSAL_PROMPT` into Claude Code, Codex CLI, Cursor, Windsurf, OpenCode, or Cline, **When** the agent prepares to install the suite, **Then** the agent reads from `https://github.com/jigcrafted/workflow-skills`, explains the 4 always-on rules, asks which install mode the user wants, presents an exact file plan, waits for explicit approval before editing, suppresses `Install Check` nagging if Skills-Only is chosen, and outputs a complete Uninstall Summary.

- [x] **`INST-REQ-04` — Approval-Gated Uninstall Section & Agent Prompt (`docs/install.html`, `docs/install.js`)** *(automated checks + user visual confirmation)*
  - Add a dedicated `#uninstall` section (plus desktop & mobile nav link) on `docs/install.html` with:
    1. A copyable **Universal Uninstall Prompt (`UNINSTALL_PROMPT`)** usable in Antigravity and other agents that instructs the agent to inspect installed `/flow-*` skills, `workflow-skills*` dedicated rule files, and `<!-- >>> workflow-skills always-on rules >>> -->` ... `<!-- <<< workflow-skills always-on rules <<< -->` fenced blocks, present an explicit **Removal Plan** requiring user approval before deleting or editing anything, confirm all existing team rules and project docs remain untouched, and print a final verification summary.
    2. `agy plugin uninstall workflow-skills` for users who installed from `https://github.com/jigcrafted/workflow-skills` or the Marketplace, alongside contributor Antigravity PowerShell preview & safe uninstall commands (`sync-plugins.ps1 -Uninstall -WhatIf` and `sync-plugins.ps1 -Uninstall`) plus an optional note listing repo-local pilot files (`GEMINI.md`, `docs/PROJECT_MAP.md`, `docs/FLOW_STATUS.md`, `docs/BACKLOG.md`, `scripts/save-guard.sh`) while guaranteeing uninstall never deletes them automatically.
  - **Given** a team deciding to remove WorkFlow-Skills after a pilot, **When** they follow `#uninstall` on `docs/install.html`, **Then** they have a copyable approval-gated agent prompt, `agy plugin uninstall workflow-skills`, and contributor CLI options that cleanly remove only suite files/markers and leave their own rules, shared code, and project docs untouched.

- [x] **`INST-REQ-05` — Antigravity Sync Script Disclosure, 9-Plugin Default & Safe `-Uninstall` (`scripts/sync-plugins.ps1` + test)**
  - Update `scripts/sync-plugins.ps1` so:
    1. `PushToGlobal` and `-Uninstall` target **only the 9 `flow-*` plugins** by default (never silently syncing unannounced third-party plugins).
    2. `PushToGlobal` prints a concise disclosure summary naming the 4 plugins that ship always-on `rules/AGENTS.md` (`flow-project-map`, `flow-research-resolve`, `flow-spec-check`, `flow-refactor-audit`), confirming zero user workspace files were modified, and showing the `-Uninstall` command.
    3. `-Uninstall` rejects `-Direction PullFromGlobal`, supports `-WhatIf` dry-run preview via `SupportsShouldProcess`, moves installed `flow-*` plugin folders to a timestamped backup directory outside `~/.gemini/config/plugins/` with a 1-line restore command, and confirms project files were left untouched.
  - Add a `node:test` case in `scripts/test-marketplace-bundle.mjs` verifying `-Uninstall` rejects `PullFromGlobal` and runs cleanly with `-WhatIf`.
  - **Given** an Antigravity user running `sync-plugins.ps1`, **When** they run `-Direction PushToGlobal` or `-Uninstall -WhatIf`, **Then** only the 9 `flow-*` plugins are affected, always-on rules are explicitly disclosed, `-WhatIf` previews without mutating disk, and `-Uninstall` fails fast on `PullFromGlobal`.

- [x] **`INST-REQ-06` — Cross-Site Education Consistency (`marketplace/README.md`, `docs/deep-dive-setup.html`, `docs/deep-dive-setup.md`, `README.md`)**
  - Add a concise *"Safe for Existing Teams & Clean Uninstall"* callout in `README.md` right under the install note linking to `docs/install.html#uninstall`.
  - Update `marketplace/README.md` (exported to `https://github.com/jigcrafted/workflow-skills#readme`) so anyone landing on the release repo README from `Install Check` or CLI install sees the same org-safe Front-Door framing, ramifications summary, and clean uninstall instructions (`agy plugin uninstall workflow-skills` + approval-gated removal).
  - Update Part 0 Setup Deep Dive (`docs/deep-dive-setup.md` and its synced interactive page/data `docs/deep-dive-setup.html` / `docs/deep-dive-setup-md.js`) to document non-destructive existing-org adoption (cataloging existing Front Doors rather than replacing them), permission-gated rule isolation, and approval-gated rollback, keeping `check-deep-dive-parity.mjs --all --full` green.
  - **Given** an engineer arriving via GitHub `README.md`, `https://github.com/jigcrafted/workflow-skills#readme`, or Part 0 Setup Deep Dive, **When** they read setup instructions, **Then** they receive the same consistent assurances on zero silent edits, existing Front-Door preservation, and clean removal.

- [x] **`INST-REQ-08` — Align `Install Check` Across All 9 `/flow-*` Skills (`plugins/flow-*/skills/*/SKILL.md`)**
  - Update the `Install Check` clause in all 9 `plugins/flow-*/skills/*/SKILL.md` files (`flow-debug`, `flow-discuss-design`, `flow-plan`, `flow-project-map`, `flow-qa`, `flow-refactor-audit`, `flow-research-resolve`, `flow-security-audit`, `flow-spec-check`) so it:
    1. Links to `https://github.com/jigcrafted/workflow-skills#readme` instead of `https://kmbrady1a-prog.github.io/workFlow-Skills/install.html`.
    2. Still catches unintentional `SKILL.md`-only extractors by pausing, explaining the missing always-on rules, and offering consent-gated setup (never editing rule files without explicit user approval).
    3. Explicitly allows proceeding without nagging when the user intentionally chose **Skills-Only** mode.
  - **Given** a user copies raw `SKILL.md` files without rules (or intentionally runs in Skills-Only mode), **When** any `/flow-*` skill runs its `Install Check`, **Then** unintentional partial installs pause with a link to `https://github.com/jigcrafted/workflow-skills#readme` and require permission before touching rule files, while intentional Skills-Only users can proceed cleanly.

#### `Next (Slice 2): Remove the 3 Imported Upstream Plugins from Repository`

- [x] **`INST-REQ-07` — Remove `deep-research`, `gemini-frontend-design`, and `floorplan` from GitHub Repository**
  - Delete `plugins/deep-research/`, `plugins/gemini-frontend-design/`, and `plugins/floorplan/` from the repository.
  - Update `README.md`, `docs/PROJECT_MAP.md`, `docs/deep-dive.html`, `docs/deep-dive-series-manifest.js`, `docs/deep-dive.js`, `docs/deep-dive-setup.*`, `scripts/validate-suite.ps1`, `scripts/check-deep-dive-parity.mjs`, and `scripts/test-marketplace-bundle.mjs` (and `scripts/test-deep-dive-parity.mjs`) so zero broken paths, stale imported-plugin references, or failing parity checks remain.
  - **Given** a fresh clone of `workFlow-Skills`, **When** a user inspects `plugins/` and runs `scripts/save-guard.sh`, **Then** only the 9 `flow-*` plugins exist in `plugins/` and all suite validators and parity tests pass.

#### `Later`

- [ ] **Migrate Showcase Website to `JigCrafted` GitHub Pages**: Publish `docs/` to a dedicated `JigCrafted` website repository (e.g., `jigcrafted/jigcrafted.github.io`, keeping `jigcrafted/workflow-skills` strictly plugin-only), update `kmbrady1a-prog.github.io` links, and point `homepage` in `marketplace/plugin.json` to the new `JigCrafted` URL (aligned with post-approval Marketplace Slice 3).

---

## 4. Non-Functional & Engineering Best-Practice Requirements

- **`INST-NFR-01` — Safe DOM & Showcase Front-Door Reuse**
  - **Description**: All new dynamic UI in `docs/install.js` must use `window.FlowShowcase` (`el`, `clearNode`, `byId`, `copyText`) with `textContent` only—zero `innerHTML`, zero `eval`, and zero new external dependencies.
  - **Acceptance Criteria**:
    - `node --check docs/install.js` passes; zero `innerHTML` or `eval` usage introduced.

- **`INST-NFR-02` — Parity & Validation Suite Green**
  - **Description**: All existing repository guardrails (`validate-suite.ps1`, `check-deep-dive-parity.mjs --all --full`, `test-deep-dive-parity.mjs`, `test-marketplace-bundle.mjs`, `test-check-cheat.mjs`) must remain green after every slice.
  - **Acceptance Criteria**:
    - Full `scripts/save-guard.sh` pipeline passes with exit code `0`.

- **`INST-NFR-03` — Plain-Language, Non-Alarmist Tone for Engineering Leaders**
  - **Description**: Copy across `index.html`, `install.html`, `deep-dive-setup.*`, and `README.md` must speak in clear, factual engineering terms (what is touched, what is never touched, how to verify, how to undo) without marketing fluff or defensiveness.
  - **Acceptance Criteria**:
    - Every install and uninstall claim maps directly to verifiable behavior in `UNIVERSAL_PROMPT`, `UNINSTALL_PROMPT`, and `scripts/sync-plugins.ps1`.

---

## 5. Domain Knowledge, External Data Sources & References
- Not applicable (internal documentation, showcase UI, and PowerShell sync tooling only).

---

## 6. Decision Rationale Log

| Decision Area | Chosen Approach | Rationale |
| :--- | :--- | :--- |
| Always-on rules install consent | 3 explicit modes (isolated rule file, fenced append, or skills-only) + 4-row ramifications table | Respects existing org rule files while honestly showing what stops firing automatically if skipped. |
| Front-Door positioning | Explicit *"How Front Doors Are Created & Enforced"* explanation on `index.html` + `install.html` | Directly prevents engineering leaders from thinking install scaffolds new theme tokens/UI or overwrites their existing architecture. |
| Uninstall flow | Approval-gated Removal Plan + suggested agent prompt (`UNINSTALL_PROMPT`), plus Antigravity `-Uninstall` / `-WhatIf` backup | Keeps install and uninstall on the exact same human-in-the-loop trust model and prevents accidental deletion of org rules or project docs. |
| 3 imported upstream plugins | Default `sync-plugins.ps1` to only the 9 `flow-*` plugins (Slice 1) and remove the 3 imported plugins from GitHub repo (Slice 2) | Eliminates surprise plugin installation and keeps Slice 1 focused while giving Slice 2 a clean parity-checked removal across repo docs and tests. |
| Public repo & `Install Check` link | `https://github.com/jigcrafted/workflow-skills` (`#readme`) | Aligns with the clean unified Marketplace release repo (9 `flow-*` skills, merged `rules/AGENTS.md`, 7 topic rules, zero third-party plugins, zero personal handle). |

---

## 7. Open Questions, Unconfirmed Assumptions & Pending Research

### Open Questions
- None.

### Unconfirmed Assumptions
- None.

### Pending Research
- None.

---

## 8. Revision History

| Date | Version | Summary |
| :--- | :--- | :--- |
| 2026-12-26 | `v1.0` | Initial specification created via `/flow-discuss-design`. |
| 2026-12-26 | `v1.1` | Added `INST-REQ-08` (`Install Check` alignment across all 9 skills), added `marketplace/README.md` coverage, and updated install/uninstall targets to `https://github.com/jigcrafted/workflow-skills` per Marketplace Publishing architecture. |
| 2026-12-26 | `v1.2` | Added `Later` item to migrate the showcase website to a dedicated `JigCrafted` GitHub Pages repo. |
| 2026-12-26 | `v1.3` | Shipped & closed out Slices 1 & 2 via `/flow-plan` (`INST-REQ-01`..`08` checked `[x]`; UI criteria `01`, `02`, `04` verified via automated checks + user visual confirmation); full `save-guard.sh` passed (`validate-suite.ps1`, `check-cheat.sh`, `check-deep-dive-parity.mjs --all --full`, `test-deep-dive-parity.mjs`, `test-check-cheat.mjs`, `test-marketplace-bundle.mjs` `7/7`). |

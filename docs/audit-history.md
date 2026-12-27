# Refactoring & Codebase Health Audit History (`docs/audit-history.md`)

Decision memory log for `/flow-refactor-audit` runs in `workFlow-Skills`. Future audits respect explicitly accepted/deferred items listed below unless newly broken or worsened.

---

## 2026-12-14 — Mode 1: Module Lock-In (Commit `42c8c4b` `/flow-plan` Rollout)

- **Restore Tag**: `pre-refactor-20261214`
- **Scope**: Commit `42c8c4b` (`Created/flow-plan`) + immediate Front-Door touchpoints (`scripts/sync-plugins.ps1`, always-on rules, companion `README.md`s & templates).
- **Resolved Findings (`REF-001`..`REF-010`)**:
  - `REF-001` (`P1`): Added `GEMINI.md + docs/PROJECT_MAP.md` Context Kit scaffold to Phase 0 in `plugins/flow-plan/skills/flow-plan/references/plan-template.md` and moved `SCR-001` post-Phase 0 Green Checkpoint.
  - `REF-002` (`P1`): Added bounded `/flow-plan` Step 4 micro-tweak carve-out (`<= 2` cumulative touched slice files, non-Front-Door, non-structural) to `plugins/flow-research-resolve/rules/AGENTS.md`; added Shared Front-Door exclusion and mutating-command guard to `plugins/flow-plan/skills/flow-plan/SKILL.md`.
  - `REF-003` (`P1`): Resolved cleanly by the user's uncommitted 3-PNG flowchart refresh (`docs/flow-skills-modes-flowchart.png`, `docs/ai-development-playbook-flowchart.png`, `docs/ai-development-playbook-flowchart-page2.png`), deleting `docs/flow-skills-flowchart.png` and `docs/flow-skills-modes-flowchart.svg` and indexing all 3 PNGs in `README.md` & `docs/PROJECT_MAP.md`.
  - `REF-004` (`P1`): Hardened `scripts/sync-plugins.ps1` with staging-atomic swaps (`staging`/`bak` + `catch` rollback) and `SupportsShouldProcess` (`-WhatIf`).
  - `REF-005` (`P2`): Switched `flow-plan` (`SKILL.md`, `plan-template.md`, `docs/specs/flow-plan-requirements.md` `v1.3`) to heading-based spec sync (*Open Questions / Unconfirmed Assumptions / Pending Research* and *Revision History*, regardless of section number) and fixed Quick Outline section numbering.
  - `REF-006` (`P2`): Registered zero-spec Quick Outlines in `docs/PROJECT_MAP.md` immediately upon creation, made Step 4 Option 4 (`Mode 2`) and `@<doc>` Session Hygiene links conditional, and clarified partial-slice / `*-resolution.md` sync wording.
  - `REF-007` (`P2`): Updated stale `/plan` references and capabilities across companion plugin `README.md`s, `flow-research-resolve/references/board-template.md`, and root `README.md`.
  - `REF-008` (`P2`): Added Step 1 `<user_information>` workspace precondition, qualified Step 2 re-entry cancel wording, and added cumulative 2-file cap + red-check/cancel exits for Step 4 warm micro-tweaks.
  - `REF-009` (`P2`): Promoted `## End-of-Run Next Steps & Session Hygiene (PLAN-REQ-08)` to top-level closing sections in `flow-project-map/SKILL.md` (covering Mode 2) and `flow-refactor-audit/SKILL.md` (covering `Audit Report Only`).
  - `REF-010` (`P2`): Added repeatable read-only `scripts/validate-suite.ps1` (with `-CheckGlobalParity`) and registered it in `docs/PROJECT_MAP.md`.
- **Accepted / Deferred Trade-Offs**:
  - `REF-011` (`P3`): Older top-level prose and Mermaid diagrams in `docs/specs/flow-discuss-design-requirements.md`, `docs/specs/flow-research-resolve-requirements.md`, and `docs/specs/flow-spec-check-requirements.md` retain historical `/plan` wording (their newer requirements already target `/flow-plan`); deferred indefinitely to avoid unnecessary historical spec churn.

---

## 2026-12-24 — Mode 2: Pit-Stop Audit (4-Slice Milestone @ `1d47347`)

- **Restore Tag**: `pre-refactor-20261224`
- **Scope**: Last ~12 commits (`d481410`..`1d47347`) + uncommitted `PLAN-REQ-08` / `Install Check` changes across `scripts/`, `docs/` showcase UI, `plugins/flow-*/`, and readiness/backlog docs.
- **Resolved Findings (`REF-012`..`REF-024`)**:
  - `REF-012` (`P1`): Moved `scripts/sync-plugins.ps1` staging/backup directories outside `~/.gemini/config/plugins/` into sibling `.plugins-sync-tmp/`, wrapped `Copy-Item` in `try/catch`, made locked backup cleanup non-fatal with sweep on next run, and removed all 5 live orphaned `*.bak.*` plugin folders shadowing stale rules/skills.
  - `REF-013` (`P1`): Fixed fail-open `git diff | awk` in `scripts/check-cheat.sh` and `save-guard-templates.md` by validating `--is-inside-work-tree` and buffering diff output to a `mktemp` file with `trap` cleanup; added negative regression test `#11` in `scripts/test-check-cheat.mjs`.
  - `REF-014` (`P1`): Replaced repo-relative `docs/install.html` / `docs/install.js` in all 9 `SKILL.md` `Install Check` lines with `https://kmbrady1a-prog.github.io/workFlow-Skills/install.html`, and updated `UNIVERSAL_PROMPT` in `docs/install.js` to adapt/strip Antigravity `Install Check` clauses and remap cross-skill `model-routing.md` paths.
  - `REF-015` (`P2`): Filtered `\.(bak|staging)\.` in both directions of `scripts/sync-plugins.ps1`; hardened `scripts/validate-suite.ps1 -CheckGlobalParity` to reject orphan sync dirs or duplicate `plugin.json` names and print `[OK]` only when `$parityFails -eq 0`.
  - `REF-016` (`P2`): Synced `plugins/flow-plan/skills/flow-plan/references/plan-template.md`, `plugins/flow-plan/README.md`, and `docs/ai-development-playbook.md` with dynamic `model-routing.md`.
  - `REF-017` (`P2`): Synced post-`8fb6047` byte-budget figures (`5,546 / 6,000` B `AGENTS.md`, `122,500` B `SKILL.md + rules/*.md`) across `REL-NFR-03` (`docs/specs/flow-reliability-loop-requirements.md`) and 4 deep-dive papers/data (`front-doors`, `setup`, `project-map`, `spec-check`), regenerating offline `-md.js` bundles via `--sync-bundle`.
  - `REF-018` (`P2`): Extended `scripts/validate-suite.ps1` §8 to verify concrete `references/*.md` and `docs/*.html|js` paths cited in `SKILL.md` / `rules/*.md` (`215` verified refs).
  - `REF-019` (`P2`): Fixed `FlowShowcase.renderSegTabs` focus retention, guarded `fallbackCopy` behind `copyGens` on rejected promises with `try/finally` textarea cleanup, added shared `aria-live="polite"` copy status, and migrated `docs/install.html`/`install.js` and `docs/security.html`/`security.js` onto `docs/showcase-shared.js`.
  - `REF-020` (`P2`): Replaced auto-navigating `<select>` `change` listener in `docs/deep-dive-kit.js` with an explicit `Go` button and `Enter` handler.
  - `REF-021` (`P2`): Documented Windows Git Bash `save-guard.sh` invocation in `README.md`.
  - `REF-022` (`P3`): Hid `.mobile-drawer.is-open` above `920px`, restored `#nav-toggle` focus on `Escape`, wrapped `.modal-head` / `.chart-actions` on `<= 600px` viewports, and toggled `inert` on top-level non-modal landmarks in `docs/showcase-shared.js` and `docs/app.js`.
  - `REF-023` (`P3`): Updated `README.md` directory tree with `FLOW_STATUS.md`, `BACKLOG.md`, cycle PNGs/spec, `plan-light-template.md`, and `model-routing.md`.
  - `REF-024` (`P3`): Made `--sync-bundle` writes atomic (temp file + `fs.renameSync`) and made `stripJsComments` string-literal-aware in `scripts/check-deep-dive-parity.mjs`, backed by a new regression test in `scripts/test-deep-dive-parity.mjs`.
- **Accepted / Deferred Trade-Offs**:
  - `REF-011` (`P3`): Retained from 2026-12-14 (historical `/plan` wording in older specs).
  - `REF-025` (`P3`): Splitting oversized single-file scripts (`check-deep-dive-parity.mjs`, `deep-dive-front-doors.js`, `validate-suite.ps1`) and adding a dedicated test suite for `validate-suite.ps1` / `sync-plugins.ps1` / `save-guard.sh` deferred until those scripts undergo structural expansion.

---

## 2026-12-26 — Mode 2: Pit-Stop Audit (Updated Showcase & Deep-Dive Pages @ `872476d`)

- **Restore Tag**: `pre-refactor-20261226`
- **Scope**: Commits `ae8b044c`..`872476df` across `docs/*.html`, `docs/*.js`, `docs/styles.css`, `docs/PROJECT_MAP.md`, `scripts/check-deep-dive-parity.mjs`, and `scripts/test-deep-dive-parity.mjs`.
- **Resolved Findings (`REF-026`..`REF-039`)**:
  - `REF-026` (`P1`): Added `--on-dark-accent` (`#93C5FD`) / `--on-dark-accent-hover` (`#BFDBFE`) tokens and `.section-dark a` / `.section-dark :focus-visible` overrides in `docs/styles.css` (`9.7:1` contrast on `#111C31`).
  - `REF-027` (`P2`): Synced stale byte/line budgets (`38` lines / `5,546 B` `AGENTS.md` under `<= 6,000 B`; `17,784 B` for `7` `model_decision` rules; `122,500 B` bundle cap) and removed deleted `3 imported plugins` references across Part 0, Part 1 (HTML/JS/MD), and Part 4; regenerated `docs/deep-dive-md.js` via `--sync-bundle`.
  - `REF-028` (`P2`): Auto-synced `aria-labelledby` inside `FlowShowcase.renderSegTabs` and added `role="tabpanel"` containers (`#chart-stage-panel`, `#prompt-grid`, `#hub-cards-grid`, and `#enforcement-matrix-panel` across all 11 deep-dive HTML pages).
  - `REF-029` (`P2`): Generalized `scroll-margin-top` to `[id]` (`84px` / `118px` with subnav / `80px` on `<= 920px`, `#top` at `0`) so legacy Part 1 bookmarks and `#break-even` headings clear sticky headers.
  - `REF-030` (`P2`): Added missing `.stage-bar` and `.stage-skills` CSS rules in `docs/styles.css` for `install.html` and `security.html`.
  - `REF-031` (`P2`): Consolidated Part 1 (`docs/deep-dive-front-doors.js`) onto exported `FlowDeepDiveKit` reusable sub-renderers (`renderStackSwitcher`, `renderEnforcementMatrix`, `renderTraces`, `renderEvidenceAndBreakEven`, `initReaderModal`) and drove `renderSeriesRoadmap()` directly from `FLOW_DEEP_DIVE_MANIFEST.parts` (net `-215` LOC).
  - `REF-032` (`P2`): Split prompt filter-tab vs. card-list rendering in `docs/app.js` so toggling `"Show all / Show fewer"` updates the button label in place and preserves keyboard focus.
  - `REF-033` (`P2`): Added `matchMedia('(min-width: 921px)')` drawer cleanup and `body.modal-open` `Escape` guard inside `FlowShowcase.bindChrome`.
  - `REF-034` (`P2`): Synced `docs/PROJECT_MAP.md` (`11-row roadmap table`; `deep-dive-series-requirements.md` `v1.8`, `DDS-REQ-01..15`, removed `Imported Plugins Strip`).
  - `REF-035` (`P2`): Expanded `scripts/check-deep-dive-parity.mjs` sink scans (`showcase-shared.js`, `app.js`, `data.js`, `install.js`, `security.js`, `index.html`, `install.html`, `security.html`), residue scans (`deep-dive-front-doors.js`, `deep-dive-*.md`, `"imported plugins"`), and `DDS-REQ-11..15` HTML marker checks with negative tests in `scripts/test-deep-dive-parity.mjs`.
  - `REF-036` (`P2`): Added zero-dependency `node:test` runtime tests (minimal DOM stub in `node:vm`) for `FlowDeepDiveKit.getActiveTrack`, `renderSeriesBar`, and `renderPlainEnglishWhy` in `scripts/test-deep-dive-parity.mjs`.
  - `REF-037` (`P3`): Added `if (!S) return;` guards in `docs/install.js` and `docs/security.js`, canonical hash-case redirects and `part.status === 'live'` / `renderedCount > 0` arrow guards in `docs/deep-dive.js`, and static fallback `<h1>` titles on the 6 empty deep-dive shells.
  - `REF-038` (`P3`): Added focus-visible `.skip-link` across all 15 HTML pages, converted `#mobile-drawer` to `<nav aria-label="Mobile navigation">`, differentiated top/bottom series `<nav>` labels in `docs/deep-dive-kit.js`, and raised `.guided-step-pill` height to `>= 28px`.
  - `REF-039` (`P3`): Upgraded static external `target="_blank" rel="noopener"` links to `rel="noopener noreferrer"` across all 15 HTML pages.
- **Accepted / Deferred Trade-Offs**:
  - `REF-011` (`P3`): Retained from 2026-12-14 (historical `/plan` wording in older specs).
  - `REF-025` (`P3`): Retained from 2026-12-24 (`validate-suite.ps1` / `check-deep-dive-parity.mjs` splits deferred).
  - `REF-040` (`P3`): Splitting `deep-dive-kit.js`, `showcase-shared.js`, and `styles.css` further, in-place tab DOM updates in `renderSegTabs`, and `file://` inline bundles for `index.html` modals deferred until next structural addition.

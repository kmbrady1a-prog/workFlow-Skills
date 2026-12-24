<div align="center">
  <h2>🌐 View the Interactive Showcase Website</h2>
  <p>Explore the visual guide, workflow diagrams, security audit deep-dive, and installation instructions.</p>
  <h3><a href="https://kmbrady1a-prog.github.io/workFlow-Skills/">👉 Open the Live WorkFlow-Skills Website</a></h3>
  <p>
    <a href="https://kmbrady1a-prog.github.io/workFlow-Skills/deep-dive.html">Technical Deep Dive Series (Parts 0–10)</a>
    &nbsp;&bull;&nbsp;
    <a href="https://kmbrady1a-prog.github.io/workFlow-Skills/security.html">Security Audit</a>
    &nbsp;&bull;&nbsp;
    <a href="https://kmbrady1a-prog.github.io/workFlow-Skills/install.html">Install &amp; Cross-Agent Setup</a>
  </p>
  <p>
    <img src="docs/flow-suite-cycle.png" alt="Flow Suite Cycle: Design (/flow-discuss-design) -> Spec Check (/flow-spec-check) -> Plan &amp; Build (/flow-plan) -> Test &amp; Ship (/flow-qa) -> Refactor (/flow-refactor-audit) -> Security (/flow-security-audit) looping around Project Map (/flow-project-map), with Debug (/flow-debug) and Research (/flow-research-resolve) as anytime helpers." width="440">
  </p>
  <sub>Scroll down for the traditional repository README ↓</sub>
</div>

<br>
<br>
<br>
<br>
<br>
<br>
<br>
<br>
<br>
<br>
<br>
<br>
<br>
<br>
<br>
<br>
<br>
<br>
<br>
<br>
<br>
<br>
<br>
<br>
<br>
<br>

---

# workFlow-Skills (`/flow-*` Antigravity Plugin & Skill Suite)

Central Git repository for custom Antigravity engineering workflow plugins, skills, reference templates, and requirements specifications.

All skills in this repository follow the **`/flow-*` prefix standard** so typing **`/flow-`** in the Antigravity chat input immediately filters and groups your personal engineering skills in one place.

> **Installed as a Set**: The nine `/flow-*` plugins are installed and enabled together as a unified suite—individual skills reference shared cross-plugin rules (`flow-research-resolve/rules/AGENTS.md` for the Plan Approval Gate, `flow-refactor-audit/rules/day-0-greenfield.md` for canonical Slice #0, and `flow-spec-check/rules/reliability-loop.md` for reliability-loop checks).

> [!IMPORTANT]
> **For AI Agents Installing This Repo**: Copying `SKILL.md` files alone creates a **broken partial install** that drops the 4 always-on `rules/AGENTS.md` guardrails (*Front Doors*, *Plan Gate*, *Floor Guard*, *Project Map*) and 7 conditional topic rules. For non-Antigravity harnesses (Claude Code, Codex CLI, Cursor, Windsurf, OpenCode, Cline), follow `UNIVERSAL_PROMPT` in [`docs/install.js`](docs/install.js) (or [`docs/install.html`](docs/install.html)). For Google Antigravity, run `scripts/sync-plugins.ps1 -Direction PushToGlobal`.

---

## Included `/flow-*` Plugins & Skills

| Slash Command | Plugin Folder | Purpose & Workflow Role | Specification |
| :--- | :--- | :--- | :--- |
| **`/flow-discuss-design`** | [`plugins/flow-discuss-design/`](plugins/flow-discuss-design/) | **Product & Feature Requirements Discovery**: Adaptive 2-pace interview (*Quick Outline* or *Deep Spec*), context-gated blast-radius filter, once-per-project languages/regions check, **Anti-Goals**, **Hard Boundaries & Confirmation Gates**, `Now / Next / Later` slices + inline `Key Entities & Rules` (optional `"so that"`), active-slice 10-category ambiguity scan, live Requirements Board (routing feasibility spikes to `/flow-research-resolve` `"Try it safely first"`), user-controlled external research, and traceable `docs/specs/<slug>-requirements.md` specs. | [`docs/specs/flow-discuss-design-requirements.md`](docs/specs/flow-discuss-design-requirements.md) |
| **`/flow-spec-check`** | [`plugins/flow-spec-check/`](plugins/flow-spec-check/) | **Goldfish Spec Stress-Test, Drift, Test Quality & Reliability Loop**: Always-on `rules/AGENTS.md` (`<= 10` lines: Floor Guard incl. `--no-verify` / `FLOW_ALLOW_CHEAT=1` ban & hook-diff check, `"Name the Break"` Test Quality, anti-sycophancy & clarify-first rigor) + `model_decision` rules (`test-quality.md`, `receiving-code-review.md`, `reliability-loop.md`) + 3-mode verification (*Goldfish*, *Drift, File-Tree Map, Cheat Scan & Boundary Erosion*, *Doubt Diff* standalone or embedded for risk-zone diffs). | [`docs/specs/flow-spec-check-requirements.md`](docs/specs/flow-spec-check-requirements.md) |
| **`/flow-plan`** | [`plugins/flow-plan/`](plugins/flow-plan/) | **Iterative Plan & Build Cycle**: Zero-rule default planning-to-build workflow featuring 1-hop orientation + map-freshness pre-flight, bucket ① + one-thing-at-a-time + `"never confirmed live"` header, canonical **Slice #0 Phase 0** (`day-0-greenfield.md` + `scripts/save-guard.sh`), tests-first (`tests-red`), hidden before snapshots, change table + auto risk-zone Mode 3 review, `"Done means…"` evidence, **In-Cycle Live-Tweak Loop**, 3-option green-only working-checkpoint + `[x]` living-spec close-out (`slicesSincePass` staged cleanly), and 2-trigger Milestone Prompt Cards *(built-in `/plan` stays for ad-hoc housekeeping)*. | [`docs/specs/flow-plan-requirements.md`](docs/specs/flow-plan-requirements.md) |
| **`/flow-debug`** | [`plugins/flow-debug/`](plugins/flow-debug/) | **Fast-Start Bug Triage, Scoped Revert & Live Hotfixes**: Anchor-First routing (`<= 4` reads), bounded live probes, Front-Door bypass & small-and-safe/risk-zone gates, 4-line Diagnosis Card (`Apply fix` hidden before snapshot, or live-app `hotfix/<YYYYMMDD-HHMM>` from confirmed `live-*` tag), Prove-It + lint/boundary + cheat scan, 2-attempt circuit breaker (`Revert & stop` scoped to agent-touched paths), change table + auto risk-zone Mode 3, and escaped-bug `"Save lesson?"` (`docs/lessons.md`). | [`docs/specs/flow-debug-requirements.md`](docs/specs/flow-debug-requirements.md) |
| **`/flow-research-resolve`** | [`plugins/flow-research-resolve/`](plugins/flow-research-resolve/) | **Deep Code Research, Safe Experiments & Global Plan Gate**: Always-on `rules/AGENTS.md` approval gate (single small-and-safe test + inline risk-zone summary) + read-only code trace ("As-Is" Mermaid flow + `file:line` links), source-driven version checks, 2–3 concrete solution options, **`"Try it safely first"`** 3-attempt in-place experiment mode (previewed undo via `§ Revert`), and `docs/specs/<slug>-resolution.md` or direct `implementation_plan.md` output. | [`docs/specs/flow-research-resolve-requirements.md`](docs/specs/flow-research-resolve-requirements.md) |
| **`/flow-refactor-audit`** | [`plugins/flow-refactor-audit/`](plugins/flow-refactor-audit/) | **17-Lens Architectural & Health Audit**: Stack-agnostic 17-lens audit (plus Android/Flutter and Web/Firestore overlays) with 3 modes (*Module Lock-In*, *Pit-Stop*, *Deep Overhaul*), 4 parallel specialists (Scoped Ratchet & barrel audits in Specialist B; deterministic case-exact map verification in Specialist D), plain-English reports, visible `pre-*` Git restore tags, characterization tests, and phased execution. | [`docs/specs/flow-refactor-audit-requirements.md`](docs/specs/flow-refactor-audit-requirements.md) |
| **`/flow-security-audit`** | [`plugins/flow-security-audit/`](plugins/flow-security-audit/) | **OWASP Top 10:2025 & User-System Red-Team Security Audit**: 3 modes (*Design Threat Model*, *Targeted Red-Team Check*, *Full Pre-Launch Audit* with outdated-package, licence & CI/hook checks) using zero-history Red-Team subagents (adaptive Red-Team 3 elevation, large-repo package sharding, and risk-zone Mode 3 reuse), conditional Web/Firebase, Android/Flutter & Desktop/CLI/System overlays, `pre-security-*` restore tags, `firestore-rules-author` delegation, Prove-It negative tests, and fixed-vuln `"Save lesson?"` capture. | [`docs/specs/flow-security-audit-requirements.md`](docs/specs/flow-security-audit-requirements.md) |
| **`/flow-project-map`** | [`plugins/flow-project-map/`](plugins/flow-project-map/) | **Low-Token Project Continuity, Readiness Ledger & Backlog Kit**: Always-on global rule (+ unfinished-experiment notice) + 3-mode skill (*New Project Scaffold*, *Existing Project Scan*, *Health Check / Prune*) maintaining `GEMINI.md`, `docs/PROJECT_MAP.md`, on-demand **`docs/FLOW_STATUS.md`** readiness ledger (`readiness-ledger.md`: auto-detected profile, read-only live staleness, malformed recovery), generated `docs/BACKLOG.md` (`Readiness Summary` + `①`–`⑥`), save-guard audit, and mechanical recipes in `references/mechanical-checks.md`. | [`docs/specs/flow-project-map-requirements.md`](docs/specs/flow-project-map-requirements.md) |
| **`/flow-qa`** | [`plugins/flow-qa/`](plugins/flow-qa/) | **Automated End-to-End QA & Release Check**: Stack-agnostic 4-mode QA (*Live Checklist QA*, *Repeatable E2E Suite* with `@axe-core` gate, *Visual, Accessibility & Performance Sweep*, *Mode 4 Release Check* enforcing hard `SEC`/`QA`/`MAP` pre-release readiness gates, two-tier waivers, pre-tag commit order, local `ready-*`/`live-*` tags, `docs/RUNBOOK.md` & `docs/CHANGELOG.md`), conditional preview card, production hard-block, synthetic `QA_SYNTH_*` fixtures, and `"Save lesson?"` capture (zero always-on rules). | [`docs/specs/flow-qa-requirements.md`](docs/specs/flow-qa-requirements.md) |

> **On-Demand Readiness Tracking (`9` Plugins, Zero Always-On Bloat)**: Qualifying sweeps (`/flow-security-audit` M2–3, `/flow-qa` M1–2, `/flow-refactor-audit` M2–3, `/flow-spec-check` M2, `/flow-project-map` M3) record pass facts in on-demand **`docs/FLOW_STATUS.md`** (`plugins/flow-project-map/skills/flow-project-map/references/readiness-ledger.md`), leaving live staleness evaluated read-only in memory via `/flow-project-map` Mode 3, `docs/BACKLOG.md`, `/flow-qa` Mode 4, or asking *"what's left before release?"*—with **no 10th `/flow-*` plugin** (`docs/specs/flow-readiness-tracking-requirements.md`).

---

## Imported Upstream Plugins

| Slash Command | Plugin Folder | Purpose & Workflow Role | Upstream Source |
| :--- | :--- | :--- | :--- |
| **`/deep-research`** | [`plugins/deep-research/`](plugins/deep-research/) | **Multi-Agent Deep Research**: Orchestrates parallel research subagents across non-overlapping tracks, verifies claims against primary sources, resolves gaps, and synthesizes a grounded report with inline citations. | [`google-gemini/demolab/skills/deep-research`](https://github.com/google-gemini/demolab/tree/main/skills/deep-research) (Apache-2.0) |
| **`/gemini-frontend-design`** | [`plugins/gemini-frontend-design/`](plugins/gemini-frontend-design/) | **Web UI & Visual Craft**: Guides tailored visual direction, 3-size body typography discipline, opening format fit, art-directed imagery/motion, copy hygiene, and multi-viewport visual verification. | [`google-gemini/demolab/skills/gemini-frontend-design`](https://github.com/google-gemini/demolab/tree/main/skills/gemini-frontend-design) (Apache-2.0) |
| **`/floorplan`** | [`plugins/floorplan/`](plugins/floorplan/) | **Interactive Codebase Map & PRD Blueprint**: Scans repos (or PRDs) to generate a zoomable, plain-English HTML architecture map (`floorplan/index.html`) with HTTP/import links, static health checks, and recent-work highlights. | [`haydenschmitty/floorplan`](https://github.com/haydenschmitty/floorplan) (MIT) |

---

## How the 9 Skills Fit Together

```mermaid
flowchart LR
    M["/flow-project-map\n(Shared Low-Token Project Map,\nSCR-001 IDs & Smart Doc Index)"] --> A["/flow-discuss-design\n(Quick Outline or Deep Spec:\nNow/Next/Later & Key Entities)"]
    M --> B["/flow-research-resolve\n(How code works now &\nbest technical solution)"]
    M --> D["/flow-debug\n(Fast-Start Bug Triage,\n4-Line Card & <= 2 Prod Files)"]
    D -.->|"3+ prod files, Front Door,\nor unclear"| B
    A --> SC1["/flow-spec-check (Mode 1)\n(Goldfish Spec Stress-Test)"]
    A --> SA1["/flow-security-audit (Mode 1)\n(Design Threat Model)"]
    SC1 --> P["/flow-plan\n(Iterative Plan & Build Cycle\n+ Phase 0 & 1-Click Close-Out)"]
    SA1 --> P
    B --> P
    P -.->|"Living spec &\nPROJECT_MAP sync"| M
    P --> SC2["/flow-spec-check (Modes 2–3)\n(Real Gaps vs. Evolution & Doubt Diff)"]
    P --> QA["/flow-qa\n(Live Checklist, E2E Suite,\nor Visual & Viewport Sweep)"]
    QA -.->|"App failures"| D
    P --> C["/flow-refactor-audit\n(Module Lock-In, Pit-Stop,\nor Deep-Overhaul Audit)"]
    P --> SA2["/flow-security-audit (Modes 2–3)\n(Red-Team & Pre-Launch Audit)"]
    C -.->|"Health Check\nreminder"| M
    A -.->|"Doc Index\nreminder"| M
```

> **Note**: Built-in `/plan` remains available for ad-hoc, non-feature housekeeping (dependency bumps, CI tweaks, folder cleanup).

> **Presentation, Web Showcase & Quick-Reference Flowcharts**:
> - **GitHub Pages Showcase**: [`docs/index.html`](docs/index.html), [`docs/deep-dive.html`](docs/deep-dive.html) ([11-Part Series Hub](https://kmbrady1a-prog.github.io/workFlow-Skills/deep-dive.html) · [Part 1](docs/deep-dive-front-doors.html) & [canonical `.md`](docs/deep-dive-front-doors-rules-enforcement.md)), [`docs/security.html`](docs/security.html), & [`docs/install.html`](docs/install.html) (hosted at `https://kmbrady1a-prog.github.io/workFlow-Skills/` when GitHub Pages is set to `main` / `/docs`) & full [`docs/ai-development-playbook.md`](docs/ai-development-playbook.md)
> - **Flow Suite Cycle Graphic**: High-level 6-stop loop (`1:1` core visual: [`docs/flow-suite-cycle.png`](docs/flow-suite-cycle.png) · `16:9` pure-visual slide/social banner: [`docs/flow-suite-cycle-banner.png`](docs/flow-suite-cycle-banner.png))
> - **Workflow & Mode Reference**: [`docs/flow-skills-modes-flowchart.png`](docs/flow-skills-modes-flowchart.png) (all 9 `/flow-*` skills, modes, and `/flow-plan` cycle loop)
> - **Personal AI Development Playbook (2 Pages)**: Page 1 — Stages 1–4 Workflow ([`docs/ai-development-playbook-flowchart.png`](docs/ai-development-playbook-flowchart.png)) · Page 2 — Shared Front Doors & Global Rules ([`docs/ai-development-playbook-flowchart-page2.png`](docs/ai-development-playbook-flowchart-page2.png))

---
## Repository Directory Structure

```text
workFlow-Skills/
├── README.md                                          # Suite overview & usage guide
├── .gitignore
├── docs/
│   ├── .nojekyll                                      # Disables Jekyll on GitHub Pages
│   ├── index.html                                     # GitHub Pages showcase site
│   ├── deep-dive.html                                 # 11-Part Technical Deep Dive Series Catalog Hub (Parts 0–10 + Imported Strip)
│   ├── deep-dive-front-doors.html                     # Part 1 interactive Technical Deep Dive (Front Doors, Rules & Enforcement)
│   ├── deep-dive-<slug>.html                          # Parts 0 & 2–10 interactive Technical Deep Dive pages (setup .. qa)
│   ├── security.html                                  # Dedicated /flow-security-audit page
│   ├── install.html                                   # Dedicated Antigravity & cross-agent install page
│   ├── styles.css                                     # Showcase design tokens & responsive layout
│   ├── showcase-shared.js                             # Shared zero-dep showcase UI Front Door (DOM, tabs, copy, GFM modal)
│   ├── deep-dive-series-manifest.js                   # Series manifest (Parts 0–10, 3 imported plugins, legacy Part 1 hashes)
│   ├── deep-dive-kit.js                               # Shared zero-dep interactive kit layered on FlowShowcase
│   ├── data.js                                        # Structured suite data & research extension slot
│   ├── app.js                                         # Interactive showcase controller
│   ├── deep-dive-md.js                                # Offline script bundle of docs/deep-dive-front-doors-rules-enforcement.md
│   ├── deep-dive.js                                   # Series Catalog Hub controller & legacy Part 1 hash redirect
│   ├── deep-dive-front-doors.js                       # Part 1 interactive controller & datasets
│   ├── deep-dive-<slug>-{data,md}.js                  # Per-slug datasets & offline Markdown bundles (Parts 0 & 2–10)
│   ├── security.js                                    # Interactive security page controller
│   ├── install.js                                     # Interactive installation page controller
│   ├── deep-dive-front-doors-rules-enforcement.md     # Canonical Part 1 Technical Deep Dive paper
│   ├── deep-dive-<slug>.md                            # Canonical Part 0 & Parts 2–10 Technical Deep Dive papers
│   ├── research/                                      # Committed Stage-1 Gemini Carbon external research dossiers (10 files)
│   ├── ai-development-playbook.md                     # Full AI Development Playbook & copy-paste prompts
│   ├── skill-tdd-playbook.md                          # Repo-local Skill TDD RED->GREEN->REFACTOR playbook
│   ├── vibe-coding-research.md                        # 2024–2026 Vibe Coding failure-modes research report
│   ├── PROJECT_MAP.md                                 # Low-token module & spec routing index
│   ├── FLOW_STATUS.md                                 # On-demand readiness ledger (SEC/QA/MAP/REF/SPEC pass facts)
│   ├── BACKLOG.md                                     # Auto-generated safety-first to-do view (refresh via /flow-project-map M3)
│   ├── audit-history.md                               # Completed /flow-refactor-audit logs & accepted deferrals
│   ├── flow-suite-cycle.png                           # High-level 1:1 Flow Suite cycle graphic
│   ├── flow-suite-cycle-banner.png                    # Standalone 16:9 Flow Suite cycle banner
│   ├── flow-skills-modes-flowchart.png                # 4K (3840x2160) workflow & modes reference chart
│   ├── ai-development-playbook-flowchart.png          # Playbook Page 1 (3840x2160): Stages 1–4 workflow chart
│   ├── ai-development-playbook-flowchart-page2.png    # Playbook Page 2 (3840x2160): Shared Front Doors & Global Rules
│   ├── charts/                                        # HTML/CSS source templates for the 3 4K PNG flowcharts
│   │   ├── playbook-page1.html
│   │   ├── playbook-page2.html
│   │   └── suite-modes.html
│   └── specs/
│       ├── flow-discuss-design-requirements.md          # Spec for /flow-discuss-design
│       ├── flow-spec-check-requirements.md              # Spec for /flow-spec-check
│       ├── flow-research-resolve-requirements.md        # Spec for /flow-research-resolve
│       ├── flow-refactor-audit-requirements.md          # Spec for /flow-refactor-audit
│       ├── flow-security-audit-requirements.md          # Spec for /flow-security-audit
│       ├── flow-project-map-requirements.md             # Spec for /flow-project-map
│       ├── flow-debug-requirements.md                   # Spec for /flow-debug
│       ├── flow-qa-requirements.md                      # Spec for /flow-qa
│       ├── flow-plan-requirements.md                    # Spec for /flow-plan
│       ├── flow-suite-enhancements-requirements.md      # Umbrella spec for Slice 1–2 /flow-* upgrades
│       ├── flow-mechanical-guardrails-requirements.md   # Spec for deterministic map & Front-Door boundary checks
│       ├── flow-reliability-loop-requirements.md        # Spec for /flow-* reliability loop (snapshots, save guard, reviews, lessons, release check)
│       ├── flow-cheat-scan-requirements.md              # Spec for deterministic POSIX scripts/check-cheat.sh & save-guard wiring
│       ├── flow-readiness-tracking-requirements.md      # Spec for on-demand readiness ledger, staleness, waivers & Mode 4 gating
│       ├── showcase-restructure-requirements.md         # Spec for WorkFlow-Skills showcase restructure
│       ├── deep-dive-front-doors-rules-enforcement-requirements.md # Spec for Technical Deep Dive Part 1
│       ├── deep-dive-series-requirements.md             # Spec for 11-Part Technical Deep Dive Series (Parts 0–10)
│       └── flow-suite-cycle-graphic-requirements.md     # Spec for 1:1 & 16:9 Flow Suite cycle graphics
├── plugins/
│   ├── flow-plan/                                       # /flow-* suite plugin (zero always-on rules)
│   │   ├── plugin.json
│   │   ├── README.md
│   │   ├── assets/logo.svg
│   │   └── skills/flow-plan/
│   │       ├── SKILL.md
│   │       └── references/
│   │           ├── plan-light-template.md               # Compact Light Cycle template
│   │           ├── plan-template.md                     # Standard Cycle plan & close-out template
│   │           └── model-routing.md                     # Dynamic next-chat model & thinking-level routing
│   ├── flow-debug/                                      # /flow-* suite plugin (zero always-on rules)
│   │   ├── plugin.json
│   │   ├── README.md
│   │   ├── assets/logo.svg
│   │   └── skills/flow-debug/
│   │       ├── SKILL.md
│   │       └── references/cold-paths.md
│   ├── flow-discuss-design/                             # /flow-* suite plugin
│   │   ├── plugin.json
│   │   ├── README.md
│   │   ├── assets/logo.svg
│   │   └── skills/flow-discuss-design/
│   │       ├── SKILL.md
│   │       └── references/
│   ├── flow-spec-check/                                 # /flow-* suite plugin
│   │   ├── plugin.json
│   │   ├── README.md
│   │   ├── assets/logo.svg
│   │   ├── rules/
│   │   │   ├── AGENTS.md                                # Lean always-on Execution Floor, Test Quality & Technical Rigor
│   │   │   ├── test-quality.md                          # model_decision rule ("Name the Break" + Allowed Boundaries)
│   │   │   ├── receiving-code-review.md                 # model_decision rule (5-point check, YAGNI grep, clarify-first)
│   │   │   └── reliability-loop.md                      # model_decision rule (small & safe, risk zones, safety recipes)
│   │   └── skills/flow-spec-check/
│   │       ├── SKILL.md
│   │       └── references/
│   ├── flow-research-resolve/                           # /flow-* suite plugin
│   │   ├── plugin.json
│   │   ├── README.md
│   │   ├── assets/logo.svg
│   │   ├── rules/
│   │   │   └── AGENTS.md                                # Always-on Plan Approval Gate
│   │   └── skills/flow-research-resolve/
│   │       ├── SKILL.md
│   │       └── references/
│   ├── flow-refactor-audit/                             # /flow-* suite plugin
│   │   ├── plugin.json
│   │   ├── README.md
│   │   ├── assets/logo.svg
│   │   ├── rules/
│   │   │   ├── AGENTS.md                                # Lean always-on core invariants
│   │   │   ├── day-0-greenfield.md                      # model_decision rule
│   │   │   ├── shared-code-buckets.md                   # model_decision rule
│   │   │   ├── storage-data-integrity.md                # model_decision rule
│   │   │   └── ui-screens-and-debug-ids.md              # model_decision rule
│   │   └── skills/flow-refactor-audit/
│   │       ├── SKILL.md
│   │       └── references/
│   ├── flow-security-audit/                             # /flow-* suite plugin
│   │   ├── plugin.json
│   │   ├── README.md
│   │   ├── assets/logo.svg
│   │   └── skills/flow-security-audit/
│   │       ├── SKILL.md
│   │       └── references/
│   ├── flow-project-map/                                # /flow-* suite plugin
│   │   ├── plugin.json
│   │   ├── README.md
│   │   ├── assets/logo.svg
│   │   ├── rules/
│   │   │   └── AGENTS.md                                # Always-on project map detection, routing & update guardrails
│   │   └── skills/flow-project-map/
│   │       ├── SKILL.md
│   │       └── references/                              # Templates, slice-0-checklist.md, backlog-template.md, mechanical-checks.md & readiness-ledger.md
│   ├── flow-qa/                                         # /flow-* suite plugin (zero always-on rules)
│   │   ├── plugin.json
│   │   ├── README.md
│   │   ├── assets/logo.svg
│   │   └── skills/flow-qa/
│   │       ├── SKILL.md
│   │       └── references/                              # Stack overlays, report template & release-check.md
│   ├── deep-research/                                   # Imported upstream plugin (Apache-2.0)
│   │   ├── plugin.json
│   │   ├── README.md
│   │   ├── assets/logo.svg
│   │   └── skills/deep-research/
│   │       └── SKILL.md
│   ├── gemini-frontend-design/                          # Imported upstream plugin (Apache-2.0)
│   │   ├── plugin.json
│   │   ├── README.md
│   │   ├── assets/logo.svg
│   │   └── skills/gemini-frontend-design/
│   │       └── SKILL.md
│   └── floorplan/                                       # Imported upstream plugin (MIT)
│       ├── plugin.json
│       ├── README.md
│       ├── LICENSE
│       ├── assets/logo.svg
│       └── skills/floorplan/
│           ├── SKILL.md
│           ├── workflow.json
│           ├── agents/
│           ├── scripts/
│           ├── assets/
│           └── references/
└── scripts/
    ├── check-deep-dive-parity.mjs                     # Zero-dep Node invariant, bundle sync & 11-part dossier/.md/.js parity checker
    ├── test-deep-dive-parity.mjs                      # Zero-dep node:test acceptance & negative-drift suite for deep-dive series
    ├── render-charts.ps1                              # Headless Chrome/Edge 4K PNG renderer for docs/charts/*.html
    ├── check-cheat.sh                                 # Zero-dep POSIX diff-only cheat & redacted secret scanner
    ├── test-check-cheat.mjs                           # Zero-dep node:test suite for scripts/check-cheat.sh
    ├── save-guard.sh                                  # Cross-platform pre-commit save guard (Windows PS: & "C:\Program Files\Git\bin\sh.exe" scripts/save-guard.sh)
    ├── sync-plugins.ps1                               # Staging-atomic plugin sync (PushToGlobal / PullFromGlobal)
    └── validate-suite.ps1                             # Read-only suite validator (manifests, rules, caps, paths & parity)
```

---

## Syncing with Global Antigravity Plugins (`~/.gemini/config/plugins/`)

After editing any skill or adding a new plugin in `plugins/<name>/`, push the `/flow-*` suite as a set to your live global Antigravity config with:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\sync-plugins.ps1 -Direction PushToGlobal
```

If you ever edit a `flow-*` or repo-tracked imported plugin directly in `C:\Users\User1\.gemini\config\plugins\` and want to pull those changes back into this Git repository before committing:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\sync-plugins.ps1 -Direction PullFromGlobal
```

---

## Quota, Caching & Plugin Hygiene Playbook

Antigravity re-sends your active prefix (system prompt, enabled MCP tools, `always_on` rules, skill descriptions, and conversation history) on every turn. Keeping that prefix stable enables Gemini prompt caching (~90–95% savings), while bloated always-on context or cache breaks can burn **4×** more of a 5-hour quota for the same work:

### 5 Daily Habits for Maximum Quota Efficiency
1. **Monitor & Right-Size Effort**: Check remaining quota and token breakdown with `/usage` and `/context` (CLI) or Settings (App). Use `/effort` (`low` / `medium` / `high` / `extra`) matched to task complexity instead of running maximum thinking on routine edits (pair `/flow-debug` with `Low` or `Medium` thinking effort for routine bugs).
2. **Keep Long Chats Clean & Cache-Warm**: Reference exact targets with `@file` or `Ctrl+L` (`Cmd+L` on macOS) instead of letting the agent search blindly (`docs/PROJECT_MAP.md` automates this across sessions). Use `/btw <question>` for side questions that shouldn't pollute main history, and **Hover → Undo to this point** when a branch goes wrong instead of arguing over bad turns.
3. **Compact Deliberately at Milestones**: Turn off automatic compaction surprises when working in CLI and trigger `/compact` explicitly at natural handoffs (after exporting a spec in `/flow-discuss-design`, saving a resolution in `/flow-research-resolve`, or between `/flow-refactor-audit` phases)—e.g.:
   `/compact keep the key decisions, modified file paths, and failing tests, then do the next step`
4. **Avoid Manual Mid-Chat Model Switches (Route at Turn 1 or Fresh Chat)**: Switching models manually mid-conversation invalidates your prompt cache prefix and re-ingests the whole history at full cost. At the end of each run, `/flow-*` closing blocks dynamically pick **one** concrete next-chat model + thinking level from `plugins/flow-plan/skills/flow-plan/references/model-routing.md` (override with an optional `Model Lineup:` line in `GEMINI.md` for Claude/BYOK/Free tiers, or rewrite during cross-agent install).
5. **Keep `GEMINI.md` & `always_on` Rules Lean**: Store project screen/module lookup tables in `docs/PROJECT_MAP.md` (loaded on demand), keep `GEMINI.md` under ~120 lines, keep plugin `rules/AGENTS.md` to compact universal invariants, and place topic/stack rules in `rules/<topic>.md` with `trigger: model_decision` or `trigger: glob`.

### Plugin & MCP Hygiene Guide (Toggle Between Chats Only)
Toggling plugins or MCP servers *mid-chat* breaks prompt caching—adjust them **between** conversations under **Customizations → Installed** (or `config.json` / `agy plugin enable|disable`). Watch for **idle raw MCP tool-schema bloat**: leaving 4–5 unused MCP servers enabled can silently burn 10k–15k+ input tokens on every turn before any skill even runs; audit with `/context` and disable unused MCPs per workspace:

| Category | Installed Plugins | Guidance |
| :--- | :--- | :--- |
| **Core Always-On** | `flow-project-map`, `flow-discuss-design`, `flow-spec-check`, `flow-research-resolve`, `flow-refactor-audit`, `flow-security-audit`, `flow-plan`, `flow-debug`, `flow-qa` | Keep enabled **as a set** across projects (shared gate, Slice #0, and reliability-loop rules span plugins); `flow-discuss-design`, `flow-security-audit`, `flow-plan`, `flow-debug`, and `flow-qa` add zero always-on rules, and remaining `always_on` rules are trimmed to lean core invariants + 7 `model_decision` topic rules. |
| **Stack-Specific (Toggle Between Chats)** | `firebase`, `chrome-devtools-plugin`, `android-cli-plugin`, `flutter`, `modern-web-guidance-plugin`, `gemini-api` *(has MCP)*, `google-antigravity-sdk`, `gdrive` | Enable only when working on that stack (especially `gemini-api` with its MCP tool schema and `firebase` with its 2.5 KB always-on rule) to shrink per-turn prompt & tool overhead. |
| **On-Demand Specialty** | `deep-research`, `gemini-frontend-design`, `floorplan` | Low baseline cost (`SKILL.md` descriptions only, no always-on rules or MCPs); toggle off if you rarely use them. |

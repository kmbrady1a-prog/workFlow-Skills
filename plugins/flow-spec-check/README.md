# Flow Spec Check (`/flow-spec-check`)

An Antigravity plugin for **zero-history Goldfish spec stress-testing**, **spec-vs-code drift, Floor & Test-Quality checking**, and **high-stakes Doubt diff verification**—paired with an always-on global `AGENTS.md` rule and three on-demand `model_decision` topic rules (`test-quality.md`, `receiving-code-review.md`, `reliability-loop.md`).

## Operating Modes

| Mode | When to Use | What It Does | Output Artifact |
| :--- | :--- | :--- | :--- |
| **1. Goldfish Spec Stress-Test** | After `/flow-discuss-design` or before `/flow-plan` | Spawns 3 parallel zero-history read-only `research` subagents (Comprehension, Contrarian/YAGNI, Blind-Spot & TRIZ) with spec path only; synthesizes findings and offers clickable spec revisions | `spec_stress_test_report.md` |
| **2. Spec-vs-Code Drift & Floor Check** | After implementing features or before a milestone | Runs a mandatory **Map-vs-File-Tree Integrity Check** on `docs/PROJECT_MAP.md` (flagging ghost paths, case mismatches, and unmapped structural files as **Real Gaps**; notes absent maps cleanly), treats `[x]` checkboxes as unverified claims (recognizing `(automated checks + user visual confirmation)`), splits **Real Gaps** (`-> /flow-plan`) vs. **Intentional Evolution** (`-> living-spec sync`), and scans for Floor Guard, **Boundary-Rule Erosion** (disabled import/global rules or `ignorePatterns` tampering), & `"Name the Break"` test-quality violations | `spec_drift_report.md` |
| **3. High-Stakes Doubt Diff Check** | Before committing risky auth, migration, concurrency, or invariant changes | Extracts isolated `ARTIFACT + CONTRACT` (stripping author reasoning), runs an adversarial fresh-context Doubt reviewer biased to disprove claims, and verifies the Standing Definition of Done (including `"Name the Break"` test quality, zero Front-Door bypasses, and intact boundary rules) | `doubt_diff_report.md` |

## Always-On Rule & Topic Overlays (`rules/`)

- **Always-On (`rules/AGENTS.md`, `<= 10` lines, no YAML frontmatter)**:
  - **Execution Floor Guard, Evidence-Before-Done & Prove-It / Thin Slices**: Blocks unapproved suppressions (`@ts-ignore`, `eslint-disable`, `// ignore:`, `# noqa`), skipped/deleted tests, weakened assertions, empty `catch` blocks, production `TODO` stubs, and `--no-verify` / `FLOW_ALLOW_CHEAT=1` bypasses (paired with deterministic `scripts/check-cheat.sh` in `save-guard.sh`); requires observed CLI evidence and failing-test-first bug reproduction.
  - **Test Quality (`"Name the Break"`)**: Requires concrete regression intent and hand-derived expectations (pointing to `test-quality.md`).
  - **Technical Rigor & Clarify-First**: Bans performative agreement (*"You're absolutely right!"*), requires codebase verification (or explicit unverifiability), single-pass evidence-backed pushback + override respect, batched multi-item clarification before editing, and `receiving-code-review.md`.
- **On-Demand Topic Rules (`trigger: model_decision`)**:
  - `test-quality.md`: Defines `"Name the Break"`, 3 banned slop patterns (mirror assertions, SUT mock-only theater, brittle change-detectors), and 3 explicit Allowed Boundaries (external I/O fakes, round-trip/invariant/oracle tests, scoped characterization tests).
  - `receiving-code-review.md`: Defines the 5-point codebase check, YAGNI grep check, disagree-and-commit override, batched clarification, and `blocking -> simple -> complex` execution order.

## Repository Structure

```text
flow-spec-check/
├── plugin.json                                     # Antigravity plugin manifest
├── README.md                                       # Plugin overview & mode summary
├── assets/logo.svg                                 # Plugin icon
├── rules/
│   ├── AGENTS.md                                   # Always-on Floor Guard, Test Quality & Technical Rigor (<= 10 lines)
│   ├── test-quality.md                             # model_decision rule: "Name the Break" & Allowed Boundaries
│   ├── receiving-code-review.md                    # model_decision rule: codebase check, YAGNI grep & clarify-first
│   └── reliability-loop.md                         # model_decision rule: save guard, cheat scan, snapshots & safety recipes
└── skills/
    └── flow-spec-check/
        ├── SKILL.md                                # 3-mode verification & review workflow
        └── references/
            ├── goldfish-lenses.md                  # Adapted Goldfish, Doubt, Floor & Test-Quality rubrics
            └── report-templates.md                 # Templates for stress-test, drift, and doubt diff reports
```

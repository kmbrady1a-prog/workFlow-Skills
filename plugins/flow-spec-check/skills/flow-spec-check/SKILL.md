---
name: flow-spec-check
description: >-
  Use when stress-testing a draft requirements spec before coding, auditing
  implementation against specs for drift or quality shortcuts, or vetting a
  high-stakes diff (/flow-spec-check)
---

# Flow Spec Check (`/flow-spec-check`)

Catch spec blind spots before coding, detect spec-to-code drift and quality-floor erosion during or after implementation, and subject high-stakes diffs to fresh-context adversarial scrutiny.

---

## Mandatory Guardrails (Non-Negotiable)

1. **Read-Only Assessment Default**: During assessment in Modes 1, 2, and 3, NEVER create, edit, or delete application source code, tests, config, or specs. Write **only** report artifacts inside `<appDataDir>/brain/<conversation-id>/` (plus `docs/FLOW_STATUS.md` on Mode 2 completion).
2. **Explicit Approval for Spec Revisions**: Only edit `docs/specs/*-requirements.md` in Mode 1 or Mode 2 after presenting the report and receiving explicit user selection via `ask_question`. Code fixes are never applied directly—hand them off to `/flow-plan` (or `/plan` for ad-hoc non-feature housekeeping).
3. **Traceability Preservation (`SPEC-REQ-08`)**: Whenever revising a spec file, NEVER renumber existing `REQ-*` or `NFR-*` IDs. Keep modified IDs in place, assign added items the next sequential unused ID, strike through removed items with a deprecation note, preserve unresolved items in the spec's *Open Questions / Unconfirmed Assumptions / Pending Research* section (when present, regardless of section number), and append to its *Revision History* section.
4. **Zero-History Isolation**: Never leak parent conversation reasoning, author justifications, or leading "is this good?" questions into Goldfish (Mode 1) or Doubt (Mode 3) subagent prompts.
5. **Install Check**: Confirm the 4 always-on suite rules (*Project Map*, *Plan Gate*, *Floor Guard*, *Front Doors*) are loaded in your instructions and referenced conditional topic rules exist; if any are missing, pause, warn of a partial `SKILL.md`-only install, and offer full setup via https://kmbrady1a-prog.github.io/workFlow-Skills/install.html.

---

## Step 0: Low-Token Workspace Discovery & Mode Routing

1. **Check Workspace Precondition**: Verify an active workspace exists in `<user_information>`. If none is open, ask the user to open a workspace first.
2. **Consult `docs/PROJECT_MAP.md` First**: Read `GEMINI.md` and `docs/PROJECT_MAP.md` (if present) before listing directories or running broad searches, to locate mapped specs, screens (`SCR-xxx`), shared Front-Door modules, and tests in 1 hop.
3. **Locate Inputs**:
   - Find `docs/specs/*-requirements.md` (or target spec path named by the user).
   - Inspect `git status --short` and recent `git diff` / `git log -n 5 --oneline` when assessing code or diffs.
4. **Select Mode** (auto-detect from the user's request; if ambiguous, call `ask_question` with these 3 options):
   - **Mode 1 — Goldfish Spec Stress-Test**: Stress-test a spec with 3 parallel zero-history `research` subagents before `/flow-plan`.
   - **Mode 2 — Spec-vs-Code Drift & Floor Check**: Verify every active `REQ-*`/`NFR-*` Acceptance Criterion against real code/tests and scan for Execution Floor violations.
   - **Mode 3 — High-Stakes Doubt Diff Check**: Subject a targeted diff, risky change, or correctness claim to fresh-context adversarial disproof + Standing Definition of Done verification (standalone report, or embedded for `/flow-plan` / `/flow-debug` risk-zone diffs).

---

## Mode 1: Goldfish Spec Stress-Test

1. **Select Target Spec**: Confirm the target `docs/specs/<slug>-requirements.md` path (if multiple specs exist and none was named, ask via `ask_question`).
2. **Read Reference Rubrics**: Read [goldfish-lenses.md](references/goldfish-lenses.md) and [report-templates.md](references/report-templates.md).
3. **Spawn 3 Parallel Zero-History `research` Subagents**:
   - Invoke 3 `research` subagents in parallel with an explicit zero-history mandate (*"Evaluate strictly from the target spec text. You have zero parent conversation history and zero author assumptions. Do NOT validate or flatter."*):
     - **Goldfish A (Comprehension & Self-Containment Reader)** (`Model: "flash"` — fast-tier literal reader, unless the user requests all-frontier): receives **only** the target spec file path (no codebase search) and the path/lines for Goldfish A in `references/goldfish-lenses.md`.
     - **Goldfish B (Contrarian / YAGNI & Alternatives Critic)** (`Model: "inherit"` — deep architectural reasoning): receives the target spec file path, the path/lines for Goldfish B in `references/goldfish-lenses.md`, plus read-only code/module search segmented exclusively to implementation files and shared Front-Door modules (**explicitly excluding `docs/specs/*`, `README.md`, and rationale logs**) to catch reuse opportunities without leaking author bias.
     - **Goldfish C (Blind-Spot, UX-State & Contradiction/TRIZ Critic)** (`Model: "inherit"` — deep edge-case & contradiction reasoning): receives **only** the target spec file path (no codebase search) and the path/lines for Goldfish C in `references/goldfish-lenses.md`.
   - Pass each subagent **only its `StartLine`–`EndLine`/heading in `references/goldfish-lenses.md`** (no copy-pasted rubric text).
4. **Handle Partial & Total Failures Gracefully**: Wait for all 3 subagents. If 1–2 fail/time out, never fabricate findings—synthesize completed lenses and list missing ones under **Skipped / Incomplete Lenses**. If all 3 fail, halt and report.
5. **Synthesize Report Artifact**:
   - Write `<appDataDir>/brain/<conversation-id>/spec_stress_test_report.md` (`UserFacing: true`, `RequestFeedback: false`) using Mode 1 in [report-templates.md](references/report-templates.md) (**Paraphrase Check**, **Must Fix**, **Worth Considering**, **Intentional Trade-Offs**, **Skipped / Incomplete Lenses**); cite exact headings/lines and propose plain-English edits.
6. **Interactive Revision Gate**:
   - Call `ask_question` offering clickable choices:
     - `(Recommended) Apply all Must Fix revisions to the spec`
     - `Choose specific Must Fix / Worth Considering items to apply`
     - `Dismiss — keep report only (no spec changes)`
     - `More to discuss` *(per `flow-research-resolve/rules/AGENTS.md` pause)*
   - If the user chooses to apply revisions, edit `docs/specs/<slug>-requirements.md` cleanly following **Guardrail 3 (Traceability Preservation)** and update its *Revision History* section.

---

## Mode 2: Spec-vs-Code Drift & Floor Check

1. **Read Templates & Rubrics**: Read [goldfish-lenses.md](references/goldfish-lenses.md) (Floor Guard checklist) and [report-templates.md](references/report-templates.md).
2. **Route via `docs/PROJECT_MAP.md` & Run Mechanical Map Check**:
   - Open the target `docs/specs/<slug>-requirements.md` (or active milestone specs); if `docs/PROJECT_MAP.md` is absent, log `Missing PROJECT_MAP.md` and proceed via targeted search.
   - When `docs/PROJECT_MAP.md` exists, run its mechanical map check (`plugins/flow-project-map/skills/flow-project-map/references/mechanical-checks.md`) and **quote actual output**, logging failures under **Real Gaps** (hand-check only if none exists). Jump to screens (`SCR-xxx`), Front Doors, and tests.
3. **Verify Every Active `REQ-*` & `NFR-*` Acceptance Criterion & Split Discrepancies (`SPEC-REQ-09`)**:
   - **Treat `[x]` Checkboxes as Unverified Claims**: Verify real code/tests before confirming `[x]` (recognizing `(automated checks + user visual confirmation)` once automated checks pass).
   - Classify each criterion with verified `file:line` citations as **`Implemented`**, **`Partial`**, **`Missing`**, **`Diverged`**, or **`Built But Unspecified`** per [report-templates.md](references/report-templates.md).
   - Group into **Real Gaps to Fix** (missed/broken REQs or Floor violations -> `/flow-plan` or `/flow-debug`) vs. **Intentional Evolution** (accepted live tweaks -> living-spec sync + verified `[x]` preserving immutable IDs per Guardrail 3).
4. **Run Execution Floor Guard & Boundary Erosion Scan**:
   - Follow `reliability-loop.md` § Cheat scan on `git diff` (or target modules), plus boundary-rule erosion and `"Name the Break"` test quality per [goldfish-lenses.md](references/goldfish-lenses.md) and `test-quality.md`.
   - Run fast read-only lint/boundary/test checks (`N/A` if unconfigured) and record observed output.
5. **Write Drift Report & Offer Next Steps**:
   - Write `<appDataDir>/brain/<conversation-id>/spec_drift_report.md` (`UserFacing: true`, `RequestFeedback: false`).
   - **Readiness Stamp (Mode 2)**: Follow `plugins/flow-project-map/skills/flow-project-map/references/readiness-stamp.md` to record `SPEC` in `docs/FLOW_STATUS.md` (`0` Missing/Broken active `REQ-*` & `0` Floor violations -> `openBlockers = 0`; else `Failed`).
   - Call `ask_question` with clickable next steps:
     - `(Recommended) Hand Real Gaps & Floor violations to /flow-plan (or /flow-debug)`
     - `Sync Intentional Evolution to living spec & update verified [x] checkboxes (immutable IDs)`
     - `Keep report only (no changes)`
     - `More to discuss` *(per `flow-research-resolve/rules/AGENTS.md` pause)*

---

## Mode 3: High-Stakes Doubt Diff Check

1. **Read Rubrics & Templates**: Read [goldfish-lenses.md](references/goldfish-lenses.md) (Mode 3 Embedded Form, Doubt Diff Reviewer & Standing DoD) and [report-templates.md](references/report-templates.md).
2. **Extract `ARTIFACT` + `CONTRACT` (Strip Reasoning)**:
   - Assemble **`ARTIFACT`** (exact diff—vs `refs/flow/before/<id>` when embedded—plus callers/guards/tests; decompose if `> ~400–500` lines), **`CONTRACT`** (`REQ-*`/`NFR-*` or cycle invariants), and when embedded by `/flow-plan` or `/flow-debug` for `reliability-loop.md` § Risk zones, the matching `/flow-security-audit` attacker checklist (`universal-redteam-lenses.md` + stack overlays). Strip parent reasoning and `CLAIM` assertions.
3. **Invoke Fresh-Context Adversarial Doubt Reviewer**:
   - Spawn a read-only `research` subagent on `Model: "inherit"` (or stronger tier—never weaker) using the Adversarial Doubt Prompt in [goldfish-lenses.md](references/goldfish-lenses.md), passing **only** `ARTIFACT` + `CONTRACT` (+ `ATTACKER_CHECKLIST` when embedded). If it fails or times out, record the coverage gap and halt instead of clearing.
4. **Reconcile Findings & Run Standing Definition of Done**:
   - Re-read actual code against every finding and classify in strict order (`Contract Misread` -> `Valid + Actionable` -> `Valid Trade-Off` -> `Noise` per [goldfish-lenses.md](references/goldfish-lenses.md)).
   - Verify Standing DoD + `reliability-loop.md` § Cheat scan items (`<= 3` review cycles per unit; escalate unresolved findings).
5. **Return Embedded Findings OR Write Doubt Diff Report**:
   - **Embedded (`/flow-plan` / `/flow-debug` risk zone)**: Return reconciled findings to the caller for its existing close-out summary & card (do **not** pop a separate card or write a standalone report).
   - **Standalone**: Write `<appDataDir>/brain/<conversation-id>/doubt_diff_report.md` (`UserFacing: true`, `RequestFeedback: false`) with verdict and `ask_question` if `Valid + Actionable` or DoD/Floor failures remain:
     - `Hand fixes to /flow-plan`
     - `Accept trade-offs & keep report`
     - `More to discuss` *(per `flow-research-resolve/rules/AGENTS.md` pause)*

---

## End-of-Run `Next Steps` & Session Hygiene (`PLAN-REQ-08`)

End every completed run with this concise 2–3 line block:
- **Next Steps**: *Mode 1* -> run **`/flow-plan`** (or `/flow-security-audit` Mode 1 for auth/API specs); *Mode 2* -> run **`/flow-plan`** / **`/flow-debug`** for Real Gaps or **`/flow-qa`** if clean; *Mode 3* -> apply fixes via **`/flow-plan`** or proceed to ship.
- **Session Hygiene**: *Stay warm on the current model if applying spec revisions right here, or `/compact keep <report/spec decisions>` / fresh chat (`@docs/specs/<slug>-requirements.md`): evaluate the next step's findings/Risk Zones via `plugins/flow-plan/skills/flow-plan/references/model-routing.md` and emit **one** concrete next-chat model + thinking-level pick with a 1-line reason (never switch models mid-chat).*

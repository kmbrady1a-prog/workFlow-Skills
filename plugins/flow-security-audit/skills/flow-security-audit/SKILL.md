---
name: flow-security-audit
description: >-
  Use when threat-modeling a sensitive design before coding, security-reviewing
  auth, APIs, rules, or payments, or running a pre-launch security audit
  (/flow-security-audit)
---

# Flow Security Audit (`/flow-security-audit`)

Run an attacker-mindset threat model or red-team audit (OWASP Top 10:2025 + user-system protection) across designs, flows, or codebases—exposing app, endpoint, supply-chain, and wallet-drain flaws.

---

## Mandatory Safeguards (Non-Negotiable)

1. **Read-Only Assessment (Steps 0–2)**: NEVER create, edit, or delete code, configs, scripts, `.env*`, CI, or security rules before scope selection/remediation approval—write only `<appDataDir>/brain/<conversation-id>/security_audit_report.md` (and `docs/security-history.md` / `docs/FLOW_STATUS.md` on qualifying Mode 2–3 completion).
2. **Strict Local-Only Safety Boundary**: NEVER scan, fuzz, probe, or attack live production, staging, or external third-party hosts. Active checks run strictly against local source, `localhost`, and local emulators. Never bypass CAPTCHAs, auth gates, or environment boundaries.
3. **Mandatory Specialist Delegation**: Apply `firebase-security-rules-auditor` when `firestore.rules` or `storage.rules` exist. During remediation, **strictly delegate** any `firestore.rules` changes to `firestore-rules-author` (stop and report blocked rules changes if unavailable).
4. **Evidence & Honesty**: Every `SEC-xxx` MUST cite verified `file:///...#Lxx-Lyy` evidence, classify honestly (`Exploitable Defect` | `Probable Risk` | `Hardening Opportunity`), rate **Severity (`Critical`/`High`/`Medium`/`Low`/`Info`)**, **Likelihood (`High`/`Medium`/`Low`)**, and **Effort (`S`/`M`/`L`)**, and **redact** secrets. Record failed/timed-out/skipped lenses or scans under *Skipped / Incomplete Lenses & Coverage Gaps*.
5. **Decision Memory (`docs/security-history.md`)**: Read if present; respect accepted/deferred risks (rationale + review date) under *Previously Accepted / Deferred Risks* unless newly worsened, expanded, or past review date.
6. **Install Check**: Confirm the 4 always-on suite rules (*Project Map*, *Plan Gate*, *Floor Guard*, *Front Doors*) are loaded in your instructions and referenced conditional topic rules exist; if any are missing, pause, warn of a partial `SKILL.md`-only install, and offer full setup via https://kmbrady1a-prog.github.io/workFlow-Skills/install.html.

---

## Step 0: Workspace, Registry, Stack & Mode Discovery

1. **Routing & History**: Check `docs/PROJECT_MAP.md` (`SCR-xxx`, Front Doors, functions, specs), `GEMINI.md`, and `<workspace>/docs/security-history.md` (if present).
2. **Detect Stack & Load Conditional Overlays**: Inspect manifests (`package.json`, `firebase.json`, `firestore.rules`, `storage.rules`, `pubspec.yaml`, `android/`, `src-tauri/`, active `windows/`/`macos/`/`linux/`, `pyproject.toml`, `requirements.txt`, `go.mod`, `Cargo.toml`, `*.csproj`, `supabase/`, `prisma/`, `dataconnect/`, `.github/workflows/`, `.mcp.json`, `plugin.json`). Always read [universal-redteam-lenses.md](references/universal-redteam-lenses.md), then load **only** matching Layer 2 overlays: **Web/Firebase** → [web-firebase-security-overlay.md](references/web-firebase-security-overlay.md) (+ `firebase-security-rules-auditor`); **Android/Flutter** → [android-flutter-security-overlay.md](references/android-flutter-security-overlay.md); **Desktop/CLI/System** (shipped Electron/Tauri/desktop UI, published CLI `"bin"`/`[project.scripts]`/`cmd/`/`[[bin]]`, `localhost` daemons, C/C++/`unsafe` Rust/FFI, MCP/IDE plugins—not repo dev hooks or unused scaffolds) → [desktop-cli-system-security-overlay.md](references/desktop-cli-system-security-overlay.md).
3. **Determine Audit Mode** (from prompt, or `ask_question` if ambiguous; Turn-1 tip: suggest High effort/Orchestrator on lighter tiers, never mid-chat):
   - **Mode 1 — Design Threat Model (Pre-Code)**: Reviews `docs/specs/<slug>-requirements.md` or design doc for assets, trust boundaries, STRIDE abuse cases, and `NFR-*` controls.
   - **Mode 2 — Targeted Red-Team Check**: Attacker review of a specific auth flow, endpoint/Function, webhook, payment path, upload/export, AI feature, or recent Git diff.
   - **Mode 3 — Full Pre-Launch Red-Team Audit**: **3 parallel zero-history read-only `research` subagents** + stack overlays + local automated checks.

---

## Step 1: Execute Selected Mode (Read-Only)

### Mode 1 — Design Threat Model (Pre-Code)
Read target spec/design doc; map **Assets**, **Entry Points & Trust Boundaries**, and **STRIDE & Abuse Cases** via [universal-redteam-lenses.md](references/universal-redteam-lenses.md) + detected overlays (flagging 5–10+ yr HNDL data horizons and non-agile custom crypto/E2E vaults/update signing lacking versioned envelopes); produce `SEC-xxx` design findings, `NFR-*` controls, and abuse-case tests.

### Mode 2 — Targeted Red-Team Check
Trace target files/endpoints/rules/`git diff` callers and sinks; apply [universal-redteam-lenses.md](references/universal-redteam-lenses.md) + active overlay (flagging client/UI imports bypassing Security Front Doors and recommending mechanical boundary checks); run applicable local-only checks.

### Mode 3 — Full Pre-Launch Red-Team Audit
1. **Spawn Parallel Zero-History Read-Only `research` Subagents**: Strip prior reassurance; pass **only each subagent's `StartLine`–`EndLine` (or section heading)** in [universal-redteam-lenses.md](references/universal-redteam-lenses.md) + matching Layer 2 overlay slice(s) to read directly via `read_file` (do not copy-paste rubric prose into subagent prompts), workspace/package path, and instructions to *disprove* safety with `file:line` evidence (on monorepos or `> ~40k` LOC repos, shard subagents per package/subsystem or suggest `/swarm`). Log failures/timeouts in *Skipped / Incomplete Lenses & Coverage Gaps* (halt if all subagents fail and no local scan ran):
   - **Red-Team 1** (`Model: "inherit"`): Auth, access control, CSRF/session, Admin bypass & fail-closed logic (`universal-redteam-lenses.md` § Red-Team 1 + Front-Door boundary checks).
   - **Red-Team 2** (`Model: "inherit"`): Injection/`--` args, deserialization/mass assignment, SSRF/XXE/zip-bombs, uploads & AI/API safety (`universal-redteam-lenses.md` § Red-Team 2).
   - **Red-Team 3** (`Model: "flash"` default; elevate to `"inherit"` on custom crypto, untrusted-input CI `pull_request_target`/`run:` workflows, auto-updaters, or active Desktop/CLI/System surfaces, or `all-frontier`): Secrets, crypto/CSPRNG, supply chain/CI/hooks, audit logging & wallet-drain/resilience (`universal-redteam-lenses.md` § Red-Team 3).
2. **Run Safe Local-Only Automated Checks** (*Local Automated Scan Recipes* in [security-report-template.md](references/security-report-template.md)): read-only lockfile CVE + **outdated-package & licence check** (full Mode 3 ONLY—never in Modes 1–2, embedded reviews, or Pit-Stop; never auto-upgrade majors or run `npm audit fix --force`), redacted secret/Git-history & CI/hook scan, and `localhost` emulator rules tests if configured (else *Skipped*).

---

## Step 2: Plain-English `security_audit_report.md` & Scope Selection

1. Read [security-report-template.md](references/security-report-template.md) and write `<appDataDir>/brain/<conversation-id>/security_audit_report.md` (`UserFacing: true`, `RequestFeedback: false`):
   - Translate every flaw into plain-English real-world impact (*account takeover, cross-user data leak, local OS/workstation RCE, SMS/AI wallet drain, or malicious file execution*) + a concrete **Negative Verification Test**.
2. Call `ask_question` by mode (*`More to discuss`* follows `plugins/flow-research-resolve/rules/AGENTS.md` pause, then returns here or exits):
   - **Mode 1 (Pre-Code Design Threat Model)**:
     - `Update target spec (docs/specs/<slug>-requirements.md) with recommended NFR-* security controls`
     - `Report Only + Record Accepted Risks in docs/security-history.md`
     - `More to discuss`
   - **Modes 2 & 3**:
     - `(Recommended) Plan Critical & High Fixes + Negative Exploit Tests`
     - `Plan Full Hardening (All Findings + Defense-in-Depth)`
     - `Report Only + Record Accepted Risks in docs/security-history.md`
     - `More to discuss`

---

## Step 3: Spec Update (Mode 1) or Remediation Plan, Git Tag & Negative Tests (Modes 2–3)

- **If `Update target spec` (Mode 1)**: Non-destructively append agreed `NFR-*` controls and abuse-case criteria to `docs/specs/<slug>-requirements.md` preserving immutable IDs and Revision History (no Git tags or code exploit tests pre-code).
- **If `Report Only`**: Confirm accepted/deferred risks (rationale + review date), create/append `<workspace>/docs/security-history.md`, and make zero code edits.
- **If remediation (`Critical & High` or `Full Hardening` in Modes 2–3)**:
  1. **Mandatory Plan Approval Gate**: Follow `plugins/flow-research-resolve/rules/AGENTS.md` (4-Point Check, Present & Wait, `"More to discuss"` Pause, Read-Only Plan Mode): write `implementation_plan.md` with ordered fixes, `firestore-rules-author` delegation (when `firestore.rules` changes), and **Prove-It Negative Exploit Tests** per `SEC-xxx`, waiting for explicit `Approve`.
  2. **Post-Approval Git Restore Point**: **Only after** `Approve` and before edits, check Git status and create `git tag -a pre-security-YYYYMMDD -m "Restore point before flow-security-audit remediation"` (`-HHMM`/`-2` on collisions; warn/confirm if dirty or non-Git; never push unless asked; preserved alongside `reliability-loop.md` § Checkpoint recipe).
  3. **Firestore Rules Delegation**: Delegate any `firestore.rules` edits strictly to `firestore-rules-author` (halt and report blocked rules steps if unavailable).
  4. **Prove-It Negative Exploit Tests & Verification**: Write automated negative exploit tests asserting rejection (`401`/`403`/`permission-denied`/validation error). Run static analyzer, linter, baseline tests, and negative exploit tests, citing exact counts (halt and offer rollback to restore tag on regression).
  5. **Update `docs/security-history.md` & `docs/PROJECT_MAP.md`**: Log date, mode, `pre-security-YYYYMMDD`, resolved `SEC-xxx` + test paths, and accepted/deferred risks (rationale + review date); sync `docs/PROJECT_MAP.md` only on structural module changes.
  6. **Lessons Loop**: Follow `reliability-loop.md` § Lesson card (`"Save lesson?"` -> `docs/lessons.md`, plus add-rule tip on 2nd matching cause).
- **Readiness Stamp (Modes 2–3)**: Follow `plugins/flow-project-map/skills/flow-project-map/references/readiness-stamp.md` to stamp `SEC` in `docs/FLOW_STATUS.md` (`0` open Critical/High on clean full scope -> pass preserving `hasFullSecurityPass` across Mode 2; open Critical/High incl. `Report Only` -> `Failed`).
- **Next Steps & Session Hygiene (`PLAN-REQ-08`)**: End every completed run (`Update target spec`, `Report Only`, or remediation) with:
  - **Next Steps**: *Mode 1* -> run **`/flow-plan`**; *Modes 2–3* -> run **`/flow-qa`** (or **`/flow-project-map`** Health Check if modules moved); *Report Only* -> track deferred review dates in `docs/security-history.md`.
  - **Session Hygiene**: *Stay warm on the current model for direct follow-up hardening in the same files, or start `/flow-plan` / `/flow-qa` in a fresh chat (`@docs/security-history.md` or `@docs/specs/<slug>-requirements.md`): evaluate the next step via `plugins/flow-plan/skills/flow-plan/references/model-routing.md` and emit **one** concrete next-chat model + thinking-level pick with a 1-line reason (never switch models mid-chat).*

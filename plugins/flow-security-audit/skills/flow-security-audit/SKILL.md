---
name: flow-security-audit
description: >-
  Use when threat-modeling a sensitive design before coding, security-reviewing
  auth, APIs, rules, or payments, or running a pre-launch security audit
  (/flow-security-audit)
---

# Flow Security Audit (`/flow-security-audit`)

Run an attacker-mindset threat model or red-team security audit across designs, targeted flows, or entire codebases—exposing exploitable trust-boundary failures, injection vectors, leaked secrets, and billing/wallet-drain risks before shipping.

---

## Mandatory Safeguards (Non-Negotiable)

1. **Read-Only Assessment (Steps 0–2)**: NEVER create, edit, or delete code, configs, scripts, `.env*`, CI, or security rules before scope selection/remediation approval—write only `<appDataDir>/brain/<conversation-id>/security_audit_report.md` (and `docs/security-history.md` / `docs/FLOW_STATUS.md` on qualifying Mode 2–3 completion).
2. **Strict Local-Only Safety Boundary**: NEVER scan, fuzz, probe, or attack live production, staging, or external third-party hosts. Active checks run strictly against local source, `localhost`, and local emulators. Never bypass CAPTCHAs, auth gates, or environment boundaries.
3. **Mandatory Specialist Delegation**: Apply `firebase-security-rules-auditor` when `firestore.rules` or `storage.rules` exist. During remediation, **strictly delegate** any `firestore.rules` changes to `firestore-rules-author` (stop and report blocked rules changes if unavailable).
4. **Evidence & Honesty**: Every `SEC-xxx` MUST cite verified `file:///...#Lxx-Lyy` evidence, classify honestly (`Exploitable Defect` | `Probable Risk` | `Hardening Opportunity`), rate **Severity (`Critical`/`High`/`Medium`/`Low`/`Info`)**, **Likelihood (`High`/`Medium`/`Low`)**, and **Effort (`S`/`M`/`L`)**, and **redact** secrets. Record failed/timed-out/skipped lenses or scans under *Skipped / Incomplete Lenses & Coverage Gaps*.
5. **Decision Memory (`docs/security-history.md`)**: Read if present; respect accepted/deferred risks (rationale + review date) under *Previously Accepted / Deferred Risks* unless newly worsened, expanded, or past review date.

---

## Step 0: Workspace, Registry, Stack & Mode Discovery

1. **Routing & History**: Check `docs/PROJECT_MAP.md` (`SCR-xxx`, Front Doors, functions, specs), `GEMINI.md`, and `<workspace>/docs/security-history.md` (if present).
2. **Detect Stack & Load Overlays**: Inspect manifests (`package.json`, `firebase.json`, `firestore.rules`, `storage.rules`, `pubspec.yaml`, `android/`, `pyproject.toml`, `requirements.txt`, `go.mod`, `Cargo.toml`, `*.csproj`, `supabase/`, `prisma/`, `dataconnect/`). Always read [universal-redteam-lenses.md](references/universal-redteam-lenses.md) first, then auto-load **Web/React/JS/TS/Firebase** → [web-firebase-security-overlay.md](references/web-firebase-security-overlay.md) (+ `firebase-security-rules-auditor`) and **Android/Flutter/Dart/SQLite** → [android-flutter-security-overlay.md](references/android-flutter-security-overlay.md).
3. **Determine Audit Mode** (from prompt, or `ask_question` if ambiguous; Turn-1 tip: suggest High effort/Orchestrator on lighter tiers, never mid-chat):
   - **Mode 1 — Design Threat Model (Pre-Code)**: Reviews `docs/specs/<slug>-requirements.md` or design doc for assets, trust boundaries, STRIDE abuse cases, and `NFR-*` controls.
   - **Mode 2 — Targeted Red-Team Check**: Attacker review of a specific auth flow, endpoint/Function, webhook, payment path, upload/export, AI feature, or recent Git diff.
   - **Mode 3 — Full Pre-Launch Red-Team Audit**: **3 parallel zero-history read-only `research` subagents** + stack overlays + local automated checks.

---

## Step 1: Execute Selected Mode (Read-Only)

### Mode 1 — Design Threat Model (Pre-Code)
Read target spec/design doc; map **Assets**, **Entry Points & Trust Boundaries**, and **STRIDE & Abuse Cases** via [universal-redteam-lenses.md](references/universal-redteam-lenses.md) + detected overlays; produce `SEC-xxx` design findings, `NFR-*` controls, and abuse-case tests.

### Mode 2 — Targeted Red-Team Check
Trace target files/endpoints/rules/`git diff` callers and sinks; apply [universal-redteam-lenses.md](references/universal-redteam-lenses.md) + active overlay (flagging client/UI imports bypassing Security Front Doors and recommending mechanical boundary checks); run applicable local-only checks.

### Mode 3 — Full Pre-Launch Red-Team Audit
1. **Spawn 3 Parallel Zero-History Read-Only `research` Subagents**: Strip prior reassurance; pass **only each subagent's section** from [universal-redteam-lenses.md](references/universal-redteam-lenses.md), matching Layer 2 overlay slice, workspace path, and instructions to *disprove* safety with `file:line` evidence. Log any failure/timeout in *Skipped / Incomplete Lenses & Coverage Gaps* (halt if all 3 fail and no local scan ran):
   - **Red-Team 1** (`Model: "inherit"`): Auth, access control, Admin bypass & business-logic abuse (`universal-redteam-lenses.md` § Red-Team 1 + Security Front-Door boundary checks).
   - **Red-Team 2** (`Model: "inherit"`): Injection, input boundaries, SSRF, uploads & AI/API safety (`universal-redteam-lenses.md` § Red-Team 2).
   - **Red-Team 3** (`Model: "flash"`, unless all-frontier requested): Secrets, supply chain & wallet-drain/DoS (`universal-redteam-lenses.md` § Red-Team 3).
2. **Run Safe Local-Only Automated Checks** (follow *Local Automated Scan Recipes* in [security-report-template.md](references/security-report-template.md)): read-only lockfile CVE + **outdated-package & licence check** (full Mode 3 ONLY—never in Modes 1–2, embedded close-out reviews, or Pit-Stop; never auto-upgrade major versions or run `npm audit fix --force`), local secret/Git-history scan (always redact), and `localhost` emulator rules tests if configured (else *Skipped*).

---

## Step 2: Plain-English `security_audit_report.md` & Scope Selection

1. Read [security-report-template.md](references/security-report-template.md) and write `<appDataDir>/brain/<conversation-id>/security_audit_report.md` (`UserFacing: true`, `RequestFeedback: false`).
   - Translate every technical flaw into plain-English real-world impact (*account takeover, cross-user data leak, unauthorized admin action, SMS/AI wallet drain, or malicious file execution*).
   - For every `SEC-xxx` finding, include a concrete **Negative Verification Test** describing how a test will attempt the exploit and prove it is blocked.
2. Call `ask_question` based on the active mode:
   - **Mode 1 (Pre-Code Design Threat Model)**:
     - `Update target spec (docs/specs/<slug>-requirements.md) with recommended NFR-* security controls`
     - `Report Only + Record Accepted Risks in docs/security-history.md`
     - `More to discuss` *(per `"More to discuss"` Pause in `plugins/flow-research-resolve/rules/AGENTS.md`, then return to this gate or exit)*
   - **Modes 2 & 3**:
     - `(Recommended) Plan Critical & High Fixes + Negative Exploit Tests`
     - `Plan Full Hardening (All Findings + Defense-in-Depth)`
     - `Report Only + Record Accepted Risks in docs/security-history.md`
     - `More to discuss` *(per `"More to discuss"` Pause in `plugins/flow-research-resolve/rules/AGENTS.md`, then return to scope selection or exit)*

---

## Step 3: Spec Update (Mode 1) or Remediation Plan, Git Tag & Negative Tests (Modes 2–3)

- **If the user chooses `Update target spec` (Mode 1)**:
  - Non-destructively append the agreed `NFR-*` security controls and abuse-case criteria to the target `docs/specs/<slug>-requirements.md` preserving immutable IDs and updating Revision History (no Git tags or code exploit tests when no codebase exists).
- **If the user chooses `Report Only`**:
  - Confirm which risks (if any) the user explicitly accepts/defers (with rationale and suggested review date), create or append `<workspace>/docs/security-history.md`, and make zero code edits.
- **If the user chooses remediation (`Critical & High` or `Full Hardening` in Modes 2–3)**:
  1. **Mandatory Plan Approval Gate**: Follow `plugins/flow-research-resolve/rules/AGENTS.md` (4-Point Check, Present & Wait gate, `"More to discuss"` Pause, Read-Only Plan Mode): write `implementation_plan.md` with ordered file-by-file fixes, `firestore-rules-author` delegation (if `firestore.rules` changes), and **Prove-It Negative Exploit Tests** per remediated `SEC-xxx` finding, then wait for explicit `Approve` before editing any workspace file.
  2. **Post-Approval Git Restore Point**: **Only after** `Approve` and before editing workspace files, check Git status and create `git tag -a pre-security-YYYYMMDD -m "Restore point before flow-security-audit remediation"` (`-HHMM`/`-2` on same-day collisions); warn/confirm first if dirty or non-Git, and never push unless asked. `pre-*` tags are preserved alongside `reliability-loop.md` § Checkpoint recipe.
  3. **Firestore Rules Delegation**: Delegate any `firestore.rules` creation or modification strictly to the `firestore-rules-author` subagent (or stop and report blocked rules changes if unavailable).
  4. **Prove-It Negative Exploit Tests & Verification**: Write automated negative exploit tests (unit, API/Cloud Function, or local Firestore Emulator rules tests) that simulate each attack vector and assert rejection (`401`/`403`/`permission-denied`/validation error). Run the full static analyzer, linter, positive regression suite, and negative exploit tests, reporting exact pass/fail counts; if remediation breaks baseline tests or fails verification, halt and offer user-confirmed rollback guidance to the restore tag.
  5. **Update `docs/security-history.md` & `docs/PROJECT_MAP.md`**: Record the audit date, mode, `pre-security-YYYYMMDD` tag, resolved `SEC-xxx` findings + negative test paths, and any explicitly accepted/deferred risks (with rationale and review date). Update `docs/PROJECT_MAP.md` only if structural files/modules were added, renamed, or moved.
  6. **Lessons Loop**: After fixing security vulnerabilities, follow `reliability-loop.md` § Lesson card (draft a 1-line lesson and show the `"Save lesson?"` card writing to `docs/lessons.md`, plus the add-rule tip on a 2nd matching cause).
- **Readiness Stamp (Modes 2–3)**: Follow `plugins/flow-project-map/skills/flow-project-map/references/readiness-ledger.md` to stamp `SEC` in `docs/FLOW_STATUS.md` (`0` open Critical/High on clean full scope -> pass preserving `hasFullSecurityPass` across Mode 2; open Critical/High incl. `Report Only` -> `Failed`).
- **Next Steps & Session Hygiene (`PLAN-REQ-08`)**: End every completed run (`Update target spec`, `Report Only`, or remediation) with:
  - **Next Steps**: *Mode 1* -> run **`/flow-plan`**; *Modes 2–3* -> run **`/flow-qa`** (or **`/flow-project-map`** Health Check if modules moved); *Report Only* -> track deferred review dates in `docs/security-history.md`.
  - **Session Hygiene**: *Tip: stay in this warm chat for direct follow-up hardening in the same files, or start `/flow-plan` / `/flow-qa` in a fresh chat referencing `@docs/security-history.md` (or `@docs/specs/<slug>-requirements.md`).*

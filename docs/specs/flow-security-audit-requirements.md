# Requirements Specification: `flow-security-audit` (`/flow-security-audit`)

## 1. Problem Statement, Goals & Non-Goals

### Problem Statement
Rapid AI-assisted development accelerates feature delivery, but security flaws frequently hide across two distinct threat surfaces:
1. **Application, API & Cloud Trust Boundaries ("Keep Attackers Out of the App")**: Missing per-resource authorization (IDOR), Cloud Functions or Admin SDK routes that bypass client Firestore rules, CSRF/session-fixation/JWT claim gaps, fail-open exception handlers (`OWASP A10:2025`) or half-applied multi-step transactions, weak cryptography/PRNGs (`A04:2025`), unsafe deserialization and ORM/API mass assignment (`A08:2025`), unverified webhooks, SSRF/XXE/decompression bombs, unsafe LLM output handling, missing security audit logging/alerting (`A09:2025`), leaked secrets in `.env*` or Git history, and unbounded endpoints vulnerable to billing/wallet-drain attacks.
2. **Endpoint, Workstation & User-System Boundaries ("Keep Attackers Off of a User's System")**: Unsandboxed desktop/hybrid shells (Electron/Tauri/WebView2 XSS-to-RCE and permissive IPC/`shell.openExternal`), local `localhost` daemons exposed to browser DNS-rebinding or cross-origin hijacking, CLI argument injection (`CWE-88`) and CWD/`PATH` binary hijacking (`CWE-426`/`427`), symlink/Windows hardlink/temp-file races, unsigned auto-updaters or Subresource Integrity (SRI) gaps, active upload execution (`.svg`/`.html`), and supply-chain or workspace/MCP execution hooks (`A03:2025`, `.vscode/tasks.json`, `.mcp.json`, `postinstall`, CI workflow injection).

General refactoring audits focus on structural health and maintainability, whereas teams also need a dedicated, token-disciplined, attacker-mindset security audit workflow that threat-models designs before coding, hunts exploitable app and user-system vulnerabilities across code and dependencies, and proves fixes with negative exploit tests—all without bloating always-on prompt tokens or probing live production infrastructure.

### Goals
- Provide a stack-agnostic, attacker-mindset security audit plugin triggered via `/flow-security-audit` covering pre-code threat modeling, targeted red-team checks, and full pre-launch red-team audits—upgraded in place (no competing second security skill) to preserve zero always-on token growth.
- Align universal lenses with **OWASP Top 10:2025** (`A01:2025`–`A10:2025` plus `X01:2025`–`X03:2025` from `OWASP/Top10`), OWASP Top 10 for LLM Applications 2025, and adversarial fresh-context review principles from `addyosmani/agent-skills` (MIT).
- Protect both the **application/backend perimeter** and the **user's/developer's local system** by pairing lean universal lenses with conditional, auto-detected Layer 2 overlays (`Web / Firebase`, `Android / Flutter`, and `Desktop / CLI / Local-System`).
- Enforce a strict local-only safety boundary and read-only assessment default before user-approved remediation.
- Track resolved findings and user-accepted/deferred risks in `<workspace>/docs/security-history.md`.

### Explicit Non-Goals / Deferred Scope
- **No External or Production Probing**: Never scan, fuzz, exploit, or send attack payloads to live production servers, staging URLs, or external third-party hosts.
- **No Unapproved Code Modifications During Assessment**: Steps 0–2 are strictly read-only; no workspace files are created or modified until the user selects a remediation plan or explicitly requests recording accepted risks in `docs/security-history.md`.
- **No Security-Control Bypassing**: Never bypass CAPTCHAs, authentication prompts, network boundaries, or access controls.

---

## 2. Architecture Context, Recommended Stack & Visual Flows

### Tech Stack & Platform Context
- **Target Platform(s)**: Native Antigravity plugin (`plugins/flow-security-audit/`) synced to Windows global plugins (`~/.gemini/config/plugins/flow-security-audit/`) via `scripts/sync-plugins.ps1`.
- **Stack / Integration Context**:
  - **Layer 1 (Universal Red-Team Lenses)**: Works on any language (`Dart`, `TypeScript/JavaScript`, `Python`, `C#`, `Kotlin`, `Go`, `Rust`, `C/C++`, etc.) and storage model (`SQL`, `NoSQL/Firestore`, `Local Files`, `Cloud APIs`, `AI/LLM`), aligned to OWASP Top 10:2025 (`A01`–`A10`, `X01`, `X03`) and OWASP LLM Top 10 2025.
  - **Layer 2 (Conditional Auto-Detected Stack Overlays — Zero Idle Cost When Absent)**:
    - **Web / Firebase / Firestore** (`package.json` web/server frameworks, `firebase.json`, `firestore.rules`, `storage.rules`)
    - **Android / Flutter / SQLite** (`pubspec.yaml`, `android/`)
    - **Desktop / CLI / Local-System & Agent Tooling** (shipped product/tooling surfaces—excluding repo-internal dev/hook scripts like `scripts/save-guard.sh` or unused framework scaffold folders: Electron `electron`, Tauri `src-tauri/`, active desktop targets `windows/`/`macos/`/`linux/`/WPF/WinForms/MAUI, published CLI entry points `"bin"`/`[project.scripts]`/`cmd/`/`[[bin]]`, shipped `localhost` HTTP/WebSocket daemons, native C/C++/Rust `unsafe`/FFI `X02:2025`, or MCP/IDE plugin manifests `.mcp.json`/`plugin.json`)
  - **Specialist Integration**: Reuses the `firebase-security-rules-auditor` skill checklist when Firestore/Storage rules exist and strictly delegates any `firestore.rules` creation or edits to the `firestore-rules-author` subagent.

### System / Workflow Diagrams

```mermaid
flowchart TD
    Start(["User invokes /flow-security-audit"]) --> Step0["Step 0: Inspect docs/PROJECT_MAP.md, GEMINI.md,\ndocs/security-history.md, manifests & overlays\n+ Route Mode (ask_question if ambiguous)"]
    Step0 --> Mode{"Selected Mode"}
    Mode -- "Mode 1: Design Threat Model" --> M1["Review docs/specs/<slug>-requirements.md:\nAssets, Entry Points, Trust Boundaries,\nSTRIDE Scenarios & Required NFR-* Controls"]
    Mode -- "Mode 2: Targeted Red-Team Check" --> M2["Attacker-Mindset Review of Specific\nAuth Flow, Endpoint/Function, Webhook,\nPayment Path, AI Feature, or Git Diff"]
    Mode -- "Mode 3: Full Pre-Launch Audit" --> M3["Spawn 3 Parallel Zero-History Research Subagents\n(Red-Team 1, 2, 3 + Auto-Detected Overlays)\n+ Local-Only Automated Checks (CVE, Secrets, Emulator)"]
    M1 --> M1Report["Step 2 (Mode 1): Write security_audit_report.md\n+ ask_question (Update target spec NFR-* | Report Only | More to discuss)"]
    M1Report --> M1Choice{"Mode 1 Choice"}
    M1Choice -- "More to discuss" --> PauseM1["Pause quietly with brief plain-chat prompt\n(no cards, zero edits); wait for user reply"] --> M1Report
    M1Choice -- "Report Only" --> HistoryOnly["Record accepted/deferred risks in\ndocs/security-history.md (Zero code edits)"]
    M1Choice -- "Update target spec NFR-*" --> UpdateSpec["Append recommended NFR-* security controls\nto docs/specs/<slug>-requirements.md (immutable IDs)"]

    M2 --> Step2["Step 2 (Modes 2-3): Write Plain-English security_audit_report.md\n+ ask_question Remediation Scope Selection"]
    M3 --> Step2
    Step2 --> Scope{"User Scope Choice"}
    Scope -- "More to discuss" --> Pause["Pause quietly with brief plain-chat prompt\n(no cards, zero edits/plan); wait for user reply"] --> Step2
    Scope -- "Report Only" --> HistoryOnly
    Scope -- "Critical/High or Full Hardening" --> Step3["Step 3: Plan Approval Gate (implementation_plan.md\n+ neutral ask_question: Approve / More to discuss)\n-> Post-approval tag pre-security-YYYYMMDD*\n-> Delegate firestore.rules to firestore-rules-author\n-> Apply Fixes + Prove-It Negative Exploit Tests\n-> Verify & Update docs/security-history.md"]
```

---

## 3. Functional Requirements

- **`SEC-REQ-01` — Plugin Identity, Manifest Hygiene & Visual Asset**
  - **Description**: Package the workflow as a native Antigravity plugin at `plugins/flow-security-audit/` following repository naming and manifest rules.
  - **Acceptance Criteria**:
    - `plugins/flow-security-audit/plugin.json` contains only allowed top-level keys (`name`, `displayName`, `version`, `description`, `logo`, `suggestedPrompts`), with `"name": "flow-security-audit"`, `"displayName": "Flow Security Audit"`, valid semantic `"version"` (`>= 0.1.0`; `"0.2.0"` for the OWASP 2025 + User-System upgrade), and `"logo": "assets/logo.svg"`.
    - `plugins/flow-security-audit/assets/logo.svg` is a 128x128 dark rounded-tile SVG (`>=10%` transparent margin around `[14..114]`) featuring a crimson/amber security shield and keyhole/radar motif.
    - `plugins/flow-security-audit/skills/flow-security-audit/SKILL.md` uses valid trigger-only YAML frontmatter (`name: flow-security-audit`, `description: Use when ... (/flow-security-audit)` `<= 280` chars).

- **`SEC-REQ-02` — Mode 1: Design Threat Model (Pre-Code)**
  - **Description**: Threat-model planned features or specifications before code is written.
  - **Acceptance Criteria**:
    - Inspects `docs/specs/<slug>-requirements.md` (or user-provided architecture/feature proposal) to enumerate valuable assets, entry points, and trust boundaries.
    - Applies STRIDE-guided attacker scenarios and abuse cases to surface design gaps early.
    - Outputs concrete, testable `NFR-*` security requirements and mitigation guidance in `security_audit_report.md`, and routes Mode 1 Step 2 choices strictly to updating the target spec (`docs/specs/<slug>-requirements.md`), `Report Only`, or `More to discuss` (never code fixes or Git tags when no codebase exists).

- **`SEC-REQ-03` — Mode 2: Targeted Red-Team Check**
  - **Description**: Perform a fast, focused attacker-mindset review of a high-risk area or recent change.
  - **Acceptance Criteria**:
    - Targets a user-specified auth flow, API endpoint/Cloud Function, webhook handler, payment/billing path, file upload/export, AI/LLM integration, or Git diff.
    - Evaluates the target against relevant sections of `universal-redteam-lenses.md` and applicable stack overlays without forcing a full-repo sweep.

- **`SEC-REQ-04` — Mode 3: Full Pre-Launch Red-Team Audit & Local Automated Checks**
  - **Description**: Execute an exhaustive codebase security sweep combining parallel zero-history adversarial reviewers and safe local-only automated checks, scaling cleanly across large repositories without adding a second security skill.
  - **Acceptance Criteria**:
    - Spawns 3 parallel zero-history read-only `research` subagents (each passed **only** its adversarial Red-Team lens slice, matching active Layer 2 stack overlay slice(s), and target workspace/package scope—stripped of prior conversation reassurance, author hypotheses, or "we already fixed auth" assumptions) mapped to:
      1. **Red-Team 1** (`Model: "inherit"`): Auth, Access Control, CSRF/Session & Fail-Closed Business-Logic Abuse (`OWASP A01`, `A06`, `A07`, `A10`: IDOR, privilege escalation, server/Admin SDK rule bypass, CSRF, session fixation/revocation, JWT `alg`/`aud`/`iss` validation, account enumeration, webhook signature forgery, replay/race/double-spend, and fail-open `catch` or partial-transaction corruption).
      2. **Red-Team 2** (`Model: "inherit"`): Injection, Parsers/Deserialization, Input Boundaries & AI/API Safety (`OWASP A01-SSRF`, `A02-XXE`, `A05`, `A08`, `X01`, `OWASP LLM 2025`: SQL/NoSQL/ORM/command & CLI argument injection `CWE-88`, XSS, SSRF, path/symlink traversal, unsafe deserialization `CWE-502`, prototype pollution & ORM/API mass assignment `CWE-915`, XXE/SVG & zip-bomb uncompressed caps `CWE-611`/`409`, unsafe uploads/CSV formula injection, clickjacking/`window.opener`, LLM prompt/output/agency safety, CORS/CSP/cookies).
      3. **Red-Team 3** (`Model: "flash"` default; auto-elevated to `"inherit"` when custom cryptography, untrusted-input CI workflows like `pull_request_target` / `${{ github.event.* }}` in `run:`, auto-updaters, or active Desktop/CLI/System product surfaces exist, or when `all-frontier` is requested): Secrets, Cryptography, Supply Chain, Logging/Alerting & Wallet-Drain / Resilience (`OWASP A03`, `A04`, `A08`, `A09`, `A10`, `X01`: hardcoded & Git-history secrets, client-exposed keys, weak PRNGs/broken ciphers/`no-store` caching, dependency CVEs, SRI/signature verification, CI workflow injection & IDE/MCP/`postinstall` poisoning, security audit logging + log-injection neutralization `CWE-778`/`117`, exception resource leaks `CWE-460`, and rate limits/quotas/App Check against SMS/AI/DB billing exhaustion).
    - For large multi-package monorepos or codebases `> ~40k` LOC, allows sharding Mode 3 zero-history subagents per package/subsystem (or suggesting `/swarm`) so reviewers inspect real files deeply rather than skimming.
    - Runs safe local-only automated checks where applicable: package-manager CVE audit against committed lockfiles (read-only, never forced upgrades), Mode 3-only outdated-package & licence check (`GPL`/`AGPL`/unknown), local CI/hook/lifecycle-script inspection (`.github/workflows/`, `.vscode/tasks.json`, `.mcp.json`, `postinstall`), secret/Git-history pattern scan (redacting raw secret values in reports), and local emulator negative security rules tests when configured locally.

- **`SEC-REQ-05` — Conditional Auto-Detected Stack Security Overlays**
  - **Description**: Combine universal red-team checks with deep platform-specific overlays loaded strictly on demand when workspace manifests match.
  - **Acceptance Criteria**:
    - Always loads `references/universal-redteam-lenses.md`.
    - Automatically loads `references/web-firebase-security-overlay.md` whenever web/Node/Firebase manifests (`package.json`, `firebase.json`, `firestore.rules`, or `storage.rules`) are detected.
    - Automatically loads `references/android-flutter-security-overlay.md` whenever `pubspec.yaml` or `android/` is detected.
    - Automatically loads `references/desktop-cli-system-security-overlay.md` **only** when shipped desktop, CLI, local-daemon, native/FFI, or agent-plugin product surfaces are detected (Electron `electron`, `src-tauri/`, active desktop targets `windows/`/`macos/`/`linux/` or WPF/WinForms/MAUI `*.csproj`, published CLI entry points `"bin"`/`[project.scripts]`/`cmd/`/`[[bin]]`, shipped `localhost` HTTP/WebSocket daemons, C/C++/Rust `unsafe`/FFI bridges, or MCP/IDE plugin manifests `.mcp.json`/`plugin.json`—explicitly excluding repo-internal dev/hook scripts such as `scripts/save-guard.sh` or unused scaffold folders so pure web/mobile repos pay `0` overlay tokens).

- **`SEC-REQ-06` — Firebase Rules Auditor & `firestore-rules-author` Delegation**
  - **Description**: Enforce specialist hygiene and subagent boundaries for Firebase security rules.
  - **Acceptance Criteria**:
    - Consults the `firebase-security-rules-auditor` skill/checklist when `firestore.rules` or Cloud Storage rules exist in the workspace.
    - Strictly delegates any creation or modification of `firestore.rules` during remediation to the `firestore-rules-author` subagent—never editing `firestore.rules` directly in the main agent. If `firestore-rules-author` is unavailable in the environment, stops and reports the blocked `firestore.rules` steps rather than editing rules directly.

- **`SEC-REQ-07` — Plain-English `security_audit_report.md` & Scope Selection**
  - **Description**: Present clear, actionable, evidence-backed findings before proposing code edits.
  - **Acceptance Criteria**:
    - Writes `<appDataDir>/brain/<conversation-id>/security_audit_report.md` using `references/security-report-template.md` (`UserFacing: true`, `RequestFeedback: false`).
    - Includes Executive Risk Summary, Attack-Surface Map, Prioritized Findings Matrix (`SEC-001`+), Detailed Evidence & Exploit Cards (Attack Scenario, Real-World Impact, verified `file:line`, Severity, Likelihood, Effort, Fix, Negative Verification Test), Automated Local Scan Results, Skipped/Incomplete Lenses, and Previously Accepted Risks.
    - In **Modes 2 & 3**, calls `ask_question` offering: `(Recommended) Plan Critical & High Fixes + Negative Exploit Tests`, `Plan Full Hardening`, `Report Only + Record Accepted Risks in docs/security-history.md`, or **`More to discuss`** (which emits a brief plain-chat prompt with no `ask_question` cards and zero edits/plan drafting, waits for the user's free-text reply, discusses freely, and returns to scope selection or exits cleanly). In **Mode 1 (Pre-Code Threat Model)**, calls `ask_question` offering **Update target spec (`docs/specs/<slug>-requirements.md`) with recommended `NFR-*` security controls**, `Report Only`, or **`More to discuss`**.
    - If all 3 Mode 3 subagents fail/time out and no automated local scan ran, halts and reports the coverage failure instead of offering remediation plan choices on an empty report.

- **`SEC-REQ-08` — Approved Remediation Plan, Git Restore Tag, Negative Exploit Tests & History Sync**
  - **Description**: Execute user-approved security fixes safely with proof that each exploit is blocked.
  - **Acceptance Criteria**:
    - Follows the global Plan Approval Gate (`plugins/flow-research-resolve/rules/AGENTS.md`, including read-only Plan Mode handling): writes `implementation_plan.md` + calls `ask_question` with **`Approve`** [no `(Recommended)`] and **`More to discuss`** (plain-text fallback if `ask_question` is unavailable), pausing quietly on **`More to discuss`** with no cards and zero workspace edits/commands until free-text discussion settles, then updating/keeping the plan or cancelling before modifying workspace files.
    - Creates an annotated Git restore tag **only after** explicit `Approve` and before applying fixes (`pre-security-YYYYMMDD`, disambiguating same-day collisions with `-HHMM` or `-2`); warns and confirms stashing/checkpointing if the working tree is dirty, and warns before proceeding without a tag in non-Git folders.
    - Adds **Prove-It negative exploit tests** (unit, integration, or local emulator rules tests) demonstrating each remediated attack vector is actively rejected; if remediation breaks baseline tests or fails verification mid-execution, halts and offers user-confirmed rollback guidance to the restore tag.
    - Updates `<workspace>/docs/security-history.md` with resolved `SEC-xxx` items and any user-accepted/deferred risks (with rationale and review date).

- **`SEC-REQ-09` — OWASP Top 10:2025 (`A01`–`A10` & `X01`–`X03`) Alignment & Embedded Risk-Zone Sync**
  - **Description**: Close root-cause application security gaps introduced or elevated in the official OWASP Top 10:2025 release across universal lenses and embedded `/flow-spec-check` Mode 3 risk-zone slices.
  - **Acceptance Criteria**:
    - `references/universal-redteam-lenses.md` explicitly covers all 10 `OWASP Top 10:2025` categories plus `X01:2025` resilience controls without duplicating prose across lenses:
      - **`A10:2025` Mishandling of Exceptional Conditions**: Hunts fail-open `catch`/fallback branches (`CWE-636`) in auth, permission, rate-limit, App Check, entitlement, and payment/webhook paths; partial multi-step mutations lacking atomic rollback; and unreleased locks/streams/handles on thrown exceptions (`CWE-460`).
      - **`A04:2025` Cryptographic & PRNG Failures**: Flags non-cryptographic PRNGs (`Math.random()`, predictable seeds `CWE-330`–`342`/`1241`) used for tokens, OTPs, nonces, or IDs; weak/unauthenticated ciphers or hashes (`MD5`, `SHA1`, AES-ECB, unauthenticated CBC, reused IVs/nonces `CWE-323`/`327`); TLS certificate-chain/host validation bypasses (`CWE-295`–`297`); and missing `Cache-Control: no-store` on sensitive responses.
      - **`A08:2025` Software or Data Integrity Failures**: Flags unsafe deserialization (`CWE-502`: `pickle`, `yaml.load` without `SafeLoader`, `ObjectInputStream`, `BinaryFormatter`, `unserialize`), prototype pollution & API/ORM mass assignment (`CWE-915`: binding raw request bodies to models without field allowlists), and unsigned code/update/CDN script downloads lacking signature or SRI verification (`CWE-494`, `CWE-829`/`830`).
      - **`A01`/`A02`/`A03`/`A05`/`A06`/`A07`/`A09` & `X01` Additions**: Covers CSRF on cookie-authenticated mutations (`CWE-352`), session fixation & logout/SSO token revocation (`CWE-384`/`613`), JWT `alg`/`aud`/`iss` validation, account-enumeration/password-spray resistance, CLI argument injection (`--` end-of-options delimiter, `CWE-88`), XXE/SVG entity expansion & zip-bomb uncompressed byte caps (`CWE-611`/`776`/`409`), clickjacking/`window.opener` (`CWE-1021`/`1022`), CI/CD workflow expression injection (`.github/workflows`), and security audit logging/alerting for auth/access/high-value failures with CRLF/control-char log-injection neutralization (`CWE-778`/`117`).
    - Updates the *Embedded Mode 3 Risk-Zone Attacker Checklists* mapping header in `references/universal-redteam-lenses.md` so `/flow-spec-check` Mode 3 passes the matching OWASP 2025 + conditional desktop/CLI slice when a risk-zone diff touches those boundaries.

- **`SEC-REQ-10` — Endpoint & User-System Protection Overlay (`desktop-cli-system-security-overlay.md`)**
  - **Description**: Protect end-user devices and developer workstations from local remote-code execution (RCE), browser-to-localhost hijacking, binary/link hijacking, and malicious supply-chain/agent execution hooks.
  - **Acceptance Criteria**:
    - Provides `skills/flow-security-audit/references/desktop-cli-system-security-overlay.md` covering four user-system boundary areas:
      1. **Desktop & Hybrid WebView / IPC Sandboxing**: Electron (`contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, narrow typed `contextBridge` APIs, safe `shell.openExternal` scheme allowlists), Tauri scoped capabilities (`fs` / `shell`), WebView2/desktop custom URI protocol handler argument injection.
      2. **Localhost Daemons & Browser-to-Localhost Pivot Prevention**: Binding local HTTP/WebSocket/IPC servers strictly to `127.0.0.1` (never `0.0.0.0` without explicit opt-in), validating `Host` and `Origin` headers against DNS-rebinding and cross-origin browser attacks, and requiring unpredictable local auth tokens on mutating endpoints.
      3. **OS Command Arguments, Search Paths, Links & Temp Files**: Enforcing `--` argument delimiters (`CWE-88`), resolving explicit trusted binary paths against CWD/`PATH`/DLL hijacking (`CWE-426`/`427`), blocking symlink and Windows junction/hardlink escapes (`CWE-59`/`61`/`65`), creating user-only (`0600` / restrictive ACL) atomic temp files (`CWE-377`/`379`), and checking memory/buffer bounds (`X02:2025` `CWE-119`/`120`/`190`/`416`) when native C/C++/`unsafe` Rust/FFI code is present.
      4. **Auto-Updaters, Supply-Chain Hooks & Local Agent/MCP Tool Boundaries**: Requiring cryptographic signature/hash verification on auto-updates and downloaded binaries (`CWE-494`), flagging auto-executing untrusted workspace/repo configs (`.vscode/tasks.json`, `.mcp.json`, git hooks, `postinstall`), and enforcing least-privilege workspace bounds plus explicit user confirmation before local AI/MCP tools execute commands or write outside the workspace.

---

## 4. Non-Functional & Engineering Best-Practice Requirements

- **`SEC-NFR-01` — Strict Local-Only Safety Boundary**
  - **Description**: Prevent unintended impact on live systems, third-party services, or external hosts.
  - **Acceptance Criteria**:
    - Active scans, exploit tests, and emulator rules checks operate strictly against local source code, `localhost` dev servers, and local emulators (e.g., Firestore Emulator).
    - Never probes, fuzzes, or sends payloads to production URLs, staging environments, or external third-party hosts.

- **`SEC-NFR-02` — Read-Only Assessment Default**
  - **Description**: Protect workspace integrity during discovery and reporting.
  - **Acceptance Criteria**:
    - Zero workspace files are created, modified, or deleted during Steps 0–2; only `<appDataDir>/brain/<conversation-id>/security_audit_report.md` is written prior to user decision.

- **`SEC-NFR-03` — Evidence Integrity & Honest Coverage Reporting**
  - **Description**: Eliminate fabricated findings and silent coverage gaps.
  - **Acceptance Criteria**:
    - Every `SEC-xxx` finding cites verified `file:line` paths observed directly in files/tool output and classifies itself honestly as `Exploitable Defect`, `Probable Risk`, or `Hardening Opportunity`.
    - Any failed, timed-out, or skipped subagent lens or local automated scan is explicitly documented in the report's *Skipped / Incomplete Lenses* section.
    - Secret scans redact raw credential values before writing report output.

- **`SEC-NFR-04` — Decision Memory (`docs/security-history.md`)**
  - **Description**: Avoid nagging users repeatedly about consciously accepted trade-offs while still re-flagging regressions.
  - **Acceptance Criteria**:
    - Reads `<workspace>/docs/security-history.md` at Step 0 if present.
    - Lists previously accepted/deferred risks in the report without inflating active remediation counts, unless newly worsened or exposed on a new path.

- **`SEC-NFR-05` — Progressive Context Disclosure & Open-Source Attribution**
  - **Description**: Keep `SKILL.md` concise while preserving deep reference checklists and upstream license compliance.
  - **Acceptance Criteria**:
    - Detailed red-team lenses, stack overlays, and report templates reside in `skills/flow-security-audit/references/`.
    - `universal-redteam-lenses.md` includes clear MIT License attribution to `addyosmani/agent-skills` and cites `OWASP Top 10:2025` (`OWASP/Top10`, CC BY-SA 4.0 reference alignment).

- **`SEC-NFR-06` — Zero-Rule Global Prefix Hygiene & Token-Bounded Scaling**
  - **Description**: Prevent always-on prompt-cache inflation and context-window bloat while expanding security depth across OWASP 2025 and user-system surfaces.
  - **Acceptance Criteria**:
    - `plugins/flow-security-audit/rules/` MUST NOT exist (`0` `AGENTS.md` and `0` `model_decision` rule files, preserving `+0` tokens in every conversation's baseline rule prefix).
    - `skills/flow-security-audit/SKILL.md` stays `<= 110` lines with a YAML `description` `<= 280` characters (`Use when ... (/flow-security-audit)`).
    - `references/universal-redteam-lenses.md` stays `<= 115` lines and is sliced by Red-Team section (`1`, `2`, `3`) when spawning Mode 3 subagents or embedded `/flow-spec-check` Mode 3 reviewers so each subagent receives only its assigned slice.
    - Each Layer 2 overlay (`web-firebase-security-overlay.md`, `android-flutter-security-overlay.md`, `desktop-cli-system-security-overlay.md`) stays `<= 55` lines and is loaded **only** when Step 0 detects matching workspace manifests/directories.

---

## 5. Domain Knowledge, External Data Sources & References

- **Official OWASP Standards**:
  - `OWASP/Top10` (`https://github.com/OWASP/Top10/tree/master/2025/docs/en`) — Official **OWASP Top 10:2025 (Final)** (`A01:2025` Broken Access Control incl. SSRF/CSRF/links, `A02:2025` Security Misconfiguration incl. XXE, `A03:2025` Software Supply Chain Failures incl. workstation/IDE/`postinstall` compromises, `A04:2025` Cryptographic Failures incl. PRNG/entropy, `A05:2025` Injection incl. `CWE-88` argument injection, `A06:2025` Insecure Design, `A07:2025` Authentication Failures incl. session fixation/enumeration, `A08:2025` Software or Data Integrity Failures incl. deserialization/mass assignment/unsigned updates/search-path hijacking, `A09:2025` Security Logging & Alerting Failures incl. log injection, `A10:2025` Mishandling of Exceptional Conditions incl. failing open & partial transactions, plus `X01:2025` Lack of Application Resilience, `X02:2025` Memory Management Failures, and `X03:2025` Inappropriate Trust in AI Generated Code / "Vibe Coding").
  - `OWASP Top 10 for LLM Applications 2025` (`https://genai.owasp.org/llm-top-10/`) — `LLM01`, `LLM02`, `LLM05`, `LLM06`, `LLM07`, `LLM08`, `LLM10`.
- **Adapted Open-Source Checklists & Personas**:
  - `addyosmani/agent-skills` (`https://github.com/addyosmani/agent-skills`, MIT License) — adapted patterns from `agents/security-auditor.md`, `skills/security-and-hardening/SKILL.md`, and `skills/doubt-driven-development/SKILL.md` (STRIDE threat modeling, Three-Tier Boundary System [*Never / Ask First / Always Safe* actions], OWASP Top 10 / LLM Top 10 2025, fresh-context adversarial review).
- **Internal Suite Alignment**:
  - `plugins/flow-refactor-audit/` — aligned terminology for **Web / Firebase / Firestore** and **Android / Flutter / SQLite** overlays, Git restore tags, and `docs/*-history.md` deferral tracking.
  - `plugins/flow-spec-check/` — reuses sliced sections of `universal-redteam-lenses.md` and matching Layer 2 overlays as the embedded Mode 3 attacker checklist on `reliability-loop.md` § Risk zones diffs.

---

## 6. Decision Rationale Log

| Decision Area | Chosen Approach | Rejected Alternative(s) & Trade-Offs | Rationale |
| :--- | :--- | :--- | :--- |
| **3 Audit Modes** | Design Threat Model (Mode 1), Targeted Red-Team Check (Mode 2), Full Pre-Launch Audit (Mode 3) | Single full-repo audit mode only (rejected: forces slow full sweeps on single-feature specs or PR diffs) | Covers pre-code specs through pre-release sweeps without over-scanning small tasks. |
| **3 Parallel Red-Team Lenses** | Auth/Access/Business-Logic, Injection/Boundaries/AI, Secrets/Supply-Chain/Wallet-Drain | Single combined pass or folding into `flow-refactor-audit` Specialist C (rejected: critical auth/billing flaws drown in general code noise); trade-off: 3-subagent token cost in Mode 3 | Keeps adversarial focus sharp and zero-history across distinct attacker surfaces. |
| **Separate `docs/security-history.md`** | Dedicated security history file distinct from `docs/audit-history.md` | Merging into `docs/audit-history.md` (rejected: mixes security risk acceptances/review dates with structural refactors); trade-off: two history logs to maintain | Keeps security risk acceptances independently auditable. |
| **Strict Local-Only Boundary** | Ban external/prod probing; restrict active checks to local code, `localhost`, and emulators | Live staging/production DAST probing (rejected: risks triggering alerts, corrupting live data, or violating host boundaries); trade-off: misses live cloud IAM/WAF drift | Guarantees `/flow-security-audit` never harms live infrastructure. |
| **Report & Plan Discussion Off-Ramp** | Add `More to discuss` (quiet pause) at Step 2 (`Mode 1` & `Modes 2-3`) and Step 3 neutral `Approve` / `More to discuss` gate | Routing Mode 1 into code fixes or auto-drafting remediation plans immediately (rejected: inappropriate for pre-code specs and skips open trade-off discussion) | Matches pre-code specs to spec updates and lets users pause for free-text discussion before committing to plans. |
| **In-Place OWASP 2025 Upgrade vs. 10th Deep-Security Skill** | Upgrade `/flow-security-audit` in place (`v0.2.0`) with OWASP 2025 lenses, adaptive Red-Team 3 model elevation, and optional Mode 3 module sharding | Creating a separate `/flow-deep-security` or `/flow-owasp-audit` plugin (rejected: adds permanent YAML catalog token overhead on every chat turn, splits `docs/security-history.md` and `FLOW_STATUS.md` `SEC` readiness tracking, and confuses routing); trade-off: slightly denser reference checklists (~25 extra sliced lines) | Preserves `+0` always-on tokens, keeps one authoritative `SEC` release gate, and scales deep-codebase sweeps via zero-history subagent sharding. |
| **Conditional `desktop-cli-system-security-overlay.md`** | Auto-load a dedicated ~45-line Layer 2 user-system overlay only when desktop, CLI, localhost-daemon, native/FFI, or MCP/plugin manifests exist | Putting Electron/Tauri/CLI/DLL-hijack/auto-updater rules into always-loaded Layer 1 or omitting endpoint checks (rejected: pure web/cloud apps would pay unnecessary prompt tokens, whereas omitting leaves user machines exposed to RCE/localhost pivots); trade-off: one extra reference file to maintain | Protects user and developer machines ("bad guys off the user's system") at zero token cost for pure web/mobile repos. |

---

## 7. Open Questions, Unconfirmed Assumptions & Pending Research

### Open Questions
- None

### Unconfirmed Assumptions
- None

### Pending Research
- None

---

## 8. Revision History

| Date | Version | Summary |
| :--- | :--- | :--- |
| 2026-11-30 | `v1.0` | Initial traceable specification created for `/flow-security-audit` (`SEC-REQ-01`..`SEC-REQ-08`, `SEC-NFR-01`..`SEC-NFR-05`). |
| 2026-12-04 | `v1.1` | Updated `SEC-REQ-07`, `SEC-REQ-08`, and workflow diagram to add `More to discuss` (quiet pause) to Step 2 remediation scope selection and align Step 3 plan approval with neutral `Approve` / `More to discuss`. |
| 2026-12-04 | `v1.2` | Applied Goldfish Mode 1 Must-Fix revisions (`SC-01`, `SC-02`, `SC-07`..`SC-11`): separated Mode 1 pre-code spec updates from Mode 2/3 code remediation, closed `More to discuss` diagram/resume loops, defined zero-history isolation and total subagent failure handling, added `firestore-rules-author` and post-approval Git tag collision/dirty-tree/rollback rules, defined Three-Tier Boundary System, and added rejected alternatives to Section 6. |
| 2026-12-22 | `v1.3` | Upgraded spec in place for **OWASP Top 10:2025** (`A01:2025`–`A10:2025` + `X01:2025`–`X03:2025`) and **User-System / Endpoint Protection**: refined `SEC-REQ-01`, `SEC-REQ-04`, `SEC-REQ-05`, and `SEC-NFR-05`; added `SEC-REQ-09` (OWASP 2025 fail-closed `A10`, crypto/PRNG `A04`, integrity/deserialization/mass-assignment `A08`, logging/alerting `A09`, XXE/zip-bomb & embedded risk-zone sync), `SEC-REQ-10` (conditional `desktop-cli-system-security-overlay.md`), and `SEC-NFR-06` (zero-rule prefix hygiene & token-bounded line/slicing caps); recorded in-place vs. separate-skill rationale in Section 6. |

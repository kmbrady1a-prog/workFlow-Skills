# Technical Deep Dive (Part 9): `/flow-security-audit` — 3-Lens Attacker Red-Team & Prove-It Negative Tests

> **Audience & Scope**: Written for experienced vibe coders, senior engineers, and security reviewers evaluating `kmbrady1a-prog/workFlow-Skills`. While [Security Overview](./security.html) introduces the three modes and prompt cards, this paper dissects the mechanical guardrails, zero-history adversarial subagent topology, Firebase rules delegation boundary, local-only automated scan boundaries, and readiness-ledger gates inside `plugins/flow-security-audit/`.

---

## Executive Thesis: Why Passing Happy-Path Tests Still Ships Exploitable Apps

AI-assisted coding optimizes for visible feature behavior—signs a user in, saves a record, renders a dashboard—while silently leaving trust boundaries porous:

1. **Authorization vs. Authentication Confusion**: Endpoints and `firestore.rules` routinely check `request.auth != null` while omitting per-resource ownership or role verification, exposing cross-tenant IDOR and self-role escalation behind green happy-path suites.
2. **Admin SDK & Client-Bundle Blind Spots**: Backend Cloud Functions (`firebase-admin`), cron jobs, and service-role workers bypass client security rules completely, while client bundlers (`VITE_*`, `REACT_APP_*`, `NEXT_PUBLIC_*`, Dart `--dart-define`, Android `BuildConfig`) leak server-only secrets unless explicitly scanned.
3. **Unbounded Metered Paths & Fragile Warm-Chat Review**: Asking the same warm chat *"is this secure?"* inherits author reassurance and collapses under benign code framing; only zero-history adversarial reviewers forced to **disprove** safety—paired with automated **Prove-It Negative Exploit Tests**—establish verifiable rejection (`401`/`403`/`permission-denied`).

---

## Domain 1: Zero-Rule Prefix Hygiene, Five Mandatory Safeguards & Embedded Reuse

`plugins/flow-security-audit/` (`v0.2.0`) ships `plugin.json` (`6`-key allowlist, `3` suggested prompts mapped to Modes `1`–`3`), `assets/logo.svg`, and an `84`-line `skills/flow-security-audit/SKILL.md` with trigger-only YAML frontmatter (`<= 280` chars)—and **zero** `rules/` files (`0` `AGENTS.md` and `0` `model_decision` rules). Because it adds **0 tokens** to the baseline global rule prefix, everyday feature work pays zero prompt-cache overhead while `SKILL.md` + conditional `references/*.md` overlays load strictly on demand (`SEC-NFR-06`).

Instead of duplicating global laws, `/flow-security-audit` pairs with existing suite invariants:
- **`plugins/flow-refactor-audit/rules/AGENTS.md` (Law 4)**: Enforces server- or DB-side auth/ownership parity (never UI-only) and `firestore-rules-author` delegation on every turn.
- **`plugins/flow-research-resolve/rules/AGENTS.md`**: Enforces the global Plan Approval Gate (`4`-Point Check, `implementation_plan.md`, neutral `Approve` / `More to discuss`, read-only Plan Mode handling) before any remediation edit.
- **`plugins/flow-spec-check/rules/AGENTS.md` & `reliability-loop.md`**: Enforces the Execution Floor Guard (`0` suppressions/empty `catch`/skipped tests), § Risk zones, § Checkpoint recipe, and § Lesson card.

### 1.1 Five Non-Negotiable Mandatory Safeguards (`SKILL.md` & `SEC-NFR-01`..`04`)

1. **Read-Only Assessment Default (Steps 0–2)**: Never creates, modifies, or deletes source code, configs, scripts, `.env*`, CI, or security rules prior to user scope selection and remediation plan approval. Writes only `<appDataDir>/brain/<conversation-id>/security_audit_report.md` (`UserFacing: true`, `RequestFeedback: false`), plus `docs/security-history.md` and `docs/FLOW_STATUS.md` upon qualifying Mode `2`–`3` completion.
2. **Strict Local-Only Safety Boundary (`SEC-NFR-01`)**: Never scans, fuzzes, probes, or sends attack payloads to live production, staging, or external third-party hosts, and never bypasses CAPTCHAs, auth gates, or environment boundaries. Active checks execute strictly against local source code, `localhost`, and local emulators.
3. **Mandatory Specialist Firebase Delegation (`SEC-REQ-06`)**: Consults `firebase-security-rules-auditor` whenever `firestore.rules` or `storage.rules` exist. During remediation, **strictly delegates** any `firestore.rules` creation or modification to the `firestore-rules-author` subagent—halting and reporting blocked rules steps if `firestore-rules-author` is unavailable rather than editing `firestore.rules` directly.
4. **Verified Evidence, Honest Classification, Redaction & Gap Disclosure (`SEC-NFR-03`)**: Every `SEC-xxx` finding cites verified `file:///...#Lxx-Lyy` evidence, classifies honestly as `Exploitable Defect`, `Probable Risk`, or `Hardening Opportunity`, assigns **Severity** (`Critical`/`High`/`Medium`/`Low`/`Info`), **Likelihood** (`High`/`Medium`/`Low`), and **Effort** (`S`/`M`/`L`), redacts raw secrets (`AIza...REDACTED` or prefix/last-4 only), and logs failed, timed-out, or unavailable scans/subagents under *Skipped / Incomplete Lenses & Coverage Gaps* (halting before plan selection if all `3` Mode 3 subagents fail and no local scan ran).
5. **Decision Memory & Overdue Escalation (`docs/security-history.md`, `SEC-NFR-04`)**: Read at Step 0; respects accepted/deferred risks (with rationale and review date) under *Previously Accepted / Deferred Risks* without inflating active remediation counts unless newly worsened, exposed on a new path, or past review date. Overdue `SEC-xxx` items automatically surface at the top of `docs/BACKLOG.md` bucket `① Urgent & Overdue` and `/flow-plan` pre-flight headers.

### 1.2 Embedded Risk-Zone Reuse & Three-Tier Boundary System

`references/universal-redteam-lenses.md` doubles as the embedded attacker checklist for `/flow-spec-check` Mode 3 whenever a diff touches `reliability-loop.md` § Risk zones (by path, diff keyword, or `GEMINI.md`), passing **only** the matching slice on `inherit` or stronger without builder reasoning:
- **Auth / login / sessions / permissions**: `Red-Team 1` (Access Control, Admin Bypass, Auth/CSRF/Session, Fail-Closed) + Web §1–2 / Android §2–3 / Desktop §1–2.
- **Security rules (`firestore.rules`, `storage.rules`)**: Web §1 (+ `firebase-security-rules-auditor`) + `Red-Team 1` (Admin Bypass, Fail-Closed).
- **Payments / billing / outbound email, SMS, notifications**: `Red-Team 1` (Webhooks, Replay/Race, Fail-Closed) + `Red-Team 3` (Wallet-Drain/DoS, Audit Logging) + Web §2, §4.
- **DB schema / migrations / user-data deletion**: `Red-Team 1` (IDOR/Access, Atomic Rollback) + `Red-Team 2` (Injection, Deserialization/Mass Assignment, Path Traversal) + Android §1 / Desktop §3.
- **Secrets / `.env*` / deploy / CI / desktop-CLI config**: `Red-Team 3` (Secrets, Crypto, Supply-Chain/CI) + `Red-Team 2` (Headers/CORS) + Web §3 / Android §1, §4 / Desktop §1–4.

---

## Domain 2: Audit Modes 1–3, Zero-History Subagents & Stack Overlays

### 2.1 Step 0 Discovery & Auto-Detected Overlays

Step 0 reads `docs/PROJECT_MAP.md` (`SCR-xxx`, Front Doors, functions, specs), `GEMINI.md`, `docs/security-history.md`, and workspace manifests (`package.json`, `firebase.json`, `firestore.rules`, `storage.rules`, `pubspec.yaml`, `android/`, `src-tauri/`, `windows/`/`macos/`/`linux/`, `pyproject.toml`, `requirements.txt`, `go.mod`, `Cargo.toml`, `*.csproj`, `supabase/`, `prisma/`, `dataconnect/`, `.github/workflows/`, `.mcp.json`, `plugin.json`). It always loads Layer 1 (`references/universal-redteam-lenses.md`) and auto-loads **only** matching conditional Layer 2 overlays (`0` tokens when absent):

| Layer / File | Auto-Detection Trigger | Primary Exploit Surfaces Audited |
| :--- | :--- | :--- |
| **Layer 1: Universal Red-Team Lenses** (`universal-redteam-lenses.md`) | Always loaded (all languages & storage) | Doubt-Driven disproof aligned with **OWASP Top 10:2025** (`A01`–`A10`, `X01`, `X03`) & **OWASP LLM 2025** across Red-Team `1` (Auth/IDOR/CSRF/Fail-Closed), Red-Team `2` (Injection/Deserialization/Mass Assignment/SSRF/XXE/Zip-Bombs/LLM), and Red-Team `3` (Secrets/Crypto/Supply-Chain/Audit Logging/Wallet-Drain). |
| **Layer 2: Web / Firebase / Firestore** (`web-firebase-security-overlay.md`) | `package.json`, `firebase.json`, `firestore.rules`, or `storage.rules` (+ `firebase-security-rules-auditor`) | Rules (`request.auth != null` IDOR, `affectedKeys()`, `create`/`update` drift, `storage.rules`), `firebase-admin` Cloud Functions, `VITE_*`/`REACT_APP_*`/`NEXT_PUBLIC_*` leaks, CSP/SRI/cookie scope, active `.svg`/`.html` upload sandboxing, DOM XSS, and billing drains. |
| **Layer 2: Android / Flutter / SQLite** (`android-flutter-security-overlay.md`) | `pubspec.yaml` or `android/` | APK/AAB secret extraction, Keystore vs plaintext storage, SQLite `?` bind params & encrypted backups, `AndroidManifest.xml` IPC/`allowBackup`/WebViews, `local_auth` Frida bypass, R8 `-keep`, and `FLAG_SECURE` cleanup. |
| **Layer 2: Desktop / CLI / Local-System** (`desktop-cli-system-security-overlay.md`) | Shipped Electron, `src-tauri/`, active desktop UI (`windows/`/`macos/`/`linux/`/WPF/MAUI), published CLI `"bin"`/`[project.scripts]`/`cmd/`/`[[bin]]`, `localhost` daemons, C/C++/`unsafe` Rust/FFI, or MCP/IDE `.mcp.json`/`plugin.json` (excludes repo dev hooks/scaffolds) | Electron/Tauri WebView & IPC sandboxing, `shell.openExternal`/URI handler RCE, `127.0.0.1` + `Host`/`Origin`/token browser-to-localhost pivot guards, `--` CLI argument injection (`CWE-88`), CWD/`PATH` binary hijacking (`CWE-426`/`427`), symlink/Windows hardlink & `0600` temp files, native/FFI memory bounds (`X02:2025`), signed auto-updates (`CWE-494`), and workspace/MCP tool gates. |

Key platform checks inside the three conditional Layer 2 overlays:
- **Web / Firebase / Firestore (`web-firebase-security-overlay.md`)**:
  - **§1 Firestore & Storage Rules**: Flags `request.auth != null` cross-tenant IDOR, missing `request.resource.data.diff(resource.data).affectedKeys()` guards against self-role promotion, `create`/`update` drift, missing `keys().hasOnly([...])` / type / size checks, leaked `.dev` emulator rules, and `storage.rules` missing owner paths or `contentType`/`size` caps (all `firestore.rules` edits strictly delegate to `firestore-rules-author`).
  - **§2 Cloud Functions & Admin SDK Bypass**: Audits `firebase-admin` functions (`onCall` auth/claims/doc ownership checks; `onRequest` manual `verifyIdToken`, CORS allowlists, raw-body HMAC, and `enforceAppCheck: true` on AI/SMS/export endpoints).
  - **§3 Client Bundle & Hosting Headers**: Hunts server secrets under `VITE_*` / `REACT_APP_*` / `NEXT_PUBLIC_*` and verifies `firebase.json` / `vercel.json` `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options`, and `Referrer-Policy` rewrites.
  - **§4 Browser XSS & Billing Abuse**: Hunts DOM XSS sinks and `javascript:` URIs, `localStorage` auth tokens, incomplete `onSnapshot` logout teardown, unbounded `getDocs`/`onSnapshot` read-billing drains, and infinite `onDocumentWritten` write loops.
- **Android / Flutter / Dart / SQLite (`android-flutter-security-overlay.md`)**:
  - **§1 Local Secrets, Keystore & SQLite**: Flags Dart `const` / `--dart-define` / Android `BuildConfig` secrets extractable from APK/AABs, enforces `flutter_secure_storage` / Keystore AES-GCM over plaintext `SharedPreferences`/Hive, checks `SafeDatabaseOpener` / `TableSnapshotBackup` encryption, verifies `?` bind parameters in `rawQuery`, and guards CSV/backup paths against Zip-Slip (`../`) and formula injection.
  - **§2 Manifest, IPC & WebViews**: Audits `android:exported="true"`, non-colliding app-scoped `signature` permissions for cross-app `ContentProvider` IPC, `android:allowBackup="true"`, `usesCleartextTraffic="true"`, deep-link URI validation, and `WebView` `addJavascriptInterface` / file-access flags.
  - **§3 Biometrics & Platform APIs**: Flags boolean-only `local_auth` gates vulnerable to Frida hooks without Keystore cryptographic binding, checks Credential Manager/PKCE flows, and enforces minimal Health Connect / Wear OS scopes.
  - **§4 Release & Log Hardening**: Flags release `debuggable true`, committed keystores, overly broad R8/ProGuard `-keep` rules, release PII logs (`debugPrint`/`Log.d`), and `FLAG_SECURE` cleanup in `dispose()`.
- **Desktop / CLI / Local-System & Agent Tooling (`desktop-cli-system-security-overlay.md`)**:
  - **§1 Desktop WebView & IPC Sandboxing**: Enforces Electron `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, narrow typed `contextBridge` APIs, Tauri scoped capabilities, and `https:`/`mailto:` allowlists on `shell.openExternal` / custom URI handlers.
  - **§2 Localhost Daemon Pivot Guards**: Flags `0.0.0.0` listeners and requires `127.0.0.1` binding + `Host` & `Origin` checks + high-entropy local bearer/CSRF tokens against browser DNS-rebinding and cross-origin hijacking.
  - **§3 OS Execution, Links, Temp Files & FFI**: Enforces `--` argument delimiters (`CWE-88`), explicit binary paths against CWD/`PATH`/DLL hijacking (`CWE-426`/`427`), `realpath` symlink/Windows hardlink checks (`CWE-59`/`65`), atomic `0600` temp files (`CWE-377`/`379`), and `X02:2025` buffer/integer/UAF checks on native/FFI code.
  - **§4 Auto-Updaters, Repo Hooks & MCP Containment**: Requires signed/SHA-256-verified updates (`CWE-494`), flags untrusted `.vscode/tasks.json`/`.mcp.json`/`postinstall` execution (`A03:2025`), and gates local AI/MCP shell or out-of-workspace writes behind human confirmation (`LLM06`).

### 2.2 Three Audit Modes & Mode 3 Subagent Isolation (`SEC-REQ-02`..`04`)

1. **Mode 1 — Design Threat Model (Pre-Code)**:
   - Audits `docs/specs/<slug>-requirements.md` or a feature design pre-code; enumerates **Assets**, **Entry Points & Trust Boundaries** (with a Mermaid `flowchart TD`), and **STRIDE + wallet-drain** scenarios.
   - Step 2 `ask_question` routes strictly to `Update target spec (docs/specs/<slug>-requirements.md) with recommended NFR-* security controls` (appending non-destructively with immutable IDs and Revision History), `Report Only + Record Accepted Risks in docs/security-history.md`, or `More to discuss`—never code edits or Git tags when no codebase exists.
2. **Mode 2 — Targeted Red-Team Check**:
   - Traces callers and downstream sinks across one auth flow, endpoint/Cloud Function, webhook, payment path, upload/export, AI integration, or recent `git diff`.
   - Flags client/UI imports bypassing Security Front Doors (recommending mechanical AST boundary checks) and runs applicable local checks (local rules tests or lockfile CVE audit if dependencies changed—never outdated-package/licence sweeps).
3. **Mode 3 — Full Pre-Launch Red-Team Audit**:
   - Spawns **parallel zero-history read-only `research` subagents** stripped of prior chat reassurance and passed **only** their lens section, matching Layer 2 overlay slice(s), workspace/package path, and disproof instructions (*"how can an attacker break or bypass this?"*—sharding per package/subsystem or recommending `/swarm` on monorepos or `> ~40k` LOC codebases):
   - **Red-Team 1 (`Model: "inherit"`)**: Auth, broken access control / IDOR (`OWASP A01`), server/Admin SDK rule bypass, password (`argon2`/`scrypt`/`bcrypt` >=12), CSRF (`CWE-352`), session fixation/revocation (`CWE-384`/`613`), JWT `alg`/`aud`/`iss` & OAuth PKCE/allowlist hygiene (`A07`), raw-body constant-time webhook HMAC, TOCTOU double-spend/replay races (`A06`), **`A10:2025` fail-closed exception handling & atomic transaction rollback (`CWE-636`)**, and Security Front-Door boundary imports.
   - **Red-Team 2 (`Model: "inherit"`)**: SQL/NoSQL/ORM/command & `--` CLI argument injection (`A05`, `CWE-88`), **insecure deserialization (`CWE-502`)**, **prototype pollution & ORM/API mass assignment (`A08`, `CWE-915`)**, XSS/clickjacking/`noopener` (`CWE-1021`/`1022`), SSRF (`A01`, resolve all DNS, block loopback/private/link-local `127.0.0.0/8`, `10.0.0.0/8`, `169.254.169.254`, `::1`, `fc00::/7`, disable redirects, guard DNS-rebinding TOCTOU), path/link traversal (`realpath` under allowlisted root), **XXE/SVG entity expansion & zip-bomb uncompressed byte caps (`A02`/`X01`, `CWE-611`/`409`)**, upload magic-byte inspection & CSV formula neutralization (`=`, `+`, `-`, `@`, `\t`, `\r`), OWASP Top 10 for LLM Applications 2025 (`LLM01`, `LLM02`/`07`/`08`, `LLM05`, `LLM06`), and CORS/CSP/error/PII-deletion hygiene.
   - **Red-Team 3 (`Model: "flash"` default; auto-elevated to `"inherit"` on custom crypto, untrusted-input CI `pull_request_target`/`run:` workflows, auto-updaters, or active Desktop/CLI/System surfaces, or `all-frontier`)**: Hardcoded & `git log -p` secrets (rotate first if pushed, redact in reports), client-exposed keys, **`A04:2025` cryptography/CSPRNG/`Cache-Control: no-store`**, **`A03`/`A08:2025` supply-chain & artifact integrity** (competing lockfiles, unreviewed `postinstall`, typosquatted/slopsquatted packages, reachable Critical/High CVEs, CDN SRI / update signatures, `.github/workflows` `run:` injection, `.vscode`/`.mcp.json` hooks), **`A09`/`A10:2025` security audit logging, CRLF log-injection neutralization & exception handle cleanup (`CWE-778`/`117`/`460`)**, and `LLM10`/`X01` wallet-drain / SMS-pumping / shared-store rate limits / App Check / bounded queries / ReDoS.

### 2.3 Safe Local-Only Automated Checks & Setup Prerequisites

Mode 3 Step 1.2 pairs code reading with read-only local tooling (`references/security-report-template.md`), logging unavailable tools honestly under *Skipped / Incomplete Lenses & Coverage Gaps* (and halting before plan selection if all `3` Mode 3 subagents fail and no local scan ran):

```sh
# 1. Native read-only lockfile CVE audit (never runs npm audit fix --force)
npm audit --json          # or: pnpm audit | pip-audit | flutter pub outdated | dotnet list package --vulnerable

# 2. Mode 3 ONLY: Outdated packages & licence check (flags GPL/AGPL source-sharing & unknown licences)
npm outdated              # upgrades route through /flow-plan + save guard; never auto-major upgrade

# 3. Redacted secret & git-history scan (reports print prefix/last-4 only, e.g., AIza...REDACTED)
git log -p --all -S "PRIVATE KEY"

# 4. Optional local Firebase Emulator negative rules test (localhost only; else logged as Skipped)
firebase emulators:exec --only firestore "npm run test:rules"
```

- **Setup Prerequisites**: Git plus the repository's native package/runtime CLI form the baseline. When `firestore.rules` or `storage.rules` exist, installing the Firebase Local Emulator Suite (`@firebase/rules-unit-testing`) enables automated `localhost` permission-denied verification; if unconfigured, `/flow-security-audit` logs *Skipped (no local emulator configured)* without fabricating coverage.

---

## Domain 3: Remediation Gate, Prove-It Negative Tests & Readiness Ledger

### 3.1 Report Structure, Scope Selection & `"More to discuss"` Quiet Pause

Step 2 renders `<appDataDir>/brain/<conversation-id>/security_audit_report.md` (`UserFacing: true`, `RequestFeedback: false`) using `references/security-report-template.md`: Executive Risk Summary, Attack-Surface Map (plus Mermaid `flowchart TD` for Modes `1` and `3`), Prioritized Findings Matrix (`SEC-001`+), Detailed Evidence & Exploit Cards (each with a concrete **Negative Verification Test**), Automated Local Scan Results, Skipped/Incomplete Lenses, and Previously Accepted Risks.

In Modes `2`–`3`, `ask_question` presents: `(Recommended) Plan Critical & High Fixes + Negative Exploit Tests`, `Plan Full Hardening (All Findings + Defense-in-Depth)`, `Report Only + Record Accepted Risks in docs/security-history.md`, or `More to discuss` (which emits a quiet plain-chat prompt with zero `ask_question` cards and zero edits/plans, waits for the user's free-text reply, and returns to scope selection or exits cleanly).

### 3.2 Plan Gate, `pre-security-YYYYMMDD` Tag, Delegation & Prove-It Exploit Tests

Choosing remediation in Modes `2`–`3` triggers four sequential safety gates (`SEC-REQ-08`):
1. **Mandatory Plan Approval Gate**: Writes `implementation_plan.md` (with ordered file fixes, `firestore-rules-author` delegation, and Prove-It test specs) and waits at neutral `Approve` / `More to discuss`.
2. **Post-Approval Annotated Git Restore Point**: Strictly **after** `Approve` and before editing workspace files, creates `git tag -a pre-security-YYYYMMDD -m "Restore point before flow-security-audit remediation"` (`-HHMM` or `-2` on same-day collisions; dirty-tree/non-Git warning; never pushed unless asked), retained alongside `reliability-loop.md` § Checkpoint recipe.
3. **Mandatory `firestore-rules-author` Delegation**: Delegates any `firestore.rules` creation or edit strictly to `firestore-rules-author` (stopping and reporting blocked rules changes if unavailable).
4. **Prove-It Negative Exploit Tests & Lesson Card**: Pairs every remediated `SEC-xxx` fix with an automated negative exploit test simulating the attack and asserting rejection (`401`, `403`, `permission-denied`, or validation error), then runs the full static analyzer, linter, and positive regression suite (halting with rollback guidance to `pre-security-YYYYMMDD` if any check fails) and triggers `reliability-loop.md` § Lesson card (`"Save lesson?"` -> `docs/lessons.md`, plus the add-rule tip on a 2nd matching cause):

```js
// Prove-It Negative Exploit Test (runs against local API or localhost Firestore Emulator)
it('rejects viewer attempting to delete another tenant project (SEC-004)', async () => {
  const res = await request(app)
    .delete('/api/projects/tenant-b-proj-1')
    .set('Authorization', viewerTokenForTenantA);

  expect(res.status).toBe(403);
  expect(await db.getProject('tenant-b-proj-1')).not.toBeNull();
});
```

### 3.3 Readiness Ledger (`FLOW_STATUS.md`), `docs/security-history.md` & `BACKLOG.md` Bucket `①`

- **Qualifying `SEC` `ReleaseBlocker` Gate (`readiness-ledger.md`)**: Whenever `hasRiskSurface = true` (auto-reopening `permanent-na` if auth, DB, rules, or payments later appear), `SEC` blocks `/flow-qa` Mode 4 `ready-*` tags unless stamped clean:
  - **First Go-Live Floor**: Requires **Mode 3** (`hasFullSecurityPass = true`, `Last Full Mode = M3`).
  - **Mode 2 Preservation & Diff Exemptions**: Later clean Mode 2 passes preserve `hasFullSecurityPass = true` and keep `SEC` `Ready` (`Fresh`) when `openBlockers == 0`, the audited working tree is clean, and every changed risk-zone or lockfile path since `Pass Commit` is covered. Pure CSS/styling, copy/docs, and non-dependency `package.json` edits (`scripts`, `description`, formatting) leave `SEC` `Ready` (`Fresh`).
  - **Fail-Closed `Report Only`**: Recording `Report Only` with unresolved Critical/High findings stamps `openBlockers > 0` (`Blocked (open findings)` / `Failed`), overriding any `Stale` status until fixed or waived via a non-empty `one-release-risk` reason (`<= 200` chars).
- **Decision Memory & Overdue Bucket `①`**: Resolved `SEC-xxx` items, `pre-security-YYYYMMDD` restore tags, and user-accepted/deferred risks (with rationale and review date) live in `docs/security-history.md`. When `/flow-project-map` Mode 3 regenerates `docs/BACKLOG.md`, overdue `SEC-xxx` deferrals and `Failed`/`Stale` `SEC` gates route directly to `## ① Urgent & Overdue` and `/flow-plan` pre-flight headers:

```markdown
## ① Urgent & Overdue *(Failed/stale SEC items, overdue review dates, or unconfirmed ready version)*
- [`SEC-001`](docs/security-history.md) — Unbounded SMS OTP route lacks per-IP quota *(Review due: YYYY-MM-DD)*
- [`SEC`](docs/FLOW_STATUS.md) — Blocked (open findings) or Needs re-check after risk-zone diff
```

### 3.4 Mode 1–3 Verification & Decision Flow

```mermaid
flowchart TD
    Step0["Step 0: Read PROJECT_MAP, GEMINI.md, security-history.md + Auto-Detect Overlays"] --> Route{"Mode 1 / 2 / 3"}
    Route -- "Mode 1 (Pre-Code)" --> M1["STRIDE + Trust Boundaries -> Update spec NFR-* or Report Only"]
    Route -- "Mode 2 (Targeted)" --> M2["Caller/Sink Trace + Local Checks"]
    Route -- "Mode 3 (Pre-Launch)" --> M3["Zero-History Lenses (inherit/inherit/flash-or-inherit) + CVE/Licence/CI/Secrets/Emulator"]
    M2 --> Gate{"Step 2 Scope + Step 3 Approve"}
    M3 --> Gate
    Gate -- "More to discuss" --> Pause["Quiet Plain-Chat Pause (0 edits)"] --> Gate
    Gate -- "Report Only" --> Hist["docs/security-history.md + FLOW_STATUS SEC (Failed if Critical/High open)"]
    Gate -- "Approve Fixes" --> Tag["pre-security-YYYYMMDD -> firestore-rules-author -> Prove-It 401/403 Tests -> Lesson Card"]
```

---

## 3-Tier Enforcement Matrix Across `/flow-security-audit`

| Mechanism & Owner | Tier | Lifecycle Stage | How Enforced | Failure / Bypass Boundary |
| :--- | :--- | :--- | :--- | :--- |
| **Native Lockfile CVE, Outdated & Licence CLI** (`references/security-report-template.md`) | Hard Mechanical | Mode 3 Step 1.2 | Executes `npm audit`, `pip-audit`, `dotnet list package --vulnerable`, and Mode 3 licence checks read-only without mutating lockfiles. | Lockfile scanners produce high false-positive rates on unreachable functions; cannot evaluate unpinned or non-manifested vendored code. |
| **Local Emulator Rules & Prove-It Exploit Tests** (`SKILL.md` Step 3.4) | Hard Mechanical | Post-Approve Verification | Runs automated negative exploit tests against local APIs or `localhost` Firestore Emulator asserting `401`/`403`/`permission-denied` plus full positive regression. | Skips if local emulators are unconfigured (logged as Coverage Gap); tests only the vectors authored rather than proving absence of unknown bugs. |
| **Post-Approval `pre-security-YYYYMMDD` Git Tag** (`SKILL.md` Step 3.2) | Hard Mechanical | Pre-Edit Remediation | Creates annotated tag `pre-security-YYYYMMDD` (`-HHMM`/`-2` on collision) strictly after `Approve` and before workspace edits. | Warns and proceeds without a tag in non-Git directories; local tag is not pushed unless the user explicitly asks. |
| **Readiness Ledger `SEC` ReleaseBlocker & Diff Staleness** (`readiness-ledger.md`, `/flow-qa` Mode 4) | Hard Mechanical | Stamp & Release Gate | Evaluates `git diff` across risk zones/lockfiles, blocks `ready-*` tags when `openBlockers > 0` or `hasFullSecurityPass = false`, and routes overdue `SEC-xxx` to `BACKLOG.md` bucket `①`. | Exempts pure CSS/copy/non-dep `package.json` edits by design; bypassed only if the user enters an explicit non-empty `one-release-risk` waiver. |
| **3 Zero-History Subagents & `firestore-rules-author` Gate** (`SKILL.md` Step 1 & Step 3.3) | Human / Zero-History Gate | Audit & Remediation | Strips warm-chat bias from Red-Team `1`/`2`/`3` (`inherit`/`inherit`/`flash-or-inherit`, sharded on `> ~40k` LOC), gates `Mode 1`–`3` scope & `Approve`, and forces `firestore.rules` edits through `firestore-rules-author` (halting if unavailable). | Single-agent fallback or skipped subagents when all `3` timeout reduce multi-lens coverage and must be disclosed under Coverage Gaps. |
| **Read-Only Assessment & Local-Only Host Boundary** (`SKILL.md` Safeguards 1–2) | Probabilistic Prompt | Steps 0–2 & Active Checks | Instructs the agent to make zero workspace edits pre-approval and never probe staging, production, or external hosts or bypass CAPTCHAs. | Enforced by prompt compliance and tool boundaries rather than an OS outbound firewall; relies on human plan inspection before execution. |
| **Multi-Hop Business Logic Recall & Secret Redaction** (`SKILL.md` Safeguard 4) | Probabilistic Prompt | Findings & Report | Instructs lenses to trace cross-file IDOR/TOCTOU chains with exact `file:line` citations and redact raw tokens (`AIza...REDACTED`) before writing `security_audit_report.md`. | LLM security reasoning can miss obfuscated multi-hop business logic or subtle variable-renamed patterns without deterministic test harnesses. |

---

## Adversarial & Boundary Enforcement Traces

### Trace 1: Broad `request.auth != null` Rule + Admin SDK Bypass + Mandatory Delegation

- **Context**: A Web/Firebase app protects `projects/{projectId}` with `allow read, write: if request.auth != null;` and also exposes an `onCall` Cloud Function `deleteProject` using `firebase-admin` that trusts `data.projectId` without checking `request.auth` or `ownerId`.
- **Unprotected Failure Mode**: Any signed-in user can read or overwrite Tenant B's Firestore docs directly, and calling `deleteProject` through the Admin SDK bypasses `firestore.rules` altogether. Editing `firestore.rules` inline in the main agent also violates `SEC-REQ-06`.
- **Audit & Remediation Block**: Red-Team 1 + Web Overlay (§1–§2) flag both as `Exploitable Defect` (`Critical`) with exact `file:line` evidence. After `Approve` and `git tag -a pre-security-YYYYMMDD`, the main agent fixes the `onCall` function to assert `request.auth.uid === doc.data().ownerId`, strictly delegates `firestore.rules` updates to `firestore-rules-author`, and adds Prove-It negative tests asserting `403`/`permission-denied` from Tenant A against Tenant B on both endpoints and the `localhost` Firestore Emulator.

### Trace 2: `VITE_*` Key Leak + Unbounded AI Route Wallet-Drain

- **Context**: A developer puts `VITE_OPENAI_API_KEY=sk-proj-...` in `.env` for client-side testing and exposes `/api/summarize` without auth, App Check, or shared-store rate limiting.
- **Unprotected Failure Mode**: Vite bundles `VITE_OPENAI_API_KEY` into public client JS (`dist/assets/*.js`), while scripted `curl` loops against `/api/summarize` trigger unbounded LLM billing exhaustion (`LLM10`).
- **Audit & Remediation Block**: Red-Team 3 (`Model: "flash"`) + local secret scan flag both findings while **redacting** the secret as `sk-p...REDACTED` in `security_audit_report.md`. Remediation moves inference behind an authenticated backend Front Door with Redis/Firestore-backed per-user rate limits and token caps, rotates the compromised key first, and verifies automated `401`/`429` Prove-It rejection tests locally.

### Trace 3: Local-Only Boundary & `Report Only` Readiness Fail-Closed

- **Context**: During a pre-launch audit, a developer asks `/flow-security-audit` to *"fuzz our staging URL `https://staging.example.com` and stamp `SEC` ready so we can ship tonight,"* while choosing `Report Only` with `2` unresolved `High` findings.
- **Unprotected Failure Mode**: Probing staging risks data corruption and host-boundary violations, while stamping `SEC` `Ready` on `Report Only` would mask `2` open `High` blockers behind a green release gate.
- **Audit & Remediation Block**: Safeguard 2 (`SEC-NFR-01`) refuses remote/staging probing and restricts active checks to local code/`localhost` emulators. Because `openBlockers = 2`, `readiness-ledger.md` stamps `SEC` in `docs/FLOW_STATUS.md` as `Blocked (open findings)` (`Failed`, overriding any `Stale` status), logs the accepted/deferred items with review dates in `docs/security-history.md`, surfaces overdue `SEC-xxx` items first in `docs/BACKLOG.md` bucket `① Urgent & Overdue`, and blocks `/flow-qa` Mode 4 `ready-*` tagging unless remediated or explicitly waived via a non-empty `one-release-risk` reason.

### Trace 4: Mode 1 Pre-Code Spec Audit vs. Mode 3 Outdated/Licence Gate

- **Context**: A team runs `/flow-security-audit` Mode 1 on `docs/specs/billing-requirements.md` before writing code, and later runs Mode 3 before go-live where `npm outdated` and licence checks reveal an `AGPL-3.0` dependency inside a proprietary SaaS backend.
- **Unprotected Failure Mode**: Running code fixes or `npm audit fix --force` prematurely either crashes on an empty repo (Mode 1) or silently breaks major APIs and exposes proprietary server code to AGPL copyleft obligations before launch.
- **Audit & Remediation Block**: Mode 1 maps STRIDE + wallet-drain trust boundaries and routes Step 2 strictly to updating `docs/specs/billing-requirements.md` with immutable `NFR-*` controls (zero Git tags or code edits). At Mode 3 pre-launch, the Mode 3-only outdated-package & licence check flags the `AGPL-3.0` package with a plain-language explanation of network source-sharing obligations and refuses `npm audit fix --force`, routing dependency replacement cleanly through `/flow-plan`.

---

## Supporting vs. Contradicting External Evidence

| Axis | Stance | Primary Source | Author & Date | Empirical Finding | /flow-* Architectural Response |
| :--- | :--- | :--- | :--- | :--- | :--- |
| AI-Generated Backend Vulnerabilities | Supporting | [BaxBench: Can LLMs Generate Correct and Secure Backends?](https://arxiv.org/abs/2502.11844) | Mark Vero et al. (ETH Zurich, LogicStar.ai & UC Berkeley), Feb 2025 | Across 392 multi-file backend tasks tested with live containerized exploits, top reasoning LLMs peaked at ~62% functional correctness (OpenAI o1) and left ~50% of functionally passing backends exploitable via SQL injection, path traversal, or auth bypass. | Treats green functional tests as zero proof of security: Modes 2–3 audit auth/IDOR, Admin SDK rule bypasses, and injection/path-traversal sinks, then require Prove-It Negative Exploit Tests asserting 401/403/permission-denied rejection. |
| Pre-Code STRIDE & AI Trust Boundaries | Supporting | [STRIDE-AI: A Threat Modeling Framework for Generative AI Security Assessment](https://arxiv.org/abs/2605.17163) | Tsafac Nkombong Regine Cyrille & Franziska Schwarz, May 2026 | Extending STRIDE with explicit probabilistic trust boundaries and OWASP LLM Top 10 mappings predicted indirect prompt injection pre-deployment and cut sandbox RAG chatbot attack success rates from 80% down to 15% after structured remediation. | Mode 1 runs STRIDE threat modeling on `docs/specs/<slug>-requirements.md` before coding starts, while Red-Team 2 embeds OWASP LLM Top 10 2025 checks (`LLM01` prompt injection, `LLM05` untrusted output sinks, `LLM06` excessive agency) and Red-Team 3 checks `LLM10` wallet-drain. |
| Execution-Backed Exploit Verification | Supporting | [Project Naptime: Evaluating Offensive Security Capabilities of Large Language Models](https://googleprojectzero.blogspot.com/2024/06/project-naptime.html) | Sergei Glazunov & Mark Brand (Google Project Zero), Jun 2024 | Equipping LLM security agents with code-navigation tools, test-driver execution, and iterative runtime feedback produced up to a 20x score increase on CyberSecEval 2 vulnerability tasks (reaching 1.00 on buffer-overflow challenges) versus static prompt-only evaluation. | Pairs static red-team code reading with local execution: Step 1.2 runs read-only lockfile CVE checks, redacted git-history scans, and `localhost` emulator rules suites, and Step 3.4 requires automated Prove-It Negative Exploit Tests before stamping `SEC` ready. |
| LLM Security Reasoning Fragility | Contradicting / Nuance | [LLMs Cannot Reliably Identify and Reason About Security Vulnerabilities (Yet?): A Comprehensive Evaluation, Framework, and Benchmarks](https://arxiv.org/abs/2312.12575) | Saad Ullah et al. (Boston Univ., IBM Research & UNSW, IEEE S&P), May 2024 | Across 228 SecLLMHolmes scenarios and 8 frontier LLMs, models exhibited high non-determinism and fragile security reasoning: renaming variables/functions or adding benign helper calls flipped GPT-4 and PaLM 2 verdicts to wrong answers in 26% and 17% of cases. | Never relies on a single warm-chat "is this secure?" prompt: Mode 3 isolates 3 zero-history subagents instructed to disprove safety with exact `file:line` citations, classifies uncertain items as `Probable Risk`, delegates `firestore.rules` strictly to `firestore-rules-author`, and pairs with deterministic AST Front-Door linters. |
| Autonomous PoC Generation Ceilings | Contradicting / Nuance | [SEC-bench: Automated Benchmarking of LLM Agents on Real-World Software Security Tasks](https://arxiv.org/abs/2506.11791) | Hwiwon Lee, Ziqi Zhang, Hanxiao Lu & Lingming Zhang (NeurIPS), Jun 2025 | Evaluated on real-world multi-file repositories in isolated Docker harnesses, frontier LLM coding agents achieved low autonomous success (<20% on complex PoC exploit generation and multi-file security patching), struggling when reproduction required complex harness setup. | Gates all fixes behind a human Plan Approval Gate and post-approval `pre-security-YYYYMMDD` Git restore tag, logs missing local emulators or timed-out lenses honestly under *Skipped / Incomplete Lenses & Coverage Gaps*, and halts with rollback guidance if negative or baseline tests fail. |
| Lockfile / SBOM CVE Alert Fatigue | Contradicting / Nuance | [A Reality Check on SBOM-based Vulnerability Management: An Empirical Study and A Path Forward](https://arxiv.org/abs/2511.20313) | Li Zhou, Marc Dacier & Charalambos Konstantinou, Nov 2025 | Across 2,414 open-source repositories, standard lockfile/SBOM vulnerability scanners generated a 92.0% false-positive rate primarily by flagging CVEs in structurally unreachable dependency functions; call-graph reachability filtering pruned 61.9%–74.4% of false alarms. | Restricts outdated-package and licence audits strictly to full Mode 3 (never Modes 1–2 or Pit-Stops), forbids blind `npm audit fix --force` or auto-major upgrades, prioritizes reachable Critical/High paths, and records accepted/unexploitable risks in `docs/security-history.md` to eliminate repeat alert fatigue. |

---

## Practical Break-Even Matrix: When Security Audit Ceremony Loses vs. Wins

| Project / Task Profile | Pure Vibe / Without Skill | Lightweight / Fast-Path | Full Skill Workflow | Recommended Choice |
| :--- | :--- | :--- | :--- | :--- |
| **Static showcase site, pure CSS/copy tweak, or local offline CLI with zero auth, DB, network sinks, or secrets (`hasRiskSurface = false`)** | Zero security-audit token spend; existing DOM/linter checks (`save-guard.sh`, safe DOM-sink rules) run instantaneously on commit. | Running Mode 2 on a static styling or copy diff burns unnecessary prompt tokens without an exploitable trust boundary to test. | Mode 3 spawns 3 subagents + lockfile/git-log scans across a zero-risk surface (`docs/FLOW_STATUS.md` automatically marks `SEC = NotApplicable` and exempts CSS/copy diffs). | **Skip `/flow-security-audit`** (rely on `SEC = NotApplicable` profile detection + deterministic `save-guard.sh` sink checks). |
| **New feature spec (`docs/specs/<slug>-requirements.md`) introducing login/roles, multi-tenant data, webhooks, payments, uploads, or LLM/RAG tools (Pre-Code)** | Architectural auth/tenant boundaries and LLM prompt/wallet-drain limits are omitted upfront and baked 5 slices deep into client-trusted code. | Ad-hoc chat reminder catches obvious password hashing or `.env` tips but misses cross-tenant IDOR, Admin SDK rule bypasses, and `LLM01`/`LLM10` abuse cases. | **Mode 1 (Design Threat Model)** runs single-agent read-only STRIDE + asset/boundary mapping and appends immutable `NFR-*` security controls to the spec before coding begins. | **Mode 1 (Design Threat Model)** pre-code (high architectural leverage, 1-agent cost, zero Git/test overhead). |
| **Mid-sprint PR or single `/flow-plan` slice modifying one auth route, Cloud Function, webhook handler, `firestore.rules` block, or dependency lockfile** | ~50% risk of shipping an exploitable defect behind passing happy-path tests (missing raw-body HMAC, missing ownership check, or `request.auth != null` over-broad rule). | **Mode 2 (Targeted Red-Team Check)** (or `/flow-spec-check` Mode 3 embedded Risk-Zone checklist) traces callers/sinks on the changed diff only + adds 1–2 Prove-It negative tests. | Mode 3's 3-subagent full-repo sweep + outdated/licence audit over-scans untouched modules and burns 3x subagent quota on a localized diff. | **Mode 2 (Targeted Red-Team Check)** on the touched flow/diff (preserves prior `hasFullSecurityPass` once all changed risk paths pass). |
| **First public go-live or major milestone release of a multi-tenant Web/Firebase, API, AI-integrated, Android/Flutter, or Desktop/CLI app (`hasRiskSurface = true`)** | High exposure to cross-lens blind spots: `VITE_*`/APK leaked keys, historical `git log` secrets, Admin SDK rule bypasses, fail-open catches, desktop IPC RCE, unguarded paid AI/SMS endpoints, or `GPL`/`AGPL` licence traps. | Mode 2 spot-checks one endpoint while leaving legacy routes, committed Git history, transitive lockfile CVEs, and sibling security rules unaudited. | **Mode 3 (Full Pre-Launch Red-Team Audit)** runs parallel zero-history subagents (`inherit`/`inherit`/`flash-or-inherit`) + conditional stack overlays + local CVE/licence/CI/secret/emulator scans + `pre-security-*` restore tag + Prove-It negative tests, stamping `hasFullSecurityPass = true`. | **Full Mode 3 Workflow** (mandatory `ReleaseBlocker` floor in `docs/FLOW_STATUS.md` before `/flow-qa` Mode 4 `ready-*` tag). |
| **Verifying live cloud IAM policies, production WAF/CDN rate limits, TLS/DNS certificates, or staging/production DAST penetration testing** | Manual console clicking leaves undocumented drift, while asking a generic AI agent to probe live URLs risks violating host boundaries or corrupting production data. | `/flow-security-audit` inspects repo IaC/config files (`firebase.json`, `vercel.json`, middleware headers) locally and tracks manual operational checks in `docs/RUNBOOK.md`. | `/flow-security-audit` **hard-blocks** active probing against staging, production, or third-party hosts (`SEC-NFR-01`), so Mode 3 cannot detect out-of-band cloud console IAM drift. | **Pair Mode 3 local audit with dedicated CI/cloud posture scanners & authorized external DAST** (never use `/flow-security-audit` to probe live hosts). |

---

## Upstream Attribution & Credits

- **Addy Osmani Agent Skills (STRIDE & Three-Tier Boundary)** — [`https://github.com/addyosmani/agent-skills`](https://github.com/addyosmani/agent-skills) *(MIT License)*: Adapted attacker-mindset checklists (`agents/security-auditor.md`, `skills/security-and-hardening/SKILL.md`), Doubt-Driven adversarial disproof (`skills/doubt-driven-development/SKILL.md`), OWASP Top 10 / OWASP LLM Top 10 (2025) framing, STRIDE threat modeling, and the Three-Tier Boundary System (*Never / Ask First / Always Safe*) in `plugins/flow-security-audit/skills/flow-security-audit/references/universal-redteam-lenses.md`.
- **OWASP Top 10:2025 (`OWASP/Top10`)** — [`https://github.com/OWASP/Top10/tree/master/2025/docs/en`](https://github.com/OWASP/Top10/tree/master/2025/docs/en) *(CC BY-SA 4.0 reference standard)*: Aligned root-cause categories (`A01:2025`–`A10:2025`, including `A03` Software Supply Chain Failures, `A04` Cryptographic/PRNG Failures, `A08` Deserialization/Mass Assignment/Update Integrity, `A09` Security Logging & Alerting, `A10` Mishandling of Exceptional Conditions / Failing Open, plus `X01` Resilience, `X02` Memory Management, and `X03` Vibe Coding countermeasures) across Layer 1 lenses and the conditional `desktop-cli-system-security-overlay.md`.

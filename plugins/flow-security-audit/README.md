# Flow Security Audit (`/flow-security-audit`)

An attacker-mindset threat-modeling and red-team security audit plugin for Antigravity—aligned with **OWASP Top 10:2025** (`A01`–`A10`, `X01`–`X03`), **OWASP LLM Top 10 2025**, and **user-system / endpoint protection**—designed to catch exploitable app, endpoint, supply-chain, and wallet-drain risks before shipping with **zero always-on global rule tokens**.

## 3 Audit Modes

| Mode | When to Use | What It Does |
| :--- | :--- | :--- |
| **1. Design Threat Model** | Before coding a new feature or spec (`docs/specs/<slug>-requirements.md`) | Maps assets, entry points, trust boundaries, STRIDE attacker scenarios, and required `NFR-*` controls. |
| **2. Targeted Red-Team Check** | After implementing or changing a high-risk flow | Focused red-team review of a specific auth flow, endpoint/Cloud Function, webhook, payment path, AI feature, or recent diff (checking Security Front-Door boundary imports). |
| **3. Full Pre-Launch Red-Team Audit** | Before release or major milestones | Spawns **parallel zero-history `research` subagents** (auto-elevating Red-Team 3 to `"inherit"` on crypto/CI/auto-updater/desktop-CLI surfaces and sharding per package on `> ~40k` LOC repos) plus conditional Layer 2 stack overlays and safe local-only automated checks. |

## Strict Local-Only Safety Boundary

- **100% Read-Only Assessment First**: During assessment, zero workspace files are modified—only `security_audit_report.md` is generated until you approve a remediation plan.
- **Local-Only Active Checks**: Active checks (dependency CVE audits, secret/Git-history scans, local emulator rules tests) run strictly against local source code, `localhost`, and local emulators. `/flow-security-audit` **never** scans, fuzzes, or sends attack payloads to live production, staging, or external third-party hosts.
- **Specialist Firebase Rules Hygiene**: Consults `firebase-security-rules-auditor` when Firestore/Storage rules exist and strictly delegates any `firestore.rules` creation or edits to the `firestore-rules-author` subagent.
- **Prove-It Negative Exploit Tests & Decision Memory**: Approved fixes create a `pre-security-YYYYMMDD` Git tag, include negative tests proving each exploit is blocked, and track resolved/accepted risks in `docs/security-history.md`.

## Stack Overlays & Lenses

- **Layer 1 — Universal Red-Team Lenses** ([universal-redteam-lenses.md](skills/flow-security-audit/references/universal-redteam-lenses.md), adapted from MIT-licensed `addyosmani/agent-skills` and aligned with **OWASP Top 10:2025** & **OWASP LLM Top 10 2025**):
  1. **Red-Team 1**: Auth, Access Control, CSRF/Session & Fail-Closed Business-Logic Abuse (`A01`, `A06`, `A07`, `A10`: IDOR, privilege escalation, server/Admin SDK rule bypass, CSRF, session fixation/revocation, JWT `alg`/`aud`/`iss`, webhook forgery, replay/race/double-spend, fail-open catches & partial rollbacks)
  2. **Red-Team 2**: Injection, Parsers/Deserialization, Input Boundaries & AI/API Safety (`A01-SSRF`, `A02-XXE`, `A05`, `A08`, `X01`, `LLM 2025`: SQL/NoSQL/ORM/command & `--` CLI argument injection, deserialization, prototype pollution & mass assignment, XSS/clickjacking, SSRF, path/link traversal, XXE/SVG & zip-bomb caps, uploads/CSV formula injection, LLM safety, CORS/CSP/cookies)
  3. **Red-Team 3**: Secrets, Cryptography, Supply Chain, Audit Logging & Wallet-Drain / Resilience (`A03`, `A04`, `A08`, `A09`, `A10`, `X01`: hardcoded & Git-history secrets, client-exposed keys, CSPRNG/broken ciphers/`no-store` caching, CVEs/licences, SRI/signatures, CI workflow & IDE/MCP/`postinstall` hooks, security audit logging + log-injection neutralization, exception resource cleanup, rate limits/quotas/App Check)
- **Layer 2 — Conditional Auto-Detected Stack Overlays (`0` tokens when absent)**:
  - **Web / Firebase / Firestore** ([web-firebase-security-overlay.md](skills/flow-security-audit/references/web-firebase-security-overlay.md)) — auto-loaded when `package.json`, `firebase.json`, `firestore.rules`, or `storage.rules` is present.
  - **Android / Flutter / SQLite** ([android-flutter-security-overlay.md](skills/flow-security-audit/references/android-flutter-security-overlay.md)) — auto-loaded when `pubspec.yaml` or `android/` is present.
  - **Desktop / CLI / Local-System & Agent Tooling** ([desktop-cli-system-security-overlay.md](skills/flow-security-audit/references/desktop-cli-system-security-overlay.md)) — auto-loaded **only** when shipped Electron, Tauri (`src-tauri/`), active desktop UI (`windows/`/`macos/`/`linux/`/WPF/MAUI), published CLI `"bin"`/`[project.scripts]`/`cmd/`/`[[bin]]`, shipped `localhost` daemons, C/C++/`unsafe` Rust/FFI (`X02:2025`), or MCP/IDE plugins exist (excluding repo dev hooks or unused scaffolds).

## Plugin Structure

```text
plugins/flow-security-audit/
├── plugin.json
├── README.md
├── assets/
│   └── logo.svg
└── skills/
    └── flow-security-audit/
        ├── SKILL.md
        └── references/
            ├── universal-redteam-lenses.md
            ├── web-firebase-security-overlay.md
            ├── android-flutter-security-overlay.md
            ├── desktop-cli-system-security-overlay.md
            └── security-report-template.md
```

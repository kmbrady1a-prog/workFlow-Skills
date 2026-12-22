# Layer 1: Universal Red-Team Security Lenses (Any Language & Any Storage)

> **Open-Source Attribution & Standards**: Adapted from `addyosmani/agent-skills` (`agents/security-auditor.md`, `skills/security-and-hardening/SKILL.md`, and `skills/doubt-driven-development/SKILL.md`, MIT License) and aligned with **OWASP Top 10:2025** (`OWASP/Top10` `A01:2025`–`A10:2025`, `X01:2025`–`X03:2025`) and **OWASP Top 10 for LLM Applications 2025**.

**Attacker-Mindset Framing**: Assume every trust boundary is hostile and the author was overconfident. Try to **disprove** that a control works rather than validating happy paths. Follow **Doubt-Driven** discipline: pass fresh-context reviewers the code/contract and ask *"how can an attacker break or bypass this?"*—never ask *"is this secure?"*.

Load conditional Layer 2 overlays (`web-firebase-security-overlay.md`, `android-flutter-security-overlay.md`, and/or `desktop-cli-system-security-overlay.md`) alongside these lenses only when detected.

**Embedded Mode 3 Risk-Zone Attacker Checklists**: When `/flow-spec-check` Mode 3 runs on a `reliability-loop.md` § Risk zones diff, pass **only** the matching section(s) below + matching active Layer 2 overlay section (strip builder reasoning):
- **Auth / login / sessions / permissions**: `Red-Team 1` (Access Control, Admin Bypass, Auth/CSRF/Session, Fail-Closed) + Web §1–2 / Android §2–3 / Desktop §1–2
- **Security rules (`firestore.rules`, `storage.rules`)**: Web §1 (+ `firebase-security-rules-auditor`) + `Red-Team 1` (Admin Bypass, Fail-Closed)
- **Payments / billing / outbound email, SMS, notifications**: `Red-Team 1` (Webhooks, Replay/Race, Fail-Closed) + `Red-Team 3` (Wallet-Drain/DoS, Audit Logging) + Web §2, §4
- **DB schema / migrations / user-data deletion**: `Red-Team 1` (IDOR/Access, Atomic Rollback) + `Red-Team 2` (Injection, Deserialization/Mass Assignment, Path Traversal) + Android §1 / Desktop §3
- **Secrets / `.env*` / deploy / CI / desktop-CLI config**: `Red-Team 3` (Secrets, Crypto, Supply-Chain/CI) + `Red-Team 2` (Headers/CORS) + Web §3 / Android §1, §4 / Desktop §1–4

---

## Red-Team 1: Auth, Access Control & Business-Logic Abuse

- **Broken Access Control & IDOR (OWASP A01)**:
  - Does every endpoint, Cloud Function, RPC, or query verify **resource ownership or tenant/role membership**—not merely that the caller is logged in (`auth != null`)?
  - Can an attacker swap an `id`, `userId`, `orgId`, `accountId`, or `docId` parameter in URL, query, body, or route state to read/modify/delete another user's record?
  - Are admin/staff/moderator checks enforced server-side on **every** privileged route and background action, rather than hidden only in client UI?
- **Server / Admin SDK Rule Bypass**:
  - Backends, Cloud Functions, cron jobs, and admin scripts using Admin SDK / service-role keys **bypass database security rules (RLS / Firestore Rules) completely**. Verify every privileged server entry point enforces its own explicit auth, role, and ownership checks.
- **Authentication, CSRF, Session & Token Hygiene (`OWASP A01`, `A07:2025`)**:
  - Are passwords hashed with `argon2`, `scrypt`, or `bcrypt` (>=12 rounds)? Are reset / magic-link tokens CSPRNG-generated, single-use, and short-lived? Do login/signup/recovery flows avoid account-enumeration message/timing oracles and knowledge-based Q&A?
  - Do web sessions rotate session IDs on login/privilege change (`CWE-384`), enforce server-side session/SSO revocation on logout & idle/absolute timeouts (`CWE-613`), use `httpOnly` + `secure` + `sameSite` cookies (not `localStorage` tokens), and enforce **CSRF** protection (`Origin` check + anti-CSRF token, `CWE-352`) on cookie-authenticated mutations?
  - Do JWT verifiers pin allowed algorithms (rejecting `alg: none`/key-confusion) and validate `iss`, `aud`, `exp`, and scopes? Do OAuth flows enforce PKCE, `state`, and strict redirect allowlists (`CWE-601`)?
- **Webhook & Third-Party Signature Forgery**:
  - Do payment, SMS, email, or automation webhooks (Stripe, Twilio, GitHub, etc.) verify HMAC/cryptographic signatures using the **raw request body** and constant-time comparison before trusting the payload?
- **Replay, Race Conditions & Business-Logic Abuse (`OWASP A06:2025`)**:
  - Can an attacker race concurrent requests (double-tap, parallel `curl`) to double-spend credits, redeem a one-time promo/coupon twice, bypass inventory/capacity limits, or bypass rate limits (TOCTOU)?
  - Are multi-step flows (checkout, approval, state transitions) validated server-side so an attacker cannot skip steps (`CWE-841`) or submit negative quantities/prices?
- **Fail-Closed Exception Handling & Atomic Rollback (`OWASP A10:2025`, `CWE-636`)**:
  - Hunt `try/catch`, timeout, missing-parameter (`CWE-234`), or fallback branches in auth, permission, rate-limit, App Check, entitlement, or webhook guards that **fail open** (defaulting to `true`/allow on error) or leave multi-step mutations partially committed without full transaction rollback.

---

## Red-Team 2: Injection, Input Boundaries & AI/API Safety

- **Injection & Argument Injection (`OWASP A05:2025`, `CWE-88`)**:
  - Trace all untrusted input (HTTP params, headers, webhooks, job payloads, filenames, another process's CLI/env, and **LLM output**) to DB/ORM queries (`SELECT`/HQL/raw ORM filters, NoSQL `$where`/operator objects, dynamic column/sort names), CRLF headers (`CWE-93`/`113`), and process spawns (`exec`, `spawn` with `shell: true`). Require parameterized queries, `shell: false` argument arrays, and `--` end-of-options delimiters so leading `-`/`--` values cannot inject CLI flags (`CWE-88`).
- **Deserialization, Prototype Pollution & Mass Assignment (`OWASP A08:2025`, `CWE-502`, `CWE-915`)**:
  - Flag unsafe deserializers (`pickle`, `yaml.load` without `SafeLoader`, `ObjectInputStream`, `BinaryFormatter`, `unserialize`), JS/TS `__proto__`/`constructor.prototype` deep-merge pollution, and ORM/API **mass assignment** (binding raw `req.body` directly into DB models without an explicit field allowlist, letting callers set `role`, `tenantId`, `isAdmin`, or `balance`).
- **XSS, UI Redressing & Unsafe HTML/DOM Sinks (`CWE-79`, `CWE-1021`, `CWE-1022`)**:
  - Hunt `innerHTML`, `outerHTML`, `document.write`, `dangerouslySetInnerHTML`, `v-html`, `eval()`, `new Function()`, `javascript:`/`data:` URIs, missing `frame-ancestors`/`X-Frame-Options` (clickjacking), and external `target="_blank"` links exposing `window.opener` without `rel="noopener"`.
- **SSRF (`OWASP A01:2025`, `CWE-918`)**:
  - For any server-side `fetch`/HTTP request using a user-supplied or imported URL (webhooks, link previews, image proxies, URL imports): verify scheme/host allowlists, resolve **all** DNS records, block loopback/private/link-local (`127.0.0.0/8`, `10.0.0.0/8`, `169.254.169.254`, `::1`, `fc00::/7`), disable redirects, and guard against DNS-rebinding TOCTOU.
- **Path/Link Traversal, XXE, Decompression Bombs & Uploads (`A01`, `A02`, `X01:2025`)**:
  - For file reads, downloads, archive extraction ("Zip Slip"), or file delete/move/overwrite calls: require symlink/hardlink resolution (`realpath`, `CWE-59`/`61`/`65`), verification under an **allowlisted root**, pre-operation ownership evidence, and **uncompressed byte + entry-count caps** against zip/gzip bombs (`CWE-409`).
  - Disable external entities/DTDs in XML/SVG/DOCX parsers (`XXE` / Billion Laughs, `CWE-611`/`776`). Restrict uploads by MIME allowlist, size cap, **magic-byte inspection**, randomized keys, and non-executable serving (`Content-Disposition: attachment` + `nosniff`, especially `.svg`/`.html`); neutralize leading `=`, `+`, `-`, `@`, `\t`, `\r` in CSV/Excel exports.
- **AI / LLM Security (OWASP Top 10 for LLM Applications 2025)**:
  - **Untrusted Model Output (LLM05)**: Is LLM output ever passed into `eval`, SQL, shell commands, `innerHTML`, or file paths without schema parsing and output encoding?
  - **Prompt Injection & System-Prompt Boundary Illusion (LLM01)**: Can untrusted user text, fetched URLs, or uploaded PDFs hijack instructions? Are permissions enforced in code rather than relying on the system prompt?
  - **Sensitive Data / Cross-Tenant Leakage (LLM02, LLM07, LLM08)**: Are secrets, PII, or other tenants' RAG embeddings/documents kept out of the prompt context window?
  - **Excessive Agency (LLM06)**: Are AI tool/function calls least-privilege, argument-validated, and gated by explicit user confirmation for destructive/external actions?
- **Security Headers, CORS, Error Leaks & Privacy**:
  - Check CORS (`Access-Control-Allow-Origin: *` paired with `Allow-Credentials: true`, or reflecting arbitrary `Origin`), missing CSP/HSTS/`X-Content-Type-Options`/`X-Frame-Options`, stack traces/SQL errors returned to clients, and PII logged or retained without stated purpose, TTL, or end-to-end deletion (including caches/backups).

---

## Red-Team 3: Secrets, Supply Chain & Wallet-Drain / DoS Abuse

- **Secrets in Code, Env & Git History**:
  - Hunt hardcoded API keys, service-account JSONs, private keys (`BEGIN RSA/EC/PRIVATE KEY`), webhook secrets, and database URLs with credentials in source files, build configs, test fixtures, or tracked `.env*` files.
  - Check recent and historical Git commits (`git log -p` / staged diffs) for leaked credentials—**a secret committed to a remote is compromised immediately; rotate first, then purge history**.
  - **Never print raw secrets in reports**—always redact to prefix/last-4 only.
- **Client-Exposed Privileged Keys**:
  - Verify server-only keys (Twilio Auth Tokens, Stripe secret keys, Firebase Admin credentials, server LLM keys) are never bundled into client apps (`VITE_*`, `REACT_APP_*`, `NEXT_PUBLIC_*`, Dart `--dart-define` secrets, Android `BuildConfig`/strings).
- **Cryptography, Randomness & Sensitive Caching (`OWASP A04:2025`)**:
  - Hunt weak PRNGs (`Math.random()`, predictable seeds `CWE-330`–`342`/`1241`) generating tokens, OTPs, nonces, or IDs; broken/unauthenticated crypto (`MD5`, `SHA1`, AES-ECB, unauthenticated CBC, reused IVs/nonces `CWE-323`/`327`, hardcoded keys); disabled TLS cert/hostname checks (`CWE-295`–`297`, `rejectUnauthorized: false`); and sensitive responses missing `Cache-Control: no-store`.
- **Dependencies, Supply-Chain & Artifact Integrity (`OWASP A03:2025`, `A08:2025`)**:
  - Check competing lockfiles, unpinned package managers, unmaintained/typosquatted packages (`CWE-1104`), unreviewed `postinstall`/lifecycle scripts, reachable Critical/High CVEs (`npm audit`, `pip-audit`, `dotnet list package --vulnerable`), third-party CDN scripts/downloads/auto-updates missing SRI or signature checks (`CWE-494`/`829`), CI/CD workflow injection (`.github/workflows` interpolating untrusted `${{ github.event.* }}` into `run:`), and untrusted `.vscode/tasks.json` or `.mcp.json` hooks.
- **Security Audit Logging, Alerting & Exception Cleanup (`OWASP A09:2025`, `A10:2025`)**:
  - Verify failed logins, permission denials (`403`), role/privilege changes, webhook verification failures, and high-value mutations emit structured audit logs (`CWE-778`) with anomaly alerting hooks, while neutralizing CRLF/ANSI control chars against log injection (`CWE-117`), keeping PII/tokens out of logs (`CWE-532`), and releasing file/stream/lock handles in `finally`/cleanup blocks on exceptions (`CWE-460`).
- **Wallet-Drain, Billing Exhaustion & Resilience (`LLM10` / `OWASP X01:2025`)**:
  - Check paid or metered capabilities (SMS/Twilio, email, LLM/AI inference, image/video generation, expensive DB aggregations, PDF/export rendering):
    - Are endpoints protected by authentication, per-user/IP **rate limiting** (backed by a shared store like Redis/Firestore when multi-instance or serverless—never in-memory only), **token/cost/size quotas**, and bot/app attestation (e.g., Firebase App Check) where appropriate?
    - Are auth/login/OTP/reset endpoints strictly rate-limited (e.g., ~10 attempts per 15 min) against brute-force and SMS-pumping attacks?
    - Are database queries bounded (`limit`/pagination, max page size), uploads size-capped, and regexes safe from catastrophic backtracking (ReDoS)?

# Layer 1: Universal Red-Team Security Lenses (Any Language & Any Storage)

> **Open-Source Attribution & Standards**: Adapted from `addyosmani/agent-skills` (`agents/security-auditor.md`, `skills/security-and-hardening/SKILL.md`, and `skills/doubt-driven-development/SKILL.md`, MIT License) and aligned with **OWASP Top 10:2025** (`OWASP/Top10` `A01:2025`–`A10:2025`, `X01:2025`–`X03:2025`) and **OWASP Top 10 for LLM Applications 2025**.

**Attacker-Mindset**: Assume every trust boundary is hostile; try to **disprove** controls rather than validating happy paths (**Doubt-Driven**: ask fresh-context reviewers *"how can an attacker break this?"*, never *"is this secure?"*).

Load Layer 2 overlays (`web-firebase`, `android-flutter`, `desktop-cli-system`) only when detected.

**Embedded Mode 3 Risk-Zone Attacker Checklists**: When `/flow-spec-check` Mode 3 runs on a `reliability-loop.md` § Risk zones diff, pass **only** the matching section(s) below + matching active Layer 2 overlay section (strip builder reasoning):
- **Auth / login / sessions / permissions**: `Red-Team 1` (Access Control, Admin Bypass, Auth/CSRF/Session, Fail-Closed) + Web §1–2 / Android §2–3 / Desktop §1–2
- **Security rules (`firestore.rules`, `storage.rules`)**: Web §1 (+ `firebase-security-rules-auditor`) + `Red-Team 1` (Admin Bypass, Fail-Closed)
- **Payments / billing / outbound email, SMS, notifications**: `Red-Team 1` (Webhooks, Replay/Race, Fail-Closed) + `Red-Team 3` (Wallet-Drain/DoS, Audit Logging) + Web §2, §4
- **DB schema / migrations / user-data deletion**: `Red-Team 1` (IDOR/Access, Atomic Rollback) + `Red-Team 2` (Injection, Deserialization/Mass Assignment, Path Traversal) + Android §1 / Desktop §3
- **Secrets / `.env*` / deploy / CI / desktop-CLI config**: `Red-Team 3` (Secrets, Crypto, Supply-Chain/CI) + `Red-Team 2` (Headers/CORS) + Web §3 / Android §1, §4 / Desktop §1–4

---

## Red-Team 1: Auth, Access Control & Business-Logic Abuse

- **Broken Access Control & IDOR (OWASP A01)**:
  - Verify every endpoint/Function/RPC/query checks **resource ownership or tenant/role**, not just `auth != null`.
  - Test swapping `id`/`userId`/`orgId`/`accountId`/`docId` in URL, query, body, or route state for cross-user access.
  - Enforce admin/staff/mod checks server-side on **every** privileged route/job, not just client UI.
- **Server / Admin SDK Rule Bypass**:
  - Admin SDK / service-role keys **bypass DB rules (RLS/Firestore)**; verify every server entry point enforces auth, role, and ownership.
- **Authentication, CSRF, Session & Token Hygiene (`OWASP A01`, `A07:2025`)**:
  - Are passwords hashed with `argon2`, `scrypt`, or `bcrypt` (>=12 rounds)? Are reset / magic-link tokens CSPRNG-generated, single-use, and short-lived? Do login/signup/recovery flows avoid account-enumeration message/timing oracles and knowledge-based Q&A?
  - Do web sessions rotate session IDs on login/privilege change (`CWE-384`), enforce server-side session/SSO revocation on logout & idle/absolute timeouts (`CWE-613`), use `httpOnly` + `secure` + `sameSite` cookies (not `localStorage` tokens), and enforce **CSRF** protection (`Origin` check + anti-CSRF token, `CWE-352`) on cookie-authenticated mutations?
  - Do JWT verifiers pin allowed algorithms (rejecting `alg: none`/key-confusion) and validate `iss`, `aud`, `exp`, and scopes? Do OAuth flows enforce PKCE, `state`, and strict redirect allowlists (`CWE-601`)?
- **Webhook & Third-Party Signature Forgery**:
  - Verify payment/SMS/email/automation webhooks (Stripe, Twilio, GitHub) check HMAC/crypto signatures over the **raw body** in constant time.
- **Replay, Race Conditions & Business-Logic Abuse (`OWASP A06:2025`)**:
  - Test concurrent requests (double-tap/parallel `curl`) for double-spend, duplicate promo/coupon redeem, or inventory/rate-limit TOCTOU.
  - Validate multi-step flows (checkout/approval/state) server-side against step-skipping (`CWE-841`) and negative qty/price.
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
  - Hunt hardcoded API/webhook keys, service-account JSONs, private keys (`BEGIN RSA/EC/PRIVATE KEY`), and DB URLs in code, configs, fixtures, or tracked `.env*`.
  - Check `git log -p`/staged diffs for leaked creds (**pushed secrets are compromised—rotate first, then purge**); **redact secrets** in reports to prefix/last-4.
- **Client-Exposed Privileged Keys**:
  - Ensure server keys (Twilio/Stripe/Firebase Admin/LLM) never bundle into clients (`VITE_*`, `REACT_APP_*`, `NEXT_PUBLIC_*`, `--dart-define`, `BuildConfig`).
- **Cryptography, Randomness & Sensitive Caching (`OWASP A04:2025`)**:
  - Hunt weak PRNGs (`Math.random()`, predictable seeds `CWE-330`–`342`/`1241`) generating tokens, OTPs, nonces, or IDs; broken/unauthenticated crypto (`MD5`, `SHA1`, AES-ECB, unauthenticated CBC, reused IVs/nonces `CWE-323`/`327`, hardcoded keys); disabled TLS cert/hostname checks (`CWE-295`–`297`, `rejectUnauthorized: false`); and sensitive responses missing `Cache-Control: no-store`.
  - **PQC Readiness & Crypto-Agility *(conditional)***: Check **only** on direct asymmetric crypto, self-managed TLS, cert pinning, or artifact/update signing (*never* flag managed cloud/CDN TLS edges like Firebase/Cloudflare/GCP/Vercel/Stripe). Require **TLS 1.3+** on self-managed endpoints; flag non-agile RSA/ECDSA/ECDH/EdDSA (or `AES-128` for long-lived archives) lacking versioned envelopes and brittle leaf/key cert pinning; recommend a light crypto inventory aligned to **NIST IR 8547 / CNSA 2.0 (`PP-26-4956`)** (`ML-KEM` FIPS 203, `ML-DSA` 204, `SLH-DSA` 205; 2030/2035) via platform TLS 1.3+ or vetted libs only (never hand-rolled PQC). Rate `Hardening Opportunity` (`Medium`/`Low`/`Info`) by default; `Probable Risk` (`High`) **only** for un-rotatable signing roots or 5–10+ yr HNDL data.
- **Dependencies, Supply-Chain & Artifact Integrity (`OWASP A03:2025`, `A08:2025`)**:
  - Check competing lockfiles, unpinned package managers, unmaintained/typosquatted packages (`CWE-1104`), unreviewed `postinstall`/lifecycle scripts, reachable Critical/High CVEs (`npm audit`, `pip-audit`, `dotnet list package --vulnerable`), third-party CDN scripts/downloads/auto-updates missing SRI or signature checks (`CWE-494`/`829`), CI/CD workflow injection (`.github/workflows` interpolating untrusted `${{ github.event.* }}` into `run:`), and untrusted `.vscode/tasks.json` or `.mcp.json` hooks.
- **Security Audit Logging, Alerting & Exception Cleanup (`OWASP A09:2025`, `A10:2025`)**:
  - Verify failed logins, permission denials (`403`), role/privilege changes, webhook verification failures, and high-value mutations emit structured audit logs (`CWE-778`) with anomaly alerting hooks, while neutralizing CRLF/ANSI control chars against log injection (`CWE-117`), keeping PII/tokens out of logs (`CWE-532`), and releasing file/stream/lock handles in `finally`/cleanup blocks on exceptions (`CWE-460`).
- **Wallet-Drain, Billing Exhaustion & Resilience (`LLM10` / `OWASP X01:2025`)**:
  - Check paid/metered capabilities (SMS/Twilio, email, LLM/AI, image/video gen, expensive DB queries, PDF/export): require auth, shared-store per-user/IP **rate limiting** (never in-memory only on multi-instance/serverless), **token/cost/size quotas**, and bot/app attestation (e.g., App Check) where appropriate.
  - Rate-limit auth/login/OTP/reset strictly (~10 attempts/15 min); bound DB queries (`limit`/pagination), cap upload sizes, and guard regexes against ReDoS.

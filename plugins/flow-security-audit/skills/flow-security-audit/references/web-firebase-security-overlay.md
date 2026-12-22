# Layer 2 Overlay: Web (React / Vite / JS / TS) & Firebase / Firestore Security

Load this overlay alongside `universal-redteam-lenses.md` whenever `package.json`, `firebase.json`, `firestore.rules`, or `storage.rules` is present. When rules files exist, also consult the `firebase-security-rules-auditor` skill checklist. Also serves as the embedded Mode 3 attacker checklist for Web/Firebase risk-zone diffs (slice by §1 Rules, §2 Functions, §3 Secrets/Headers, §4 XSS/Billing).

---

## 1. Firestore & Cloud Storage Security Rules (`firestore.rules`, `storage.rules`)
- **Mandatory Rules Hygiene**:
  - Remember: **any creation or modification of `firestore.rules` MUST be delegated to `firestore-rules-author`**—never edit `firestore.rules` directly in the main agent.
- **Common Exploitable Rule Flaws**:
  - Broad `allow read, write: if request.auth != null;` allowing any signed-in user to read/overwrite every other user's documents (cross-tenant IDOR).
  - **Role & Privilege Escalation**: Allowing `update` on a user profile doc without restricting `request.resource.data.diff(resource.data).affectedKeys()` or checking immutable fields (`role`, `isAdmin`, `subscriptionTier`, `credits`), letting a user promote themselves to admin.
  - **`create` vs. `update` Drift**: Enforcing ownership/schema rules on `create` while leaving `update` or `delete` looser (or vice versa).
  - **Missing Allowlist, Type & Size Bounds**: Missing `request.resource.data.keys().hasOnly([...])`, missing `is string` / `is int` / `is timestamp` checks, or unbounded string/array sizes allowing storage/read-cost abuse.
  - **Environment Drift**: `.dev` / emulator rules accidentally deployed to production, or `allow read, write: if true;` / time-bombed debug rules left in `firestore.rules`.
  - **Cloud Storage (`storage.rules`)**: Missing path-owner match (`/users/{userId}/...`), missing `request.resource.size < ...` and `request.resource.contentType.matches(...)` checks, or allowing public/overwrite uploads into shared prefixes.

## 2. Cloud Functions (`functions/`) & Admin SDK Bypass Risks
- **Admin SDK Bypasses Rules Completely**: Every `onCall`, `onRequest`, and Pub/Sub/trigger Cloud Function using `firebase-admin` operates with full admin privileges.
  - **Callable Functions (`onCall`)**: Must explicitly verify `request.auth` (or `context.auth`) is present, verify `request.auth.token` custom claims or authoritative role doc in Firestore, and verify ownership of every referenced document ID before reading/writing or triggering side effects (SMS, email, AI, payments).
  - **HTTP Functions (`onRequest`)**: Must manually parse and verify the `Authorization: Bearer <ID_TOKEN>` via `admin.auth().verifyIdToken(token)` (never trust a `uid` sent in `req.body` or `req.query`!), enforce CORS allowlists (never `*` with credentials), and verify webhook signatures (Stripe/Twilio) against the raw body.
  - **App Check & Quota Enforcement**: Verify expensive functions (AI generation, SMS/Twilio, OTP, bulk exports) enforce Firebase App Check (`enforceAppCheck: true` / token verification) and server-side rate limits/quotas so an attacker cannot script direct HTTP calls to drain your Firebase/Gemini/Twilio bill.

## 3. Client Bundle & `.env*` Secret Exposure
- **Bundler Prefix Leaks**: Inspect `.env*`, `vite.config.*`, and source code for private server secrets placed under client-bundled prefixes (`VITE_*`, `REACT_APP_*`, `NEXT_PUBLIC_*`).
  - Public Firebase Web config (`apiKey`, `authDomain`, `projectId`) is expected to be public (and protected via Rules + App Check + API key HTTP referrer/API restrictions).
  - **NEVER** expose `FIREBASE_SERVICE_ACCOUNT`, Twilio `AUTH_TOKEN`, Stripe `sk_live_`/`sk_test_`, Gemini/OpenAI server API keys, or webhook signing secrets in client code or client-prefixed env vars.
- **Hosting, Headers & Third-Party Integrity (`firebase.json` / `vercel.json` / server middleware)**:
  - Verify `Content-Security-Policy` (restricting `script-src`, `object-src 'none'`, `frame-ancestors`), `X-Content-Type-Options: nosniff`, `X-Frame-Options` / `frame-ancestors` (clickjacking), `Referrer-Policy`, and `Cache-Control: no-store` on sensitive API responses—and check `rewrites` so API/admin paths don't silently serve `index.html` or leak dev endpoints.
  - Require Subresource Integrity (`integrity="sha384-..."`) on external CDN scripts (`OWASP A08:2025`) and avoid wildcard parent-domain session cookies (`Domain=.example.com`) when subdomains point to third-party SaaS/CDNs.

## 4. Browser XSS, Active Uploads, Auth Storage & Firestore Billing Abuse
- **XSS, Tabnabbing & Active Upload Execution**: Hunt `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, unvalidated `href={userUrl}` (`javascript:` URI injection), external `target="_blank"` links missing `rel="noopener"`, unsafe markdown/HTML renderers, and user-uploaded `.svg`/`.html` files served inline from the app origin instead of `Content-Disposition: attachment` + `nosniff` / isolated sandbox bucket.
- **Token & Session Storage**: Flag auth/refresh tokens or sensitive PII stored in `localStorage`/`sessionStorage` when server-issued `httpOnly` session cookies should be used, and check logout flows for complete listener (`onSnapshot`) + local cache teardown.
- **Unbounded Queries & Trigger Loops (Wallet-Drain)**:
  - Flag client or function `getDocs(collection(...))` and broad root `onSnapshot` listeners without `where` tenant filters or `limit()`—attackers or normal traffic can trigger runaway Firestore read billing.
  - Check Firestore triggers (`onDocumentWritten` / `onDocumentUpdated`) for self-triggering infinite write loops and missing idempotency keys on outbound SMS/email/payment side effects.

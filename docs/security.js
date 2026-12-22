(function () {
  'use strict';

  var MODES = [
    {
      id: 'mode-1',
      shortLabel: 'Mode 1: Design Threat Model',
      title: 'Pre-Code Design Threat Model',
      when: 'When: Before coding login, roles, PII, payments, uploads, or external APIs',
      accentVar: 'var(--stage-1)',
      trigger: 'In Stage 1 alongside /flow-discuss-design and /flow-spec-check Mode 1',
      summary: 'Reviews docs/specs/<slug>-requirements.md before a line of code is written to catch missing trust boundaries and abuse cases early.',
      steps: [
        'Maps valuable assets: credentials, session tokens, PII, payment state, admin actions, and paid AI/SMS compute quotas.',
        'Maps every entry point and trust boundary (HTTP/callable APIs, forms, uploads, webhooks, deep links, LLM context and output).',
        'Walks STRIDE (Spoofing, Tampering, Repudiation, Information Disclosure, DoS / wallet-drain, Elevation of Privilege).',
        'Outputs SEC-xxx design findings and appends agreed NFR-* security controls and abuse-case criteria to the target spec.'
      ]
    },
    {
      id: 'mode-2',
      shortLabel: 'Mode 2: Targeted Red-Team',
      title: 'Targeted Red-Team Check',
      when: 'When: Right after changing auth, endpoints, webhooks, billing, or security rules',
      accentVar: 'var(--stage-2)',
      trigger: 'In Stage 2 or Stage 3 on a specific feature, Cloud Function, or Git diff',
      summary: 'Applies an adversarial lens to one risky flow or recent Git diff, tracing callers, downstream sinks, and local rule/lockfile checks.',
      steps: [
        'Identifies exact target files, endpoints, rules, or recent git diff commits and traces every caller and downstream sink.',
        'Tests attacker assumptions ("How would I bypass, forge, replay, or drain this?") using Universal Red-Team Lenses + stack overlays.',
        'Runs relevant safe local-only checks (local rules tests or lockfile CVE check if dependencies changed).',
        'Writes security_audit_report.md with plain-English impact and concrete Negative Verification Test plans.'
      ]
    },
    {
      id: 'mode-3',
      shortLabel: 'Mode 3: Full Pre-Launch Audit',
      title: 'Full Pre-Launch Red-Team Audit',
      when: 'When: Graduating a prototype to real users or before major releases',
      accentVar: 'var(--stage-4)',
      trigger: 'In Stage 4 before /flow-qa Mode 4 (Release Check) and docs/RUNBOOK.md sign-off (first go-live also runs outdated-package & licence checks)',
      summary: 'Spawns parallel zero-history read-only subagents (sharding per package on > ~40k LOC repos) plus conditional stack overlays and safe local dependency, licence, CI/hook, secret, Git-history, and emulator checks.',
      steps: [
        'Spawns Red-Team 1 (Auth, CSRF/Session & Fail-Closed Logic, inherit), Red-Team 2 (Injection/-- Args, Deserialization, XXE/Zip-Bombs & OWASP LLM 2025, inherit), and Red-Team 3 (Secrets, Crypto, Supply-Chain/CI, Audit Logging & Wallet-Drain, flash or inherit).',
        'Runs local-only automated checks: native lockfile CVE audit, outdated-package & licence check (flagging GPL/AGPL and unknown licences without auto-upgrading), CI workflow & repo hook check, redacted secret & Git-history grep, and localhost Firestore/Storage emulator tests.',
        'Records any timed-out lens or missing emulator explicitly under Skipped / Incomplete Lenses & Coverage Gaps.',
        'Presents P0 to P3 plain-English exploit report and lets you pick Critical & High Fixes, Full Hardening, or Report Only.'
      ]
    }
  ];

  var LENSES = [
    {
      id: 'rt-1',
      label: 'Red-Team 1: Auth, IDOR & Fail-Closed (inherit)',
      leftTitle: 'Red-Team 1 Focus (Model: inherit, OWASP A01/A06/A07/A10 reasoning)',
      checks: [
        'Broken Access Control & IDOR (OWASP A01): verifies ownership and tenant/role checks on every endpoint, not just auth != null.',
        'Server / Admin SDK Rule Bypass: checks Cloud Functions, cron jobs, and service-role workers that bypass Firestore Rules and SQL RLS.',
        'CSRF, Session Fixation, JWT & Enumeration (A07): argon2/scrypt/bcrypt, httpOnly + secure + sameSite + CSRF tokens, login session rotation, JWT alg/aud/iss checks, and PKCE.',
        'Fail-Closed Exceptions & Replay/Webhooks (A10): hunts try/catch guards that fail open on timeout/error, partial multi-step transactions lacking rollback, and TOCTOU double-spends.'
      ],
      rightTitle: 'Real-World Failure Prevented',
      outcomes: [
        'Stops an attacker from swapping an id or orgId in an API body to read or overwrite another customer\'s records.',
        'Prevents fail-open catch blocks or background Admin SDK routes from granting access when an auth or quota check errors.',
        'Blocks double-spending credits or corrupting multi-step balances via concurrent requests or mid-transaction errors.'
      ]
    },
    {
      id: 'rt-2',
      label: 'Red-Team 2: Injection, Integrity & AI (inherit)',
      leftTitle: 'Red-Team 2 Focus (Model: inherit, OWASP A01/A02/A05/A08/X01 & LLM 2025)',
      checks: [
        'SQL/ORM, Command & -- Argument Injection (A05): traces untrusted inputs and LLM outputs to parameterized queries, shell: false arrays, and -- end-of-options CLI delimiters.',
        'Deserialization, Prototype Pollution & Mass Assignment (A08): flags unsafe pickle/YAML/Java/.NET deserializers, __proto__ merges, and raw req.body ORM binding.',
        'XSS, Clickjacking, SSRF, XXE & Zip-Bombs (A01/A02/X01): hunts DOM sinks, frame-ancestors/noopener gaps, metadata IP fetches, SVG/XML XXE, symlink/hardlink Zip-Slip, and uncompressed byte caps.',
        'OWASP Top 10 for LLM Applications 2025: untrusted model output (LLM05), prompt injection boundaries (LLM01), cross-tenant RAG leaks, and excessive agency (LLM06).'
      ],
      rightTitle: 'Real-World Failure Prevented',
      outcomes: [
        'Prevents crafted inputs, leading-dash CLI arguments, or unsafe deserializers from achieving server or workstation RCE.',
        'Stops callers from injecting role: "admin" via ORM mass assignment or crashing servers with SVG XXE / zip bombs.',
        'Keeps untrusted prompt text from hijacking tool calls or leaking another tenant\'s documents.'
      ]
    },
    {
      id: 'rt-3',
      label: 'Red-Team 3: Crypto, Supply-Chain & Drain (flash/inherit)',
      leftTitle: 'Red-Team 3 Focus (flash default; auto-elevates to inherit on crypto/CI/desktop)',
      checks: [
        'Secrets & Client Bundle Leaks: scans source, tracked .env* files, git log -p, VITE_*/NEXT_PUBLIC_*, and mobile builds for server keys (always redacted).',
        'Cryptography & Sensitive Caching (A04): flags Math.random()/weak PRNGs for tokens/OTPs, MD5/SHA1/ECB/reused IVs, disabled TLS verification, and missing Cache-Control: no-store.',
        'Supply-Chain, SRI, CI & Workspace Hooks (A03/A08): checks lockfile CVEs, licences, postinstall scripts, missing CDN SRI/update signatures, GitHub Actions run: injection, and .vscode/.mcp.json hooks.',
        'Audit Logging, Exception Cleanup & Wallet-Drain (A09/A10/LLM10): checks failed-auth/403 audit logs + CRLF log-injection neutralization, finally resource cleanup, and shared-store rate limits/App Check.'
      ],
      rightTitle: 'Real-World Failure Prevented',
      outcomes: [
        'Catches weak Math.random() tokens, exposed Stripe/Admin keys, and compromised postinstall or CI workflow hooks before compromise.',
        'Ensures active attacks trigger clean, unforgeable security logs and alerts without leaking PII or locking file handles.',
        'Stops bots from spamming unauthenticated AI inference, SMS OTPs, or expensive aggregations into a runaway cloud bill.'
      ]
    }
  ];

  var OVERLAYS = [
    {
      title: 'Layer 1: Universal Red-Team Lenses (OWASP 2025)',
      body: 'Stack-agnostic checks across OWASP Top 10:2025 (A01 to A10, X01 to X03) and OWASP LLM Top 10 2025, adapted from MIT-licensed addyosmani/agent-skills.'
    },
    {
      title: 'Layer 2: Web & Firebase Overlay',
      body: 'Conditional overlay loaded when package.json, firebase.json, firestore.rules, or storage.rules exist; checks rules, Admin SDK functions, SRI/CSP, active SVG uploads, and billing drains.'
    },
    {
      title: 'Layer 2: Android, Flutter & SQLite Overlay',
      body: 'Conditional overlay loaded when pubspec.yaml or android/ exist; inspects Keystore/secure storage, deep links, exported IPC components, WebViews, and SQLite boundaries.'
    },
    {
      title: 'Layer 2: Desktop, CLI & Local-System Overlay',
      body: 'Conditional overlay (0 tokens when absent) for Electron/Tauri, desktop UI, CLIs, localhost daemons, native/FFI, and MCP tools; blocks user-OS RCE, browser-to-localhost pivots, binary/link hijacking, and unsigned auto-updates.'
    }
  ];

  var SAFEGUARDS = [
    { name: '1. Read-Only Assessment Default', detail: 'Steps 0 to 2 never modify source code, config, .env*, CI, or rules. Only security_audit_report.md is written before you choose remediation or Report Only.' },
    { name: '2. Strict Local-Only Safety Boundary', detail: 'Never scans, fuzzes, or sends payloads to production, staging, or external hosts. Active CVE, secret, and emulator checks run strictly against local files and localhost.' },
    { name: '3. Mandatory Firestore Rules Delegation', detail: 'Applies firebase-security-rules-auditor during inspection and strictly delegates any firestore.rules creation or modification to the firestore-rules-author subagent.' },
    { name: '4. Verified Evidence, Redaction & Gaps', detail: 'Every SEC-xxx item cites exact file:line evidence, redacts matched tokens (for example AIza...REDACTED), and documents skipped lenses or missing emulators honestly.' },
    { name: '5. Decision Memory, Backlog & Restore Tags', detail: 'Respects accepted risks in docs/security-history.md (overdue SEC-xxx review dates surface automatically in docs/BACKLOG.md bucket ① and /flow-plan headers), creates an annotated pre-security-YYYYMMDD Git tag before any fix, and captures fixed vulnerabilities in docs/lessons.md.' }
  ];

  var NEGATIVE_TEST_SAMPLE =
`// Prove-It Negative Exploit Test (runs against local API or Emulator)
it('rejects viewer attempting to delete another tenant project (SEC-004)', async () => {
  const res = await request(app)
    .delete('/api/projects/tenant-b-proj-1')
    .set('Authorization', viewerTokenForTenantA);

  expect(res.status).toBe(403);
  expect(await db.getProject('tenant-b-proj-1')).not.toBeNull();
});`;

  var PROMPTS = [
    {
      title: 'Mode 1: Pre-Code Design Threat Model',
      when: 'Stage 1: Before building login, roles, payments, uploads, or external APIs',
      prompt: '/flow-security-audit Run Mode 1 (Design Threat Model, read-only) on docs/specs/[spec-name]-requirements.md. Map assets, trust boundaries, STRIDE attacker scenarios, and wallet-drain risks, and recommend concrete NFR-* security controls.'
    },
    {
      title: 'Mode 2: Targeted Red-Team Check',
      when: 'Stage 2 or 3: Right after changing auth, webhooks, Cloud Functions, or rules',
      prompt: '/flow-security-audit Run Mode 2 (Targeted Red-Team Check, read-only first, local checks only) on [target flow / endpoint / recent git diff]. Trace callers and sinks and list SEC-xxx findings with plain-English impact and Negative Verification Tests.'
    },
    {
      title: 'Mode 3: Full Pre-Launch Red-Team Audit',
      when: 'Stage 4: Before launching to real users',
      prompt:
`/flow-security-audit Run Mode 3 (Full Pre-Launch Red-Team Audit, read-only first, local/emulator checks only) across the codebase, auth/roles, APIs / backend endpoints, database/storage security rules, secrets, outdated packages/licences, and dependencies.
Give me the plain-English exploit report grouped by severity so I can approve fixes and Prove-It negative security tests.`
    }
  ];

  var state = { modeIndex: 0, lensIndex: 0 };
  var copyTimers = new WeakMap();

  function byId(id) { return document.getElementById(id); }
  function clearNode(node) { while (node.firstChild) node.removeChild(node.firstChild); }
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function renderSegTabs(container, items, activeIdx, getLabel, onPick) {
    clearNode(container);
    items.forEach(function (item, idx) {
      var btn = el('button', 'seg-btn', getLabel(item));
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', idx === activeIdx ? 'true' : 'false');
      btn.addEventListener('click', function () { onPick(idx); });
      container.appendChild(btn);
    });
  }

  function renderModes() {
    renderSegTabs(byId('sec-mode-tabs'), MODES, state.modeIndex,
      function (m) { return m.shortLabel; },
      function (idx) { state.modeIndex = idx; renderModes(); });

    var cur = MODES[state.modeIndex];
    var panel = byId('sec-mode-panel');
    clearNode(panel);

    var left = el('div');
    var bar = el('div', 'stage-bar');
    bar.style.background = cur.accentVar;
    left.appendChild(bar);
    left.appendChild(el('p', 'stage-when', cur.when));
    left.appendChild(el('h3', '', cur.title));
    left.appendChild(el('p', 'muted', cur.summary));
    left.appendChild(el('p', 'stage-skills', cur.trigger));

    var right = el('div');
    var ol = el('ol', 'stage-steps');
    cur.steps.forEach(function (s) { ol.appendChild(el('li', '', s)); });
    right.appendChild(ol);

    panel.appendChild(left);
    panel.appendChild(right);
  }

  function renderLenses() {
    renderSegTabs(byId('lens-tabs'), LENSES, state.lensIndex,
      function (l) { return l.label; },
      function (idx) { state.lensIndex = idx; renderLenses(); });

    var cur = LENSES[state.lensIndex];
    byId('lens-left-title').textContent = cur.leftTitle;
    var leftBody = byId('lens-left-body');
    clearNode(leftBody);
    var ulL = el('ul');
    ulL.style.marginBottom = '0';
    cur.checks.forEach(function (c) { ulL.appendChild(el('li', '', c)); });
    leftBody.appendChild(ulL);

    byId('lens-right-title').textContent = cur.rightTitle;
    var rightBody = byId('lens-right-body');
    clearNode(rightBody);
    var ulR = el('ul');
    ulR.style.marginBottom = '0';
    cur.outcomes.forEach(function (o) { ulR.appendChild(el('li', '', o)); });
    rightBody.appendChild(ulR);
  }

  function renderStaticSections() {
    var oGrid = byId('overlays-grid');
    clearNode(oGrid);
    OVERLAYS.forEach(function (o) {
      var item = el('article', 'flat-item');
      item.appendChild(el('h3', '', o.title));
      item.appendChild(el('p', 'muted', o.body));
      oGrid.appendChild(item);
    });

    var tbody = byId('safeguards-tbody');
    clearNode(tbody);
    SAFEGUARDS.forEach(function (s) {
      var tr = el('tr');
      var td1 = el('td');
      td1.appendChild(el('strong', '', s.name));
      tr.appendChild(td1);
      tr.appendChild(el('td', '', s.detail));
      tbody.appendChild(tr);
    });

    byId('negative-test-code').textContent = NEGATIVE_TEST_SAMPLE;

    var pGrid = byId('sec-prompt-grid');
    clearNode(pGrid);
    PROMPTS.forEach(function (p) {
      var card = el('article', 'prompt-item');
      var head = el('div', 'prompt-head');
      var meta = el('div');
      meta.appendChild(el('h3', '', p.title));
      meta.appendChild(el('p', 'prompt-meta', p.when));
      var btn = el('button', 'copy-btn', 'Copy prompt');
      btn.type = 'button';
      btn.addEventListener('click', function () { copyText(p.prompt, btn); });
      head.appendChild(meta);
      head.appendChild(btn);
      var pre = el('pre', 'prompt-pre');
      pre.appendChild(el('code', '', p.prompt));
      card.appendChild(head);
      card.appendChild(pre);
      pGrid.appendChild(card);
    });
  }

  function copyText(text, btn) {
    function setFeedback(label, isOk) {
      var prev = copyTimers.get(btn);
      if (prev) clearTimeout(prev);
      btn.textContent = label;
      btn.classList.toggle('is-copied', isOk);
      copyTimers.set(btn, setTimeout(function () {
        btn.textContent = 'Copy prompt';
        btn.classList.remove('is-copied');
        copyTimers.delete(btn);
      }, 1800));
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { setFeedback('Copied', true); }, function () { fallbackCopy(text, setFeedback); });
    } else {
      fallbackCopy(text, setFeedback);
    }
  }

  function fallbackCopy(text, done) {
    var ta = el('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { var ok = document.execCommand('copy'); done(ok ? 'Copied' : 'Copy failed', ok); }
    catch (e) { done('Copy failed', false); }
    document.body.removeChild(ta);
  }

  function bindChrome() {
    var header = byId('site-header');
    function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 12); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    var toggle = byId('nav-toggle');
    var drawer = byId('mobile-drawer');
    function closeDrawer() { drawer.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); }
    toggle.addEventListener('click', function () {
      var open = drawer.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    drawer.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeDrawer); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) closeDrawer();
    });
  }

  renderModes();
  renderLenses();
  renderStaticSections();
  bindChrome();
})();

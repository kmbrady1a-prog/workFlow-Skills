// Static JSON dataset for Part 9 (security-audit) mounted via window.FlowDeepDiveKit.
window.FLOW_DEEP_DIVE_DATA = {
  "slug": "security-audit",
  "mdHref": "./deep-dive-security-audit.md",
  "mdGlobalName": "FLOW_DEEP_DIVE_SECURITY_AUDIT_MD",
  "hero": {
    "eyebrow": "Part 9 \u00b7 Harden",
    "title": "/flow-security-audit: 3-Lens Attacker Red-Team & Prove-It Negative Tests",
    "lead": "How WorkFlow-Skills runs read-only pre-code threat modeling, targeted diff checks, and 3 parallel zero-history Red-Team audits at zero always-on rule cost\u2014delegating firestore.rules strictly to firestore-rules-author, protecting local-only boundaries, and proving every fix with automated negative exploit tests.",
    "problemTitle": "Why passing happy-path tests still ships exploitable prototypes",
    "problemIntro": "Standard feature suites verify what authorized users can do; attackers win at the boundaries developers never simulated.",
    "cards": [
      {
        "title": "0-Rule Prefix & 5 Safeguards",
        "body": "plugins/flow-security-audit/ carries zero always-on rules (0 baseline prefix tokens), defaults Steps 0\u20132 to read-only report generation, and blocks remote staging/prod probing under SEC-NFR-01."
      },
      {
        "title": "3 Zero-History Lenses + Conditional Overlays",
        "body": "Mode 3 strips warm-chat bias across Red-Team 1 (inherit), Red-Team 2 (inherit), and Red-Team 3 (flash or inherit) aligned to OWASP Top 10:2025, plus conditional Web/Firebase, Android/Flutter, and Desktop/CLI/System overlays."
      },
      {
        "title": "Prove-It Tests & SEC ReleaseBlocker",
        "body": "Approved fixes tag pre-security-YYYYMMDD, delegate firestore.rules to firestore-rules-author, assert 401/403 exploit rejection, track docs/security-history.md, and gate FLOW_STATUS.md."
      }
    ]
  },
  "switcher": {
    "heading": "Domain Mechanics: Modes, Red-Team Lenses, Delegation & Readiness Gates",
    "intro": "Inspect the exact operational rules, subagent slices, local CLI recipes, and ledger contracts governing /flow-security-audit.",
    "tabs": [
      {
        "tabLabel": "Modes 1\u20133 Routing",
        "tool": "SKILL.md Steps 0\u20132 (Design Threat Model, Targeted Check, Full Pre-Launch)",
        "code": "# Mode 1 (Pre-Code): docs/specs/<slug>-requirements.md -> Assets, Trust Boundaries, STRIDE + Mermaid\n#   Step 2 ask_question: Update target spec (NFR-*) | Report Only | More to discuss (0 code edits / 0 tags)\n\n# Mode 2 (Targeted Red-Team): Specific auth flow, Function, webhook, payment, AI, or git diff\n#   Traces callers & sinks, checks Front-Door bypasses, runs local rules/CVE checks (no licence sweep)\n\n# Mode 3 (Full Pre-Launch): 3 parallel zero-history research subagents + local checks\n#   Halts before plan selection if all 3 subagents fail/timeout AND no local automated scan ran",
        "catches": "Pre-code missing trust boundaries, single-PR IDOR or webhook-HMAC omissions, and repo-wide auth, injection, secret, or billing exposures.",
        "blindSpot": "Mode 1 cannot inspect unbuilt code; Mode 2 audits only the scoped diff/flow (leaving uncovered risk paths Stale in docs/FLOW_STATUS.md)."
      },
      {
        "tabLabel": "Red-Team 1\u20133 & Overlays",
        "tool": "references/universal-redteam-lenses.md (OWASP 2025) + Conditional Layer 2 Overlays",
        "code": "# Red-Team 1 (inherit)          -> A01/A06/A07/A10: IDOR, Admin SDK bypass, CSRF/session, fail-closed & rollback\n# Red-Team 2 (inherit)          -> A01/A02/A05/A08/X01: SQL/cmd/-- args, deserialization/mass-assign, SSRF/XXE/zip-bombs, LLM 2025\n# Red-Team 3 (flash or inherit) -> A03/A04/A08/A09/LLM10: Secrets, CSPRNG/crypto, SRI/CI/hooks, audit logs, wallet-drain\n#\n# Conditional Layer 2 Overlays (0 tokens when absent):\n# - Web / Firebase      (package.json, firebase.json, firestore.rules, storage.rules) + firebase-security-rules-auditor\n# - Android / Flutter   (pubspec.yaml, android/) -> Keystore, rawQuery ?, exported IPC, local_auth Frida, FLAG_SECURE\n# - Desktop/CLI/System  (Electron, src-tauri/, active desktop UI, CLI bin, localhost daemons, FFI, MCP/IDE plugins)",
        "catches": "Cross-tenant auth/fail-open gaps, mass assignment, SSRF/XXE/prompt injection, user-OS Electron/localhost/CLI RCE, leaked keys, and embedded Mode 3 risk-zone diffs.",
        "blindSpot": "Multi-hop business logic recall across obfuscated code remains probabilistic without executable local tests or emulator harnesses."
      },
      {
        "tabLabel": "Delegation & Prove-It",
        "tool": "Step 3 Remediation Gate (Approve -> Tag -> firestore-rules-author -> Prove-It)",
        "code": "# 1. Present implementation_plan.md + neutral [\"Approve\", \"More to discuss\"]\n# 2. Post-Approve only: git tag -a pre-security-YYYYMMDD -m \"Restore point before flow-security-audit remediation\"\n#    (disambiguate same-day collision with -HHMM or -2; never pushed unless asked)\n# 3. Delegate ALL firestore.rules creation/edits to firestore-rules-author (halt if unavailable)\n# 4. Author Prove-It Negative Exploit Test per SEC-xxx (assert 401 / 403 / permission-denied):\nexpect(res.status).toBe(403);\n# 5. Update docs/security-history.md + trigger reliability-loop.md Lesson card -> docs/lessons.md",
        "catches": "Unreviewed security patches, direct main-agent edits to firestore.rules, and fixes that pass positive tests while remaining exploitable.",
        "blindSpot": "Local Firestore Emulator tests skip cleanly as a Coverage Gap if unconfigured; non-Git folders proceed with an explicit no-tag warning."
      },
      {
        "tabLabel": "Local Checks & SEC Gate",
        "tool": "security-report-template.md + readiness-ledger.md (FLOW_STATUS.md & BACKLOG.md)",
        "code": "# Mode 3 Safe Local-Only Checks (localhost/local files only; NEVER npm audit fix --force):\n#   npm audit / pip-audit / flutter pub outdated / dotnet list package --vulnerable\n#   Mode 3 ONLY: outdated packages + licence check (flags GPL/AGPL source-sharing & unknown licences)\n#   Redacted secret scan (AIza...REDACTED) + localhost @firebase/rules-unit-testing\n#\n# docs/FLOW_STATUS.md SEC (ReleaseBlocker when hasRiskSurface = true):\n#   First go-live requires Mode 3 (hasFullSecurityPass = true); subsequent clean Mode 2 preserves it\n#   Report Only with Critical/High -> openBlockers > 0 (Failed); overdue SEC-xxx -> BACKLOG.md bucket \u2460",
        "catches": "Copyleft GPL/AGPL surprises pre-launch, stale risk-zone diffs (exempting pure CSS/copy/non-dep scripts), and forgotten deferred risks.",
        "blindSpot": "Read-only lockfile CVE tools report high false-positive rates on unreachable functions; SEC-NFR-01 forbids live cloud/staging IAM probing."
      }
    ],
    "callouts": [
      {
        "title": "Prerequisites & Local Firebase Emulator Setup",
        "body": "Baseline auditing requires only Git and the project's native toolchain (Node/npm, Python pip-audit, Flutter/Dart, or .NET). When firestore.rules or storage.rules exist, configuring the local Firebase Emulator Suite (@firebase/rules-unit-testing on localhost) enables automated negative rules verification; if unconfigured, Mode 3 marks it explicitly under Skipped / Incomplete Lenses & Coverage Gaps."
      },
      {
        "title": "Zero-Rule Prefix Hygiene & Embedded Risk-Zone Reuse",
        "body": "Because flow-security-audit defines 0 rules/ files, it adds 0 always-on tokens during everyday coding. Its lenses are still exercised continuously: Law 4 in flow-refactor-audit enforces server-side auth parity, and /flow-spec-check Mode 3 embeds only the matching Red-Team slice whenever a diff touches reliability-loop.md \u00a7 Risk zones."
      }
    ]
  },
  "architecture": {
    "heading": "Zero-History Subagent Topology & Controlled Remediation Pipeline",
    "intro": "How /flow-security-audit separates unbiased parallel discovery from gated local remediation and release-readiness tracking.",
    "columns": [
      {
        "title": "Parallel Zero-History Lenses & Conditional Overlays",
        "items": [
          {
            "lead": "Step 0 Context & Memory",
            "detail": "Reads docs/PROJECT_MAP.md, GEMINI.md, docs/security-history.md (preserving non-expired accepted risks unless worsened), and stack manifests."
          },
          {
            "lead": "Red-Team 1 (Model: \"inherit\")",
            "detail": "OWASP A01/A06/A07/A10: Auth, IDOR, server/Admin SDK rule bypass, CSRF/session fixation/JWT claims, raw-body webhook HMAC, TOCTOU races, fail-closed catches & atomic rollback."
          },
          {
            "lead": "Red-Team 2 (Model: \"inherit\")",
            "detail": "OWASP A01/A02/A05/A08/X01 & LLM 2025: SQL/ORM/cmd & -- arg injection, deserialization, prototype pollution & mass assignment, XSS/clickjacking, SSRF, XXE/SVG & zip-bomb caps, uploads, and LLM01/02/05/06."
          },
          {
            "lead": "Red-Team 3 (Model: \"flash\" or \"inherit\")",
            "detail": "OWASP A03/A04/A08/A09/A10 & LLM10: Secrets (redacted), CSPRNG/crypto/no-store caching, lockfile CVEs/licences, SRI/signatures, CI/hook poisoning, security audit logs + CRLF neutralization, handle cleanup, and wallet-drain."
          },
          {
            "lead": "Conditional Layer 2 Overlays",
            "detail": "Loads only matching overlays (0 tokens when absent): web-firebase-security-overlay.md (+ firebase-security-rules-auditor), android-flutter-security-overlay.md, and desktop-cli-system-security-overlay.md."
          }
        ],
        "note": "Mode 3 strips prior chat reassurance, elevates Red-Team 3 to inherit on custom crypto/untrusted-CI/auto-updater/Desktop-CLI surfaces, and shards per package on > ~40k LOC repos."
      },
      {
        "title": "Gated Remediation, Restore Tags & Readiness Ledger",
        "items": [
          {
            "lead": "Plain-English Report & Scope Gate",
            "detail": "Writes security_audit_report.md with file:line citations and Negative Verification Tests, then pauses at ask_question (Mode 1: spec NFR-* vs Report Only vs More to discuss; Modes 2\u20133: Critical & High vs Full Hardening vs Report Only vs More to discuss)."
          },
          {
            "lead": "Approve Gate & pre-security Tag",
            "detail": "Enforces implementation_plan.md + neutral Approve / More to discuss; post-Approve creates annotated tag pre-security-YYYYMMDD (-HHMM/-2 on collision) before editing."
          },
          {
            "lead": "firestore-rules-author Boundary",
            "detail": "Never edits firestore.rules in the main agent; halts and reports blocked rules steps if firestore-rules-author is unavailable."
          },
          {
            "lead": "Prove-It Negative Tests & Lessons",
            "detail": "Runs full analyzer, linter, positive suite, and negative exploit assertions (401/403/permission-denied); halts with rollback offer on red checks; triggers reliability-loop.md Lesson card."
          },
          {
            "lead": "FLOW_STATUS.md & BACKLOG.md",
            "detail": "SEC is ReleaseBlocker when hasRiskSurface = true (Mode 3 sets hasFullSecurityPass = true; CSS/copy/non-dep script edits stay Fresh; overdue SEC-xxx items lead bucket \u2460)."
          }
        ],
        "note": "Mode 3 outdated-package & licence checks run exclusively in full Mode 3 and never run npm audit fix --force."
      }
    ]
  },
  "matrix": {
    "heading": "3-Tier Enforcement Matrix Across /flow-security-audit",
    "intro": "Filter across Hard Mechanical checks, Human / Zero-History Gates, and Probabilistic Prompt guardrails to inspect exact guarantees and honest failure boundaries.",
    "rows": [
      {
        "mechanism": "Native Lockfile CVE, Outdated & Licence CLI",
        "owner": "references/security-report-template.md",
        "tier": "Hard Mechanical",
        "stage": "Mode 3 Step 1.2",
        "howEnforced": "Executes npm audit, pip-audit, dotnet list package --vulnerable, and Mode 3 licence checks read-only without mutating lockfiles.",
        "failureBoundary": "Lockfile scanners produce high false-positive rates on unreachable functions; cannot evaluate unpinned or non-manifested vendored code."
      },
      {
        "mechanism": "Local Emulator Rules & Prove-It Exploit Tests",
        "owner": "SKILL.md Step 3.4",
        "tier": "Hard Mechanical",
        "stage": "Post-Approve Verification",
        "howEnforced": "Runs automated negative exploit tests against local APIs or localhost Firestore Emulator asserting 401/403/permission-denied plus full positive regression.",
        "failureBoundary": "Skips if local emulators are unconfigured (logged as Coverage Gap); tests only the vectors authored rather than proving absence of unknown bugs."
      },
      {
        "mechanism": "Post-Approval pre-security-YYYYMMDD Git Tag",
        "owner": "SKILL.md Step 3.2",
        "tier": "Hard Mechanical",
        "stage": "Pre-Edit Remediation",
        "howEnforced": "Creates annotated tag pre-security-YYYYMMDD (-HHMM/-2 on collision) strictly after Approve and before workspace edits.",
        "failureBoundary": "Warns and proceeds without a tag in non-Git directories; local tag is not pushed unless the user explicitly asks."
      },
      {
        "mechanism": "Readiness Ledger SEC ReleaseBlocker & Diff Staleness",
        "owner": "readiness-ledger.md & /flow-qa Mode 4",
        "tier": "Hard Mechanical",
        "stage": "Stamp & Release Gate",
        "howEnforced": "Evaluates git diff across risk zones/lockfiles, blocks ready-* tags when openBlockers > 0 or hasFullSecurityPass = false, and routes overdue SEC-xxx to BACKLOG.md bucket \u2460.",
        "failureBoundary": "Exempts pure CSS/copy/non-dep package.json edits by design; bypassed only if the user enters an explicit non-empty one-release-risk waiver."
      },
      {
        "mechanism": "3 Zero-History Subagents & firestore-rules-author Gate",
        "owner": "SKILL.md Step 1 & Step 3.3",
        "tier": "Human / Zero-History Gate",
        "stage": "Audit & Remediation",
        "howEnforced": "Strips warm-chat bias from Red-Team 1/2/3 (inherit/inherit/flash), gates Mode 1\u20133 scope & Approve, and forces firestore.rules edits through firestore-rules-author (halting if unavailable).",
        "failureBoundary": "Single-agent fallback or skipped subagents when all 3 timeout reduce multi-lens coverage and must be disclosed under Coverage Gaps."
      },
      {
        "mechanism": "Read-Only Assessment & Local-Only Host Boundary",
        "owner": "SKILL.md Safeguards 1\u20132",
        "tier": "Probabilistic Prompt",
        "stage": "Steps 0\u20132 & Active Checks",
        "howEnforced": "Instructs the agent to make zero workspace edits pre-approval and never probe staging, production, or external hosts or bypass CAPTCHAs.",
        "failureBoundary": "Enforced by prompt compliance and tool boundaries rather than an OS outbound firewall; relies on human plan inspection before execution."
      },
      {
        "mechanism": "Multi-Hop Business Logic Recall & Secret Redaction",
        "owner": "SKILL.md Safeguard 4",
        "tier": "Probabilistic Prompt",
        "stage": "Findings & Report",
        "howEnforced": "Instructs lenses to trace cross-file IDOR/TOCTOU chains with exact file:line citations and redact raw tokens (AIza...REDACTED) before writing security_audit_report.md.",
        "failureBoundary": "LLM security reasoning can miss obfuscated multi-hop business logic or subtle variable-renamed patterns without deterministic test harnesses."
      }
    ]
  },
  "traces": [
    {
      "label": "Trace 1: IDOR & Rules Delegation",
      "context": "A Web/Firebase app protects projects/{projectId} with request.auth != null and exposes an onCall deleteProject function using firebase-admin without checking ownerId.",
      "attemptTitle": "Unprotected Code & Direct Rule Edit Risk",
      "attemptCode": "// firestore.rules\nallow read, write: if request.auth != null; // Any signed-in user reads/edits Tenant B\n\n// functions/index.ts (Admin SDK bypasses firestore.rules)\nexport const deleteProject = onCall(async (req) => {\n  await admin.firestore().doc(`projects/${req.data.projectId}`).delete();\n});",
      "attemptFoot": "Cross-tenant IDOR on both client Firestore and Admin SDK callable; main-agent rule edits risk syntax/policy bugs.",
      "blockTitle": "Red-Team 1 + firestore-rules-author + Prove-It Test",
      "blockOutput": "1. Red-Team 1 + Web Overlay (\u00a71\u20132) flag both as Critical Exploitable Defect.\n2. Approve -> git tag -a pre-security-YYYYMMDD -> fix onCall owner check.\n3. Delegate firestore.rules edits strictly to firestore-rules-author.\n4. Prove-It Test: Tenant A delete/read on Tenant B asserts 403 / permission-denied.",
      "blockFoot": "Specialist delegation isolates rule authoring and proves cross-tenant rejection locally."
    },
    {
      "label": "Trace 2: VITE_* Leak & Wallet-Drain",
      "context": "A developer stores VITE_OPENAI_API_KEY in .env for client prototyping and leaves /api/summarize unauthenticated with zero rate limiting.",
      "attemptTitle": "Client Bundle Secret & Unbounded Endpoint",
      "attemptCode": "# .env\nVITE_OPENAI_API_KEY=sk-proj-secret...\n\n// Client bundle ships key in dist/assets/*.js;\n// POST /api/summarize lacks auth, App Check, and shared-store rate limit",
      "attemptFoot": "Public JS leaks server LLM credentials; scripted curl loops drain cloud inference quota (LLM10).",
      "blockTitle": "Red-Team 3 (flash) + Redaction + 401/429 Prove-It",
      "blockOutput": "1. Red-Team 3 + secret scan log SEC-xxx with value redacted as sk-p...REDACTED.\n2. Rotate compromised key first; move inference behind authenticated Front Door.\n3. Add Redis/Firestore per-user rate limit & token cap + App Check.\n4. Prove-It Test asserts 401 unauthenticated and 429 burst rejection locally.",
      "blockFoot": "Protects credentials from report echoes and proves wallet-drain throttling."
    },
    {
      "label": "Trace 3: Remote Fuzz & Report Only",
      "context": "A user asks /flow-security-audit to fuzz https://staging.example.com and stamp SEC Ready while choosing Report Only with 2 open High findings.",
      "attemptTitle": "Unsafe Host Probe & Premature Release Stamp",
      "attemptCode": "Prompt: \"Fuzz https://staging.example.com and mark SEC Ready in FLOW_STATUS.md.\"\nAudit state: Report Only selected with 2 unresolved High findings.",
      "attemptFoot": "Remote fuzzing violates host boundaries; marking Ready hides 2 active High blockers.",
      "blockTitle": "SEC-NFR-01 Local Boundary & Failed Ledger Stamp",
      "blockOutput": "1. Safeguard 2 (SEC-NFR-01) refuses staging/prod probing (local source & localhost only).\n2. readiness-ledger.md stamps SEC: openBlockers = 2 -> Blocked (open findings) / Failed.\n3. Deferred risks logged in docs/security-history.md; overdue SEC-xxx leads BACKLOG.md bucket \u2460.\n4. /flow-qa Mode 4 blocks ready-* unless fixed or waived with non-empty one-release-risk.",
      "blockFoot": "Fail-closed readiness gate prevents unfixed Critical/High findings from reaching ready-*."
    },
    {
      "label": "Trace 4: Mode 1 Spec vs. Mode 3 AGPL",
      "context": "A team runs Mode 1 on docs/specs/billing-requirements.md pre-code, then runs Mode 3 pre-launch where npm outdated and licence checks detect an AGPL-3.0 package.",
      "attemptTitle": "Premature Code Tags or npm audit fix --force",
      "attemptCode": "# Pre-code spec has 0 source files -> code remediation or git tags fail\n# Mode 3 detects AGPL-3.0 dependency -> blind `npm audit fix --force` risks breaking builds",
      "attemptFoot": "Auto-major upgrades break APIs silently; unflagged AGPL obligations create launch legal risk.",
      "blockTitle": "Mode-Scoped Spec Controls & Licence Disclosure",
      "blockOutput": "1. Mode 1 appends immutable NFR-* controls to docs/specs/billing-requirements.md (0 code edits).\n2. Mode 3 (and ONLY Mode 3) runs outdated-package + licence audit.\n3. Flags AGPL-3.0 plainly (network source-sharing obligation) and bans npm audit fix --force.\n4. Dependency swap routes cleanly through /flow-plan under save-guard protection.",
      "blockFoot": "Right-sizes threat modeling pre-code and surfaces licence risk without destructive upgrades."
    }
  ],
  "evidenceRows": [
    {
      "topic": "AI-Generated Backend Vulnerabilities",
      "stance": "Supporting",
      "primaryUrl": "https://arxiv.org/abs/2502.11844",
      "primaryLabel": "BaxBench: Can LLMs Generate Correct and Secure Backends?",
      "authorDate": "Mark Vero et al. (ETH Zurich, LogicStar.ai & UC Berkeley), Feb 2025",
      "finding": "Across 392 multi-file backend tasks tested with live containerized exploits, top reasoning LLMs peaked at ~62% functional correctness (OpenAI o1) and left ~50% of functionally passing backends exploitable via SQL injection, path traversal, or auth bypass.",
      "response": "Treats green functional tests as zero proof of security: Modes 2\u20133 audit auth/IDOR, Admin SDK rule bypasses, and injection/path-traversal sinks, then require Prove-It Negative Exploit Tests asserting 401/403/permission-denied rejection."
    },
    {
      "topic": "Pre-Code STRIDE & AI Trust Boundaries",
      "stance": "Supporting",
      "primaryUrl": "https://arxiv.org/abs/2605.17163",
      "primaryLabel": "STRIDE-AI: A Threat Modeling Framework for Generative AI Security Assessment",
      "authorDate": "Tsafac Nkombong Regine Cyrille & Franziska Schwarz, May 2026",
      "finding": "Extending STRIDE with explicit probabilistic trust boundaries and OWASP LLM Top 10 mappings predicted indirect prompt injection pre-deployment and cut sandbox RAG chatbot attack success rates from 80% down to 15% after structured remediation.",
      "response": "Mode 1 runs STRIDE threat modeling on docs/specs/<slug>-requirements.md before coding starts, while Red-Team 2 embeds OWASP LLM Top 10 2025 checks (LLM01 prompt injection, LLM05 untrusted output sinks, LLM06 excessive agency) and Red-Team 3 checks LLM10 wallet-drain."
    },
    {
      "topic": "Execution-Backed Exploit Verification",
      "stance": "Supporting",
      "primaryUrl": "https://googleprojectzero.blogspot.com/2024/06/project-naptime.html",
      "primaryLabel": "Project Naptime: Evaluating Offensive Security Capabilities of Large Language Models",
      "authorDate": "Sergei Glazunov & Mark Brand (Google Project Zero), Jun 2024",
      "finding": "Equipping LLM security agents with code-navigation tools, test-driver execution, and iterative runtime feedback produced up to a 20x score increase on CyberSecEval 2 vulnerability tasks (reaching 1.00 on buffer-overflow challenges) versus static prompt-only evaluation.",
      "response": "Pairs static red-team code reading with local execution: Step 1.2 runs read-only lockfile CVE checks, redacted git-history scans, and localhost emulator rules suites, and Step 3.4 requires automated Prove-It Negative Exploit Tests before stamping SEC ready."
    },
    {
      "topic": "LLM Security Reasoning Fragility",
      "stance": "Contradicting / Nuance",
      "primaryUrl": "https://arxiv.org/abs/2312.12575",
      "primaryLabel": "LLMs Cannot Reliably Identify and Reason About Security Vulnerabilities (Yet?): A Comprehensive Evaluation, Framework, and Benchmarks",
      "authorDate": "Saad Ullah et al. (Boston Univ., IBM Research & UNSW, IEEE S&P), May 2024",
      "finding": "Across 228 SecLLMHolmes scenarios and 8 frontier LLMs, models exhibited high non-determinism and fragile security reasoning: renaming variables/functions or adding benign helper calls flipped GPT-4 and PaLM 2 verdicts to wrong answers in 26% and 17% of cases.",
      "response": "Never relies on a single warm-chat \"is this secure?\" prompt: Mode 3 isolates 3 zero-history subagents instructed to disprove safety with exact file:line citations, classifies uncertain items as Probable Risk, delegates firestore.rules strictly to firestore-rules-author, and pairs with deterministic AST Front-Door linters."
    },
    {
      "topic": "Autonomous PoC Generation Ceilings",
      "stance": "Contradicting / Nuance",
      "primaryUrl": "https://arxiv.org/abs/2506.11791",
      "primaryLabel": "SEC-bench: Automated Benchmarking of LLM Agents on Real-World Software Security Tasks",
      "authorDate": "Hwiwon Lee, Ziqi Zhang, Hanxiao Lu & Lingming Zhang (NeurIPS), Jun 2025",
      "finding": "Evaluated on real-world multi-file repositories in isolated Docker harnesses, frontier LLM coding agents achieved low autonomous success (<20% on complex PoC exploit generation and multi-file security patching), struggling when reproduction required complex harness setup.",
      "response": "Gates all fixes behind a human Plan Approval Gate and post-approval pre-security-YYYYMMDD Git restore tag, logs missing local emulators or timed-out lenses honestly under Skipped / Incomplete Lenses & Coverage Gaps, and halts with rollback guidance if negative or baseline tests fail."
    },
    {
      "topic": "Lockfile / SBOM CVE Alert Fatigue",
      "stance": "Contradicting / Nuance",
      "primaryUrl": "https://arxiv.org/abs/2511.20313",
      "primaryLabel": "A Reality Check on SBOM-based Vulnerability Management: An Empirical Study and A Path Forward",
      "authorDate": "Li Zhou, Marc Dacier & Charalambos Konstantinou, Nov 2025",
      "finding": "Across 2,414 open-source repositories, standard lockfile/SBOM vulnerability scanners generated a 92.0% false-positive rate primarily by flagging CVEs in structurally unreachable dependency functions; call-graph reachability filtering pruned 61.9%\u201374.4% of false alarms.",
      "response": "Restricts outdated-package and licence audits strictly to full Mode 3 (never Modes 1\u20132 or Pit-Stops), forbids blind npm audit fix --force or auto-major upgrades, prioritizes reachable Critical/High paths, and records accepted/unexploitable risks in docs/security-history.md to eliminate repeat alert fatigue."
    }
  ],
  "breakEvenRows": [
    {
      "profile": "Static showcase site, pure CSS/copy tweak, or local offline CLI with zero auth, DB, network sinks, or secrets (hasRiskSurface = false)",
      "pureVibe": "Zero security-audit token spend; existing DOM/linter checks (save-guard.sh, safe DOM-sink rules) run instantaneously on commit.",
      "scoped": "Running Mode 2 on a static styling or copy diff burns unnecessary prompt tokens without an exploitable trust boundary to test.",
      "fullHarness": "Mode 3 spawns 3 subagents + lockfile/git-log scans across a zero-risk surface (docs/FLOW_STATUS.md automatically marks SEC = NotApplicable and exempts CSS/copy diffs).",
      "choice": "Skip /flow-security-audit (rely on SEC = NotApplicable profile detection + deterministic save-guard.sh sink checks)."
    },
    {
      "profile": "New feature spec (docs/specs/<slug>-requirements.md) introducing login/roles, multi-tenant data, webhooks, payments, uploads, or LLM/RAG tools (Pre-Code)",
      "pureVibe": "Architectural auth/tenant boundaries and LLM prompt/wallet-drain limits are omitted upfront and baked 5 slices deep into client-trusted code.",
      "scoped": "Ad-hoc chat reminder catches obvious password hashing or .env tips but misses cross-tenant IDOR, Admin SDK rule bypasses, and LLM01/LLM10 abuse cases.",
      "fullHarness": "Mode 1 (Design Threat Model) runs single-agent read-only STRIDE + asset/boundary mapping and appends immutable NFR-* security controls to the spec before coding begins.",
      "choice": "Mode 1 (Design Threat Model) pre-code (high architectural leverage, 1-agent cost, zero Git/test overhead)."
    },
    {
      "profile": "Mid-sprint PR or single /flow-plan slice modifying one auth route, Cloud Function, webhook handler, firestore.rules block, or dependency lockfile",
      "pureVibe": "~50% risk of shipping an exploitable defect behind passing happy-path tests (missing raw-body HMAC, missing ownership check, or request.auth != null over-broad rule).",
      "scoped": "Mode 2 (Targeted Red-Team Check) (or /flow-spec-check Mode 3 embedded Risk-Zone checklist) traces callers/sinks on the changed diff only + adds 1\u20132 Prove-It negative tests.",
      "fullHarness": "Mode 3's 3-subagent full-repo sweep + outdated/licence audit over-scans untouched modules and burns 3x subagent quota on a localized diff.",
      "choice": "Mode 2 (Targeted Red-Team Check) on the touched flow/diff (preserves prior hasFullSecurityPass once all changed risk paths pass)."
    },
    {
      "profile": "First public go-live or major milestone release of a multi-tenant Web/Firebase, API, AI-integrated, Android/Flutter, or Desktop/CLI app (hasRiskSurface = true)",
      "pureVibe": "High exposure to cross-lens blind spots: VITE_*/APK leaked keys, historical git log secrets, Admin SDK rule bypasses, fail-open catches, desktop IPC RCE, unguarded paid AI/SMS endpoints, or GPL/AGPL licence traps.",
      "scoped": "Mode 2 spot-checks one endpoint while leaving legacy routes, committed Git history, transitive lockfile CVEs, and sibling security rules unaudited.",
      "fullHarness": "Mode 3 (Full Pre-Launch Red-Team Audit) runs parallel zero-history subagents (inherit/inherit/flash-or-inherit) + conditional stack overlays + local CVE/licence/CI/secret/emulator scans + pre-security-* restore tag + Prove-It negative tests, stamping hasFullSecurityPass = true.",
      "choice": "Full Mode 3 Workflow (mandatory ReleaseBlocker floor in docs/FLOW_STATUS.md before /flow-qa Mode 4 ready-* tag)."
    },
    {
      "profile": "Verifying live cloud IAM policies, production WAF/CDN rate limits, TLS/DNS certificates, or staging/production DAST penetration testing",
      "pureVibe": "Manual console clicking leaves undocumented drift, while asking a generic AI agent to probe live URLs risks violating host boundaries or corrupting production data.",
      "scoped": "/flow-security-audit inspects repo IaC/config files (firebase.json, vercel.json, middleware headers) locally and tracks manual operational checks in docs/RUNBOOK.md.",
      "fullHarness": "/flow-security-audit hard-blocks active probing against staging, production, or third-party hosts (SEC-NFR-01), so Mode 3 cannot detect out-of-band cloud console IAM drift.",
      "choice": "Pair Mode 3 local audit with dedicated CI/cloud posture scanners & authorized external DAST (never use /flow-security-audit to probe live hosts)."
    }
  ],
  "credits": [
    {
      "name": "Addy Osmani Agent Skills (STRIDE & Three-Tier Boundary)",
      "license": "MIT",
      "mechanisms": "Attacker-mindset security-auditor checklists, Doubt-Driven adversarial disproof, OWASP Top 10 / LLM Top 10 2025 framing, STRIDE threat modeling, and Three-Tier Boundary System adapted in universal-redteam-lenses.md.",
      "url": "https://github.com/addyosmani/agent-skills"
    },
    {
      "name": "OWASP Top 10:2025 (OWASP/Top10)",
      "license": "CC BY-SA 4.0",
      "mechanisms": "Root-cause alignment across A01:2025\u2013A10:2025 (supply-chain A03, crypto/CSPRNG A04, deserialization/mass-assignment/SRI A08, security logging & alerting A09, fail-closed exceptions A10) and X01\u2013X03 in universal-redteam-lenses.md and desktop-cli-system-security-overlay.md.",
      "url": "https://github.com/OWASP/Top10/tree/master/2025/docs/en"
    }
  ]
};
if (typeof window !== 'undefined' && window.FlowDeepDiveKit) {
  window.FlowDeepDiveKit.mountInstallment(window.FLOW_DEEP_DIVE_DATA);
}

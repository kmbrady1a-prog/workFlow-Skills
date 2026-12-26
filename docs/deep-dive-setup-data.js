// Static JSON dataset for Part 0 (setup) mounted via window.FlowDeepDiveKit.
window.FLOW_DEEP_DIVE_DATA = {
  "slug": "setup",
  "mdHref": "./deep-dive-setup.md",
  "mdGlobalName": "FLOW_DEEP_DIVE_SETUP_MD",
  "hero": {
    "eyebrow": "Part 0 \u00b7 Bootstrap",
    "title": "Setup, Sync, Day-0 Harness & Prefix Hygiene",
    "lead": "How WorkFlow-Skills installs the 9 /flow-* plugins atomically, scaffolds Day-0 Slice #0 boundaries and save-guard hooks, wires per-skill toolchains and model-tier pinning, ports to 6+ external coding agents, and protects Gemini prompt-cache prefixes from 4x quota burn.",
    "problemTitle": "Why setup architecture is part of the enforcement boundary",
    "problemIntro": "Skipping unified plugin sync, leaving Git hooks untracked, or toggling MCP servers mid-chat silently breaks downstream workflow gates before a single feature ships.",
    "cards": [
      {
        "title": "Staging-Atomic Sync & 9-Check Parity",
        "body": "scripts/sync-plugins.ps1 swaps plugins via .staging.$PID / .bak.$PID rollback while scripts/validate-suite.ps1 checks 6-key manifests, rule caps, byte budgets (<= 8,542 B AGENTS.md), case-exact map paths, and SHA-256 parity."
      },
      {
        "title": "Day-0 Slice #0 & Marked Save Guard",
        "body": "day-0-greenfield.md pairs 8 universal core gates (plus 3 UI-only gates) with scripts/save-guard.sh wired inside # >>> flow save-guard >>> hook markers and built-in AST import/global bans."
      },
      {
        "title": "Prefix Cache & Tiered Subagent Hygiene",
        "body": "Keeping 5 skills zero-rule, pinning bounded checks to Model: \"flash\" vs. \"inherit\", and toggling stack MCP plugins (firebase, gemini-api) strictly between chats preserves ~90-95% KV cache reuse."
      }
    ]
  },
  "switcher": {
    "heading": "Domain Mechanics: Sync, Validation, Day-0 Hooks & Cross-Agent Porting",
    "intro": "Inspect the exact commands, hook wrappers, and conversion layers powering native Antigravity installs, Day-0 workspaces, and non-Antigravity agent ports.",
    "tabs": [
      {
        "tabLabel": "sync-plugins.ps1",
        "tool": "scripts/sync-plugins.ps1 (Staging-Atomic Global Sync)",
        "code": "# Push only the 9 /flow-* plugins atomically (with 4-rule disclosure summary)\npowershell -ExecutionPolicy Bypass -File .\\scripts\\sync-plugins.ps1 `\n  -Direction PushToGlobal -RemoveLegacyUnprefixed -RemoveLegacyMyPrefixed\n\n# Pull live edits from ~/.gemini/config/plugins/ back into Git before commit\npowershell -ExecutionPolicy Bypass -File .\\scripts\\sync-plugins.ps1 -Direction PullFromGlobal\n\n# Preview or safely uninstall to timestamped backup (leaves workspace files untouched)\npowershell -ExecutionPolicy Bypass -File .\\scripts\\sync-plugins.ps1 -Uninstall -WhatIf\npowershell -ExecutionPolicy Bypass -File .\\scripts\\sync-plugins.ps1 -Uninstall",
        "catches": "Half-copied plugin directories during interrupted writes, stale legacy discuss-design / refactor-audit / my-* rule collisions, and silent repo-vs-global drift.",
        "blindSpot": "Targets Windows $env:USERPROFILE\\.gemini\\config\\plugins\\; macOS/Linux setups copy plugins/* as a set, and unsynced manual global edits wait until PullFromGlobal runs."
      },
      {
        "tabLabel": "validate-suite.ps1",
        "tool": "scripts/validate-suite.ps1 -CheckGlobalParity (9 Read-Only Checks)",
        "code": "# Run all 9 deterministic checks + SHA-256 repo-vs-global mirror verification\npowershell -ExecutionPolicy Bypass -File .\\scripts\\validate-suite.ps1 -CheckGlobalParity\n\n# Enforced budgets & caps:\n# - plugins/*/plugin.json: 6-key allowlist + folder match + logo exists\n# - flow-plan/rules absent; flow-plan SKILL.md <= 200 lines\n# - flow-spec-check AGENTS.md <= 10 lines; other 3 AGENTS.md <= 40 lines (<= 8,542 B total)\n# - 7 model_decision descriptions <= 180 chars; 9 SKILL.md <= 280 chars\n# - GEMINI.md <= 120 lines; PROJECT_MAP.md <= 200 lines + Test-CaseExactRepoPath",
        "catches": "PowerShell AST errors, unsupported plugin.json keys, YAML frontmatter leaked into AGENTS.md, broken rule refs, Windows/Linux path casing mismatches, unmapped specs/scripts, and SHA-256 mirror drift.",
        "blindSpot": "Validates structural invariants and byte/line caps statically; runtime LLM adherence to prose instructions inside SKILL.md requires workflow gates and tests."
      },
      {
        "tabLabel": "save-guard.sh + Hook",
        "tool": "scripts/save-guard.sh & Marked .git/hooks/pre-commit Wrapper",
        "code": "# Inside .git/hooks/pre-commit (preserves user hook code outside markers):\n# >>> flow save-guard >>>\nsh scripts/save-guard.sh || exit 1\n# <<< flow save-guard <<<\n\n# Sequential fastest-first fail-fast stages inside scripts/save-guard.sh:\nrun_step \"map freshness\" \"$CMD_MAP\"\nrun_step \"lint\"          \"$CMD_LINT\"\nrun_step \"type check\"    \"$CMD_TYPECHECK\"\nrun_step \"tests\"         \"$CMD_TEST\"",
        "catches": "Broken syntax, stale PROJECT_MAP.md paths, lint/type regressions, and missing configured binaries (fails exit 1 with 'Save guard BLOCKED' when CMD_* is non-empty and missing from PATH).",
        "blindSpot": "Client-side .git/hooks/ does not propagate on git clone and can be bypassed with git commit --no-verify unless mirrored in CI and audited by flow-spec-check/rules/AGENTS.md."
      },
      {
        "tabLabel": "Cross-Agent Port (6 Layers)",
        "tool": "docs/install.js UNIVERSAL_PROMPT (Claude Code, Codex, Cursor, Windsurf, OpenCode)",
        "code": "1. Package Layout   -> Drop plugin.json, assets/logo.svg, *.ps1; keep SKILL.md + references/\n2. Always-On Rules  -> Keep 5 skills zero-rule; merge 4 AGENTS.md into CLAUDE.md/AGENTS.md\n3. Topic Rules      -> Convert 7 model_decision rules to native globs or references/\n4. Context Kit      -> Rename GEMINI.md; keep PROJECT_MAP.md, save-guard.sh, BACKLOG intact\n5. Tools & Gates    -> Map ask_question, implementation_plan.md + Approve, invoke_subagent\n6. Hygiene Check    -> Strip Gemini caching notes; assert 0 leftover Antigravity tokens",
        "catches": "Unmapped Antigravity-only identifiers (ask_question, exit_plan_mode, invoke_subagent, appDataDir, ArtifactMetadata, model_decision), broken relative reference links, and accidentally dropping the Plan Approval Gate.",
        "blindSpot": "Target agents lacking native zero-history subagents or Plan Mode fall back to sequential self-review passes and .agent-plans/ files, reducing adversarial isolation strength."
      }
    ],
    "callouts": [
      {
        "title": "Per-Skill Prerequisites & Graceful Tool Fallbacks",
        "body": "Git, PowerShell 5.1+ / POSIX sh, and Node 18+ form the shared baseline. Heavy overlays load strictly on demand: /flow-qa pulls Playwright + @axe-core/playwright only after Approve (logging \"not scanned\" on CSP blocks), while /flow-security-audit runs strictly local-only Mode 3 CVE/outdated/licence checks and optional localhost Firebase emulator tests without touching staging or prod."
      },
      {
        "title": "Between-Chat Plugin & MCP Toggle Discipline",
        "body": "Enabling firebase (~2.5 KB rule) or gemini-api (MCP tool schemas) mid-conversation mutates the start of the prompt prefix, busting KV caching (~90-95% savings) and burning up to 4x quota. Keep the 9 /flow-* plugins enabled as a set and toggle stack/specialty plugins strictly between chats."
      }
    ]
  },
  "architecture": {
    "heading": "Toolchains, Model-Tier Routing & Prefix-Hygiene Architecture",
    "intro": "How external prerequisites, subagent model pinning, and 3-tier plugin toggles separate cheap deterministic routing from high-reasoning frontier critique.",
    "columns": [
      {
        "title": "Model-Tier Pinning (\"flash\" vs. \"inherit\") & Toolchains",
        "items": [
          {
            "lead": "Baseline Tools",
            "detail": "Git (refs/flow/before/*, refs/flow/tests-red/*, pre-* / ready-* / live-* tags, hotfix/*), PowerShell 5.1+, POSIX sh, Node >= 18."
          },
          {
            "lead": "/flow-qa Overlays",
            "detail": "Playwright + @axe-core/playwright (Modes 2-3, 1280x800 & 390x844, ~57% auto WCAG ceiling), Flutter/Maestro, or Firebase Emulator."
          },
          {
            "lead": "/flow-security-audit",
            "detail": "Local-only localhost checks, Mode 3 read-only lockfile CVE + licence audit, optional @firebase/rules-unit-testing + firestore-rules-author."
          },
          {
            "lead": "Model: \"flash\" Pinning",
            "detail": "Goldfish A (/flow-spec-check M1), Specialist B & D (/flow-refactor-audit), and Red-Team 3 (/flow-security-audit M3) run on fast tier."
          },
          {
            "lead": "Locked \"inherit\" Frontier",
            "detail": "Goldfish B/C, Specialist A/C, Red-Team 1/2, and /flow-spec-check Mode 3 Doubt Diff never downgrade below \"inherit\" (or all-frontier)."
          }
        ],
        "note": "Users can override fast-tier subagents to all-frontier at invocation time, but Mode 3 Doubt Diff and high-stakes adversarial lenses never drop to flash."
      },
      {
        "title": "5 Daily Quota Habits & 3-Tier Between-Chat Toggle Policy",
        "items": [
          {
            "lead": "Prompt Prefix Order",
            "detail": "System prompt -> enabled MCP tool schemas -> always_on rules -> skill descriptions -> history; any early mutation triggers a full re-prefill."
          },
          {
            "lead": "5 Daily Cache Habits",
            "detail": "Check /usage + /context and right-size /effort; pin @file / Ctrl+L + PROJECT_MAP.md; isolate tangents with /btw; Undo instead of arguing; /compact at milestones; avoid mid-chat model switches (pick Orchestrator upfront)."
          },
          {
            "lead": "Tier 1: Core Always-On",
            "detail": "All 9 /flow-* plugins enabled together as a set (0 MCP servers, 5 zero-rule plugins, <= 8,542 B combined AGENTS.md)."
          },
          {
            "lead": "Tier 2: Stack-Specific",
            "detail": "firebase (~2.5 KB rule), gemini-api (MCP schemas), chrome-devtools-plugin, android-cli-plugin, flutter, modern-web-guidance-plugin, google-antigravity-sdk, gdrive — toggle strictly between chats."
          }
        ],
        "note": "Keeping GEMINI.md <= 120 lines and PROJECT_MAP.md <= 200 lines prevents per-turn context bloat without sacrificing 1-hop file lookup."
      }
    ]
  },
  "matrix": {
    "heading": "3-Tier Setup & Harness Enforcement Matrix",
    "intro": "Filter across Hard Mechanical checks, Human / Zero-History Gates, and Probabilistic Prompt habits to inspect where setup guarantees hold—and where they stop.",
    "rows": [
      {
        "mechanism": "Staging-Atomic Plugin Sync & SHA-256 Parity",
        "owner": "scripts/sync-plugins.ps1 & scripts/validate-suite.ps1",
        "tier": "Hard Mechanical",
        "stage": "Install / Sync",
        "howEnforced": "PID-scoped .staging.$PID / .bak.$PID swap with catch rollback, 6-key plugin.json allowlist, byte caps (8,542 / 134,066), and Get-FileHash SHA-256 mirror check.",
        "failureBoundary": "Live tweaks edited directly in ~/.gemini/config/plugins/ stay uncaptured in Git unless -Direction PullFromGlobal or -CheckGlobalParity runs."
      },
      {
        "mechanism": "Day-0 Context Caps & Case-Exact Map Freshness",
        "owner": "scripts/validate-suite.ps1 & scripts/check-map.mjs",
        "tier": "Hard Mechanical",
        "stage": "Pre-Commit / Test",
        "howEnforced": "Fails exit 1 on GEMINI.md > 120 lines, PROJECT_MAP.md > 200 lines, casing drift via Test-CaseExactRepoPath, or unmapped structural files.",
        "failureBoundary": "Files inside unwatched directories or matching ignorePatterns skip validation unless explicitly added to watchedDirs."
      },
      {
        "mechanism": "AST Layer Boundaries & 4-Stage Save Guard",
        "owner": "day-0-greenfield.md & scripts/save-guard.sh",
        "tier": "Hard Mechanical",
        "stage": "Pre-Commit / Lint",
        "howEnforced": "Built-in ESLint no-restricted-imports/globals, Ruff TID251, Detekt ForbiddenImport, Dart unit tests, plus fail-fast CMD_MAP -> CMD_LINT -> CMD_TYPECHECK -> CMD_TEST.",
        "failureBoundary": "Cannot catch inline domain math or hardcoded #hex literals; local hooks do not clone and can be bypassed with --no-verify unless mirrored in CI."
      },
      {
        "mechanism": "Hook-Tamper & --no-verify Ban",
        "owner": "plugins/flow-spec-check/rules/AGENTS.md",
        "tier": "Probabilistic Prompt",
        "stage": "Commit / Review",
        "howEnforced": "Always-on rule forbids --no-verify, suppression comments, and hook diffs outside # >>> flow save-guard >>> markers without explicit approval.",
        "failureBoundary": "Probabilistic instruction that degrades under long-chat drift; requires diff inspection and CI parity checks as the hard backstop."
      },
      {
        "mechanism": "Plan Approval Gate & Mode 3 / @axe Gating",
        "owner": "flow-research-resolve/rules/AGENTS.md & /flow-qa",
        "tier": "Human / Zero-History Gate",
        "stage": "Pre-Edit / Pre-Install",
        "howEnforced": "Blocks file edits, @axe-core/playwright installs, and Mode 2 test authoring until implementation_plan.md receives Approve; locks Mode 3 Doubt to \"inherit\".",
        "failureBoundary": "Automated @axe-core detects ~57% of WCAG defects and skips CSP-blocked pages; human gates still depend on interactive review."
      },
      {
        "mechanism": "6-Layer Cross-Agent Porting Checklist",
        "owner": "docs/install.js (UNIVERSAL_PROMPT)",
        "tier": "Human / Zero-History Gate",
        "stage": "Porting / Setup",
        "howEnforced": "Asks 4 questions (incl. Always-On Rules Consent: isolated file, fenced append, or skills-only), gates writes behind explicit approval, converts 6 layers from jigcrafted/workflow-skills, and prints an Uninstall Summary.",
        "failureBoundary": "Coding harnesses without native Plan Mode or zero-history subagents fall back to sequential self-review and scratch files with weaker isolation."
      },
      {
        "mechanism": "Model-Tier Pinning & Between-Chat Prefix Discipline",
        "owner": "README.md & multi-subagent SKILL.md specs",
        "tier": "Probabilistic Prompt",
        "stage": "Session / Dispatch",
        "howEnforced": "Pins Goldfish A, Specialist B/D, and Red-Team 3 to \"flash\", keeps critique on \"inherit\", and restricts MCP/plugin toggles to between-chat boundaries.",
        "failureBoundary": "Enabling stack plugins mid-chat or manually switching models in UI/CLI is a user action that immediately invalidates KV prompt caching."
      }
    ]
  },
  "traces": [
    {
      "label": "Trace 1: Partial Install",
      "context": "A developer copies only flow-plan and flow-debug into ~/.gemini/config/plugins/ by hand and leaves a legacy unprefixed refactor-audit directory in place.",
      "attemptTitle": "Raw Misconfiguration (Partial Manual Copy)",
      "attemptCode": "cp -r plugins/flow-plan ~/.gemini/config/plugins/\ncp -r plugins/flow-debug ~/.gemini/config/plugins/\n# Missing: flow-research-resolve (Plan Gate), flow-spec-check (Floor Guard),\n# flow-refactor-audit (day-0-greenfield.md), plus stale refactor-audit/ folder",
      "attemptFoot": "Broken cross-plugin rule pointers + duplicate unprefixed slash commands load silently.",
      "blockTitle": "validate-suite.ps1 + sync-plugins.ps1 Recovery",
      "blockOutput": "[FAIL] Global plugin missing: C:\\Users\\User1\\.gemini\\config\\plugins\\flow-discuss-design\n...\n> powershell -ExecutionPolicy Bypass -File .\\scripts\\sync-plugins.ps1 `\n    -Direction PushToGlobal -RemoveLegacyUnprefixed -RemoveLegacyMyPrefixed\n[PushToGlobal] Synced ... (PID-scoped .staging.$PID swap + legacy cleanup)",
      "blockFoot": "Restores the complete 9-plugin set atomically and removes colliding legacy folders."
    },
    {
      "label": "Trace 2: Hook & Missing Binary",
      "context": "A fresh clone lacks .git/hooks/pre-commit, and the repo configures CMD_LINT=\"ruff check .\" on a workstation where ruff is not installed on PATH.",
      "attemptTitle": "Raw Misconfiguration (Unwired Hook / Missing Binary)",
      "attemptCode": "git clone https://github.com/org/app.git && cd app\n# .git/hooks/pre-commit is absent on clone (githooks security design)\n# Manual run with CMD_LINT=\"ruff check .\" where ruff is missing:",
      "attemptFoot": "Fresh clones have zero pre-commit protection unless the marked hook is installed.",
      "blockTitle": "scripts/save-guard.sh Fail-Fast Block",
      "blockOutput": "Save guard: running map freshness...\nSave guard BLOCKED: lint failed \u2014 'ruff' not found on PATH.\nexit 1\n\n# Only CMD_*=\"\" prints: Save guard: type check -> N/A (not configured)\n# Installed inside .git/hooks/pre-commit via:\n# >>> flow save-guard >>> / # <<< flow save-guard <<<",
      "blockFoot": "Configured checks fail loudly on missing binaries instead of silently passing green."
    },
    {
      "label": "Trace 3: Case Drift in Map",
      "context": "On case-insensitive Windows NTFS, an engineer logs Scripts/Save-Guard.sh in docs/PROJECT_MAP.md and adds docs/specs/new-spec.md without updating the map.",
      "attemptTitle": "Raw Misconfiguration (Passes Naive Windows Test-Path)",
      "attemptCode": "# docs/PROJECT_MAP.md entry:\n| `Scripts/Save-Guard.sh` | Local save guard |\n# Naive Windows check:\nTest-Path Scripts/Save-Guard.sh  # -> True on Windows NTFS!",
      "attemptFoot": "Breaks Linux CI and case-exact tooling while appearing healthy locally on Windows.",
      "blockTitle": "Test-CaseExactRepoPath (validate-suite.ps1)",
      "blockOutput": "[FAIL] docs/PROJECT_MAP.md references missing or case-mismatched path: Scripts/Save-Guard.sh\n[FAIL] Unmapped structural file missing from docs/PROJECT_MAP.md: docs/specs/new-spec.md\nSuite validation FAILED with 2 issue(s). (exit 1)",
      "blockFoot": "Compares each path segment against actual GetFileSystemEntries casing and catches unmapped specs."
    },
    {
      "label": "Trace 4: Mid-Chat MCP & Flash",
      "context": "Midway through a 20-turn /flow-plan session, a user enables gemini-api (injecting MCP tool schemas) and tries to downgrade /flow-spec-check Mode 3 Doubt Diff to Model: \"flash\".",
      "attemptTitle": "Raw Misconfiguration (Prefix Mutation + Downgraded Doubt)",
      "attemptCode": "# Turn 21: enable gemini-api MCP plugin mid-chat -> mutates prefix block #2\n# Turn 22: run Mode 3 Doubt Diff with Model: \"flash\" to save quota",
      "attemptFoot": "Invalidates KV cache across all 20 prior turns (~4x quota burn) and weakens adversarial critique.",
      "blockTitle": "Prefix Hygiene & Tier Lock Guardrail",
      "blockOutput": "1. flow-spec-check SKILL.md Mode 3: Model: \"inherit\" (or stronger -- never weaker)\n2. README.md Toggle Policy: Enable/disable gemini-api & firebase strictly BETWEEN chats\nResult: Early prefix stays byte-identical (~90-95% cached token savings) and Doubt retains frontier reasoning.",
      "blockFoot": "Protects both KV cache hit rate and adversarial defect detection."
    }
  ],
  "evidenceRows": [
    {
      "topic": "Prompt-Cache Prefix Stability & Token Economics (Domain 5)",
      "stance": "Supporting",
      "primaryUrl": "https://ai.google.dev/gemini-api/docs/caching",
      "primaryLabel": "Context caching \u2014 Gemini API Docs",
      "authorDate": "Google AI for Developers (2025\u20132026)",
      "finding": "Gemini implicit and explicit context caching reuse precomputed KV states only when shared tokens (system instructions, tool schemas, and prior turns) match at the exact beginning of the prompt prefix, cutting cached input token costs by up to 90\u201395% while any early-prefix mutation forces a full re-prefill.",
      "response": "/flow-* locks prefix stability by shipping 5 zero-rule plugins, capping all 4 always-on AGENTS.md files under 8,542 bytes total, avoiding mid-chat model switches, and restricting plugin or MCP toggles strictly to between-chat boundaries."
    },
    {
      "topic": "MCP Tool-Schema Bloat & Selection Degradation (Domain 5)",
      "stance": "Supporting",
      "primaryUrl": "https://arxiv.org/abs/2505.03275",
      "primaryLabel": "RAG-MCP: Mitigating Prompt Bloat in LLM Tool Selection via Retrieval-Augmented Generation",
      "authorDate": "Tiantian Gan & Qiyao Sun (May 2025)",
      "finding": "Front-loading external MCP tool schemas into agent prompts inflates per-turn token overhead and drops baseline LLM tool-selection accuracy to 13.62% under scale, whereas filtering active schemas to task-relevant subsets cuts prompt tokens by >50% and raises selection accuracy to 43.13%.",
      "response": "/flow-* ships zero MCP servers across all 9 core plugins, enforces <= 280-char trigger-only SKILL.md descriptions with on-demand references/, and isolates MCP-bearing stack plugins (gemini-api, firebase) into between-chat toggle tiers."
    },
    {
      "topic": "Cross-Agent Instruction Portability (Domain 4)",
      "stance": "Supporting",
      "primaryUrl": "https://agents.md/",
      "primaryLabel": "AGENTS.md \u2014 Open Format for Coding Agents",
      "authorDate": "OpenAI & Agentic AI Foundation / Linux Foundation (Aug\u2013Dec 2025)",
      "finding": "Converging on schema-free plain-Markdown AGENTS.md instructions across Codex CLI, Cursor, Windsurf, OpenCode, and peer coding agents eliminates brittle per-IDE rule duplication while keeping build, test, and architectural boundary rules portable across harnesses.",
      "response": "docs/install.js uses a 6-layer conversion architecture that strips Antigravity-only plugin.json wrappers, merges the 4 plain-Markdown rules/AGENTS.md files into native AGENTS.md or CLAUDE.md, and keeps docs/PROJECT_MAP.md and plain-Git recipes harness-agnostic."
    },
    {
      "topic": "Cost-Quality Trade-Offs in Multi-Tier Model Routing (Domain 3)",
      "stance": "Contradicting / Nuance",
      "primaryUrl": "https://arxiv.org/abs/2406.18665",
      "primaryLabel": "RouteLLM: Learning to Route LLMs with Preference Data",
      "authorDate": "Isaac Ong et al., UC Berkeley & LMSYS (ICLR 2025)",
      "finding": "Routing routine prompts to smaller, faster models lowers inference costs by >2x on MT-Bench without losing aggregate score, but misrouting complex multi-step reasoning or adversarial evaluation to weaker models causes sharp accuracy drops relative to frontier tiers.",
      "response": "/flow-* pins only bounded literal or mechanical subagents (Goldfish A, Specialist B/D, Red-Team 3) to Model: \"flash\", while locking architectural, security, and risk-zone Doubt reviewers (Goldfish B/C, Specialist A/C, Red-Team 1/2, Mode 3 Doubt) to \"inherit\" frontier models (with an all-frontier override)."
    },
    {
      "topic": "Advisory Limits of Client-Side Git Pre-Commit Hooks (Domain 2)",
      "stance": "Contradicting / Nuance",
      "primaryUrl": "https://git-scm.com/docs/githooks",
      "primaryLabel": "Git Documentation \u2014 githooks",
      "authorDate": "Git Project Official Documentation (2024\u20132026)",
      "finding": "Client-side .git/hooks/pre-commit scripts are excluded from git clone by security design and can be bypassed trivially on any commit via git commit --no-verify (-n), making standalone local hooks insufficient as a sole enforcement boundary.",
      "response": "Day-0 Slice #0 tracks scripts/save-guard.sh in version control, wires # >>> flow save-guard >>> hook markers explicitly during bootstrap, pairs local hooks with flow-spec-check/rules/AGENTS.md (--no-verify ban + hook-diff tamper check), and mirrors map/lint/test checks in CI."
    },
    {
      "topic": "Automated Accessibility Detection Ceiling in E2E Suites (Domain 3)",
      "stance": "Contradicting / Nuance",
      "primaryUrl": "https://playwright.dev/docs/accessibility-testing",
      "primaryLabel": "Accessibility testing \u2014 Playwright Docs",
      "authorDate": "Microsoft Playwright Documentation (2024\u20132026)",
      "finding": "Integrating @axe-core/playwright (AxeBuilder) catches common DOM/WCAG violations with near-zero false positives, but automated rule engines detect only a subset of real-world accessibility defects (~57% by issue volume in Deque audits) and cannot validate logical keyboard flow or screen-reader usability.",
      "response": "/flow-qa loads @axe-core/playwright on demand in Modes 2\u20133 (failing only on serious or critical violations, logging \"not scanned\" on CSP blocks, and explicitly disclosing ~57% automated coverage) while routing keyboard, assistive, OAuth, and passkey verification to interactive Mode 1/3 human checkpoints."
    }
  ],
  "breakEvenRows": [
    {
      "profile": "Throwaway 1-File Script, Scratch Demo, or < 2-Hour Spike",
      "pureVibe": "Zero bootstrap ceremony; fastest time-to-first-output when code will be discarded after one session and carries no production secrets or multi-module boundaries.",
      "scoped": "Keep the 9 /flow-* global rules enabled passively (<= 8.5 KB cached prefix) for basic clarify-first and test rigor, or use /flow-research-resolve \"Try it safely first\" without scaffolding Slice #0.",
      "fullHarness": "Full Day-0 Slice #0 (GEMINI.md, PROJECT_MAP.md, AST boundary linters, save-guard.sh hook wiring, SCR-001 anchor screen) costs more setup turns than the script's entire lifespan.",
      "choice": "Pure Vibe / Passive Rules Only \u2014 skip Day-0 Slice #0 and optional QA/emulator toolchains until the prototype graduates into a persistent repo."
    },
    {
      "profile": "Ad-Hoc Non-Feature Housekeeping (Dependency Bump, Typo Fix, Single CI Tweak)",
      "pureVibe": "Direct edit works for trivial 1-line changes, though unguarded commits risk silent path drift or broken syntax if pre-commit checks are absent.",
      "scoped": "Use Antigravity's built-in /plan (or direct edit) while letting pre-wired scripts/save-guard.sh automatically verify map freshness, syntax/lint, and fast tests on commit.",
      "fullHarness": "Running full /flow-discuss-design + /flow-spec-check + /flow-plan cycle ceremony over-engineers non-feature maintenance that introduces zero new REQ-* behaviors.",
      "choice": "Lightweight / Fast-Path \u2014 rely on existing scripts/save-guard.sh + built-in /plan (explicitly carved out in README.md for ad-hoc housekeeping)."
    },
    {
      "profile": "Greenfield Multi-Session Application (>= 2 Sessions, UI Screens, Auth, or Database)",
      "pureVibe": "High early velocity collapses within 3\u20135 sessions into duplicated Front Doors, unredacted .env leaks, broken imports, and 4x quota burn from blind directory scanning and mid-chat MCP toggles.",
      "scoped": "Running /flow-project-map Mode 1 alone gives 1-hop file routing (GEMINI.md + PROJECT_MAP.md) but leaves layer boundaries and pre-commit regressions unguarded without save-guard.sh and AST linters.",
      "fullHarness": "Syncing the 9 /flow-* plugins (PushToGlobal + -CheckGlobalParity), bootstrapping Slice #0 (day-0-greenfield.md + save-guard.sh + AST boundary rules), and enabling Playwright/axe or Firebase Emulator overlays amortizes setup within 2\u20133 cycles.",
      "choice": "Full Skill Workflow \u2014 complete native PushToGlobal + parity check once per machine, then run Slice #0 Phase 0 before Feature #1 (SCR-001)."
    },
    {
      "profile": "Existing Brownfield Repo or Non-Antigravity Harness (Claude Code, Codex, Cursor, Windsurf)",
      "pureVibe": "Manually rewriting prompts per IDE or enforcing strict 0-violation global import bans on day one either fragments team rules or triggers hundreds of legacy lint failures.",
      "scoped": "Run docs/install.js UNIVERSAL_PROMPT once to port all 9 /flow-* skills natively, then run /flow-project-map Mode 2 (Existing Project Scan) + Scoped Ratchet boundary rules on touched modules only.",
      "fullHarness": "Retrofitting greenfield-only Slice #0 items (SCR-001 anchor cap or immediate repo-wide DebugScreenId wrapping across dozens of legacy screens) stalls delivery unnecessarily.",
      "choice": "Lightweight Brownfield Fast-Path \u2014 convert suite via UNIVERSAL_PROMPT (if off-Antigravity), scaffold PROJECT_MAP.md via Mode 2, wire save-guard.sh, and apply Scoped Ratchet boundaries incrementally."
    }
  ],
  "credits": [
    {
      "name": "AI with Surya (Quota & Prefix Hygiene)",
      "license": "Video Guide",
      "mechanisms": "4x quota-burn comparison and 5 daily prompt-caching, compaction, and between-chat plugin/MCP toggle habits adapted in Domain 5 and README.md.",
      "url": "https://www.youtube.com/watch?v=Xj8qsdO79SU"
    },
    {
      "name": "Built, Not Coded",
      "license": "Reference",
      "mechanisms": "Pre-build sanity framing, error blast-radius scoping, and Day-0 simplicity discipline informing Slice #0 and break-even guidance.",
      "url": "https://builtnotcoded.com/free"
    }
  ]
};
if (typeof window !== 'undefined' && window.FlowDeepDiveKit) {
  window.FlowDeepDiveKit.mountInstallment(window.FLOW_DEEP_DIVE_DATA);
}

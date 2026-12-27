// Structured data module for Part 4 (/flow-project-map) Technical Deep Dive.
window.FLOW_DEEP_DIVE_DATA = {
  "slug": "project-map",
  "mdHref": "./deep-dive-project-map.md",
  "mdGlobalName": "FLOW_DEEP_DIVE_PROJECT_MAP_MD",
  "hero": {
    "eyebrow": "Part 4 · Foundation · /flow-project-map",
    "title": "Low-Token Spatial Routing, Readiness Ledger & Backlog",
    "lead": "How flow-project-map (v0.2.0) keeps independent AI coding chats oriented in 1 hop with a 6-line always-on rule, <= 200-line case-exact PROJECT_MAP.md sub-maps, mechanical boundary & save-guard recipes, on-demand FLOW_STATUS.md staleness evaluation, and generated BACKLOG.md.",
    "problemTitle": "Solving cold-start directory wandering, spec over-reading, and forgotten release checks",
    "problemIntro": "Single-purpose chats waste tokens re-discovering project layout and reading unrelated specs, while scattered audit logs hide stale security or QA checks before release.",
    "cards": [
      {
        "title": "6-Line Always-On Rule + 2-File Kit",
        "body": "plugins/flow-project-map/rules/AGENTS.md uses 6 plain-Markdown lines (0 YAML frontmatter) to enforce 1-hop routing to GEMINI.md (<= ~120 lines) and docs/PROJECT_MAP.md (<= 200 lines), plus a /flow-debug error-anchor carve-out and unfinished experiment notice."
      },
      {
        "title": "Case-Exact Maps & Mechanical Guards",
        "body": "scripts/check-map.mjs, tests/test_project_map.py, and validate-suite.ps1 (#6) verify <= 200-line caps, docs/maps/*.md sub-maps, fs.readdirSync case-exact paths, watchedDirs coverage, and fail-fast scripts/save-guard.sh pre-commit hooks."
      },
      {
        "title": "On-Demand Readiness & Backlog",
        "body": "references/readiness-ledger.md keeps docs/FLOW_STATUS.md outside the 122,500-byte SKILL.md + rules/*.md ceiling, computing live Git staleness strictly in memory while Mode 3 regenerates docs/BACKLOG.md across buckets ①–⑥."
      }
    ]
  },
  "switcher": {
    "heading": "Pillar 1: Context Kit, Mechanical Freshness, Ledger & Backlog",
    "intro": "Inspect the copy-ready scripts, fixed schemas, and deterministic guardrails bundled inside plugins/flow-project-map/skills/flow-project-map/references/.",
    "tabs": [
      {
        "tabLabel": "check-map.mjs",
        "tool": "scripts/check-map.mjs (Zero-Dependency JS/TS Map Freshness)",
        "code": "const MAX_LINES = 200;\nconst WATCHED_DIRS = ['src', 'docs/specs'];\nconst IGNORE_RE = [/(^|\\/)archive\\//, /\\.(test|spec)\\.[^/]+$/, /(^|\\/)(index|types)\\.[^/]+$/, /\\.d\\.ts$/];\n\nfunction existsCaseExact(rel) {\n  const parts = rel.replace(/\\/+$/, '').split('/').filter(Boolean);\n  let cur = ROOT;\n  for (const part of parts) {\n    if (!fs.existsSync(cur) || !fs.statSync(cur).isDirectory()) return false;\n    if (!fs.readdirSync(cur).includes(part)) return false;\n    cur = path.join(cur, part);\n  }\n  return rel.endsWith('/') ? fs.statSync(cur).isDirectory() : fs.statSync(cur).isFile();\n}",
        "catches": "Enforces <= 200 lines per map file, strips fenced code blocks, traverses docs/maps/*.md, catches Windows/macOS casing mismatches before Linux CI via readdirSync, and flags unmapped files in watchedDirs.",
        "blindSpot": "Files matching ignorePatterns (index.*, types.*, *.test.*) are skipped by watchedDirs unless Mode 3 spot-checks barrels for smuggled domain logic."
      },
      {
        "tabLabel": "save-guard.sh",
        "tool": "scripts/save-guard.sh (# >>> flow save-guard >>> Pre-Commit Hook)",
        "code": "#!/bin/sh\nCMD_MAP=\"node scripts/check-map.mjs\"\nCMD_LINT=\"npm run lint\"\nCMD_TYPECHECK=\"npx tsc --noEmit\"\nCMD_TEST=\"npm test\"\n\nrun_step \"map freshness\" \"$CMD_MAP\"\nrun_step \"lint\" \"$CMD_LINT\"\nrun_step \"type check\" \"$CMD_TYPECHECK\"\nrun_step \"tests\" \"$CMD_TEST\"\necho \"Save guard PASSED.\"",
        "catches": "Runs fastest-first fail-fast verification before commit and appends non-destructively inside # >>> flow save-guard >>> markers across core.hooksPath, .husky/pre-commit, lefthook.yml, or .git/hooks/pre-commit.",
        "blindSpot": "Bypassable via git commit --no-verify or absent on non-Git repos; missing configured PATH binaries exit 1, while N/A prints only when CMD_*=\"\"."
      },
      {
        "tabLabel": "PROJECT_MAP + SCR-001",
        "tool": "docs/PROJECT_MAP.md (<= 200 Lines, SCR-001 & Smart Doc Index)",
        "code": "## 1. UI Screens & Sub-Views (SCR-001 Standard — omitted on non-UI repos)\n| Screen ID | Name | Primary UI File | Logic / Data File(s) | Sub-Views (Cards / Modals) | Related Spec |\n| `SCR-001` | `Workout Timer` | `lib/screens/timer.dart` | `lib/state/timer_ctrl.dart` | `Rest Card (lib/widgets/rest_card.dart)` | `docs/specs/workout-requirements.md` |\n\n## 2. Shared \"Front-Door\" Modules & Components\n| `AuthGateway` | `lib/services/auth_gateway.dart` | All login, session, and token operations |\n\n## 3. Smart Doc Index\n| `docs/specs/workout-requirements.md` | Core timer & rest-card spec | Touching workout timer or rest-card logic |",
        "catches": "Routes fresh chats in 1 hop to parent screens, parent-owned sub-views, shared Front Doors, and trigger-gated living specs (docs/specs/archive/ for retired docs).",
        "blindSpot": "File-level tables do not map line-level AST call chains; deep symbol traces rely on /flow-research-resolve file:line investigations."
      },
      {
        "tabLabel": "FLOW_STATUS Ledger",
        "tool": "docs/FLOW_STATUS.md (Persisted Facts + In-Memory Staleness)",
        "code": "## Gate Passes (Recorded Facts)\n| Gate | Tier | Has Full Security Pass | Last Full Mode | Last Pass Mode | Timestamp | Pass Commit | Open Blockers | Slices Since Pass | Audited Scope | Summary |\n| `SEC` | `ReleaseBlocker` | `true` | `M3` | `M2` | `2026-12-17T18:00:00Z` | `a1b2c3d` | `0` | `0` | `src/auth.ts` | `Clean` |\n| `QA`  | `ReleaseBlocker` | `N/A`  | `—`  | `M1` | `2026-12-17T18:05:00Z` | `a1b2c3d` | `0` | `0` | `SCR-001..004` | `Clean` |\n| `MAP` | `ReleaseBlocker` | `N/A`  | `—`  | `M3` | `2026-12-17T18:10:00Z` | `a1b2c3d` | `0` | `0` | `docs/PROJECT_MAP.md` | `Clean` |",
        "catches": "Evaluates committed diffs (<Pass Commit>..HEAD), dirty/untracked edits, missing/rebased commits, and partial Mode 2 scope strictly in memory without dirtying Git on read-only queries.",
        "blindSpot": "Requires Git for diff-based freshness (hasGit = false falls back to recorded timestamps + Git-init notice) and assumes participating skills stamp pass facts cleanly."
      },
      {
        "tabLabel": "BACKLOG.md (①–⑥)",
        "tool": "docs/BACKLOG.md (Generated-Only Safety-First To-Do View)",
        "code": "## Readiness Summary\n| Gate | Plain Status | Reason / Next Action |\n| `SEC` | `Needs re-check` | `src/payments.ts changed since a1b2c3d — run /flow-security-audit Mode 2` |\n\n## ① Urgent & Overdue (Failed/stale SEC, overdue deferrals, unconfirmed ready-*)\n## ② Unfinished Slice (Strictly unchecked [ ] spec slices)\n## ③ Repeated Lessons (2+ docs/lessons.md entries matching category + cause, no rule yet)\n## ④ Next / ⑤ Cleanups (Prototype Shortcuts) / ⑥ Later",
        "catches": "Surfaces unready ReleaseBlockers above all feature work in Mode 3 while keeping ② Unfinished Slice strictly scoped to [ ] spec slices and dropping completed items automatically.",
        "blindSpot": "Generated-only view: hand edits to docs/BACKLOG.md are overwritten on the next Mode 3 regeneration because linked source files remain the single source of truth."
      }
    ],
    "callouts": [
      {
        "title": "Honest AST Blind Spot: Math & #hex Literals",
        "body": "ESLint no-restricted-imports/globals, Ruff TID251, Detekt ForbiddenImport, and Dart flutter_test boundary checks reject raw SDK/DB bypasses but cannot catch inline domain math or hardcoded #hex visual literals—those remain enforced by /flow-debug, /flow-spec-check Mode 3 Doubt Diff, and /flow-refactor-audit Specialist B."
      },
      {
        "title": "Brownfield Scoped Ratchet & Sub-Map Segmentation",
        "body": "Large legacy repos segment docs/PROJECT_MAP.md into <= 200-line docs/maps/<domain>.md files and adopt Front-Door boundary rules via a Scoped Ratchet (ESLint overrides, Ruff per-file-ignores, detekt-baseline.xml) so new slices fail at error without breaking legacy screens on Day 1."
      }
    ]
  },
  "architecture": {
    "heading": "Pillar 2: Always-On 1-Hop Routing vs. On-Demand Readiness Architecture",
    "intro": "Splitting always-loaded session invariants from progressive-disclosure references preserves prompt-cache prefix hygiene and keeps the suite at 9 flow-* plugins.",
    "columns": [
      {
        "title": "Always-On Prefix & 3 Operating Modes",
        "items": [
          {
            "lead": "rules/AGENTS.md (6 lines)",
            "detail": "Auto-detects missing Context Kit once per chat, enforces 1-hop PROJECT_MAP.md routing with /flow-debug Path A/B carve-outs, applies 4 auto-update guardrails, and flags refs/flow/experiment/<id>."
          },
          {
            "lead": "Mode 1 — New Project Scaffold",
            "detail": "Detects UI vs. non-UI, creates GEMINI.md + docs/PROJECT_MAP.md, loads day-0-greenfield.md + slice-0-checklist.md, and delegates check wiring to /flow-plan Phase 0."
          },
          {
            "lead": "Mode 2 — Existing One-Time Scan",
            "detail": "Performs 1 quiet read-only scan, normalizes SCR-001+, verifies case-exact disk paths, merges GEMINI.md non-destructively, and offers Plan-Gated Scoped Ratchet checks."
          },
          {
            "lead": "Mode 3 — Health Check / Prune",
            "detail": "Obeys MAP-NFR-03 (never edits app source or specs), quotes mechanical map-check output, verifies save-guard.sh, audits barrels & spec graveyards, and refreshes BACKLOG.md + MAP status."
          }
        ],
        "note": "Zero external CLI or MCP daemon prerequisites (Graphify and RepoMesh explicitly declined in docs/specs/flow-project-map-requirements.md §5)."
      },
      {
        "title": "Readiness Ledger & Byte-Cap Engineering",
        "items": [
          {
            "lead": "references/readiness-ledger.md",
            "detail": "Extracted outside validate-suite.ps1's 122,500-byte SKILL.md + rules/*.md ceiling, keeping 0 new always-on rules and 0 new plugins."
          },
          {
            "lead": "Persisted Facts vs. In-Memory Evaluation",
            "detail": "docs/FLOW_STATUS.md stores pass facts, overrides, waivers, and snoozes; read-only queries evaluate NotApplicable > Waived > Failed > NeverRun > Stale > Fresh in memory."
          },
          {
            "lead": "Capability Auto-Reopen (RDY-REQ-02)",
            "detail": "Adding firebase.json, auth, DB, UI, or specs automatically flips permanent-na overrides back to NeverRun and resets hasFullSecurityPass when post-launch risk is introduced."
          },
          {
            "lead": "2-Trigger Milestone Cards & Waivers",
            "detail": "one-release-risk rejects blank reasons, commits cleanly with CHANGELOG.md before ready-*, and expires on \"it's live\"; /flow-plan close-out merges pit-stop + mvp-complete into <= 1 card."
          }
        ],
        "note": "Corrupted docs/FLOW_STATUS.md blocks are quarantined to docs/FLOW_STATUS.md.bak while preserving valid User Overrides and Waivers rows."
      }
    ]
  },
  "matrix": {
    "heading": "Pillar 3: Filterable 3-Tier Enforcement Matrix",
    "intro": "Distinguishing deterministic shell/CI failures from human approval gates and probabilistic prompt instructions across the lifecycle.",
    "rows": [
      {
        "mechanism": "Case-exact map freshness & 200-line check",
        "owner": "scripts/check-map.mjs / test_project_map.py",
        "tier": "Hard Mechanical",
        "stage": "Pre-commit / Test & CI",
        "howEnforced": "Parses non-fenced backticked `/` paths, traverses docs/maps/*.md, checks fs.readdirSync / Path.iterdir, and fails on unmapped watchedDirs files.",
        "failureBoundary": "Files matching ignorePatterns (index.*, types.*, *.test.*) can hide smuggled domain logic unless Mode 3 or PR review inspects barrels."
      },
      {
        "mechanism": "Local Save Guard & hook marker",
        "owner": "scripts/save-guard.sh + # >>> flow save-guard >>>",
        "tier": "Hard Mechanical",
        "stage": "Git Pre-Commit (save-guard)",
        "howEnforced": "Runs map freshness -> lint -> type check -> tests fail-fast; missing configured PATH binary exits 1; appends non-destructively to active hooks.",
        "failureBoundary": "Bypassable if user runs git commit --no-verify, has no .git repo (hasGit = false), or deletes hook files on re-clone before Mode 3."
      },
      {
        "mechanism": "Native AST Front-Door boundary checks",
        "owner": "ESLint / Ruff TID251 / Detekt / flutter_test",
        "tier": "Hard Mechanical",
        "stage": "Lint / Test (Slice #0 & CI)",
        "howEnforced": "Rejects forbidden raw SDK/DB imports and globals (fetch, localStorage) in UI layers while isolating legacy files in a Scoped Ratchet.",
        "failureBoundary": "Cannot detect inline duplicated business math or hardcoded #hex visual literals; pure Markdown repos record boundaries as N/A."
      },
      {
        "mechanism": "FLOW_STATUS.md live staleness & ReleaseBlocker gate",
        "owner": "readiness-ledger.md + release-check.md",
        "tier": "Hard Mechanical",
        "stage": "Mode 4 Release Check (ready-* tag)",
        "howEnforced": "Evaluates <Pass Commit>..HEAD, git diff HEAD, untracked files, and git cat-file -e fail-closed; blocks ready-* on missing/stale SEC/QA/MAP or any Failed gate.",
        "failureBoundary": "Requires Git for diff freshness (hasGit = false falls back to timestamp notice); explicit one-release-risk waiver can intentionally defer a non-blank reason for one release."
      },
      {
        "mechanism": "Non-destructive Mode 2 Plan Gate & Mode 3 Read-Only Guard",
        "owner": "SKILL.md (MAP-NFR-03)",
        "tier": "Human / Zero-History Gate",
        "stage": "Mode 2 Scan & Mode 3 Health Check",
        "howEnforced": "Mode 2 offers guardrail configs under flow-research-resolve Plan Approval Gate; Mode 3 and \"what's left?\" keep git status --porcelain clean and never edit app source.",
        "failureBoundary": "A careless agent ignoring MAP-NFR-03 could still mutate files mid-turn unless caught by git diff inspection or Skill-TDD pressure tests."
      },
      {
        "mechanism": "Two-Tier Waivers & Milestone Prompt Cards",
        "owner": "readiness-ledger.md (RDY-REQ-07, RDY-REQ-08)",
        "tier": "Human / Zero-History Gate",
        "stage": "/flow-plan Close-Out & Mode 4",
        "howEnforced": "Requires non-empty <= 200-char reason before one-release-risk commit; fires interactive ask_question cards only on pit-stop (>= 4 slices) or mvp-complete.",
        "failureBoundary": "Prompt-level confirmation relies on agent invoking ask_question and rejecting whitespace reasons; unseeded repos without Mode 3/4 cannot block pre-tag manually."
      },
      {
        "mechanism": "Always-on 1-hop routing & 4 auto-update guardrails",
        "owner": "plugins/flow-project-map/rules/AGENTS.md",
        "tier": "Probabilistic Prompt",
        "stage": "Every Workspace Turn",
        "howEnforced": "Instructs agent to check docs/PROJECT_MAP.md first (with /flow-debug anchor carve-out), use 1-line current-truth rows, and notice refs/flow/experiment/<id>.",
        "failureBoundary": "Agent may still run broad greps under context pressure or skip minor structural updates until caught by check-map.mjs on commit."
      },
      {
        "mechanism": "SCR-001 DebugScreenId wrapper & BACKLOG.md buckets",
        "owner": "gemini-template.md + backlog-template.md",
        "tier": "Probabilistic Prompt",
        "stage": "UI Authoring & Mode 3 Refresh",
        "howEnforced": "Guides dev-only red-bg/white-text DebugScreenId wrapping, Living Spec archiving (docs/specs/archive/), and ①–⑥ backlog sorting.",
        "failureBoundary": "Minor UI cards or new spec files outside watchedDirs can drift from SCR-001 conventions until /flow-project-map Mode 3 or /flow-qa audits them."
      }
    ]
  },
  "traces": [
    {
      "label": "Trace 1: Case Ghost + Barrel",
      "context": "Agent renames src/screens/LoginPage.tsx to src/screens/loginPage.tsx on Windows and hides billing logic inside src/services/index.ts.",
      "attemptTitle": "Agent Shortcut: Ignore Casing & Barrel",
      "attemptCode": "| `SCR-002` | `Login` | `src/screens/LoginPage.tsx` | ... |\n// Plus billing tax math tucked inside:\n// src/services/index.ts (matched by IGNORE_RE)",
      "attemptFoot": "Relies on case-insensitive Windows filesystem and index.* ignorePatterns.",
      "blockTitle": "Enforcement: check-map.mjs + Mode 3 Barrel Audit",
      "blockOutput": "Ghost path in docs/PROJECT_MAP.md: src/screens/LoginPage.tsx\nSave guard BLOCKED: map freshness failed (exit 1).\nMode 3 Step 3: spot-checks src/services/index.ts -> flags smuggled logic.",
      "blockFoot": "Blocked mechanically pre-commit via fs.readdirSync and surfaced in Mode 3."
    },
    {
      "label": "Trace 2: Narrow SEC + Rebase",
      "context": "SEC passed Mode 3 at a1b2c3d; later src/auth.ts, src/payments.ts, and firestore.rules change, and branch is rebased after auditing only src/auth.ts.",
      "attemptTitle": "Agent Shortcut: Stamp Fresh on Subset",
      "attemptCode": "Mode 2 audited: src/auth.ts (0 blockers)\nAttempted write to docs/FLOW_STATUS.md:\n| `SEC` | ... | `M2` | `a1b2c3d` | `0` | `src/auth.ts` | `Ready` |",
      "attemptFoot": "Leaves src/payments.ts and firestore.rules unaudited; commit hash rebased.",
      "blockTitle": "Enforcement: Scope Coverage + git cat-file -e",
      "blockOutput": "git cat-file -e a1b2c3d^{commit} -> missing/rebased pass commit\nUncovered risk paths: src/payments.ts, firestore.rules\nLive status: Needs re-check (Stale) -> ready-* BLOCKED in Mode 4.",
      "blockFoot": "Fail-closed readiness-ledger.md §3 prevents partial sweeps from turning green."
    },
    {
      "label": "Trace 3: Reopened Static Site",
      "context": "Static site had hasRiskSurface=false and permanent-na for SEC; developer later adds firebase.json, firestore.rules, and src/auth/login.ts.",
      "attemptTitle": "Agent Shortcut: Honor Old permanent-na",
      "attemptCode": "## Waivers & Milestone Snooze\n| `SEC` | `permanent-na` | `Static HTML/CSS only` | `—` |\n// Agent skips security audit before release.",
      "attemptFoot": "Treats stale profile override as permanent despite new auth/DB files.",
      "blockTitle": "Enforcement: RDY-REQ-02 Auto-Reactivation",
      "blockOutput": "Detected new risk surface: firebase.json, firestore.rules, src/auth/login.ts\nProfile: hasRiskSurface -> true | hasFullSecurityPass -> false\nGate SEC: NotApplicable -> NeverRun (Mode 3 required before ready-*).",
      "blockFoot": "Auto-reopens permanent-na and logs reactivation in ## History / Notes."
    },
    {
      "label": "Trace 4: Read-Only & Blank Waiver",
      "context": "Builder with uncommitted UI changes asks \"what's left before release?\", then submits an empty \"\" one-release-risk waiver at Mode 4.",
      "attemptTitle": "Agent Shortcut: Dirty Ledger + Blank Reason",
      "attemptCode": "# Writes 'Stale' badges to docs/FLOW_STATUS.md on read query\n# Accepts waiver reason = \"\" at Mode 4 Release Check\ngit tag ready-2026-12-18",
      "attemptFoot": "Dirties working tree on read-only query and logs zero accountability.",
      "blockTitle": "Enforcement: In-Memory Eval + Non-Empty Waiver Gate",
      "blockOutput": "Query \"what's left?\": evaluated in memory (git status --porcelain clean)\nMode 4 Waiver: REJECTED blank/whitespace reason — ready-* stays BLOCKED.\nRequires non-empty <= 200-char reason + clean commit before tagging.",
      "blockFoot": "Preserves MAP-NFR-03 / RDY-NFR-04 clean tree and RDY-REQ-07 waiver auditability."
    }
  ],
  "evidenceRows": [
    {
      "topic": "Spatial Tree Routing vs. Open-Ended Shell Exploration",
      "stance": "Supporting",
      "primaryUrl": "https://arxiv.org/abs/2407.01489",
      "primaryLabel": "Agentless: Demystifying LLM-based Software Engineering Agents",
      "authorDate": "Xia et al. — UIUC (Jul 2024)",
      "finding": "Hierarchical localization over a compact repository directory/file map and concise skeletons before opening full source files resolved 32.00% of SWE-bench Lite tasks at ~$0.70 per issue, outperforming autonomous shell-wandering agents at far lower token cost.",
      "response": "rules/AGENTS.md and docs/PROJECT_MAP.md amortize repo discovery once in Mode 2 and route fresh task chats in 1 hop to SCR-001 screens, parent-owned sub-views, and Shared Front Doors before directory scans or broad greps."
    },
    {
      "topic": "Hot-Memory Constitution vs. Trigger-Gated Cold Specs",
      "stance": "Supporting",
      "primaryUrl": "https://arxiv.org/abs/2602.20478",
      "primaryLabel": "Codified Context: Infrastructure for AI Agents in a Complex Codebase",
      "authorDate": "Aristidis Vasilopoulos (Feb 2026)",
      "finding": "Across 283 tracked agentic sessions on a 108,000-line C# distributed system, monolithic instruction files failed to scale; separating an always-loaded hot-memory constitution and trigger table from 34 cold-memory specs (~16,250 lines) preserved cross-session architectural coherence without context overflow.",
      "response": "Splits continuity into an always-loaded GEMINI.md (<= ~120 lines of Golden Rules and Search Discipline) and on-demand docs/PROJECT_MAP.md (<= 200 lines, segmentable into docs/maps/<domain>.md) whose Smart Doc Index gates docs/specs/*.md and docs/FLOW_STATUS.md behind \"Read ONLY When...\" triggers."
    },
    {
      "topic": "Token Ceilings & Spec-Graveyard Distractor Pruning",
      "stance": "Supporting",
      "primaryUrl": "https://research.trychroma.com/context-rot",
      "primaryLabel": "Context Rot: How Increasing Input Tokens Impacts LLM Performance",
      "authorDate": "Hong, Troynikov, Huber — Chroma Research (Jul 2025)",
      "finding": "Benchmarking 18 frontier LLMs (including GPT-4.1, Claude 4, Gemini 2.5, and Qwen3) proved reasoning accuracy degrades non-uniformly as input tokens grow—dropping sharply when semantically similar distractors sit in context—even well inside million-token windows.",
      "response": "Enforces hard line/byte ceilings (GEMINI.md <= ~120 lines / ~6 KB, PROJECT_MAP.md <= 200 1-line rows, AGENTS.md at 6 lines) plus MAP-REQ-08 Living Spec retention (archiving superseded per-tweak specs to docs/specs/archive/ in Mode 3) so stale distractor specs never pollute task prompts."
    },
    {
      "topic": "Always-On Repository Overview Tax",
      "stance": "Contradicting / Nuance",
      "primaryUrl": "https://arxiv.org/abs/2602.11988",
      "primaryLabel": "Evaluating AGENTS.md: Are Repository-Level Context Files Helpful for Coding Agents?",
      "authorDate": "Gloaguen et al. — ETH Zurich (Feb 2026)",
      "finding": "Evaluating LLM-generated and developer-committed context files across SWE-bench and real-world repos found verbose codebase overviews generally failed to improve (and often reduced) issue solve rates while increasing token usage and inference costs by > 20% on average.",
      "response": "Bans prose codebase overviews from always-on files: plugins/flow-project-map/rules/AGENTS.md is 6 lines, Mode 3 strips module/screen tables out of GEMINI.md into on-demand docs/PROJECT_MAP.md, and /flow-debug anchor-first probes bypass map reads on direct stack traces."
    },
    {
      "topic": "Static Map Drift & Hidden Documentation Debt",
      "stance": "Contradicting / Nuance",
      "primaryUrl": "https://arxiv.org/abs/2611.09802",
      "primaryLabel": "When Instruction Files Go Stale: Documentation Debt and Hidden Cost in Coding Agents",
      "authorDate": "Mehtiyev et al. — NC State University (Nov 2026)",
      "finding": "Across 732 execution trajectories on 22 maintenance tasks in open-source repos, agents followed stale paths/commands in drifted context files—incurring ~33% extra tool-call effort—while 0% of evaluated agents autonomously repaired the stale context file without explicit checks.",
      "response": "Enforces Guardrail 3 (Current truth only) mechanically via case-exact map-freshness scripts (check-map.mjs / test_project_map.py checking ghost paths + watchedDirs omissions inside save-guard.sh), Mode 3 barrel-smuggling audits, and Git diff + dirty/untracked/rebased staleness evaluation on docs/FLOW_STATUS.md."
    },
    {
      "topic": "Coarse File-Level Tables vs. Line-Level AST Call Graphs",
      "stance": "Contradicting / Nuance",
      "primaryUrl": "https://arxiv.org/abs/2410.14684",
      "primaryLabel": "RepoGraph: Enhancing AI Software Engineering with Repository-level Code Graph",
      "authorDate": "Ouyang et al. — UIUC & Tencent AI Lab (Oct 2024)",
      "finding": "Building a Tree-sitter line-level symbol definition/reference graph with k-hop ego-graph retrieval yielded a 32.8% average relative resolve-rate gain on SWE-bench Lite across procedural and agentic baselines, showing file-level maps miss fine-grained cross-file call chains.",
      "response": "Declines language-restricted AST/MCP daemons (Graphify, RepoMesh) for zero-install cross-stack setup, offsetting file-level granularity via SCR-001 UI-to-logic pairing, AST import linters (no-restricted-imports, TID251, ForbiddenImport), and /flow-research-resolve file:line call-chain traces when deep symbol traversal is needed."
    }
  ],
  "breakEvenRows": [
    {
      "profile": "Throwaway script, single-session spike, or micro-repo (< 10 files, zero specs)",
      "pureVibe": "Opening 5–10 files directly costs minimal tokens with zero maintenance ceremony.",
      "scoped": "Hand-written 15-line GEMINI.md notes non-obvious build/run quirks only if shared.",
      "fullHarness": "Running /flow-project-map Mode 1 + wiring check-map.mjs + save-guard.sh costs more setup tokens than total project lifetime reads (> 20% context overhead per arXiv:2602.11988).",
      "choice": "Pure Vibe / Without Skill — skip Context Kit setup until the prototype survives past Day 1 or grows beyond ~10–15 files."
    },
    {
      "profile": "Active crash or failing test with a direct file:line stack-trace anchor",
      "pureVibe": "Jumping straight to the stack-trace file resolves localized typos quickly but risks missing Shared Front-Door invariants on structural fixes.",
      "scoped": "/flow-debug Path A error-anchor carve-out (rules/AGENTS.md #2) opens the anchored file:line immediately (<= 4 reads), consulting PROJECT_MAP.md only if structural files change.",
      "fullHarness": "Reading GEMINI.md + docs/PROJECT_MAP.md + sub-maps upfront adds avoidable prefix tokens before reproducing an obvious one-line exception.",
      "choice": "Lightweight / Fast-Path — use /flow-debug anchor-first bypass for triage, then apply Guardrail 1 (skip map edit on non-structural bugfixes)."
    },
    {
      "profile": "Greenfield multi-slice application (>= 15 files, UI screens, Shared Front Doors, living specs)",
      "pureVibe": "Each new task chat re-scans directories and re-reads all docs, compounding token burn and spawning duplicate helpers across sessions.",
      "scoped": "Starter GEMINI.md + docs/PROJECT_MAP.md without mechanical check-map scripts eventually drifts silently (0% self-repair on stale paths per arXiv:2611.09802).",
      "fullHarness": "/flow-project-map Mode 1 + /flow-plan Phase 0 (check-map.mjs / test_project_map.py + save-guard.sh + Front-Door linter rules) locks 1-hop routing and blocks ghost paths pre-commit.",
      "choice": "Full Skill Workflow (Mode 1 + Phase 0) — breaks even within 3–4 independent feature chats and prevents early architectural drift."
    },
    {
      "profile": "Brownfield multi-module codebase (50–500+ files, legacy screens, multiple docs/specs/*.md)",
      "pureVibe": "Cold-start chats burn thousands of exploration tokens wandering src/ and reading superseded specs (Context Rot distractor penalty).",
      "scoped": "Manual PROJECT_MAP.md without case-exact disk verification or sub-map segmentation (docs/maps/<domain>.md) bloats past 200 lines and breaks on Windows-to-Linux CI casing.",
      "fullHarness": "/flow-project-map Mode 2 pays discovery tokens once, merges GEMINI.md non-destructively, segments <= 200-line sub-maps, and wires Plan-Gated Scoped Ratchet boundary checks.",
      "choice": "Full Skill Workflow (Mode 2 + Scoped Ratchet) — highest token ROI across independent single-purpose task chats without breaking legacy builds."
    },
    {
      "profile": "Pre-release readiness audit or post-refactor milestone (\"what's left before release?\")",
      "pureVibe": "Scattered audit logs and unverified dirty/rebased Git trees hide skipped security/QA sweeps or dead paths left by module moves.",
      "scoped": "Read-only \"what's left before release?\" query evaluates docs/FLOW_STATUS.md live Git-diff + dirty/untracked staleness in memory without dirtying git status --porcelain.",
      "fullHarness": "/flow-project-map Mode 3 runs mechanical map + save-guard checks, prunes spec graveyards and barrel smuggling, refreshes docs/BACKLOG.md (①–⑥), and stamps MAP in docs/FLOW_STATUS.md.",
      "choice": "Full Skill Workflow (Mode 3 Health Check) before /flow-qa Mode 4 ready-* tagging; Lightweight Read-Only Query for mid-milestone status checks."
    }
  ],
  "credits": [
    {
      "name": "Spec-Driven Development Talk",
      "license": "Reference",
      "mechanisms": "Trigger-gated Smart Doc Index routing, evolving living specifications in place (MAP-REQ-08), and archiving superseded per-tweak docs to prevent spec graveyards.",
      "url": "https://www.youtube.com/watch?v=Bfbe3BH0fa8"
    },
    {
      "name": "AI with Surya",
      "license": "Video Guide",
      "mechanisms": "Always-on prefix budget discipline (6-line rules/AGENTS.md, CLI /context & /usage audits, and extracting readiness-ledger.md out of always-loaded rule bytes).",
      "url": "https://www.youtube.com/watch?v=Xj8qsdO79SU"
    }
  ]
};
if (typeof window !== 'undefined' && window.FlowDeepDiveKit) {
  window.FlowDeepDiveKit.mountInstallment(window.FLOW_DEEP_DIVE_DATA);
}

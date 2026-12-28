// Single source of truth for the 11-part WorkFlow-Skills Technical Deep Dive Series.
// Keep this file strictly valid JSON assigned to window.FLOW_DEEP_DIVE_MANIFEST (parsed statically by Node).
window.FLOW_DEEP_DIVE_MANIFEST = {
  "seriesTitle": "WorkFlow-Skills Technical Deep Dive Series",
  "hubHref": "./deep-dive.html",
  "stages": [
    "All",
    "Bootstrap",
    "Foundation",
    "Design",
    "Build",
    "Harden",
    "Ship"
  ],
  "legacyPart1Hashes": [
    "#architecture-summary",
    "#front-doors-mechanics",
    "#stack-guards",
    "#rule-engine",
    "#enforcement-matrix",
    "#bypass-traces",
    "#evidence",
    "#series-roadmap",
    "#architecture",
    "#front-doors",
    "#three-layer-rules",
    "#adversarial-traces",
    "#external-evidence",
    "#break-even"
  ],
  "tracks": [
    {
      "id": "understand-how",
      "title": "Understand How & Why It Works",
      "question": "How do shared structure, maps, planning, and debugging prevent vibe-coding decay?",
      "slugs": [
        "front-doors",
        "project-map",
        "plan",
        "debug"
      ]
    },
    {
      "id": "setup-and-audits",
      "title": "Inspect Setup, Enforcement & Audits",
      "question": "How are plugins installed, rules enforced, and codebases audited for debt and security?",
      "slugs": [
        "setup",
        "front-doors",
        "refactor-audit",
        "security-audit"
      ]
    },
    {
      "id": "specs-and-shipping",
      "title": "Specs, Verification & Shipping Safely",
      "question": "How do specs, independent reviews, safe research, and QA guard every release?",
      "slugs": [
        "discuss-design",
        "spec-check",
        "research-resolve",
        "qa"
      ]
    }
  ],
  "parts": [
    {
      "partNumber": 0,
      "slug": "setup",
      "command": "Setup & Harness Bootstrap",
      "title": "Part 0: Setup, Sync, Day-0 Harness & Prefix Hygiene",
      "stage": "Bootstrap",
      "status": "live",
      "pageHref": "./deep-dive-setup.html",
      "mdHref": "./deep-dive-setup.md",
      "dataHref": "./deep-dive-setup-data.js",
      "bundleHref": "./deep-dive-setup-md.js",
      "bundleGlobal": "FLOW_DEEP_DIVE_SETUP_MD",
      "dossierPath": "docs/research/deep-dive-setup-dossier.md",
      "summary": "Covers plugin set sync, validate-suite.ps1, Day-0 save-guard.sh & AST boundary linters, per-skill toolchains, cross-agent porting, and prompt-cache prefix hygiene.",
      "plainEnglishWhy": "Shows how to install, sync, and verify the suite so your tools work reliably from day one without touching app code or bloating every chat prompt with unused rules.",
      "prevSlug": null,
      "nextSlug": "front-doors",
      "credits": [
        {
          "name": "AI with Surya (Quota & Prefix Hygiene)",
          "url": "https://www.youtube.com/watch?v=Xj8qsdO79SU",
          "license": "Video Guide"
        },
        {
          "name": "Built, Not Coded",
          "url": "https://builtnotcoded.com/free",
          "license": "Reference"
        }
      ]
    },
    {
      "partNumber": 1,
      "slug": "front-doors",
      "command": "Suite Foundation (4 AGENTS.md + 7 model_decision)",
      "title": "Part 1: Shared Front Doors, Global Rules & Enforcement",
      "stage": "Foundation",
      "status": "live",
      "pageHref": "./deep-dive-front-doors.html",
      "mdHref": "./deep-dive-front-doors-rules-enforcement.md",
      "dataHref": "./deep-dive-front-doors.js",
      "bundleHref": "./deep-dive-md.js",
      "bundleGlobal": "FLOW_DEEP_DIVE_MD",
      "dossierPath": null,
      "summary": "Separates deterministic AST/map/Git-ref enforcement from human gates and ~2,000-token prefix hygiene across all skills.",
      "plainEnglishWhy": "Explains why shared helper modules, lean always-on rules, and automatic checks keep AI-built apps clean across sessions instead of slowly tangling into copy-pasted code.",
      "prevSlug": "setup",
      "nextSlug": "discuss-design",
      "credits": [
        {
          "name": "Obra Superpowers",
          "url": "https://github.com/obra/superpowers",
          "license": "MIT"
        },
        {
          "name": "Addy Osmani Agent Skills",
          "url": "https://github.com/addyosmani/agent-skills",
          "license": "MIT"
        }
      ]
    },
    {
      "partNumber": 2,
      "slug": "discuss-design",
      "command": "/flow-discuss-design",
      "title": "Part 2: Collaborative Requirements Discovery & Scope Slicing",
      "stage": "Design",
      "status": "live",
      "pageHref": "./deep-dive-discuss-design.html",
      "mdHref": "./deep-dive-discuss-design.md",
      "dataHref": "./deep-dive-discuss-design-data.js",
      "bundleHref": "./deep-dive-discuss-design-md.js",
      "bundleGlobal": "FLOW_DEEP_DIVE_DISCUSS_DESIGN_MD",
      "dossierPath": "docs/research/deep-dive-discuss-design-dossier.md",
      "summary": "Turns rough ideas into immutable-ID Now/Next/Later specs, Hard Boundaries, Key Entities, and lazy-loaded Greenfield App Mode blueprints pre-code.",
      "plainEnglishWhy": "Helps turn rough app ideas into clear specs, boundaries, and small slices—with open-first greenfield brainstorming, an Approaches gate, and optional Day-0 structure blueprints—before coding starts.",
      "prevSlug": "front-doors",
      "nextSlug": "spec-check",
      "credits": [
        {
          "name": "GitHub Spec Kit",
          "url": "https://github.com/github/spec-kit",
          "license": "MIT"
        },
        {
          "name": "Obra Superpowers",
          "url": "https://github.com/obra/superpowers",
          "license": "MIT"
        },
        {
          "name": "Built, Not Coded",
          "url": "https://builtnotcoded.com/free",
          "license": "Reference"
        }
      ]
    },
    {
      "partNumber": 3,
      "slug": "spec-check",
      "command": "/flow-spec-check",
      "title": "Part 3: Zero-History Goldfish Stress-Test, Drift & Doubt Diff",
      "stage": "Design",
      "status": "live",
      "pageHref": "./deep-dive-spec-check.html",
      "mdHref": "./deep-dive-spec-check.md",
      "dataHref": "./deep-dive-spec-check-data.js",
      "bundleHref": "./deep-dive-spec-check-md.js",
      "bundleGlobal": "FLOW_DEEP_DIVE_SPEC_CHECK_MD",
      "dossierPath": "docs/research/deep-dive-spec-check-dossier.md",
      "summary": "Runs 3 zero-history Goldfish critics pre-code (Mode 1), Cheat Scan + map drift checks (Mode 2), and Mode 3 Doubt Diff with Floor Guard.",
      "plainEnglishWhy": "Uses fresh-context reviewers and hard quality checks to catch missing requirements, silent shortcuts, and spec drift before bugs make it into your app.",
      "prevSlug": "discuss-design",
      "nextSlug": "project-map",
      "credits": [
        {
          "name": "Google Elephant-Goldfish Model",
          "url": "https://github.com/google/elephant-goldfish-model",
          "license": "Apache-2.0"
        },
        {
          "name": "Addy Osmani Agent Skills",
          "url": "https://github.com/addyosmani/agent-skills",
          "license": "MIT"
        },
        {
          "name": "Obra Superpowers",
          "url": "https://github.com/obra/superpowers",
          "license": "MIT"
        }
      ]
    },
    {
      "partNumber": 4,
      "slug": "project-map",
      "command": "/flow-project-map",
      "title": "Part 4: Low-Token Spatial Routing, Readiness Ledger & Backlog",
      "stage": "Foundation",
      "status": "live",
      "pageHref": "./deep-dive-project-map.html",
      "mdHref": "./deep-dive-project-map.md",
      "dataHref": "./deep-dive-project-map-data.js",
      "bundleHref": "./deep-dive-project-map-md.js",
      "bundleGlobal": "FLOW_DEEP_DIVE_PROJECT_MAP_MD",
      "dossierPath": "docs/research/deep-dive-project-map-dossier.md",
      "summary": "Maintains the <= 200-line case-exact PROJECT_MAP.md + GEMINI.md kit, mechanical boundary recipes, FLOW_STATUS.md ledger, and BACKLOG.md.",
      "plainEnglishWhy": "Gives every new AI chat a compact, accurate map of your project so it jumps straight to the right files instead of wandering around and burning tokens.",
      "prevSlug": "spec-check",
      "nextSlug": "plan",
      "credits": [
        {
          "name": "Spec-Driven Development Talk",
          "url": "https://www.youtube.com/watch?v=Bfbe3BH0fa8",
          "license": "Reference"
        },
        {
          "name": "AI with Surya",
          "url": "https://www.youtube.com/watch?v=Xj8qsdO79SU",
          "license": "Video Guide"
        }
      ]
    },
    {
      "partNumber": 5,
      "slug": "plan",
      "command": "/flow-plan",
      "title": "Part 5: Thin-Slice Planning, Before Snapshots & Tests-Red Loop",
      "stage": "Build",
      "status": "live",
      "pageHref": "./deep-dive-plan.html",
      "mdHref": "./deep-dive-plan.md",
      "dataHref": "./deep-dive-plan-data.js",
      "bundleHref": "./deep-dive-plan-md.js",
      "bundleGlobal": "FLOW_DEEP_DIVE_PLAN_MD",
      "dossierPath": "docs/research/deep-dive-plan-dossier.md",
      "summary": "Zero-rule build engine orchestrating 1-hop map pre-flight, Approve Gate, off-index BeforeSnapshot + tests-red baseline, and 1-click close-out.",
      "plainEnglishWhy": "Breaks features into small, reversible steps with tests first and an approval pause before editing—so you can build fast and undo cleanly if a turn goes sideways.",
      "prevSlug": "project-map",
      "nextSlug": "research-resolve",
      "credits": [
        {
          "name": "GitHub Spec Kit",
          "url": "https://github.com/github/spec-kit",
          "license": "MIT"
        },
        {
          "name": "Obra Superpowers",
          "url": "https://github.com/obra/superpowers",
          "license": "MIT"
        },
        {
          "name": "Built, Not Coded",
          "url": "https://builtnotcoded.com/free",
          "license": "Reference"
        }
      ]
    },
    {
      "partNumber": 6,
      "slug": "research-resolve",
      "command": "/flow-research-resolve",
      "title": "Part 6: Read-Only Root-Cause Investigation & Safe Experiments",
      "stage": "Build",
      "status": "live",
      "pageHref": "./deep-dive-research-resolve.html",
      "mdHref": "./deep-dive-research-resolve.md",
      "dataHref": "./deep-dive-research-resolve-data.js",
      "bundleHref": "./deep-dive-research-resolve-md.js",
      "bundleGlobal": "FLOW_DEEP_DIVE_RESEARCH_RESOLVE_MD",
      "dossierPath": "docs/research/deep-dive-research-resolve-dossier.md",
      "summary": "Owns the global Plan Approval Gate, read-only file:line architecture traces, 2-3 options, and Try It Safely First off-index experiments.",
      "plainEnglishWhy": "Separates careful investigation from code edits so tricky bugs and design trade-offs get real evidence and safe experiments before anything in your repo changes.",
      "prevSlug": "plan",
      "nextSlug": "debug",
      "credits": [
        {
          "name": "Obra Superpowers",
          "url": "https://github.com/obra/superpowers",
          "license": "MIT"
        },
        {
          "name": "Addy Osmani Agent Skills",
          "url": "https://github.com/addyosmani/agent-skills",
          "license": "MIT"
        }
      ]
    },
    {
      "partNumber": 7,
      "slug": "debug",
      "command": "/flow-debug",
      "title": "Part 7: Fast-Start Bug Triage, Diagnosis Cards & Hotfix Isolation",
      "stage": "Build",
      "status": "live",
      "pageHref": "./deep-dive-debug.html",
      "mdHref": "./deep-dive-debug.md",
      "dataHref": "./deep-dive-debug-data.js",
      "bundleHref": "./deep-dive-debug-md.js",
      "bundleGlobal": "FLOW_DEEP_DIVE_DEBUG_MD",
      "dossierPath": "docs/research/deep-dive-debug-dossier.md",
      "summary": "Enforces Anchor-First <= 4-read triage, Front-Door bypass check (Section 1, Path A, step 3), 2-attempt circuit breaker, and hotfix/* isolation.",
      "plainEnglishWhy": "Keeps bug fixes fast and focused with a two-attempt stop limit, preventing the AI from guessing in circles and accidentally breaking working features.",
      "prevSlug": "research-resolve",
      "nextSlug": "refactor-audit",
      "credits": [
        {
          "name": "Addy Osmani Agent Skills",
          "url": "https://github.com/addyosmani/agent-skills",
          "license": "MIT"
        },
        {
          "name": "Obra Superpowers",
          "url": "https://github.com/obra/superpowers",
          "license": "MIT"
        }
      ]
    },
    {
      "partNumber": 8,
      "slug": "refactor-audit",
      "command": "/flow-refactor-audit",
      "title": "Part 8: 17-Lens Architectural Health & Debt Burn-Down",
      "stage": "Harden",
      "status": "live",
      "pageHref": "./deep-dive-refactor-audit.html",
      "mdHref": "./deep-dive-refactor-audit.md",
      "dataHref": "./deep-dive-refactor-audit-data.js",
      "bundleHref": "./deep-dive-refactor-audit-md.js",
      "bundleGlobal": "FLOW_DEEP_DIVE_REFACTOR_AUDIT_MD",
      "dossierPath": "docs/research/deep-dive-refactor-audit-dossier.md",
      "summary": "Dispatches Specialist A-D scanners across Front Doors, explicit state unions, async safety, and Scoped Ratchet with pre-* restore tags.",
      "plainEnglishWhy": "Runs a structured codebase health check to catch duplicated plumbing, fragile state, and growing debt before they slow down new features or cause regressions.",
      "prevSlug": "debug",
      "nextSlug": "security-audit",
      "credits": [
        {
          "name": "Addy Osmani Agent Skills",
          "url": "https://github.com/addyosmani/agent-skills",
          "license": "MIT"
        },
        {
          "name": "Obra Superpowers",
          "url": "https://github.com/obra/superpowers",
          "license": "MIT"
        }
      ]
    },
    {
      "partNumber": 9,
      "slug": "security-audit",
      "command": "/flow-security-audit",
      "title": "Part 9: 3-Lens Attacker Red-Team & Prove-It Negative Tests",
      "stage": "Harden",
      "status": "live",
      "pageHref": "./deep-dive-security-audit.html",
      "mdHref": "./deep-dive-security-audit.md",
      "dataHref": "./deep-dive-security-audit-data.js",
      "bundleHref": "./deep-dive-security-audit-md.js",
      "bundleGlobal": "FLOW_DEEP_DIVE_SECURITY_AUDIT_MD",
      "dossierPath": "docs/research/deep-dive-security-audit-dossier.md",
      "summary": "Audits OWASP Top 10:2025 app boundaries and user-system endpoints via zero-history attacker lenses, conditional overlays, firestore-rules-author delegation, and exploit tests.",
      "plainEnglishWhy": "Tests your own app locally like an attacker—checking permissions, data leaks, and risky endpoints with real negative tests before real users ever see it.",
      "prevSlug": "refactor-audit",
      "nextSlug": "qa",
      "credits": [
        {
          "name": "Addy Osmani Agent Skills (STRIDE & Three-Tier Boundary)",
          "url": "https://github.com/addyosmani/agent-skills",
          "license": "MIT"
        },
        {
          "name": "OWASP Top 10:2025 (OWASP/Top10)",
          "url": "https://github.com/OWASP/Top10/tree/master/2025/docs/en",
          "license": "CC BY-SA 4.0"
        }
      ]
    },
    {
      "partNumber": 10,
      "slug": "qa",
      "command": "/flow-qa",
      "title": "Part 10: 4-Mode Functional QA, Visual Sweeps & Release Gates",
      "stage": "Ship",
      "status": "live",
      "pageHref": "./deep-dive-qa.html",
      "mdHref": "./deep-dive-qa.md",
      "dataHref": "./deep-dive-qa-data.js",
      "bundleHref": "./deep-dive-qa-md.js",
      "bundleGlobal": "FLOW_DEEP_DIVE_QA_MD",
      "dossierPath": "docs/research/deep-dive-qa-dossier.md",
      "summary": "Runs 3-tier Test Oracle walkthroughs, Playwright/axe E2E checks, production hard-blocks, and clean-tree ready-* -> live-* release gates.",
      "plainEnglishWhy": "Automates end-to-end walkthroughs, visual checks, and release gates so broken buttons, layout bugs, and risky deploys get caught before you ship.",
      "prevSlug": "security-audit",
      "nextSlug": null,
      "credits": [
        {
          "name": "Addy Osmani Agent Skills",
          "url": "https://github.com/addyosmani/agent-skills",
          "license": "MIT"
        },
        {
          "name": "Obra Superpowers",
          "url": "https://github.com/obra/superpowers",
          "license": "MIT"
        }
      ]
    }
  ]
};

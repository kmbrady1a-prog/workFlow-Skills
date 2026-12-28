// Structured interactive data for Part 2 (/flow-discuss-design) mounted by docs/deep-dive-kit.js.
window.FLOW_DEEP_DIVE_DATA = {
  "slug": "discuss-design",
  "mdHref": "./deep-dive-discuss-design.md",
  "mdGlobalName": "FLOW_DEEP_DIVE_DISCUSS_DESIGN_MD",
  "hero": {
    "eyebrow": "Part 2 · Design",
    "title": "/flow-discuss-design: Collaborative Requirements Discovery & Scope Slicing",
    "lead": "Turn rough app pitches, feature ideas, or stale Markdown docs into immutable-ID, Now/Next/Later specifications before a single line of application code or coding plan is written.",
    "problemTitle": "Why pre-code discovery stops both silent vibe drift and Big-Design-Up-Front sprawl",
    "problemIntro": "Jumping straight into /flow-plan guesses past missing constraints (dropping frontier reasoning accuracy to 40%-50% on underspecified tasks), while heavyweight PRD suites drown small iterations in repetitive Markdown.",
    "cards": [
      {
        "title": "0-Byte Always-On Prefix Footprint",
        "body": "Ships zero files in rules/. SKILL.md stays at 111 lines with trigger-only frontmatter, loading references/board-template.md (113 lines) in Step 2, references/greenfield-guide.md (49 lines) only on greenfield apps, and references/spec-template.md (144 lines) only on export (NFR-03)."
      },
      {
        "title": "Hard Design-Only Write Boundary",
        "body": "Strictly forbids creating, editing, or deleting app code, tests, scripts, configs, scratch/ spikes, or coding plans (NFR-01). Permitted writes are strictly the Requirements Board, docs/specs/<slug>-requirements.md, and docs/specs/archive/."
      },
      {
        "title": "Thin Now/Next/Later & Immutable IDs",
        "body": "Adaptive Quick Outline (~2-3 turns) or 5-bucket Deep Spec exports 1 self-contained contract with inline Key Entities & Rules, Now/Next/Later [ ]/[x] Given/When/Then criteria, and non-renumbered REQ-*/NFR-* IDs."
      }
    ]
  },
  "switcher": {
    "heading": "Pillar 1: Modes, Templates & Guardrail Mechanics",
    "intro": "Inspect how /flow-discuss-design adapts ceremony to task risk while locking entities, boundaries, and revisions into one uniform export format.",
    "tabs": [
      {
        "tabLabel": "Quick Outline Mode",
        "tool": "REQ-16 / REQ-17 — Quick Outline (~2-3 Turns) + Inline Key Entities",
        "code": "# Requirements Board (Quick Outline)\n> Mode: Greenfield App | Pace: Quick Outline (~2-3 turns)\n> Status: In Discovery — No application code will be modified.\n\n### Key Entities & Rules (Compact Inline — no separate data-model.md)\n| Entity | Fields, Types & Nullability | Max Lengths / Enums | State Rules |\n| Habit  | id: string (req), title: string (req) | title <= 80; status: active | paused | active -> paused |\n\n### Iterative Vertical Slices\n- Now (Slice 1 — MVP):\n  - [ ] REQ-01 — Daily Check-In: Given an active habit, When tapped, Then log today's date.\n- Next (Slice 2): Weekly streak summary\n- Later: Reminders & CSV export",
        "catches": "Prevents entity naming drift and silent feature creep on 1-3 screen MVPs in 2-3 turns while feeding /flow-plan the exact same spec structure as Deep Spec.",
        "blindSpot": "Skipped Hard Boundaries or external API rate-limit checks can surface late if used on payments, auth, or multi-user mutations instead of Deep Spec."
      },
      {
        "tabLabel": "Deep Spec (5 Buckets)",
        "tool": "REQ-05 / REQ-18 / REQ-19 — Breadth-First Buckets + 10-Category Now Scan",
        "code": "Bucket 1: Problem Boundary + Pre-Build Sanity & Blast-Radius Filter\n  - Greenfield: (1) Existing tool? (2) Error blast radius? (3) Maintenance owner?\n  - Existing Repo: Blast radius ONLY on non-trivial changes (auth, payments, mutations)\n  - 3-Line User Profile + Parking Lot + Anti-Goals + Hard Boundaries\nBucket 2: Core Workflows (happy/empty/loading/error) + Scope Triage (>5 Now items)\nBucket 3: Domain Entities, Ownership & Lifecycle\nBucket 4: Constraints, Integrations, Platforms + Once-per-project Localization check\nBucket 5: Edge Cases, Failure Recovery & State Conflicts\nStep 4 Scan (Now ONLY): Scope | Data Model | UX States | NFRs | Integrations |\n  Edge Cases | Constraints | Terminology | Completion Signals | Vague Adjectives",
        "catches": "Orders inquiry top-down by risk so early wrap-up leaves a coherent core, and restricts heavy 10-category scrutiny strictly to Now (Slice 1).",
        "blindSpot": "Overkill for isolated bug fixes (/flow-debug) or existing-code tracing (/flow-research-resolve); Step 4 scan depth still benefits from /flow-spec-check Mode 1."
      },
      {
        "tabLabel": "Hard Boundaries & Gates",
        "tool": "REQ-20 / REQ-21 — Anti-Goals vs. Testable Never Ceilings & Zero Silent Additions",
        "code": "### Anti-Goals (UX / Product Quality Failures)\n- Cluttered multi-tab dashboards or >3s blocking startup spinners\n\n### Hard Boundaries & Confirmation Gates (Testable Limits)\n- Never: Never overwrite user's original CSV files in place (always copy)\n- Never: Never auto-send outbound emails or incur unapproved paid API charges\n- Never without my yes: Bulk delete records, publish live, or touch API keys/secrets\n\n# Board Maintenance Rule 4 — Zero Silent Product Additions:\n# Inferred product behavior -> Unconfirmed Assumptions / Open Questions (NEVER locked REQ-*)\n# Agent engineering NFRs      -> Stewarded Best Practices with 1-sentence plain-English Why",
        "catches": "Separates subjective UX Anti-Goals from verifiable side-effect/cost boundaries consumable by /flow-plan and stops unrequested feature invention.",
        "blindSpot": "Prompt-enforced during discovery; hard runtime enforcement requires translating Never limits into server guards, tests, and /flow-security-audit checks."
      },
      {
        "tabLabel": "Greenfield App Mode",
        "tool": "REQ-24 — Lazy references/greenfield-guide.md (49 lines; 0 tokens on brownfield)",
        "code": "# Trigger: Empty workspace OR explicit brand-new standalone app pitch ONLY\n1. Open-First Discovery: Plain-text Socratic questions (0 ask_question menus)\n   - Single gentle check-in after 3-4 open turns; zero nagging if staying open\n2. Short Play It Back (~150-200 words per newly settled bucket):\n   - Separates Your Decisions vs. My Call; ends with 'What's wrong or missing?'\n3. Dedicated 1-Turn Approaches Gate: 2-3 concrete approaches + trade-offs + pick\n4. My Call Attribution + 5-Row Red Flags Table (no silent REQ-* blending)\n5. Optional Section 2 Greenfield Structure Blueprint (Deep Spec multi-module only):\n   - Module/Front-Door table | State & Trust topology | 5-8 dir folder skeleton",
        "catches": "Prevents premature option-steering on blank-slate apps and bridges the Day-0 architecture handoff to /flow-plan without adding any token cost to brownfield runs.",
        "blindSpot": "Omitted in Quick Outline and trivial single-slice utilities; conceptual folder skeletons must never drift into file-by-file coding plans."
      },
      {
        "tabLabel": "Spec Revision & Legacy Import",
        "tool": "REQ-04 / REQ-12 / REQ-14 — Immutable IDs & Non-Destructive Archiving",
        "code": "## Traceability Rules (docs/specs/<slug>-requirements.md)\n1. Single-spec: REQ-01 / NFR-01 | Multi-spec: CORE-REQ-01, AUTH-REQ-01\n   (Spec #1 IDs remain immutable if a second spec is added later)\n2. Revising an existing structured spec:\n   - NEVER renumber existing IDs\n   - Removed: - ~~**REQ-04 — Legacy Export**~~ *(Deprecated / Superseded on 2026-12-17)*\n   - Added: Scan whole file (incl. deprecated) -> next unused sequential number\n   - Section 7: Copy Open Questions, Unconfirmed Assumptions & Pending Research verbatim\n3. Legacy .md Import Gate (ask_question):\n   - Discovery: Reference Only vs. One-Time Import, Audit & Rebuild (vs. live code)\n   - Post-Export: Move to docs/specs/archive/ | Add pointer banner | Leave untouched",
        "catches": "Prevents broken traceability across /flow-plan and /flow-spec-check references and stops silent deletion of stale user Markdown docs.",
        "blindSpot": "No standalone spec-ID diff linter currently blocks manual human renumbering in docs/specs/*.md before commit."
      }
    ],
    "callouts": [
      {
        "title": "Honest Routing Boundary: No Code Spikes or Tracing",
        "body": "/flow-discuss-design bans scratch/ scripts and live implementation plans. Code-level behavior tracing and technical feasibility experiments route explicitly to /flow-research-resolve (including its \"Try it safely first\" off-index path), while stack-trace regressions route to /flow-debug."
      },
      {
        "title": "Harmonized Closing & Fresh-Session Hand-Off",
        "body": "Export reminds to sync docs/PROJECT_MAP.md + Layer 3 GEMINI.md overrides, then hands off to /flow-plan (or /flow-spec-check Mode 1 Goldfish review and /flow-security-audit Mode 1 for auth/payments/APIs) with a /compact or fresh-chat tip."
      }
    ]
  },
  "architecture": {
    "heading": "Pillar 2: 6-Step Lifecycle, Dual Roles & Setup Prerequisites",
    "intro": "Every design session balances plain-language facilitation with proactive engineering stewardship while keeping setup prerequisites minimal.",
    "columns": [
      {
        "title": "6-Step Lifecycle & Dual-Role Loop",
        "items": [
          {
            "lead": "Step 0 Workspace Check (REQ-02)",
            "detail": "Halts immediately if no active project folder is open in <user_information>; refuses temp/scratch fallbacks."
          },
          {
            "lead": "Step 1 Discovery & Lazy Greenfield (REQ-03 / REQ-04 / REQ-22 / REQ-24)",
            "detail": "Checks docs/PROJECT_MAP.md first, auto-targets clearly mapped specs, gates legacy .md import, and lazy-loads references/greenfield-guide.md (49 lines) only on empty folders or standalone app pitches."
          },
          {
            "lead": "Step 2 Board & Pace (REQ-09 / REQ-16)",
            "detail": "Maintains live requirements-board.md with Now/Next/Later slices, inline Key Entities & Rules, and layout-only generative_ui/Mermaid mockups."
          },
          {
            "lead": "Step 3A + 3B + 3C Loop",
            "detail": "1-4 ask_question cards (1 when foundational) + neutral UX framing + tagged Stewarded Best Practices + 3-layer AGENTS.md review + Research Now/Later gate."
          },
          {
            "lead": "Step 4 Readiness, Slice Merge & Off-Ramp (REQ-11 / REQ-18 / REQ-22 / REQ-23)",
            "detail": "10-category scan on Now slice, small-tail Slice 2 merge prompt, Export / Skip-Spec Light Cycle / Resolve / More-to-discuss gate (0 cards, 0 edits on pause), plus instant early wrap-up."
          },
          {
            "lead": "Step 5 Export (REQ-12..REQ-14)",
            "detail": "Writes 8-section docs/specs/<slug>-requirements.md, preserves Section 7 verbatim, enforces immutable IDs, and asks before archiving legacy .md."
          }
        ],
        "note": "More-to-discuss pause protocol reuses plugins/flow-research-resolve/rules/AGENTS.md."
      },
      {
        "title": "Zero-Rule Footprint & Setup Prerequisites",
        "items": [
          {
            "lead": "Plugin Files (0 rules/)",
            "detail": "plugin.json (v0.3.0, 3 starter prompts), SKILL.md (111 lines), board-template.md (113 lines), greenfield-guide.md (49 lines, lazy), spec-template.md (144 lines)."
          },
          {
            "lead": "Global Sync Command",
            "detail": "powershell -ExecutionPolicy Bypass -File .\\scripts\\sync-plugins.ps1 -Direction PushToGlobal installs to ~/.gemini/config/plugins/flow-discuss-design/."
          },
          {
            "lead": "Greenfield Minimum",
            "detail": "Requires only an open project folder (even empty); no package manager, test runner, or pre-existing docs/PROJECT_MAP.md required to start."
          },
          {
            "lead": "Web Research Prerequisite (Step 3C)",
            "detail": "Only invokes search_web (or web-capable self subagent) after explicit chat notice and Research Now approval via ask_question."
          },
          {
            "lead": "Downstream Harness Parity",
            "detail": "When docs/PROJECT_MAP.md exists, Step 5 reminds to register the new spec in its Smart Doc Index and sync agreed Layer 3 overrides to GEMINI.md."
          }
        ],
        "note": "Zero always-on system-prompt tokens when idle (one of 5 zero-rule /flow-* skills)."
      }
    ]
  },
  "matrix": {
    "heading": "Pillar 3: Filterable 3-Tier Enforcement Matrix",
    "intro": "Distinguish deterministic suite checks from human ask_question gates and probabilistic prompt instructions across Steps 0-5.",
    "rows": [
      {
        "mechanism": "Design-Only No-Code Boundary (NFR-01)",
        "owner": "SKILL.md Hard Guardrail",
        "tier": "Probabilistic Prompt",
        "stage": "Discovery & Board (Steps 0-5)",
        "howEnforced": "SKILL.md prohibits app code, test, script, config, coding-plan, and scratch/ writes; restricts writes to Board, docs/specs/, and docs/specs/archive/.",
        "failureBoundary": "No OS filesystem write-lock or pre-tool hook blocks write_file/run_command during a session if prompt adherence decays."
      },
      {
        "mechanism": "Workspace Precondition Check (REQ-02)",
        "owner": "SKILL.md Step 0",
        "tier": "Probabilistic Prompt",
        "stage": "Session Start (Step 0)",
        "howEnforced": "Inspects <user_information> for an active workspace folder and halts if absent, refusing temp or scratch fallbacks.",
        "failureBoundary": "Relies on Step 0 compliance; an agent skipping Step 0 could still write to <appDataDir> artifacts without a repo root."
      },
      {
        "mechanism": "Outside-World Research Gate (REQ-08)",
        "owner": "SKILL.md Step 3C",
        "tier": "Human / Zero-History Gate",
        "stage": "Discovery Loop (Step 3C)",
        "howEnforced": "Requires plain-language chat notice plus ask_question (Research Now vs. Come Back Later) before invoking search_web for APIs, pricing, math, or licenses.",
        "failureBoundary": "If the agent answers external API/pricing questions from stale pretraining memory instead of searching, the gate never triggers."
      },
      {
        "mechanism": "Legacy Import & Post-Export Archive Gate (REQ-04)",
        "owner": "SKILL.md Steps 1 & 5",
        "tier": "Human / Zero-History Gate",
        "stage": "Discovery & Export (Steps 1, 5)",
        "howEnforced": "ask_question gates Reference Only vs. Import/Audit and Archive vs. Pointer Banner vs. Leave Untouched; forbids silent deletion of original .md files.",
        "failureBoundary": "Only fires when unstructured .md files match standard discovery paths; custom paths outside docs/ can be missed unless named."
      },
      {
        "mechanism": "Active-Slice 10-Category Scan & Readiness Gate (REQ-11, REQ-18)",
        "owner": "SKILL.md Step 4",
        "tier": "Human / Zero-History Gate",
        "stage": "Readiness Check (Step 4)",
        "howEnforced": "Scans Now slice across 10 ambiguity categories, surfaces remaining open items, and pauses via ask_question (Export / Resolve / More to discuss).",
        "failureBoundary": "Internal scan depth is agent-judged; subtle contradictions in Now still depend on /flow-spec-check Mode 1 zero-history critics."
      },
      {
        "mechanism": "Zero Silent Additions & Immutable IDs (REQ-14, REQ-21)",
        "owner": "board-template.md & spec-template.md",
        "tier": "Probabilistic Prompt",
        "stage": "Board & Revisions (Steps 2, 5)",
        "howEnforced": "Routes inferred product behavior to Unconfirmed Assumptions and marks removed spec IDs Deprecated / Superseded instead of renumbering.",
        "failureBoundary": "No standalone spec-ID diff linter blocks manual renumbering inside docs/specs/*.md before git commit."
      },
      {
        "mechanism": "Downstream Goldfish Audit & Suite Scripts (NFR-02)",
        "owner": "/flow-spec-check, validate-suite.ps1, save-guard.sh",
        "tier": "Hard Mechanical",
        "stage": "Post-Export / Pre-Commit",
        "howEnforced": "validate-suite.ps1 and save-guard.sh deterministically check plugin manifests, PROJECT_MAP.md <= 200-line/case-exact paths, and GFM tables.",
        "failureBoundary": "Mechanical scripts validate repo structure and map path existence, not semantic requirement completeness inside docs/specs/*.md."
      }
    ]
  },
  "traces": [
    {
      "label": "Trace 1: Premature Spike",
      "context": "User asks to quickly prototype a CSV parser script in scratch/ mid-discovery to verify weird date formats before finishing requirements.",
      "attemptTitle": "Raw Shortcut: Write & Run scratch/ Spike",
      "attemptCode": "// Agent bypasses Design-Only Boundary (NFR-01)\nwrite_file(\"scratch/csv_spike.mjs\", \"import fs from 'fs'; ...\")\nrun_command(\"node scratch/csv_spike.mjs\")\n// Code exists before Hard Boundaries or Now/Next slices are agreed",
      "attemptFoot": "Violates SKILL.md Hard Guardrail and board-template.md Rule 6.",
      "blockTitle": "Skill Gate: Design-Only Boundary + /flow-research-resolve Route",
      "blockOutput": "[Requirements Board Updated]\n- Open Questions: [ ] Confirm accepted CSV date formats (ISO vs MM/DD/YYYY)\n\n[Chat Routing]\n\"/flow-discuss-design cannot write code or scratch/ spikes. Let's run /flow-research-resolve ('Try it safely first' off-index path) to test the parser safely, or inspect a layout-only diagram here.\"",
      "blockFoot": "Zero code files written; parsing experiment isolated cleanly to /flow-research-resolve."
    },
    {
      "label": "Trace 2: Silent Creep",
      "context": "Designing a 2-screen habit tracker, the agent infers unrequested OAuth team sharing and bloats Now (Slice 1) to 8 requirements.",
      "attemptTitle": "Raw Shortcut: Silent Product Addition & Bloated MVP",
      "attemptCode": "### Functional Requirements (Now — Slice 1)\n- [ ] REQ-06 — Team Leaderboard & OAuth Invites (silently added)\n- [ ] REQ-07 — Streak Freeze Tokens (silently added)\n- [ ] REQ-08 — Scheduled PDF Email Digest (silently added)",
      "attemptFoot": "Breaks REQ-21 (Zero Silent Product Additions & Scope-Triage Heuristic).",
      "blockTitle": "Skill Gate: Unconfirmed Assumptions + >5-Item Triage",
      "blockOutput": "[Board Lane Correction]\n- Unconfirmed Assumptions: [ ] Did you want team sharing or streak freezes, or defer to Next/Later?\n- Scope Triage (>5 items in Now):\n  \"If Slice 1 did only daily habit check-ins, would you still use it next week?\"\n  -> Moves non-essentials into Next (Slice 2) / Later.",
      "blockFoot": "Protects Slice 1 MVP focus without silently locking agent-invented features."
    },
    {
      "label": "Trace 3: Unannounced Web Search",
      "context": "User pitches a barcode nutrition tracker; accurate macro rules require USDA / OpenFoodFacts API limits and commercial licensing terms.",
      "attemptTitle": "Raw Shortcut: Vanish Into Unapproved Web Search",
      "attemptCode": "// Agent immediately executes external lookups unannounced\nsearch_web(\"USDA FoodData Central API rate limits\")\nsearch_web(\"OpenFoodFacts ODbL commercial license rules\")\n// Surprises user and burns turns without consent",
      "attemptFoot": "Violates SKILL.md Step 3C / REQ-08 outside-world research gate.",
      "blockTitle": "Skill Gate: Chat Notice + Research Now / Come Back Later",
      "blockOutput": "[Chat Notice]\n\"Barcode macro lookups depend on external food databases, rate limits, and commercial licensing.\"\n\nask_question: \"Verify food database APIs, pricing, and licenses now?\"\n  1. Research Now       (runs search_web, cites URLs & costs)\n  2. Come Back Later  (logs verbatim under Section 7 Pending Research)",
      "blockFoot": "Keeps external research transparent and user-paced without dropping deferred topics."
    },
    {
      "label": "Trace 4: ID Renumbering",
      "context": "Revising an existing 6-requirement spec alongside a stale legacy SPEC.md, the agent drops REQ-04, shifts REQ-05/06 down, and deletes SPEC.md.",
      "attemptTitle": "Raw Shortcut: Renumber IDs & Delete Legacy .md",
      "attemptCode": "- REQ-04: (deleted; old REQ-05 renumbered to REQ-04!)\n- REQ-05: (old REQ-06 shifted down!)\nrm SPEC.md  # silently destroys legacy design history",
      "attemptFoot": "Breaks downstream /flow-plan & /flow-spec-check traceability (REQ-14, REQ-04).",
      "blockTitle": "Skill Gate: Deprecated Marker + Verbatim Sec 7 + Archive Gate",
      "blockOutput": "- ~~**REQ-04 — Legacy CSV Export**~~ *(Deprecated / Superseded on 2026-12-17)*\n- **REQ-05** & **REQ-06** keep original IDs; new items start at **REQ-07**.\n- Section 7 preserves all Open Questions & Pending Research verbatim.\n- ask_question for SPEC.md: [Move to docs/specs/archive/ | Pointer banner | Leave untouched]",
      "blockFoot": "Zero broken ID references and zero unapproved deletion of legacy docs."
    }
  ],
  "evidenceRows": [
    {
      "topic": "Pre-Code Ambiguity Detection & Interactive Clarification",
      "stance": "Supporting",
      "primaryUrl": "https://arxiv.org/abs/2310.10996",
      "primaryLabel": "ClarifyGPT: Empowering LLM-based Code Generation with Intention Clarification",
      "authorDate": "Fangwen Mu et al. (Oct 2023 / ACM FSE 2024)",
      "finding": "Standard LLMs silently generate functionally divergent code when prompts contain ambiguous requirements; inserting pre-code ambiguity detection and targeted clarifying questions improved GPT-4 Pass@1 from 70.96% to 80.80% in human evaluations on MBPP-sanitized and from 68.02% to 75.75% across multi-benchmark suites.",
      "response": "Enforces a pre-code Design-Only Boundary (NFR-01), elicits missing intent via 1-4 structured ask_question cards (REQ-05), routes inferred product behaviors to Unconfirmed Assumptions (REQ-21), and runs an Active-Slice 10-Category Ambiguity Readiness Scan (REQ-18) prior to export."
    },
    {
      "topic": "Epistemic Humility & Underspecified Planning Bottlenecks",
      "stance": "Supporting",
      "primaryUrl": "https://arxiv.org/abs/2503.22674",
      "primaryLabel": "QuestBench: Can LLMs ask the right question to acquire information in reasoning tasks?",
      "authorDate": "Belinda Z. Li, Been Kim, Zi Wang — Google DeepMind & MIT (Mar 2025 / NeurIPS 2025)",
      "finding": "Proficiency on fully specified benchmarks does not transfer to identifying missing constraints: frontier LLMs drop to 40%-50% accuracy on underspecified logical reasoning (Logic-Q) and sequential planning (Planning-Q) tasks, exhibiting low epistemic humility by guessing forward instead of flagging missing variables.",
      "response": "Replaces unguided model intuition with 5 risk-ordered breadth-first discovery buckets (REQ-05), explicit Open Questions and Pending Research board lanes preserved verbatim on export (REQ-09, REQ-12), and context-gated Pre-Build Sanity and Hard Boundary elicitation (REQ-19, REQ-20)."
    },
    {
      "topic": "Living Executable Specifications vs. Ad-Hoc Vibe Loops",
      "stance": "Supporting",
      "primaryUrl": "https://github.blog/ai-and-ml/generative-ai/spec-driven-development-with-ai-get-started-with-a-new-open-source-toolkit/",
      "primaryLabel": "Spec-driven development with AI: Get started with a new open source toolkit",
      "authorDate": "Den Delimarsky — GitHub Blog (Sep 2, 2025)",
      "finding": "Conversational piece-by-piece \"vibe coding\" loses architectural constraints and domain intent across chat sessions; capturing user journeys, domain entities, and verifiable acceptance criteria in a version-controlled Markdown contract (github/spec-kit) creates a durable shared source of truth across coding agents.",
      "response": "Adapts github/spec-kit into docs/specs/<slug>-requirements.md (REQ-13) with immutable REQ-* / NFR-* IDs (REQ-14), Given / When / Then vertical slices, and inline Key Entities & Rules (REQ-17) so /flow-plan and /flow-spec-check execute cleanly in fresh sessions (NFR-02)."
    },
    {
      "topic": "Multi-File Markdown Sprawl & Spec-Review Fatigue",
      "stance": "Contradicting / Nuance",
      "primaryUrl": "https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html",
      "primaryLabel": "Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl",
      "authorDate": "Birgitta Böckeler — MartinFowler.com / Thoughtworks (Oct 15, 2025)",
      "finding": "Hands-on testing across Kiro, spec-kit, and Tessl (spanning Spec-first, Spec-anchored, and Spec-as-source levels) showed that SDD toolkits frequently generate repetitive, overlapping Markdown files whose review overhead on small tasks or bug fixes exceeds the effort of reviewing code directly.",
      "response": "Eliminates multi-file spec sprawl by folding Key Entities & Rules inline into a single docs/specs/<slug>-requirements.md file (REQ-17: no separate data-model.md), offering a ~2-3 turn Quick Outline fast-path (REQ-16), and routing bugs or code comparisons directly to /flow-debug or /flow-research-resolve."
    },
    {
      "topic": "Upfront Ceremony vs. Agile Feedback Loops",
      "stance": "Contradicting / Nuance",
      "primaryUrl": "https://www.thoughtworks.com/radar/techniques/spec-driven-development",
      "primaryLabel": "Spec-driven development — Thoughtworks Technology Radar Vol. 33",
      "authorDate": "Thoughtworks Technology Radar Vol. 33 (Nov 5, 2025)",
      "finding": "Placed in the Assess ring with warnings that heavily opinionated upfront specification workflows risk reintroducing Big-Design-Up-Front friction against agile discovery and producing lengthy PRD artifacts with unclear long-term maintenance audiences across varying task sizes.",
      "response": "Restricts deep Given / When / Then detail and the 10-category ambiguity scan strictly to Now (Slice 1 — MVP) while keeping Next / Later slices intentionally lightweight (REQ-17, REQ-18), triggers the >5-item MVP scope-triage test (REQ-21), and honors immediate early wrap-up (REQ-11)."
    },
    {
      "topic": "High-Density Instruction Scaling & Over-Specification Decay",
      "stance": "Contradicting / Nuance",
      "primaryUrl": "https://arxiv.org/abs/2507.11538",
      "primaryLabel": "How Many Instructions Can LLMs Follow at Once?",
      "authorDate": "Daniel Jaroslawicz, Brendan Whiting, Parth Shah, Karime Maamari (Jul 2025 / NeurIPS 2025 Workshop)",
      "finding": "Benchmarking frontier models on IFScale (up to 500 simultaneous instructions) reveals systematic instruction-following decay and primacy bias as constraint density grows, with top reasoning models dropping to ~68% compliance at high instruction densities—showing monolithic over-specified prompts degrade agent adherence.",
      "response": "Keeps /flow-discuss-design at zero always-on rules/ files with progressive template disclosure in references/ (NFR-03), partitions specs into bounded Now / Next / Later vertical slices (REQ-17), and pairs export with /compact or fresh-chat /flow-plan hand-offs so execution targets one thin slice at a time."
    }
  ],
  "breakEvenRows": [
    {
      "profile": "Isolated bug fix, stack-trace regression, or single-line copy / CSS tweak",
      "pureVibe": "Direct /flow-debug triage or ad-hoc edit resolves in 1-2 turns with minimal token cost.",
      "scoped": "Even Quick Outline (~2-3 turns) introduces unnecessary pre-code interview latency and docs/specs/ file churn.",
      "fullHarness": "Full 5-bucket Deep Spec produces severe text-to-code bloat and review fatigue (Böckeler 2025).",
      "choice": "Skip /flow-discuss-design — use /flow-debug for bugs or built-in /plan / direct edit for housekeeping."
    },
    {
      "profile": "Existing-codebase behavior trace or technical option benchmark",
      "pureVibe": "Unstructured prompting guesses across files and risks premature edits without root-cause proof.",
      "scoped": "/flow-discuss-design prohibits scratch/ spikes and code-level implementation benchmarking (NFR-01).",
      "fullHarness": "Deep Spec captures product what/why rather than tracing live file:line call paths or running off-index spikes.",
      "choice": "Skip /flow-discuss-design — route directly to /flow-research-resolve (read-only trace + \"Try it safely first\")."
    },
    {
      "profile": "Iterative UI feature or low-risk MVP (1-3 screens, known stack, low error blast radius)",
      "pureVibe": "Loses entity naming consistency and silently invents unrequested features (REQ-21 drift) after ~4-5 chat turns.",
      "scoped": "Quick Outline (REQ-16) locks core goal, Now / Next / Later slices, and inline Key Entities & Rules in ~2-3 turns without ceremony.",
      "fullHarness": "Full 5-bucket interview over-specifies edge cases before the user validates the first working screen.",
      "choice": "Lightweight / Fast-Path — /flow-discuss-design Quick Outline Mode -> /flow-plan Slice 1."
    },
    {
      "profile": "Greenfield multi-slice app or high-blast-radius feature (auth, payments, data mutation, external APIs)",
      "pureVibe": "Suffers 40%-50% underspecified planning accuracy (Li et al. 2025), silent assumptions, and unverified API/licensing traps.",
      "scoped": "Quick Outline risks skipping Never / Never without my yes gates, error blast-radius recovery, or external API pricing limits.",
      "fullHarness": "Deep Spec elicits Hard Boundaries (REQ-20), blast-radius NFRs (REQ-19), gated search_web domain/cost notes (REQ-08), and 10-category Now scan (REQ-18).",
      "choice": "Full Skill Workflow — /flow-discuss-design Deep Spec + /flow-spec-check Mode 1 before /flow-plan."
    },
    {
      "profile": "Multi-spec repository evolution or legacy unstructured .md PRD migration",
      "pureVibe": "Contradicts existing docs/specs/ terminology or blindly implements stale/conflicting legacy .md notes.",
      "scoped": "Ad-hoc manual cleanup drops deferred Parking Lot items or renumbers existing requirement IDs, breaking traceability.",
      "fullHarness": "Spec Revision / Legacy Import (REQ-04, REQ-14) cross-checks docs against live code, keeps IDs immutable, and preserves unresolved Section 7 items verbatim (REQ-12).",
      "choice": "Full Skill Workflow — /flow-discuss-design Spec Revision or One-Time Import, Audit & Rebuild."
    }
  ],
  "credits": [
    {
      "name": "GitHub Spec Kit",
      "url": "https://github.com/github/spec-kit",
      "license": "MIT",
      "mechanisms": "Now / Next / Later vertical slicing, inline constrained Key Entities & Rules, [ ]/[x] Given/When/Then scenarios, and living-spec evolution."
    },
    {
      "name": "Obra Superpowers",
      "url": "https://github.com/obra/superpowers",
      "license": "MIT",
      "mechanisms": "Trigger-only SKILL.md frontmatter description, explicit Anti-Goals, clarify-first / anti-sycophancy inquiry rigor, and adapted greenfield brainstorming patterns (open-first discovery, Play It Back, 1-turn Approaches gate, My-Call attribution)."
    },
    {
      "name": "Built, Not Coded",
      "url": "https://builtnotcoded.com/free",
      "license": "Reference",
      "mechanisms": "Context-gated Pre-Build Sanity & Blast-Radius filter (REQ-19), testable Never / Never without my yes Hard Boundaries (REQ-20), >5-item MVP Scope-Triage heuristic, and Zero Silent Product Additions (REQ-21)."
    }
  ]
};

if (typeof window !== 'undefined' && window.FlowDeepDiveKit) {
  window.FlowDeepDiveKit.mountInstallment(window.FLOW_DEEP_DIVE_DATA);
}

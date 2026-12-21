---
name: flow-discuss-design
description: >-
  Use when turning an app idea, rough feature notes, or legacy docs into
  clarified product requirements, scope slices, or a revised requirements spec
  before planning (/flow-discuss-design)
---

# Flow Discuss Design (`/flow-discuss-design`)

Guide the user from an initial idea, feature concept, legacy doc, or design problem to a complete, traceable software requirements specification ready for `/flow-plan` *(with built-in `/plan` reserved for ad-hoc non-feature housekeeping)*.

*(Note: If the user instead asks to trace how existing code works right now to diagnose a bug or compare technical solution options in code, recommend or use `/flow-research-resolve`.)*

## Hard Guardrail: Design-Only Boundary

- **NEVER create, edit, or delete application source code, tests, scripts, or build/package configuration** during `/flow-discuss-design`.
- **NEVER generate file-by-file coding implementation plans**; implementation planning belongs downstream to `/flow-plan` (or `/flow-research-resolve` for code-level resolution).
- **Permitted file writes are strictly limited to**:
  1. The live **Requirements Board** artifact in `<appDataDir>/brain/<conversation-id>/`
  2. Exported specification files at `<workspace>/docs/specs/<slug>-requirements.md` (upon user sign-off)
  3. User-approved archiving or pointer banners for imported legacy `.md` docs (`<workspace>/docs/specs/archive/`)

---

## Step 0: Workspace Precondition

Check `<user_information>` for an active project workspace folder:

- **No active workspace open**: Stop immediately. Explain that `/flow-discuss-design` runs inside a project folder (even a brand-new empty folder) where `docs/specs/` will live, and ask the user to open or create a project folder first. Do **not** fall back to temporary or scratch folders unless the user explicitly opened one as their active workspace.
- **Active workspace open (empty or populated)**: Proceed to **Step 1**.

---

## Step 1: Automatic Project & Documentation Discovery

Before asking domain questions, quietly inspect the active workspace using read-only file/search tools (checking `docs/PROJECT_MAP.md` first when present before scanning directories or opening `docs/specs/`):

1. **Check project contents**:
   - **Empty folder**: Route to **Greenfield App Mode**.
   - **Existing codebase**: Perform a concise read-only architectural scan (stack, frameworks, data models, auth, conventions, `GEMINI.md`) so your questions fit existing reality and highlight integration touchpoints. *(Note: Antigravity's built-in `research` subagent runs offline for local codebase reading; use it or read-only file tools for large repos, never for web lookups.)*
2. **Scan for existing specs & docs**:
   - Check `docs/specs/*-requirements.md` as well as common Markdown docs (`SPEC.md`, `DESIGN.md`, `REQUIREMENTS.md`, `docs/*.md`, or any file the user mentions).
   - **Structured specs found (`docs/specs/*-requirements.md`)**: Read them to ensure cross-spec consistency (tech stack, terminology, entities). **Smart Spec-Target Default (`REQ-22`)**: When `docs/PROJECT_MAP.md` or existing `docs/specs/` unambiguously maps the discussed feature/plugin to existing spec(s), default directly to revising them (immutable IDs) without asking where to store requirements; ask **Revise existing spec vs. Create new feature spec** (short ID prefix like `AUTH-REQ-01` per [spec-template.md](references/spec-template.md)) via `ask_question` only when target ownership is genuinely ambiguous.
   - **Legacy unstructured `.md` specs found**: Summarize in chat and offer via `ask_question`:
     1. **Reference Only**: Keep the legacy `.md` untouched as background context.
     2. **One-Time Import, Audit & Rebuild**: Import, cross-check vs code, and pull vague/conflicting points into **Open Questions** per [spec-template.md](references/spec-template.md).

---

## Step 2: Initialize & Maintain the Live Requirements Board

Read [board-template.md](references/board-template.md) and create the **Requirements Board** artifact after discovery (`UserFacing: true`, `RequestFeedback: false`), following its maintenance rules:

- **Adaptive 2-Pace Discovery (`REQ-16`)**: Offer **Quick Outline** (~2–3 turns: goal, rough screens/features, `Now / Next / Later` slices, compact inline `Key Entities & Rules`) alongside **Deep Spec** (5 buckets), defaulting to Quick Outline for iterative pitches while letting users switch or wrap up anytime.
- **Vertical Slices, Single-Slice Default & Inline `Key Entities & Rules` (`REQ-17`, `REQ-22`)**: Keep cohesive work fitting 1 `/flow-plan` cycle (`<= ~10` prod files, no Phase 0, no user-requested staged rollout) in **`Now (Single Slice)`**, omitting empty/artificial `Next` and `Later` buckets (while keeping `> ~5`-item scope triage when work grows beyond MVP); use **`Now (Slice 1 — MVP)` / `Next (Slice 2)` / `Later`** with `[ ]`/`[x]` and **Given / When / Then** scenarios when genuinely multi-slice, plus inline **`Key Entities & Rules`** (never a separate `data-model.md`).
- **Dynamic Updates & Mockups**: Update the Board as decisions emerge (Mermaid diagrams where helpful; **Zero Silent Product Additions (`REQ-21`)** and **Just-in-Time Visual Mockups / zero `scratch/` spikes** per [board-template.md](references/board-template.md); route technical feasibility spikes to `/flow-research-resolve`'s **`"Try it safely first"`** path). Do not repeat the full Board in chat; summarize updates + mirrored questions above `ask_question`.

---

## Step 3: Conversational Loop — Plain-Language Facilitator + Technical Steward

Conduct an adaptive back-and-forth interview following two core roles simultaneously:

### A. Plain-Language Facilitator (Product, UX & Scope Choices)
- **Assume the user may NOT be an experienced programmer.** Avoid raw jargon; frame trade-offs in practical consequences (usability, speed, cost, offline behavior, simplicity, maintenance) and stay **neutral** on product/UX choices.
- **Interactive Clickable Questioning (`ask_question`)**:
  - Present plain-language context/trade-offs + a concise mirrored question summary in chat above the cards.
  - Send **1–4** questions per `ask_question` call (drop to **1** when a foundational decision gates downstream questions).
  - Use crisp unnumbered labels; never add `"Other"`. Prefix `(Recommended)` first only for clear engineering winners (neutral on UX/product choices). Set `is_multi_select: true` where multiple apply; plain text *only* when open-ended.
- **Breadth-first ordering** (stopping early still leaves a coherent foundation):
  1. Problem boundary, **Pre-Build Sanity & Blast-Radius Filter (`REQ-19`)**, **3-line User Profile (`REQ-21`)**, Parking Lot/non-goals, **Anti-Goals**, and **`Hard Boundaries & Confirmation Gates` (`REQ-20`: Never / Never without my yes)** per [board-template.md](references/board-template.md)
  2. Core workflows & UX states (happy, empty, loading, error) + **Scope-Triage Heuristic (`REQ-21`)** per [board-template.md](references/board-template.md)
  3. Domain entities, data ownership & lifecycle
  4. System constraints, external integrations & platform targets; ask **once per project** inside existing discovery (skip if already recorded in existing specs/`GEMINI.md`, no extra card): *"Will this ever need other languages or regions?"* (record answer; if yes, add the single-source text NFR in [spec-template.md](references/spec-template.md))
  5. Edge cases, failure recovery & state conflicts

### B. Proactive Technical Steward (Engineering Best Practices & Stack)
- Leverage full model knowledge and up-to-date standards to **proactively supply software engineering best practices** on the Board (`NFR-*` / `REQ-*`), even when the user never mentions them:
  - Security & auth hygiene (least privilege, input validation, secrets protection)
  - Resilient UX & error recovery (clear empty/loading/offline/failure states)
  - Accessibility, responsive behavior & data integrity/backups
  - Clean, maintainable architecture
- Tag each agent-supplied item with a one-sentence plain-English *"Why"* on the Board so the user understands its value and can question it if desired.
- **Tech Stack Direction (Greenfield / Undecided)**: Recommend a practical, modern tech stack and platform direction matched to the user's goals, target devices, and budget (plus any relevant installed ecosystem tools like Firebase when appropriate), explained in plain English so `/flow-plan` inherits clear architectural direction.
- **Stack-Aware Guardrails & Project Overrides (3-Layer Alignment)**: Once the target platform/stack is chosen (e.g., Web frontend, Phone/Mobile app, Dual Web + Mobile, or Backend/CLI), review the active universal Architectural Guardrails (`flow-refactor-audit/rules/AGENTS.md`) against that stack—without duplicating the universal laws—and surface any stack-specific NFRs or intentional project overrides on the Board (e.g., dev-only `DebugScreenId`—with Settings toggle opt-in only for production-style beta builds—mobile offline-first/lifecycle/safe-area rules, web responsive/a11y/bundle-secret rules, or explicit exemptions like skipping debug markers on public marketing pages).

### C. User-Controlled Outside-World, Domain, Cost & Licensing Research
Whenever accurate requirements depend on **non-programming outside-world knowledge** (e.g., recipe nutrition math, unit conversions, financial/tax formulas, industry standards) or **third-party datasets/APIs**:
1. **Notify first—do not vanish down a research rabbit hole unannounced.** Tell the user in chat what external domain rules, data sources, pricing tiers, rate limits, or licensing/attribution terms need verification.
2. **Present the gate via `ask_question` with two explicit choices**:
   - **Research Now**: Use `search_web` (directly or via a web-capable `self` subagent for multi-source comparisons—never the offline `research` subagent) to verify real-world options, calculation rules, free vs. paid costs, rate limits, and licensing terms. Translate findings into plain-English options with URLs/citations and surface domain edge cases on the Board.
   - **Come Back Later**: Record the topic under **`Pending Research`** on the Requirements Board and continue the current design flow without interruption.

---

## Step 4: Proactive Readiness Check & User Control

- **Active-Slice 10-Category Ambiguity Readiness Scan (`REQ-18`)**: Before proposing readiness, run the 10-category scan on `Now` per [board-template.md](references/board-template.md) (leave `Next`/`Later` lightweight).
- **Suggest readiness when core buckets are solid**: Once the 5 breadth-first buckets in Step 3A (or the Quick Outline core) have clear coverage, proactively let the user know in chat that the core specification looks ready to wrap up:
  - Explicitly call out any remaining **Open Questions**, **Unconfirmed Assumptions**, or **Pending Research** items still on the Board, and mention 1–2 optional deeper areas if they want to discuss further.
  - Present a clickable `ask_question` card offering: **Export spec now**, **`Skip spec file — hand summary straight to /flow-plan (Light Cycle)`** *(offered when Light-Cycle-eligible—`<= ~10` prod files, no Phase 0/Risk Zone/new schema/external contract, no complex entities—outputting the 5–8 line summary in [board-template.md](references/board-template.md) without a spec file)*, **Resolve open/pending items first**, or **More to discuss**.
- **Full user override**:
  - If the user chooses **More to discuss**, follow the `"More to discuss"` pause in `plugins/flow-research-resolve/rules/AGENTS.md`, then return to the Readiness Check (or continue interviewing / exit cleanly if requested).
  - If the user asks to wrap up earlier at any point, honor that immediately without forcing extra rounds.

---

## Step 5: Traceable Export & Non-Destructive Revisions

Once the user signs off to finalize/export:

1. Read [spec-template.md](references/spec-template.md) and follow its structure and ID rules strictly.
2. Write `<workspace>/docs/specs/<slug>-requirements.md` (creating `docs/specs/` automatically if needed):
   - Include verifiable **Acceptance Criteria** for every `REQ-*` and `NFR-*`.
   - Preserve any remaining **Open Questions**, **Unconfirmed Assumptions**, and **Pending Research** items verbatim in Section 7—never drop them or invent unapproved answers.
   - If revising an existing structured spec, keep all existing IDs **immutable** (never renumber; mark removed items *Deprecated / Superseded*; check ripple effects against existing requirements and code; append to **Revision History**).
   - For a **Legacy Markdown Import**, record the source in **Revision History** and ask via `ask_question` how to handle the original `.md` per [spec-template.md](references/spec-template.md) (archive, pointer banner, or leave untouched—never silently delete).
3. Provide a clickable link to the saved `docs/specs/<slug>-requirements.md` file, remind the user about `docs/PROJECT_MAP.md` Smart Doc Index + `GEMINI.md` (Layer 3) override sync when `docs/PROJECT_MAP.md` exists, and end with this harmonized closing block:
   - **Next Steps**: Run **`/flow-plan`** to plan & build Slice 1 (or **`/flow-spec-check`** Mode 1 to Goldfish stress-test the spec first, and **`/flow-security-audit`** Mode 1 if handling auth, sensitive data, or external APIs).
   - **Session Hygiene**: *Run `/compact` or start `/flow-spec-check`/`/flow-plan` in a fresh chat (`@docs/specs/<slug>-requirements.md`; Low/Med Light, High/Orchestrator Risk Zone, `/swarm` 4+ parallel; never switch models mid-chat).*

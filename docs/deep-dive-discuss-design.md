# Technical Deep Dive (Part 2): `/flow-discuss-design` — Collaborative Requirements Discovery & Scope Slicing

`/flow-discuss-design` is the upstream requirements-engineering engine of `WorkFlow-Skills`. It converts rough app pitches, feature ideas, or unstructured legacy `.md` notes into a version-controlled, traceable specification (`docs/specs/<slug>-requirements.md`) **before** any application code, test file, or file-by-file coding plan is written.

Its core engineering thesis: jumping straight into `/flow-plan` or coding turns an agent loose on *how* to write code before *what* must be built, *what must never happen*, and *what happens when it breaks* are settled—while unstructured chat interviews (`/grill-me`) wander without converging into an immutable contract. `/flow-discuss-design` solves both without introducing Big-Design-Up-Front bloat or polluting the always-on prompt prefix.

---

## 1. Plugin Footprint, Setup Prerequisites & Zero-Rule Prefix Hygiene

`plugins/flow-discuss-design/` is one of the **`5` zero-rule `/flow-*` skills**: it ships **zero** files under `rules/`, adding **`0` bytes** and **`0` tokens** to the always-on system prompt when idle.

- **Plugin Manifest (`plugins/flow-discuss-design/plugin.json`, `v0.3.0`)**: Declares display name `Flow Discuss Design`, `assets/logo.svg`, and `3` starter prompts (*"Design a brand-new application from scratch"*, *"Design a new feature for this project"*, *"Work through a design problem or revise existing requirements"*).
- **Progressive Context Disclosure (`NFR-03`)**: `plugins/flow-discuss-design/skills/flow-discuss-design/SKILL.md` is `111` lines with a trigger-only YAML `description`. Heavy Markdown schemas and mode guides load lazily from `references/`: `board-template.md` (`113` lines, Step 2), `greenfield-guide.md` (`49` lines, Step 1 **only** on empty workspaces or explicit standalone app pitches — `0` extra tokens on brownfield/spec-revision runs), and `spec-template.md` (`144` lines, Step 5 export only).
- **Setup Prerequisites**:
  1. **Plugin Sync**: Install/sync `plugins/flow-discuss-design/` to `~/.gemini/config/plugins/flow-discuss-design/` via `powershell -ExecutionPolicy Bypass -File .\scripts\sync-plugins.ps1 -Direction PushToGlobal`.
  2. **Active Project Workspace (`Step 0` / `REQ-02`)**: Antigravity must have an active project folder open in `<user_information>` (an empty folder is valid for Greenfield Mode). `/flow-discuss-design` halts immediately if no workspace is open and refuses to fall back to temporary or scratch directories.
  3. **Optional Downstream Harness**: `docs/PROJECT_MAP.md` (`<= 200` lines), `GEMINI.md` (`<= 120` lines), `scripts/validate-suite.ps1`, and `scripts/save-guard.sh` are not required to start a greenfield session, but when present they anchor Step 1 discovery, Step 3B guardrail alignment, and Step 5 export sync.

---

## 2. Hard Design-Only Write Boundary & Routing Discipline

Under `SKILL.md` (`Hard Guardrail: Design-Only Boundary` / `NFR-01`), the agent is strictly prohibited from creating, editing, or deleting application source code, tests, scripts, build/package configs, `scratch/` code spikes, or file-by-file coding plans.

- **Permitted Writes (Strictly 3 Targets)**:
  1. The live **Requirements Board** artifact (`requirements-board.md` or `<slug>-requirements-board.md` in `<appDataDir>/brain/<conversation-id>/`, `UserFacing: true`, `RequestFeedback: false`).
  2. Exported specification files at `<workspace>/docs/specs/<slug>-requirements.md` upon explicit user sign-off (`docs/specs/` auto-created if absent).
  3. User-approved archiving or pointer banners for imported legacy `.md` docs under `<workspace>/docs/specs/archive/`.
- **Explicit Skill Handoffs (`NFR-04`)**:
  - Live `file:line` behavior tracing, bug diagnosis, or technical feasibility spikes (`"Try it safely first"` off-index experiments) route to **`/flow-research-resolve`** (or **`/flow-debug`** for stack-trace regressions).
  - Local read-only codebase scans use read-only file tools or Antigravity's offline `research` subagent (never for web lookups).
  - Implementation task breakdown routes downstream to **`/flow-plan`** (with built-in `/plan` reserved for ad-hoc non-feature housekeeping).

---

## 3. Six-Step Discovery-to-Export Mechanics (`REQ-01`–`REQ-24`)

```mermaid
flowchart TD
    S0["Step 0: Check Active Workspace"] -->|Missing| Halt["Halt: Ask user to open project folder"]
    S0 -->|Open| S1["Step 1: Inspect PROJECT_MAP.md, codebase & docs/specs/"]
    S1 -->|Empty| GF["Greenfield App Mode"]
    S1 -->|Existing Code/Specs| EX["ask_question: Revise existing vs New feature spec"]
    S1 -->|Legacy .md| LG["ask_question: Reference Only vs Import, Audit & Rebuild"]
    GF & EX & LG --> S2["Step 2: Live Requirements Board (Quick Outline vs Deep Spec)"]
    S2 --> S3["Step 3: Dual-Role Loop (1-4 ask_question cards + Steward NFRs + Research Gate)"]
    S3 --> S4["Step 4: Active-Slice 10-Category Scan & Readiness Gate"]
    S4 -->|More to discuss| Pause["Quiet plain-chat pause (0 cards, 0 edits)"]
    Pause --> S4
    S4 -->|Export spec now| S5["Step 5: Export docs/specs/<slug>-requirements.md (Immutable IDs)"]
```

### Step 1: Automatic Project, Doc Discovery & Lazy Greenfield App Mode (`REQ-03`, `REQ-04`, `REQ-22`, `REQ-24`)
Before asking any domain question, the agent checks `docs/PROJECT_MAP.md` first (when present) before scanning directories, `docs/specs/*-requirements.md`, or common legacy docs (`SPEC.md`, `DESIGN.md`, `REQUIREMENTS.md`, `docs/*.md`). Populated repositories get a concise read-only architectural scan so questions match existing auth, models, and conventions, and **Smart Spec-Target Default (`REQ-22`)** automatically targets unambiguously mapped specs without asking where to store them. Unstructured legacy `.md` files trigger an `ask_question` choice between **Reference Only** and **One-Time Import, Audit & Rebuild** (cross-checking claims against live code and isolating contradictions in `Open Questions`).

When Step 1 detects an empty workspace (**Greenfield App Mode**) or the user explicitly pitches a brand-new standalone app, it lazy-loads **`references/greenfield-guide.md`** (`REQ-24`, `49` lines; never read on brownfield or spec-revision sessions so they pay `0` extra tokens) with five greenfield mechanics:
1. **Open-First Discovery (Single Gentle Check-In, No Nagging)**: Starts with open-ended, plain-text Socratic questions (zero `ask_question` menus, no automatic Turn-2 cutoff) until the *why* and core shape are clear, asking **once** after 3–4 open turns whether to move to structured cards and never nagging again if the user stays open-ended.
2. **Short Mid-Session "Play It Back"**: ~150–200 word playback of each newly settled bucket separating **Your Decisions** from agent ***My Call*** proposals (never re-dumping earlier buckets or the full Board; single compact playback in Quick Outline).
3. **Dedicated 1-Turn "Approaches" Gate**: Compares 2–3 concrete architectural or product approaches with plain-English trade-offs and a recommendation before locking the spec.
4. **Explicit *My Call* Attribution + Red Flags Table**: Tags agent defaults clearly as ***My Call*** (never blended into user-agreed `REQ-*`) plus a 5-row anti-shortcut table.
5. **Compact Greenfield Structure Blueprint (Spec Section 2 — Deep Spec / Multi-Module Only)**: Optional ~15-line conceptual Day-0 handoff (Module/Front-Door boundary table, State & Trust topology, and 5–8 dir top-level folder skeleton—never a file-by-file coding plan; omitted in Quick Outline and trivial single-slice utilities).

### Step 2: Live Requirements Board & Adaptive 2-Pace Discovery (`REQ-09`, `REQ-10`, `REQ-16`, `REQ-17`)
The agent initializes `requirements-board.md` (`UserFacing: true`, `RequestFeedback: false` during active turns) with seven explicit sections in `references/board-template.md`:
1. **Problem Framing & Scope** (Core Goal, 3-line User Profile, Parking Lot / Explicit Non-Goals, UX `Anti-Goals`, and `Hard Boundaries & Confirmation Gates`)
2. **Visual Flow / Domain Model** (valid Mermaid `flowchart`, `sequenceDiagram`, `stateDiagram-v2`, `classDiagram`, `erDiagram`, or `xychart-beta` diagrams plus chosen wireframe/layout notes)
3. **Recommended Tech Stack & Engineering Best Practices** (stack fit + tagged `Stewarded Best Practices`)
4. **Locked Requirements & Vertical Slices (`Now / Next / Later`)** (inline `Key Entities & Rules` + `REQ-*`/`NFR-*`)
5. **Domain Knowledge, External Data & Cost Notes** (verified formulas, pricing tiers, rate limits, licenses)
6. **Decision Rationale Log** (topic, chosen option, plain-language trade-off rationale)
7. **Open & Deferred Items** (`Open Questions`, `Unconfirmed Assumptions`, and user-deferred `Pending Research`)

After each update, the agent never re-dumps the full Board into chat—instead summarizing what moved alongside the mirrored questions above `ask_question`. Two depth modes adapt ceremony to risk:
- **Quick Outline (`~2–3` turns)**: Default when the user pitches an iterative build-and-tweak app. Captures core goal, rough screens/features, `Now / Next / Later` slices, and compact inline `Key Entities & Rules`, omitting inapplicable deep sections while keeping the exported spec uniformly consumable by `/flow-plan`.
- **Deep Spec (5 risk-ordered buckets)**: Full breadth-first interview for greenfield multi-slice systems, regulated/high-blast-radius domains, or multi-spec repos.

Requirements are organized into **`Now (Slice 1 — MVP)`**, **`Next (Slice 2)`**, and **`Later`** vertical slices with `[ ]`/`[x]` completion checkboxes, concrete **Given / When / Then** scenarios, and an inline **`Key Entities & Rules`** table:
- **Fields, Types & Nullability**: Explicit required vs. nullable contract on every entity.
- **Max Lengths / Enums & State Transition Rules**: Bounds like `note <= 280`, `status: draft | active`, and legal transitions (`draft -> active -> archived`) stored inside `docs/specs/<slug>-requirements.md`—explicitly omitting a separate `data-model.md` file.
- **Just-in-Time Visual Mockups**: `generative_ui` (with Mermaid/ASCII fallbacks if unavailable or failing) is offered **only** when visual layout or UI hierarchy is the active decision—never upfront or for backend/API choices. Declines are remembered for the session, chosen layouts persist to the Board/spec, and `scratch/` code spikes remain strictly prohibited.

### Step 3: Dual-Role Loop, Sanity Filters & Research Gate (`REQ-05`–`REQ-08`, `REQ-15`, `REQ-19`–`REQ-21`)
- **3A Plain-Language Facilitator**: Assumes the user may not be a programmer; translates technical trade-offs into practical consequences (speed, cost, offline safety, privacy, maintenance) while staying neutral on UX/product choices. Sends **`1–4` clickable `ask_question` cards** per turn (dropping to **`1`** when a foundational choice gates downstream questions), paired with plain-language trade-offs and a concise mirrored question summary in chat above the cards. Option hygiene forbids numbered prefixes and manual `"Other"` options (provided natively by Antigravity UI), prefixes `(Recommended)` first **only** on clear engineering winners, enables `is_multi_select: true` where multiple options apply, and reserves plain-text prompts strictly for open-ended starting pitches. Sequences inquiry across 5 risk-ordered buckets:
  1. **Problem Boundary, Pre-Build Sanity & Hard Boundaries**:
     - *Context-Gated Sanity & Blast-Radius Filter (`REQ-19`)*: Greenfield mode checks three concise questions if unanswered—(1) *Does something already do this?*, (2) *What happens when it is wrong?* (error blast radius), and (3) *Who looks after it?* (maintenance owner). Existing-Repo mode skips build-vs-buy and maintenance ownership, asking error blast radius **only** for non-trivial changes (data mutation, payments, auth, outbound comms, or calculations—skipping cosmetic/copy tweaks). High blast radius (money, trust, irreversible loss, compliance) translates directly into preview/dry-run, undo, verification, or confirmation `NFR-*` items.
     - *3-Line User Profile (`REQ-21`)*: Captures *who they are*, *what they already know/use* (devices, habits, vocabulary), and *what they care about most*.
     - *Parking Lot, Anti-Goals & Hard Boundaries (`REQ-20`)*: Separates UX **`Anti-Goals`** (what makes the app a failure even if it technically works, e.g., `>3s` blocking load or cluttered forms) from testable **`Hard Boundaries & Confirmation Gates`** (`Never` across 4 concrete dimensions—touching original data/files, auto-sending outbound comms, storing/uploading restricted PII, or incurring unapproved paid service costs—plus context-relevant **`Never without my yes`** triggers for destructive deletes, spending money, sending messages as the user, publishing live, or touching secrets/keys).
  2. **Core Workflows & UX States + Scope Triage (`REQ-21`)**: Covers happy, empty, loading, and error states. Whenever `Now (Slice 1 — MVP)` exceeds `~5` distinct items, runs the plain-English Scope-Triage Heuristic: *"If Slice 1 did only this, would you still use it next week?"* to move non-essentials cleanly into `Next` or `Later`.
  3. **Domain Entities, Data Ownership & Lifecycle**: Locks canonical names, ownership, and legal state transitions into `Key Entities & Rules`.
  4. **Constraints, Integrations, Platforms & Localization**: Captures platform targets and asks **once per project** inside existing discovery (skipped if already in specs/`GEMINI.md`, zero extra cards): *"Will this ever need other languages or regions?"*—adding the single-source localization/shared-formatter `NFR-*` if yes.
  5. **Edge Cases, Failure Recovery & State Conflicts**: Captures offline retries, duplicate submits, and concurrent edits.
- **Zero Silent Product Additions (`REQ-21`)**: Any agent-inferred *product behavior* goes strictly into `Unconfirmed Assumptions` or `Open Questions`—never silently into locked `REQ-*`.
- **3B Proactive Technical Steward (`REQ-07`, `REQ-15`)**: Proactively populates **`Stewarded Best Practices`** (`NFR-*`/`REQ-*` with a 1-sentence plain-English *Why* covering auth/secrets hygiene, input validation, resilient UX states, accessibility, and backups), recommends a practical greenfield tech stack matched to budget and targets, and runs a **3-Layer Stack-Aware Guardrails Review** against `plugins/flow-refactor-audit/rules/AGENTS.md` without duplicating universal laws:
  - *Web Frontend*: Responsive layout, accessibility, and zero client-bundle secret exposure (`NFR-*` + dev-only `DebugScreenId`).
  - *Phone / Mobile App*: Offline-first behavior, app lifecycle persistence, and safe-area insets.
  - *Intentional Exemptions*: Explicitly recorded project overrides (e.g., skipping debug markers on public marketing pages, or Settings opt-in for beta builds), synced into Workspace `GEMINI.md` (Layer 3) upon export.
- **3C User-Controlled Outside-World Research Gate (`REQ-08`)**: Announces in chat before external domain, math/formula, API, pricing, rate-limit, or licensing lookups and gates `search_web` (directly or via a web-capable `self` subagent—never the offline `research` subagent) via `ask_question`: **Research Now** vs. **Come Back Later** (logged under `Pending Research`).

### Step 4 & Step 5: 10-Category Scan, Slice Sizing, Light-Cycle Off-Ramp & Traceable Export (`REQ-11`–`REQ-14`, `REQ-18`, `REQ-22`, `REQ-23`, `NFR-02`)
Before proposing readiness, the agent runs the **Active-Slice 10-Category Ambiguity Readiness Scan** strictly on `Now` while leaving `Next` and `Later` intentionally lightweight until reached:
- **What the Scan Audits on `Now`**: (1) *Scope* boundaries, (2) *Data Model* nullability & types, (3) *UX States* (empty/loading/error), (4) *NFRs* (auth/perf/a11y), (5) *Integrations* & limits, (6) *Edge Cases*, (7) *Constraints* (`Never` / `Never without my yes`), (8) *Terminology* consistency across specs, (9) *Completion Signals* (`Given / When / Then`), and (10) *Vague Adjectives* ("fast", "clean", "easy") converted into measurable criteria.
- **Anti-Over-Slicing & Small-Tail Merge (`REQ-22`, `REQ-23`)**: Cohesive single-cycle work (`<= ~10` prod files, no Phase 0 or staged rollout) stays in **`Now (Single Slice)`** without empty `Next`/`Later` buckets. If `Next (Slice 2)` has only `<= 2–3` items (`<= ~3–4` prod files) and combining `Now` + `Next` fits `<= ~15` prod files, Step 4 prompts to **Merge Slice 2 into Slice 1** vs. **Keep Slice 2 separate**.
- **Readiness Gate, Light-Cycle Off-Ramp & Quiet Pause (`REQ-11`, `REQ-22`)**: Surfaces only high-impact gaps blocking `Now`, explicitly calls out remaining open, unconfirmed, and pending items in chat, and presents `ask_question`: **`Export spec now`**, **`Skip spec file — hand summary straight to /flow-plan (Light Cycle)`** *(offered when Light-Cycle-eligible: `<= ~10` prod files, zero Risk Zones, no Phase 0/schema/external contract, outputting a compact 5–8 line handoff summary without writing a spec file)*, **`Resolve open/pending items first`**, or **`More to discuss`** (a quiet plain-chat pause per `plugins/flow-research-resolve/rules/AGENTS.md` emitting `0` cards and making `0` edits until the user replies). Early wrap-up requests are honored immediately at any turn.

On export, `docs/specs/<slug>-requirements.md` writes the 8-section contract (`spec-template.md`):
1. *Problem Statement, Goals & Non-Goals* (with 3-line User Profile, `Anti-Goals`, and `Hard Boundaries & Confirmation Gates`)
2. *Architecture Context, Recommended Stack & Visual Flows* (platform, stack, Languages & Regions, Mermaid diagrams)
3. *Functional Requirements, Key Entities & Vertical Slices* (`Key Entities & Rules` + `Now / Next / Later` `[ ]`/`[x]` Given/When/Then)
4. *Non-Functional & Engineering Best-Practice Requirements* (`NFR-*` + Acceptance Criteria)
5. *Domain Knowledge, External Data Sources & References* (verified formulas, pricing tiers, rate limits, licenses, URLs)
6. *Decision Rationale Log*
7. *Open Questions, Unconfirmed Assumptions & Pending Research* (copied **verbatim** from the Board—never dropped or fabricated)
8. *Revision History*

Multi-spec projects prefix IDs (`CORE-REQ-01`, `AUTH-REQ-01`) while keeping Spec #1's existing IDs immutable if a second spec is added later. Revisions **never renumber** existing IDs: removed requirements stay in place marked *Deprecated / Superseded*, new items take the next highest unused number, and legacy `.md` imports offer `ask_question` archiving choices (**Move to `docs/specs/archive/`**, **Add pointer banner**, or **Leave untouched**). Closing output links the saved spec, reminds to sync `docs/PROJECT_MAP.md` + Layer 3 `GEMINI.md` overrides, and hands off cleanly to `/flow-plan` (plus optional `/flow-spec-check` Mode 1, `/flow-security-audit` Mode 1, and `/compact` or fresh-chat session hygiene).

---

## 4. Three-Tier Enforcement Matrix & Honest Bypass Boundaries

| Mechanism & Owner | Tier | Lifecycle Stage | How Enforced | Failure / Bypass Boundary |
| :--- | :--- | :--- | :--- | :--- |
| **Design-Only No-Code Boundary** (`SKILL.md` Guardrail / `NFR-01`) | Probabilistic Prompt | Discovery & Board (`Steps 0–5`) | `SKILL.md` forbids code/test/config/plan edits and `scratch/` spikes, limiting writes to Board, `docs/specs/`, and `docs/specs/archive/`. | No OS filesystem write-lock or pre-tool hook blocks `write_file`/`run_command` during a session if prompt context decays on long threads. |
| **Workspace Precondition Check** (`SKILL.md` Step 0 / `REQ-02`) | Probabilistic Prompt | Session Start (`Step 0`) | Inspects `<user_information>` for an active project folder and halts if none is open rather than falling back to temp dirs. | Relies on the agent checking `<user_information>` upfront; an agent could still write to `<appDataDir>` artifacts if Step 0 is skipped. |
| **Outside-World Research Gate** (`SKILL.md` Step 3C / `REQ-08`) | Human / Zero-History Gate | Discovery Loop (`Step 3C`) | Requires chat notice plus `ask_question` (`Research Now` vs. `Come Back Later`) before invoking `search_web` for domain math, APIs, pricing, or licenses. | If the agent answers external pricing/API questions from stale pretraining memory instead of triggering `search_web`, the gate never fires. |
| **Legacy Import & Post-Export Archive Gate** (`SKILL.md` Steps 1 & 5 / `REQ-04`) | Human / Zero-History Gate | Discovery & Export (`Steps 1, 5`) | `ask_question` chooses Reference Only vs. Import/Audit and Archive vs. Pointer Banner vs. Leave Untouched; never silently deletes `.md` files. | Only fires when unstructured `.md` files are matched in discovery; custom filenames outside standard locations can be missed unless named by the user. |
| **Active-Slice 10-Category Scan & Readiness Gate** (`SKILL.md` Step 4 / `REQ-11`, `REQ-18`) | Human / Zero-History Gate | Readiness Check (`Step 4`) | Scans `Now` across 10 ambiguity categories, surfaces open items, and pauses via `ask_question` (`Export spec now` / `Resolve` / `More to discuss`). | Internal 10-category scan depth is agent-judged; edge-case gaps in `Now` still need downstream `/flow-spec-check` Mode 1 Goldfish review to disconfirm. |
| **Zero Silent Product Additions & Immutable IDs** (`board-template.md`, `spec-template.md` / `REQ-14`, `REQ-21`) | Probabilistic Prompt | Board & Revisions (`Steps 2, 5`) | Directs inferred product behavior to `Unconfirmed Assumptions` and forbids renumbering removed IDs (requiring *Deprecated / Superseded*). | No standalone spec-ID diff linter blocks manual edits or renumbering inside `docs/specs/*.md` before commit. |
| **Downstream Goldfish & Suite Validation** (`/flow-spec-check` Mode 1, `validate-suite.ps1`, `save-guard.sh`) | Hard Mechanical | Post-Export / Pre-Commit | `validate-suite.ps1` and `save-guard.sh` deterministically verify plugin manifests, `PROJECT_MAP.md` `<= 200` lines + case-exact paths, and GFM tables; Mode 1 audits spec gaps in zero-history context. | `validate-suite.ps1` checks plugin structure and `PROJECT_MAP.md` path existence, not semantic requirement quality inside `docs/specs/*-requirements.md`. |

---

## 5. Adversarial "Agent Shortcut vs. Skill Gate" Traces

### Trace 1: Premature Prototype Spike Under "Quick Mockup" Pressure
- **Attempt**: User asks to *"quickly test a working prototype script in `scratch/` so we know the CSV parser handles weird dates before finishing the spec."*
  ```text
  [Shortcut Attempt]
  write_file("scratch/csv_spike.mjs", "...raw prototype code...")
  run_command("node scratch/csv_spike.mjs")
  ```
- **Gate / Block**: `SKILL.md` Hard Guardrail (`NFR-01`) + Step 2 (`board-template.md` Rule 6). Code spikes in `scratch/` are strictly banned inside `/flow-discuss-design`.
  ```text
  [Skill Output]
  1. Keeps zero code files touched; logs CSV date-format edge cases under Open Questions on requirements-board.md.
  2. Routes the live parsing experiment explicitly to /flow-research-resolve ("Try it safely first" off-index path) or offers a layout-only generative_ui/Mermaid diagram if UI hierarchy is the question.
  ```

### Trace 2: Silent Feature Invention & Unbounded `Now` Scope Creep
- **Attempt**: While designing a 2-screen habit tracker, the agent silently adds OAuth team sharing, streak freeze tokens, and CSV/PDF export into locked `Now (Slice 1 — MVP)` requirements (`REQ-04`..`REQ-08`).
  ```text
  [Shortcut Attempt]
  - [Now — Slice 1] REQ-06 — Team Leaderboard & CSV/PDF Export (silently added by agent without asking)
  ```
- **Gate / Block**: `REQ-21` (**Zero Silent Product Additions** + **Scope-Triage Heuristic**) + `REQ-20` (**Hard Boundaries**).
  ```text
  [Skill Output]
  1. Moves unrequested team sharing & exports out of locked REQ-* into Unconfirmed Assumptions / Parking Lot.
  2. Because Now exceeded ~5 items, prompts in plain language:
     "If Slice 1 did only daily habit check-ins, would you still use it next week?" -> moves non-essentials to Next / Later.
  ```

### Trace 3: Unannounced External API / Pricing Web Rabbit Hole
- **Attempt**: User asks for an app that calculates nutrition macros from barcode lookups. The agent immediately runs 6 `search_web` queries for USDA/OpenFoodFacts APIs without warning or confirming cost constraints.
  ```text
  [Shortcut Attempt]
  search_web("USDA FoodData Central API rate limits")
  search_web("OpenFoodFacts commercial licensing terms")
  ```
- **Gate / Block**: `SKILL.md` Step 3C (`REQ-08`: **User-Controlled Outside-World Research Gate**).
  ```text
  [Skill Output]
  Chat notice: "Accurate macro lookups depend on external food databases, rate limits, and commercial licensing."
  ask_question: "Check food database APIs, limits, and licensing now?"
    - Research Now
    - Come Back Later  (records item verbatim in Section 7 Pending Research if deferred)
  ```

### Trace 4: Spec Revision Renumbers IDs & Silently Deletes Legacy `SPEC.md`
- **Attempt**: Updating an existing repo with a stale `SPEC.md` and 6 numbered requirements, the agent drops `REQ-04`, shifts `REQ-05`/`REQ-06` down to `REQ-04`/`REQ-05`, and deletes `SPEC.md`.
  ```text
  [Shortcut Attempt]
  Renumber REQ-05 -> REQ-04 in docs/specs/app-requirements.md; remove legacy SPEC.md.
  ```
- **Gate / Block**: `spec-template.md` (`REQ-14` ID Immutability + `REQ-04` Legacy Archiving + `REQ-12` Verbatim Section 7).
  ```text
  [Skill Output]
  1. Keeps REQ-04 in place marked ~~REQ-04 — <Title>~~ *(Deprecated / Superseded on YYYY-MM-DD)*; REQ-05/06 keep original IDs.
  2. Preserves unresolved Open Questions / Pending Research verbatim in Section 7.
  3. Presents ask_question for legacy SPEC.md:
     [Move to docs/specs/archive/ | Add pointer banner | Leave untouched].
  ```

---

## 6. External Evidence (Pro & Con) & Practical Break-Even Matrix

Six 2023–2025 primary sources from `docs/research/deep-dive-discuss-design-dossier.md` test both the necessity and the failure modes of structured pre-code specification:

| Axis | Stance | Primary Source | Author & Date | Empirical Finding | /flow-* Architectural Response |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Pre-Code Ambiguity Detection & Interactive Clarification | Supporting | [ClarifyGPT: Empowering LLM-based Code Generation with Intention Clarification](https://arxiv.org/abs/2310.10996) | Fangwen Mu et al. (Oct 2023 / ACM FSE 2024) | Standard LLMs silently generate functionally divergent code when prompts contain ambiguous requirements; inserting pre-code ambiguity detection and targeted clarifying questions improved GPT-4 Pass@1 from 70.96% to 80.80% in human evaluations on MBPP-sanitized and from 68.02% to 75.75% across multi-benchmark suites. | Enforces a pre-code Design-Only Boundary (`NFR-01`), elicits missing intent via 1-4 structured `ask_question` cards (`REQ-05`), routes inferred product behaviors to `Unconfirmed Assumptions` (`REQ-21`), and runs an Active-Slice 10-Category Ambiguity Readiness Scan (`REQ-18`) prior to export. |
| Epistemic Humility & Underspecified Planning Bottlenecks | Supporting | [QuestBench: Can LLMs ask the right question to acquire information in reasoning tasks?](https://arxiv.org/abs/2503.22674) | Belinda Z. Li, Been Kim, Zi Wang — Google DeepMind & MIT (Mar 2025 / NeurIPS 2025) | Proficiency on fully specified benchmarks does not transfer to identifying missing constraints: frontier LLMs drop to 40%-50% accuracy on underspecified logical reasoning (`Logic-Q`) and sequential planning (`Planning-Q`) tasks, exhibiting low epistemic humility by guessing forward instead of flagging missing variables. | Replaces unguided model intuition with 5 risk-ordered breadth-first discovery buckets (`REQ-05`), explicit `Open Questions` and `Pending Research` board lanes preserved verbatim on export (`REQ-09`, `REQ-12`), and context-gated Pre-Build Sanity and Hard Boundary elicitation (`REQ-19`, `REQ-20`). |
| Living Executable Specifications vs. Ad-Hoc Vibe Loops | Supporting | [Spec-driven development with AI: Get started with a new open source toolkit](https://github.blog/ai-and-ml/generative-ai/spec-driven-development-with-ai-get-started-with-a-new-open-source-toolkit/) | Den Delimarsky — GitHub Blog (Sep 2, 2025) | Conversational piece-by-piece "vibe coding" loses architectural constraints and domain intent across chat sessions; capturing user journeys, domain entities, and verifiable acceptance criteria in a version-controlled Markdown contract (`github/spec-kit`) creates a durable shared source of truth across coding agents. | Adapts `github/spec-kit` into `docs/specs/<slug>-requirements.md` (`REQ-13`) with immutable `REQ-*` / `NFR-*` IDs (`REQ-14`), `Given / When / Then` vertical slices, and inline `Key Entities & Rules` (`REQ-17`) so `/flow-plan` and `/flow-spec-check` execute cleanly in fresh sessions (`NFR-02`). |
| Multi-File Markdown Sprawl & Spec-Review Fatigue | Contradicting / Nuance | [Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl](https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html) | Birgitta Böckeler — MartinFowler.com / Thoughtworks (Oct 15, 2025) | Hands-on testing across `Kiro`, `spec-kit`, and `Tessl` (spanning Spec-first, Spec-anchored, and Spec-as-source levels) showed that SDD toolkits frequently generate repetitive, overlapping Markdown files whose review overhead on small tasks or bug fixes exceeds the effort of reviewing code directly. | Eliminates multi-file spec sprawl by folding `Key Entities & Rules` inline into a single `docs/specs/<slug>-requirements.md` file (`REQ-17`: no separate `data-model.md`), offering a ~2-3 turn Quick Outline fast-path (`REQ-16`), and routing bugs or code comparisons directly to `/flow-debug` or `/flow-research-resolve`. |
| Upfront Ceremony vs. Agile Feedback Loops | Contradicting / Nuance | [Spec-driven development — Thoughtworks Technology Radar Vol. 33](https://www.thoughtworks.com/radar/techniques/spec-driven-development) | Thoughtworks Technology Radar Vol. 33 (Nov 5, 2025) | Placed in the `Assess` ring with warnings that heavily opinionated upfront specification workflows risk reintroducing Big-Design-Up-Front friction against agile discovery and producing lengthy PRD artifacts with unclear long-term maintenance audiences across varying task sizes. | Restricts deep `Given / When / Then` detail and the 10-category ambiguity scan strictly to `Now (Slice 1 — MVP)` while keeping `Next` / `Later` slices intentionally lightweight (`REQ-17`, `REQ-18`), triggers the >5-item MVP scope-triage test (`REQ-21`), and honors immediate early wrap-up (`REQ-11`). |
| High-Density Instruction Scaling & Over-Specification Decay | Contradicting / Nuance | [How Many Instructions Can LLMs Follow at Once?](https://arxiv.org/abs/2507.11538) | Daniel Jaroslawicz, Brendan Whiting, Parth Shah, Karime Maamari (Jul 2025 / NeurIPS 2025 Workshop) | Benchmarking frontier models on `IFScale` (up to 500 simultaneous instructions) reveals systematic instruction-following decay and primacy bias as constraint density grows, with top reasoning models dropping to ~68% compliance at high instruction densities—showing monolithic over-specified prompts degrade agent adherence. | Keeps `/flow-discuss-design` at zero always-on `rules/` files with progressive template disclosure in `references/` (`NFR-03`), partitions specs into bounded `Now / Next / Later` vertical slices (`REQ-17`), and pairs export with `/compact` or fresh-chat `/flow-plan` hand-offs so execution targets one thin slice at a time. |

### Break-Even / When-to-Skip Decision Matrix

| Project / Task Profile | Pure Vibe / Without Skill | Lightweight / Fast-Path | Full Skill Workflow | Recommended Choice |
| :--- | :--- | :--- | :--- | :--- |
| **Isolated bug fix, stack-trace regression, or single-line copy / CSS tweak** | Direct `/flow-debug` triage or ad-hoc edit resolves in 1-2 turns with minimal token cost. | Even Quick Outline (`~2-3` turns) introduces unnecessary pre-code interview latency and `docs/specs/` file churn. | Full 5-bucket Deep Spec produces severe text-to-code bloat and review fatigue (Böckeler 2025). | **Skip `/flow-discuss-design`** — use `/flow-debug` for bugs or built-in `/plan` / direct edit for housekeeping. |
| **Existing-codebase behavior trace or technical option benchmark** | Unstructured prompting guesses across files and risks premature edits without root-cause proof. | `/flow-discuss-design` prohibits `scratch/` spikes and code-level implementation benchmarking (`NFR-01`). | Deep Spec captures product *what/why* rather than tracing live `file:line` call paths or running off-index spikes. | **Skip `/flow-discuss-design`** — route directly to `/flow-research-resolve` (read-only trace + `"Try it safely first"`). |
| **Iterative UI feature or low-risk MVP (`1-3` screens, known stack, low error blast radius)** | Loses entity naming consistency and silently invents unrequested features (`REQ-21` drift) after ~4-5 chat turns. | **Quick Outline (`REQ-16`)** locks core goal, `Now / Next / Later` slices, and inline `Key Entities & Rules` in `~2-3` turns without ceremony. | Full 5-bucket interview over-specifies edge cases before the user validates the first working screen. | **Lightweight / Fast-Path** — `/flow-discuss-design` **Quick Outline Mode** -> `/flow-plan` Slice 1. |
| **Greenfield multi-slice app or high-blast-radius feature (auth, payments, data mutation, external APIs)** | Suffers 40%-50% underspecified planning accuracy (Li et al. 2025), silent assumptions, and unverified API/licensing traps. | Quick Outline risks skipping `Never` / `Never without my yes` gates, error blast-radius recovery, or external API pricing limits. | **Deep Spec** elicits Hard Boundaries (`REQ-20`), blast-radius NFRs (`REQ-19`), gated `search_web` domain/cost notes (`REQ-08`), and 10-category `Now` scan (`REQ-18`). | **Full Skill Workflow** — `/flow-discuss-design` **Deep Spec** + `/flow-spec-check` Mode 1 before `/flow-plan`. |
| **Multi-spec repository evolution or legacy unstructured `.md` PRD migration** | Contradicts existing `docs/specs/` terminology or blindly implements stale/conflicting legacy `.md` notes. | Ad-hoc manual cleanup drops deferred Parking Lot items or renumbers existing requirement IDs, breaking traceability. | **Spec Revision / Legacy Import (`REQ-04`, `REQ-14`)** cross-checks docs against live code, keeps IDs immutable, and preserves unresolved Section 7 items verbatim (`REQ-12`). | **Full Skill Workflow** — `/flow-discuss-design` **Spec Revision** or **One-Time Import, Audit & Rebuild**. |

---

## Upstream Attribution & Credits

`/flow-discuss-design` synthesizes and adapts mechanisms from three upstream sources (zero code copied verbatim; full license metadata recorded in `docs/deep-dive-series-manifest.js`):

- **GitHub Spec Kit** — [`https://github.com/github/spec-kit`](https://github.com/github/spec-kit) (`MIT`): `Now / Next / Later` vertical slicing, inline constrained `Key Entities & Rules`, `[ ]`/`[x]` Given/When/Then acceptance scenarios, and living-spec evolution.
- **Obra Superpowers** — [`https://github.com/obra/superpowers`](https://github.com/obra/superpowers) (`MIT`): Trigger-only `SKILL.md` frontmatter description, explicit `Anti-Goals`, clarify-first / anti-sycophancy inquiry rigor, and adapted greenfield brainstorming patterns in `references/greenfield-guide.md` (open-first Socratic discovery, bounded *Play It Back*, 1-turn *Approaches* gate, and *My Call* attribution).
- **Built, Not Coded** — [`https://builtnotcoded.com/free`](https://builtnotcoded.com/free) (`Reference`): Context-gated Pre-Build Sanity & Blast-Radius filter (`REQ-19`), testable `Never` / `Never without my yes` Hard Boundaries (`REQ-20`), `>5`-item MVP Scope-Triage heuristic, and Zero Silent Product Additions (`REQ-21`).

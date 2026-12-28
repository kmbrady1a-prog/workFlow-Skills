# Requirements Specification: `flow-discuss-design` (`/flow-discuss-design`)

## 1. Problem Statement, Purpose & Scope

### Problem Statement
In AI-assisted software development, jumping directly into `/plan` prematurely focuses on *how* to write code before *what* needs to be built, *why*, and under what real-world constraints is clear. Conversely, open-ended questioning (`/grill-me`, an interactive design-interview command) lacks structured convergence toward a reusable software specification—especially for users who are domain thinkers rather than experienced programmers.

### Purpose
`flow-discuss-design` is a collaborative software design and requirements-discovery plugin triggered via `/flow-discuss-design` (or natural design prompts). It pairs **plain-language, neutral product facilitation** with **proactive software engineering stewardship** and **user-controlled external research**, maintaining a **live Requirements Board** and outputting a **traceable, version-controlled specification** (`docs/specs/<slug>-requirements.md`) ready for `/plan`.

### Explicit Non-Goals
- **No Application Coding**: Never writes, edits, or scaffolds application source code, tests, or build files.
- **No Implementation Task Breakdown**: Leaves file-by-file coding plans and execution sequences to `/plan` (and deep existing-code investigation/solution trade-offs to `/flow-research-resolve`).
- **No Product Agenda**: Does not push opinionated scope cuts or product preferences; product trade-offs belong to the user.

---

## 2. End-to-End Workflow

```mermaid
flowchart TD
    Start(["User invokes /flow-discuss-design"]) --> CheckWS{"Active project\nfolder open?"}
    CheckWS -- "No" --> Halt["Stop & ask user to open/create\na project folder first"]
    CheckWS -- "Yes (empty or populated)" --> Scan["Scan project folder:\ncodebase, docs/specs/, legacy .md files"]

    Scan --> Route{"Detected\nProject Context"}
    Route -- "Empty folder" --> ModeNew["Mode 1: Greenfield App"]
    Route -- "Existing code / specs" --> ModeFeat["Mode 2: ask_question:\nRevise existing spec vs.\nCreate new feature spec"]
    Route -- "Unstructured .md docs found" --> ModeLegacy["Mode 3: ask_question: Reference Only vs.\nOne-Time Import, Audit & Rebuild"]

    ModeNew --> Board["Initialize / Load Live\nRequirements Board Artifact"]
    ModeFeat --> Board
    ModeLegacy --> Board

    Board --> Loop["Conversational Turn (Chat Context + Mirrored Summary\n+ 1-4 Clickable ask_question Cards)\n+ Supply Engineering Best Practices & Stack Guidance"]
    Loop --> ExtCheck{"External domain, API,\ncost, or licensing needed?"}
    ExtCheck -- "Yes" --> AskRes["Notify in chat + ask_question:\nResearch Now vs. Come Back Later"]
    AskRes -- "Now" --> DoRes["Run web research, cite sources,\ntranslate options into plain English"]
    AskRes -- "Later" --> ParkRes["Add to 'Pending Research'\non Requirements Board"]
    DoRes --> UpdateBoard["Update Live Requirements Board\n(+ Mermaid diagrams when helpful)"]
    ParkRes --> UpdateBoard
    ExtCheck -- "No" --> UpdateBoard

    UpdateBoard --> Ready{"Core buckets covered\nor user requests wrap-up?"}
    Ready -- "Not yet" --> Loop
    Ready -- "Core covered" --> Suggest["Readiness Check (ask_question: Export spec now /\nResolve open items / More to discuss)"]
    Suggest -- "Resolve open items" --> Loop
    Suggest -- "More to discuss" --> Pause["Pause quietly with brief plain-chat prompt\n(no cards, zero edits); wait for user reply"]
    Pause -- "Discuss & resume" --> Suggest
    Pause -- "Return to interview" --> Loop
    Pause -- "Exit / Abandon" --> EndPaused(["Session paused without export"])
    Suggest -- "Export spec now" --> Export["Write docs/specs/<slug>-requirements.md\n(Stable IDs + Preserve unresolved items)"]
    Export --> Done(["Ready for /plan hand-off"])
```

---

## 3. Functional Requirements

### `REQ-01` — Plugin Identity, Installation & Starter Prompts
- **Description**: Package the capability as an Antigravity plugin named `flow-discuss-design` with a primary skill `skills/flow-discuss-design/SKILL.md`.
- **Acceptance Criteria**:
  - Installed globally at `C:\Users\User1\.gemini\config\plugins\flow-discuss-design\` and maintained in the central `Gemini-Skills` repository (`plugins/flow-discuss-design/`).
  - `plugin.json` sets `"name": "flow-discuss-design"`, `"displayName": "Flow Discuss Design"`, a square icon (`assets/logo.svg`), and three `suggestedPrompts`:
    1. `"Design a brand-new application from scratch"`
    2. `"Design a new feature for this project"`
    3. `"Work through a design problem or revise existing requirements"`
  - Skill frontmatter explicitly supports invocation via `/flow-discuss-design` as well as natural design-discussion requests.

### `REQ-02` — Workspace Precondition & Directory Auto-Creation
- **Description**: Require an active project workspace folder before starting design discovery, and automatically build required spec directories upon export.
- **Acceptance Criteria**:
  - If invoked when no project workspace is open, the agent stops immediately and asks the user to open or create a project folder (even an empty one) before continuing.
  - When writing specifications, the agent automatically creates `docs/specs/` (and `docs/specs/archive/` when archiving legacy docs) under the project root if they do not exist.

### `REQ-03` — Automatic Project, Codebase & Documentation Discovery
- **Description**: Automatically inspect the active project folder at session start to ground the conversation without manual setup.
- **Acceptance Criteria**:
  - Detects whether the project folder is empty (Greenfield) or contains existing code/documentation.
  - When application code exists, performs a read-only architectural scan (tech stack, data models, auth, conventions) *before* asking domain questions so questions reflect existing reality and flag integration impacts.
  - Checks `docs/PROJECT_MAP.md` first (when present) to locate mapped screens, shared modules, and existing specs before scanning directories.
  - Automatically scans `docs/specs/` and common doc locations (`SPEC.md`, `DESIGN.md`, `REQUIREMENTS.md`, `docs/*.md`) so existing specifications and legacy docs are always detected.
  - When structured specs already exist in `docs/specs/`, reads them to maintain cross-spec consistency and asks (if unclear from the prompt) whether to update an existing spec or create a new feature spec.

### `REQ-04` — Legacy Unstructured Markdown Import, Audit & Archiving
- **Description**: Support upgrading pre-existing, unstructured `.md` design notes/specs into the structured, numbered format without losing history or blindly locking in stale notes.
- **Acceptance Criteria**:
  - When unstructured `.md` specs are discovered, summarizes them in chat and uses `ask_question` to offer:
    1. **Reference Only**: Keep the legacy `.md` untouched as background context.
    2. **One-Time Import, Audit & Rebuild**: Parse one or more legacy `.md` files onto the live Requirements Board.
  - During Import & Rebuild:
    - Extracts clear items into candidate numbered `REQ-*` / `NFR-*` items with draft Acceptance Criteria.
    - Cross-checks existing project code (if any) to highlight items already implemented vs. unbuilt vs. contradicting current code.
    - Places vague statements, gaps, and contradictions into **Open Questions** for conversational resolution before sign-off.
  - Writes the upgraded spec to `docs/specs/<slug>-requirements.md` (recording *"Imported and normalized from `<source>`"* in Revision History).
  - Never silently deletes original `.md` files; presents the post-export choice via `ask_question`: **Move superseded `.md` to `docs/specs/archive/`**, **Add pointer banner to original file**, or **Leave untouched**.

### `REQ-05` — Adaptive, Breadth-First Clickable Interview (`ask_question`)
- **Description**: Guide the user through conversational back-and-forth using interactive clickable `ask_question` cards paired with plain-language chat explanations, balanced pacing, and risk-prioritized ordering.
- **Acceptance Criteria**:
  - Sends **1–4 clickable questions** per turn in a single `ask_question` call (dropping to **1 clickable question** whenever a single foundational decision gates downstream questions; never an overwhelming wall of 8–9 questions).
  - Presents full plain-language context/trade-offs **plus** a concise mirrored summary of the questions in chat right above the clickable `ask_question` cards so the transcript stays readable both before and after clicking.
  - Enforces option hygiene: crisp unnumbered option labels, never manually adding `"Other"` (handled automatically by Antigravity's UI), prefixing `(Recommended)` first *only* for clear engineering/best-practice winners while staying neutral on pure product/UX choices, setting `is_multi_select: true` where multiple choices apply, and falling back to plain text *only* for truly open-ended prompts with no sensible preset options (e.g., an initial blank app pitch).
  - Sequences inquiry top-down by breadth and risk so early wrap-up still yields a coherent core:
    1. Problem boundary, target users/actors & explicit non-goals
    2. Core user workflows & UX states (empty, loading, success, error)
    3. Domain entities, data ownership & lifecycle
    4. System constraints, integrations & platform targets
    5. Edge cases, failure recovery & concurrency/state conflicts

### `REQ-06` — Plain-Language Facilitation & Neutral Product Choices
- **Description**: Communicate clearly with users of any technical background while remaining neutral on product and scope decisions.
- **Acceptance Criteria**:
  - Does **not** assume the user is an experienced programmer; avoids raw engineering jargon in questions when plain, outcome-focused questions work instead.
  - Translates technical trade-offs into tangible real-world impacts (user experience, offline use, cost, privacy, simplicity, speed).
  - Presents product, UX, and scope options neutrally without lecturing or pushing an agenda, letting the user choose.

### `REQ-07` — Proactive Engineering Best-Practices & Tech-Stack Stewardship
- **Description**: Act as an expert technical steward under the hood so non-programmers still end up with production-grade engineering requirements.
- **Acceptance Criteria**:
  - Proactively supplies essential software engineering best practices in `NFR-*` / `REQ-*` items—covering security hygiene (safe auth, input validation, secret handling, permissions), error handling, accessibility, responsive states, data integrity, and maintainable structure.
  - Tags agent-supplied best practices clearly on the Board with a brief plain-English explanation of *why* each is included.
  - For greenfield apps (or undecided stacks), recommends a **sensible, modern tech stack and platform direction** matched to the user's goals, platforms, and budget so `/plan` does not have to guess later.

### `REQ-08` — User-Controlled External Domain, Data-Source, Cost & Licensing Research
- **Description**: Address non-programming domain knowledge (e.g., recipe nutrition math, industry formulas, standards) and external API/dataset evaluation transparently under user control.
- **Acceptance Criteria**:
  - Detects when accurate design requires outside-world domain rules, external datasets/APIs, rate limits, pricing tiers, or licensing/attribution terms.
  - Explicitly notifies the user in chat that external/cost research is needed and presents the gate via `ask_question`:
    - **Research Now**: Executes live web search, verifies domain rules/formulas as well as free vs. paid costs and licensing constraints, summarizes options in plain language with citations, and surfaces domain-specific edge cases.
    - **Come Back Later**: Logs the topic under **`Pending Research`** on the Requirements Board and continues the current conversation flow uninterrupted.

### `REQ-09` — Live Visible Requirements Board Artifact
- **Description**: Maintain a structured, user-visible **Requirements Board** artifact throughout the design session.
- **Acceptance Criteria**:
  - Created early in the session and updated dynamically as answers arrive so the user can watch ambiguities turn into locked requirements.
  - Organizes items into clear lanes:
    - *Locked Requirements* (`REQ-*`, `NFR-*`) & *Recommended Tech Stack / Best Practices*
    - *Decision Rationale Log* (what was chosen and why)
    - *Parking Lot / Explicit Non-Goals* (deferred ideas preserved out of MVP scope)
    - *Unconfirmed Assumptions*
    - *Open Questions*
    - *Pending Research* (deferred domain/API/cost lookups)

### `REQ-10` — Visual Diagrams When Appropriate
- **Description**: Use visual diagrams to make workflows, state transitions, and data relationships easy to validate—especially for non-programmers.
- **Acceptance Criteria**:
  - Includes valid Mermaid diagrams (flowcharts, sequence diagrams, state diagrams, or entity-relationship diagrams) on the Requirements Board and in the exported spec whenever a visual model clarifies the design better than prose alone.

### `REQ-11` — Proactive Readiness Suggestion with User Override
- **Description**: Prevent endless questioning by signaling when core design areas are covered while keeping stopping control in the user's hands.
- **Acceptance Criteria**:
  - Once the core design buckets (`REQ-05`) have solid coverage, the agent proactively suggests in chat that the design is ready to wrap up—explicitly calling attention to any remaining *Open Questions*, *Unconfirmed Assumptions*, or *Pending Research* items, listing optional deeper areas if the user wishes to continue, and presenting a clickable `ask_question` card (**Export spec now**, **Resolve open/pending items first**, or **More to discuss**).
  - Choosing **More to discuss** pauses quietly with a brief plain-chat prompt (emitting **no `ask_question` cards** and making zero spec/code edits), waits for the user's free-text reply, discusses freely until settled, and then returns to the Readiness Check (or continues interviewing / exits cleanly if requested); also allows the user to **continue exploring**, **resolve open items**, or **trigger wrap-up early** at any point.

### `REQ-12` — Preservation of Unresolved & Deferred Items
- **Description**: Ensure unresolved questions and deferred research are never lost or silently fabricated upon wrap-up.
- **Acceptance Criteria**:
  - When exporting the spec, any remaining *Open Questions*, *Unconfirmed Assumptions*, and *Pending Research* items from the Board are written verbatim into dedicated sections of `docs/specs/<slug>-requirements.md` for future resolution.

### `REQ-13` — Standard Traceable Workspace Export (`docs/specs/<slug>-requirements.md`)
- **Description**: Write finalized specifications to a predictable, version-controllable file path using a traceable structure.
- **Acceptance Criteria**:
  - Exports to `docs/specs/<slug>-requirements.md` inside the active project folder.
  - Includes:
    1. Problem Statement, Goals & Explicit Non-Goals
    2. Recommended Tech Stack / Architecture Context & Mermaid Diagrams (as applicable)
    3. Functional Requirements (`REQ-*`) with concrete, verifiable **Acceptance Criteria**
    4. Non-Functional & Best-Practice Requirements (`NFR-*`)
    5. Domain Rules, External Data Sources, Cost/Licensing Notes & Cited URLs (as applicable)
    6. Decision Rationale Log
    7. Preserved Open Questions, Unconfirmed Assumptions & Pending Research
    8. Revision History

### `REQ-14` — Immutable IDs & Multi-Spec Scoping Across Revisions
- **Description**: Maintain unbroken requirement traceability across future edits and multi-spec projects.
- **Acceptance Criteria**:
  - Uses `REQ-01` / `NFR-01` for single-spec projects, or short spec prefixes (e.g., `CORE-REQ-01`, `NUTR-REQ-01`) when multiple spec files exist in `docs/specs/` (assigning prefixes from Spec #1 if multiple specs are anticipated upfront; if a second spec is added later to an unprefixed project, existing Spec #1 IDs remain immutable while new specs use `<PREFIX>-REQ-01`).
  - When revising an existing structured spec:
    - **Never renumbers** existing IDs.
    - Marks removed requirements as *Deprecated / Superseded* rather than reusing or shifting their numbers.
    - Assigns new requirements the next sequential unused ID.
    - Checks ripple effects of changes against existing requirements and existing codebase implementation.
    - Appends a dated summary entry to *Revision History*.

### `REQ-15` — Stack-Aware Architectural Guardrails Review & Layer 3 Sync
- **Description**: Align design specifications with the 3-layer Architectural Guardrails model (Layer 1: universal `plugins/flow-refactor-audit/rules/AGENTS.md`; Layer 2: on-demand stack overlays; Layer 3: workspace `GEMINI.md` overrides) without duplicating universal rules.
- **Acceptance Criteria**:
  - Once target platforms/stack are chosen (e.g., Web Frontend, Phone/Mobile App, Dual Web + Mobile, or Backend/CLI), reviews Layer 1 universal Architectural Guardrails (`plugins/flow-refactor-audit/rules/AGENTS.md`) against that stack and records stack-specific NFRs or intentional project overrides on the Requirements Board and exported spec.
  - On spec export, reminds the user/agent to sync any agreed stack-specific rules or guardrail overrides into the project's `GEMINI.md` (Layer 3) alongside updating `docs/PROJECT_MAP.md`.

### `REQ-16` — Adaptive 2-Pace Discovery Mode (Quick Outline vs. Deep Spec)
- **Description**: Support both rapid iterative outlining and comprehensive upfront specification without forcing heavy ceremony on screen-by-screen iteration.
- **Acceptance Criteria**:
  - Offers **Quick Outline** (~2–3 turns capturing core goal, rough screen/feature list, `Now / Next / Later` slices, and compact inline `Key Entities & Rules`) alongside **Deep Spec** (full multi-bucket interview).
  - Defaults to Quick Outline smoothly when the user pitches an iterative build-and-tweak workflow, while letting the user switch depth or wrap up early at any time.

### `REQ-17` — Iterative Vertical Slices (`Now / Next / Later`) & Inline `Key Entities & Rules`
- **Description**: Organize exported specifications into independently testable vertical slices and compact canonical entity constraints so multi-cycle builds stay consistent without extra design files.
- **Acceptance Criteria**:
  - Groups or tags requirements and user journeys into **`Now (Slice 1 — MVP)`**, **`Next (Slice 2)`**, and **`Later`** with `[ ]`/`[x]` completion checkboxes and concrete **Given / When / Then** acceptance scenarios.
  - Captures a compact inline **`Key Entities & Rules`** block inside `docs/specs/<slug>-requirements.md` (entity names, required/nullable flags, max lengths, enums, and state transition rules) rather than spawning a separate `data-model.md` file.

### `REQ-18` — Active-Slice 10-Category Ambiguity Readiness Scan
- **Description**: Quietly verify spec completeness for the immediate build slice while leaving future slices intentionally rough.
- **Acceptance Criteria**:
  - Before proposing readiness in Step 4, performs a lightweight internal scan across 10 ambiguity categories (Scope, Data Model, UX States, NFRs, Integrations, Edge Cases, Constraints, Terminology, Completion Signals, and Vague Adjectives) scoped strictly to the active **`Now`** slice.
  - Surfaces only high-impact gaps blocking the active slice, leaving `Next` / `Later` slices lightweight until reached.

### `REQ-19` — Context-Gated Pre-Build Sanity & Blast-Radius Filter
- **Description**: Ground early discovery in real-world build value and error severity without lecturing or repeating obvious questions on existing repositories.
- **Acceptance Criteria**:
  - **Greenfield Mode**: At the start of Bucket 1, if not already answered by the user's pitch, checks three concise sanity questions: (1) *Does something already do this?* (existing tool/setting), (2) *What happens when it is wrong?* (error blast-radius), and (3) *Who looks after it?* (ongoing maintenance).
  - **Existing-Repo Mode**: Skips build-vs-buy and maintenance ownership; asks **error blast-radius** (*"What happens when it is wrong?"*) **only** when the change is non-trivial (e.g., data mutation, payments, auth, outbound comms, or calculations—skipping cosmetic/copy tweaks).
  - When a high blast-radius (money, trust, irreversible data loss, or compliance) is identified, translates that severity into concrete verification, preview/dry-run, undo, or confirmation requirements on the Board and exported spec.

### `REQ-20` — Testable Hard Boundaries (`Never`) & Confirmation Gates (`Never Without My Yes`)
- **Description**: Capture verifiable negative limits and human-in-the-loop confirmation triggers in a dedicated Section 1 subsection distinct from UX `Anti-Goals`, consumable downstream by `/flow-plan`.
- **Acceptance Criteria**:
  - `board-template.md` and `spec-template.md` include a dedicated **`Hard Boundaries & Confirmation Gates`** subsection in Section 1 (separate from UX **`Anti-Goals`**).
  - During Bucket 1 / 4 discovery (when relevant to the project), elicits verifiable negative boundaries across four concrete dimensions (**Never touch** original data/files, **Never send** outbound comms automatically, **Never store/upload** restricted/PII data, **Never cost** unapproved paid services) plus context-relevant **`Never without my yes`** confirmation triggers (destructive deletes, spending money / paid signups, sending messages as the user, publishing live, touching passwords/keys/secrets).
  - Context-gated: surfaces only triggers relevant to the project (or records `None beyond universal security defaults`) rather than forcing irrelevant checklist items on simple local utilities.

### `REQ-21` — Plain-Language Framing & Anti-Creep Polish
- **Description**: Sharpen MVP scope discipline, user context, and Board attribution hygiene with three lightweight rules.
- **Acceptance Criteria**:
  - **Scope-Triage Heuristic**: When `Now` (`Now (Single Slice)` or `Now (Slice 1 — MVP)`) grows beyond ~5 distinct items *and* also exceeds single-cycle file/complexity budget (`> ~10` estimated prod files or genuinely multi-feature/high-complexity work—skipping triage for small multi-item tweaks touching only a few files), offers the plain-English triage test (*"If Slice 1 did only this, would you still use it next week?"*) to move non-essentials cleanly into `Next` / `Later`.
  - **3-Line User Profile**: `Target Users / Actors` in `board-template.md` and `spec-template.md` captures a concise 3-part profile (*who they are*, *what they already know/use* [devices, habits, vocabulary], and *what they care about most*—kept brief on internal/dev tools).
  - **Zero Silent Product Additions**: `board-template.md` and `SKILL.md` state explicitly that any agent-inferred **product behavior** goes strictly into `Unconfirmed Assumptions` or `Open Questions` (never silently into locked `REQ-*`), while proactively supplied engineering best practices remain explicitly tagged as `Stewarded Best Practices` with a 1-line *Why*.

### `REQ-22` — Anti-Over-Slicing Single-Slice Default, Skip-Spec Off-Ramp & Smart Spec-Target Default *(Implemented & verified in `86bb158` via `validate-suite.ps1 -CheckGlobalParity` + `save-guard.sh`)*
- **Description**: Prevent minor, straightforward changes from being artificially fragmented into tiny `Now / Next / Later` slices or burdened with unnecessary spec-file and save-location prompts while keeping traceability intact for larger work.
- **Acceptance Criteria**:
  - **Single-Slice Default (`<= ~10` prod files)**: When a feature or change is cohesive and fits comfortably within a single `/flow-plan` cycle (`<= ~10` estimated production files, no Phase 0, and no user-requested staged rollout), `/flow-discuss-design` keeps all items in **`Now (Single Slice)`** on the Board and exported spec, omitting empty or artificial `Next (Slice 2)` and `Later` buckets (while retaining the `> ~5`-item scope-triage prompt when work genuinely grows beyond MVP).
  - **Early Skip-Spec Off-Ramp**: If discovery reveals a minor, straightforward change eligible for `/flow-plan` Light Cycle (`<= ~10` prod files, no Phase 0, no Risk Zone, no new DB schema/migration or external/shared boundary contract, and no complex new domain entities needing a lasting spec), `/flow-discuss-design` proactively offers an option alongside spec export: **`Skip spec file — hand summary straight to /flow-plan (Light Cycle)`**, outputting a compact 5–8 line requirements summary ready for `/flow-plan` without writing a `docs/specs/<slug>-requirements.md` file.
  - **Smart Spec-Target Default**: When `docs/PROJECT_MAP.md` or existing `docs/specs/` unambiguously maps the discussed feature or plugin to existing spec file(s), `/flow-discuss-design` defaults directly to revising those spec(s) (with immutable IDs) without interrupting the user with a storage-location question; it asks **Revise existing spec vs. Create new feature spec** only when target ownership is genuinely ambiguous.

### `REQ-23` — Small-Tail Slice Merge Prompt
- **Description**: Prevent tiny leftover second slices when a design splits into `Now` + a small `Next (Slice 2)` bucket that can still fit comfortably in a single `/flow-plan` cycle.
- **Acceptance Criteria**:
  - Before exporting in Step 4, if `Next (Slice 2)` exists with only `<= 2–3` items (or `<= ~3–4` estimated production files) and combining `Now` + `Next` stays within `<= ~15` estimated production files (with no Phase 0 conflict and no user-requested staged rollout), `/flow-discuss-design` prompts via `ask_question`: **`Merge Slice 2 into Slice 1 (Single Slice)`** vs. **`Keep Slice 2 separate`**.
  - If the user selects merge, folds Slice 2 into `Now (Single Slice)` (or `Now (Slice 1 — MVP)` when `Later` remains) and omits the empty `Next (Slice 2)` bucket.
  - Emits no merge prompt when combined scope exceeds `~15` prod files, Phase 0 conflicts, or the user explicitly requested a staged rollout.

### `REQ-24` — Lazy-Loaded Greenfield Design & Structure Guide
- **Description**: Strengthen pure greenfield ideation and Day-0 architecture clarity inside `/flow-discuss-design` via a lazy-loaded `plugins/flow-discuss-design/skills/flow-discuss-design/references/greenfield-guide.md` (`<= ~75` lines), `<= 3` routing lines in `SKILL.md` (keeping `SKILL.md <= ~115` lines), and an optional ~15-line **Greenfield Structure Blueprint** block in `references/spec-template.md` Section 2—with zero always-on rules (`AGENTS.md`) and zero new `<skills>` catalog entries.
- **Acceptance Criteria**:
  - **Trigger**: Loads `references/greenfield-guide.md` **only** when Step 1 detects an empty workspace (Greenfield App Mode) **or** when the user explicitly pitches a brand-new standalone app. Brownfield and spec-revision sessions never read it (`0` extra tokens).
  - **5 Included Mechanics**:
    1. **Open-First Discovery (Single Gentle Check-In, No Nagging)**: Start with open-ended, plain-text Socratic questions (zero `ask_question` option menus) without an automatic Turn-2 cutoff so the user can explore freely until the *why* and core shape are clear (skip open-first only if the user's opening pitch already states the *why* and shape clearly, or if the user asks for structured cards earlier). After **3–4 open turns**, ask **once** whether they are ready to move to structured `ask_question` cards or want to stay open-ended. If they stay open-ended, **do not nag or ask again**—remain in open-ended plain text until the user initiates moving to structured cards or wrapping up.
    2. **Short Mid-Session "Play It Back"**: ~150–200 word playback of each newly settled bucket (separating user decisions from agent *My Call* proposals, ending with *"what's wrong or missing?"*), never re-dumping earlier buckets or the full Board (in Quick Outline, a single compact playback before Approaches/Readiness).
    3. **Dedicated 1-Turn "Approaches" Gate**: Before locking the Board/spec, spend one dedicated turn laying out 2–3 concrete architectural/product approaches with trade-offs and a recommendation (or explaining why only one approach fits).
    4. **Explicit "My Call vs. Your Decision" Attribution + Red Flags Table**: Clearly label agent-chosen defaults as *My Call* (never as user-agreed requirements) and include a compact anti-shortcut Red Flags table.
    5. **Compact Greenfield Structure Blueprint (Spec Section 2 — Deep Spec / Multi-Module Only)**: Optional ~15-line structural block containing a Module/Front-Door boundary table (`Module | Owns | Planned Front Door | Talks To`), State & Trust topology (source of truth, offline/sync, auth boundary), and a 5–8 dir top-level folder skeleton (conceptual structure, never a file-by-file coding plan). Skipped in Quick Outline and trivial single-slice utilities.
  - **Verification**: `Given` a brownfield or spec-revision session, `When` Step 1 runs, `Then` `references/greenfield-guide.md` is not read. `Given` an empty workspace or explicit standalone app pitch, `When` Step 1 routes to Greenfield App Mode, `Then` `references/greenfield-guide.md` is loaded and starts with open-ended plain-text questioning (no automatic Turn-2 cutoff), asks **once** after 3–4 open turns whether to move to structured `ask_question` cards (never nagging again if the user stays open-ended), and applies the remaining 4 mechanics above (omitting Structure Blueprint in Quick Outline or trivial single-slice apps). `references/greenfield-guide.md` is `<= ~75` lines, `SKILL.md` is `<= ~115` lines, and `scripts/validate-suite.ps1 -CheckGlobalParity` passes.

---

## 4. Non-Functional Requirements & Guardrails

- **`NFR-01` — Strict No-Application-Code Boundary**: During a `/flow-discuss-design` session, the agent is strictly prohibited from creating, editing, or deleting application source code, tests, or package configurations. Permitted writes are strictly limited to:
  1. The session's **Requirements Board** artifact
  2. Spec files under `docs/specs/<slug>-requirements.md`
  3. User-approved archiving/pointer notes for imported legacy `.md` docs (`docs/specs/archive/`)
- **`NFR-02` — Self-Contained `/flow-plan` Hand-Off**: Exported specifications must contain enough context (chosen stack, active vertical slices, inline `Key Entities & Rules`, verified domain formulas, API URLs/constraints, non-goals, and acceptance criteria) that `/flow-plan` (or built-in `/plan` as fallback) can execute from the spec in a brand-new session without re-litigating design choices.
- **`NFR-03` — Progressive Context Disclosure**: Keep `skills/flow-discuss-design/SKILL.md` concise by storing detailed Markdown templates (for the live Requirements Board and exported Spec) in `skills/flow-discuss-design/references/` so long design conversations remain responsive and focused.
- **`NFR-04` — Tool & Subagent Routing Accuracy**: Route local codebase exploration to read-only file/codebase tools (noting Antigravity's built-in `research` subagent runs offline) and route outside-world domain, API, cost, and documentation lookups to `search_web` (either directly or via a web-capable subagent for multi-query research).

---

## 5. Decision Rationale Log

| Decision Area | Chosen Approach | Rejected Alternative(s) & Trade-Offs | Rationale |
| :--- | :--- | :--- | :--- |
| **Interview Pacing & Interaction** | 1–4 clickable `ask_question` cards per turn (1 when foundational) + mirrored summary | Plain-text-only walls of 8–9 questions (rejected: high cognitive load and slower replies); plain-text fallback kept for open-ended pitches | Speeds up user decisions while keeping the chat transcript self-contained before and after clicking. |
| **User Expertise Assumption** | Plain-language questions + proactive engineering stewardship | Raw technical questionnaires (rejected: excludes non-programmers from product/UX trade-offs) | Lets any user make informed choices while guaranteeing security, reliability, and stack best practices. |
| **External & Cost Research** | Notify in chat + `ask_question` (*"Research Now vs. Come Back Later"*) | Unannounced web rabbit holes or skipping external verification (rejected: surprises user or leaves pricing/licensing blind spots) | Prevents surprise detours while systematically catching domain math, pricing, and licensing constraints. |
| **Stopping Mechanism** | Agent suggests readiness via `ask_question` when core is covered (`More to discuss` pauses quietly for free text); user decides | Fixed turn limit or forcing extra rounds (rejected: either cuts off complex designs or causes 20-questions fatigue) | Prevents fatigue while keeping stopping control and free-text discussion pauses in the user's hands. |
| **Legacy `.md` Specs** | `ask_question` gates for Reference-Only vs. Import/Audit & post-export archive/banner/leave-untouched | Silently overwriting or deleting old `.md` files (rejected: risks destroying user history) | Upgrades older docs cleanly without blindly locking in outdated notes or deleting originals. |
| **Plugin Naming & Storage** | `flow-discuss-design` (`/flow-discuss-design`) inside `Gemini-Skills` + global plugins | Unprefixed standalone folder outside Git (rejected: cluttered slash menu and no version control) | Groups personal workflow skills under `/flow-*` with version-controlled source and docs. |
| **Pre-Build Sanity & Hard Boundaries** | Context-gated sanity/blast-radius filter (`REQ-19`) + dedicated Section 1 `Hard Boundaries & Confirmation Gates` (`REQ-20`), distinct from UX `Anti-Goals` | Always-on pre-build quiz on brownfield updates (rejected: lecturing friction); folding `Never` ceilings into `Anti-Goals` or `NFR-*` only (rejected: blurs UX quality failures with verifiable side-effect/cost boundaries) | Catches error blast-radius and irreversible side-effects early while keeping Quick Outline and existing-repo updates fast. |
| **Framing Polish vs. 5-Line Outcome** | Adopted scope-triage test, 3-line User Profile & Zero Silent Product Additions (`REQ-21`); parked 5-line Outcome / whole-slice `"Done When"` framing | Adding a separate 5-line Outcome block alongside `Given / When / Then` criteria (rejected: duplicates existing acceptance scenarios & `REQ-18` Completion Signals) | Sharpens MVP focus and Board attribution hygiene with minimal template bloat. |
| **Anti-Over-Slicing, Skip-Spec Off-Ramp & Smart Spec-Target Default** | Single-slice `Now (Single Slice)` default for `<= ~10`-file cohesive work, early off-ramp to `/flow-plan` Light Cycle without writing a spec file, and automatic revision of clearly mapped specs (`REQ-22`) | Always emitting `Now / Next / Later` buckets (rejected: artificially fragments minor changes into tiny high-overhead slices); always requiring a `docs/specs/` file (rejected: creates unnecessary doc churn for straightforward tweaks); asking where to store requirements even when `PROJECT_MAP.md` clearly maps the target spec (rejected: avoidable user-facing prompt overhead) | Keeps design ceremony proportional to change size and eliminates redundant slicing and storage-location prompts without sacrificing traceability for multi-slice features. |
| **Greenfield Design & Structure Depth (`REQ-24`)** | Lazy-loaded `references/greenfield-guide.md` (`<= ~75` lines) inside existing `/flow-discuss-design` with `<= 3` routing lines in `SKILL.md` and optional Section 2 Structure Blueprint | Adding a separate `/flow-brainstorm` or `/flow-architect` plugin (rejected: ~75% overlap with `/flow-discuss-design`, adds always-on `<skills>` catalog token tax, duplicate routing, and plugin/Marketplace maintenance); putting all guidance inline in `SKILL.md` (rejected: inflates every brownfield session) | Captures open-first discovery (single check-in after 3–4 turns, no nagging), bounded Play It Back, 1-turn Approaches gate, My-Call attribution/Red Flags, and Day-0 architecture handoff at zero always-on or brownfield token cost. |

---

## 6. Open Questions / Pending Research
- **Open Questions**: *None.*
- **Unconfirmed Assumptions**:
  - `scripts/export-marketplace-bundle.ps1` automatically bundles additional files under `references/` *(to verify during `/flow-plan` build)*.
- **Pending Research**: *None.*

---

## 7. Revision History

| Date | Version | Summary |
| :--- | :--- | :--- |
| 2026-11-10 | `v1.0` | Initial complete specification synthesized from collaborative design session. |
| 2026-11-18 | `v1.1` | Renamed from `discuss-design` to `flow-discuss-design` (`/flow-discuss-design`) and consolidated into the `Gemini-Skills` repository. |
| 2026-11-26 | `v1.2` | Added interactive clickable `ask_question` interview protocol (1–4 adaptive cards, full chat context + mirrored summary, option hygiene, multi-select, open-ended fallback) and wired `ask_question` across discovery, research, readiness, and legacy archiving gates. |
| 2026-12-03 | `v1.3` | Added `REQ-15`: stack-aware Architectural Guardrails review in Step 3B and Layer 3 `GEMINI.md` override sync reminder in Step 5. |
| 2026-12-04 | `v1.4` | Updated `REQ-11` and workflow diagram to rename readiness option `Keep exploring` to `More to discuss` (with quiet pause waiting for user input) for suite-wide consistency. |
| 2026-12-04 | `v1.5` | Applied Goldfish Mode 1 Must-Fix revisions (`SC-02`, `SC-04`, `SC-10`, `SC-12`): fixed `More to discuss` diagram/resume loop, added `docs/PROJECT_MAP.md` priority in `REQ-03`, clarified 3-layer model in `REQ-15` and prefix immutability in `REQ-14`, defined `/grill-me`, and added rejected alternatives to Section 5. |
| 2026-12-14 | `v1.6` | Added `REQ-16` (Adaptive 2-Pace Mode: Quick Outline vs. Deep Spec), `REQ-17` (Iterative Vertical Slices `Now / Next / Later` with `[ ]`/`[x]` & Given/When/Then + inline `Key Entities & Rules`), `REQ-18` (Active-Slice 10-Category Ambiguity Readiness Scan), and updated `NFR-02` for `/flow-plan` hand-off. |
| 2026-12-15 | `v1.7` | Added `REQ-19` (Context-Gated Pre-Build Sanity & Blast-Radius Filter), `REQ-20` (Dedicated Section 1 `Hard Boundaries & Confirmation Gates` distinct from UX `Anti-Goals`), and `REQ-21` (Scope-triage test, 3-line User Profile, Zero Silent Product Additions); parked 5-line Outcome / whole-slice `"Done When"` framing. |
| 2026-12-17 | `v1.8` | Added `REQ-22` (Single-Slice default for cohesive `<= ~10`-file work, early skip-spec off-ramp to `/flow-plan` Light Cycle, and Smart Spec-Target Default when `PROJECT_MAP.md`/existing specs clearly map the target). |
| 2026-12-17 | `v1.9` | Shipped `REQ-22` in `plugins/flow-discuss-design/` (`SKILL.md`, `references/board-template.md`, `references/spec-template.md`) via `/flow-plan` (commit `86bb158`); verified `validate-suite.ps1 -CheckGlobalParity` and `save-guard.sh`. |
| 2026-12-26 | `v2.0` | Updated `REQ-21` (immutable ID preserved) to tie `> ~5`-item scope triage to file/complexity budget (`> ~10` prod files or genuinely multi-feature/high-complexity work) and added `REQ-23` (Small-Tail Slice Merge Prompt for `Next (Slice 2)` with `<= 2–3` items / `<= ~3–4` prod files fitting `<= ~15` prod files combined). |
| 2026-12-28 | `v2.1` | Added `REQ-24` (Lazy-Loaded Greenfield Design & Structure Guide: `references/greenfield-guide.md` `<= ~75` lines, `<= 3` routing lines in `SKILL.md`, optional Section 2 Greenfield Structure Blueprint, 5 brainstorming/architecture mechanics, zero always-on overhead) and preserved Section 6 Unconfirmed Assumption. |
| 2026-12-28 | `v2.2` | Revised `REQ-24` Mechanic #1 (immutable ID preserved): removed automatic Turn-2 switch to structured cards; stay open-ended with one gentle check-in after 3–4 turns and zero nagging if the user stays open-ended. |

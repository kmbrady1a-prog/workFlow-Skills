# Live Requirements Board Template & Guidelines

Maintain a single user-facing artifact named `requirements-board.md` (or `<slug>-requirements-board.md`) inside the conversation's `<appDataDir>/brain/<conversation-id>/` artifact directory (`UserFacing: true`, `RequestFeedback: false` during ongoing discussion turns).

Patch the Board with targeted `edit_file` edits whenever decisions are made, assumptions are surfaced, or external research is completed/deferred (avoid full `write_file(Overwrite: true)` rewrites after initial creation).

## Template Structure

```markdown
# Requirements Board: <App or Feature Title>

> [!NOTE]
> **Mode**: <Greenfield App | New Feature in Existing Repo | Spec Revision (`docs/specs/...`) | Legacy Doc Import (`<source>`)>
> **Pace**: <Quick Outline (~2–3 turns) | Deep Spec>
> **Status**: In Discovery — *No application code will be modified during `/flow-discuss-design`.*

---

## 1. Problem Framing & Scope
- **Core Problem / Goal**: <Plain-language summary of what we are solving and why>
- **Target Users / Actors** *(3-line User Profile — keep brief on internal/dev tools)*:
  - **Who**: <Real person or small group, roles>
  - **What they already know / use**: <Devices, habits, everyday vocabulary>
  - **What they care about most**: <1–2 outcomes that make this worth using>
- **Parking Lot / Explicit Non-Goals**:
  - <Out-of-scope or deferred v2 item>
- **Anti-Goals** *(What makes this a failure even if it technically works — or `None identified`)*:
  - <Failure condition (e.g. >3s blocking load, dark-pattern upsells, cluttered forms) or `None identified`>
- **Hard Boundaries & Confirmation Gates** *(Testable negative limits & human-in-the-loop triggers — distinct from UX Anti-Goals; surface only relevant triggers or `None beyond universal security defaults`)*:
  - **Never**: <Testable limits across Never touch original data/files, Never send outbound comms automatically, Never store/upload restricted/PII data, Never cost unapproved paid services>
  - **Never without my yes**: <Context-relevant confirmation triggers: destructive deletes, spending money/paid signups, sending messages as user, publishing live, touching passwords/keys/secrets>

---

## 2. Visual Flow / Domain Model *(Include when helpful; also record layout/wireframe choices or ASCII/Mermaid fallbacks here)*
```mermaid
flowchart LR
    A["User Action"] --> B["System Step"] --> C["Outcome"]
```
*(Use only supported Mermaid diagram types: `flowchart`, `sequenceDiagram`, `stateDiagram-v2`, `classDiagram`, `erDiagram`, `xychart-beta`. Quote labels containing parentheses or special characters.)*

---

## 3. Recommended Tech Stack & Engineering Best Practices
- **Platform / Tech Stack Direction**: <Plain-English stack recommendation or existing repo stack summary, explaining *why* it fits>
- **Stewarded Best Practices** *(Proactively supplied)*:
  - **[Best Practice]** <Requirement summary> — *Why: <One-sentence plain-English reason, e.g. security, offline safety, accessibility, data integrity>*

---

## 4. Locked Requirements & Vertical Slices (`Now (Single Slice)` or `Now / Next / Later`)
*(Use `REQ-01` / `NFR-01` for single-spec projects, or `<PREFIX>-REQ-01` when multiple specs exist in `docs/specs/`. Never renumber locked IDs when revising an existing spec. Keep cohesive `<= ~10`-prod-file changes with no Phase 0 and no user-requested staged rollout in **`Now (Single Slice)`**, omitting empty `Next` and `Later` buckets.)*

### Key Entities & Rules *(Compact Inline Constraints)*
| Entity | Fields, Types & Nullability | Max Lengths / Enums | State Rules |
| :--- | :--- | :--- | :--- |
| `<Entity>` | `<field: type (required/nullable)>` | `<max N / enum [...]>` | `<Draft -> Active>` |

### Functional Requirements (`Now (Single Slice)` or `Now` / `Next` / `Later`)
- **`[Now (Single Slice) | Now — Slice 1]` `REQ-01` — <Short Title>**: <Clear description>
  - *Acceptance Criteria*: `<Given / When / Then or verifiable condition(s)>`

### Non-Functional & Quality Requirements
- **`NFR-01` — <Short Title>**: <Clear description + plain-English rationale>

---

## 5. Domain Knowledge, External Data & Cost Notes *(Include when applicable)*
- **Data Sources / APIs Considered**: <Name, URL, free vs. paid pricing, rate limits, licensing/attribution terms>
- **Domain Rules / Calculations**: <Verified formulas, conversions, or regulatory rules with source citations>

---

## 6. Decision Rationale Log
| Topic | Chosen Option | Why Chosen |
| :--- | :--- | :--- |
| <Area> | <Choice> | <Plain-language trade-off rationale> |

---

## 7. Open & Deferred Items *(Still to Resolve or Preserve on Export)*

### Open Questions
- [ ] <Plain-language question waiting to be discussed>

### Unconfirmed Assumptions
- [ ] <Assumption inferred from context or legacy doc, awaiting user confirmation>

### Pending Research *(Deferred by User)*
- [ ] <External domain, API, pricing, or licensing topic parked as "Come back later">
```

## Board Maintenance Rules
1. **Do not re-summarize the full Board in chat** after updating it—briefly note what moved on the Board, give full plain-language context/trade-offs + a concise mirrored summary of your questions in chat, and pair it with 1–4 clickable `ask_question` cards (falling back to plain text only for truly open-ended prompts with no sensible preset options).
2. **Keep language accessible**: Write entries so a non-programmer immediately understands what is locked in and why each engineering best practice is included.
3. **Preserve everything**: Never delete items silently; move deferred features to **Parking Lot / Explicit Non-Goals**, parked lookups to **Pending Research**, and superseded requirements (during revisions) to *Deprecated / Superseded*.
4. **Zero Silent Product Additions**: Place any agent-inferred unstated *product behavior* strictly under **Unconfirmed Assumptions** or **Open Questions** (never silently into locked `REQ-*`); keep proactively supplied engineering practices explicitly tagged as **Stewarded Best Practices** with a 1-line *Why*.
5. **Pre-Build Sanity & Scope Triage (`REQ-19`, `REQ-21`)**:
   - *Greenfield sanity*: check (a) existing solutions, (b) error blast radius, (c) maintenance owner. *Existing-Repo*: skip build-vs-buy/maintenance; ask blast radius only for non-trivial changes (data mutation, payments, auth, outbound comms, calculations—skipping cosmetic tweaks) and turn high blast radius into verification, preview/dry-run, undo, or confirmation `NFR-*` items.
   - *Scope triage*: When `Now` (`Now (Single Slice)` or `Now (Slice 1 — MVP)`) exceeds ~5 distinct items *and* also exceeds single-cycle file/complexity budget (`> ~10` prod files or genuinely multi-feature/high-complexity work—skip triage for tiny multi-item tweaks), offer: *"If Slice 1 did only this, would you still use it next week?"* to move non-essentials to `Next` / `Later`. *(Never invent artificial `Next`/`Later` slices when cohesive work fits 1 `/flow-plan` cycle `<= ~10` prod files. Before export, run the `REQ-23` small-tail check: if `Next (Slice 2)` has `<= 2–3` items or `<= ~3–4` prod files and combined `Now` + `Next` fits `<= ~15` prod files with no Phase 0 / staged-rollout conflict, prompt to merge.)*
6. **Just-in-Time Visual Mockups (Zero `scratch/` Spikes)**: Offer `generative_ui` (Mermaid/ASCII fallback if unavailable/errors) **only** when visual layout/UI hierarchy is the active design decision—never upfront or for backend/API decisions. Remember declines for the session, persist chosen layouts to the Board/spec, and keep `scratch/` code spikes prohibited (route technical feasibility spikes to `/flow-research-resolve`'s `"Try it safely first"` path).
7. **10-Category Ambiguity Readiness Scan (`REQ-18`)**: Before proposing readiness, scan the `Now` slice across Scope, Data Model, UX States, NFRs, Integrations, Edge Cases, Constraints, Terminology, Completion Signals, and Vague Adjectives; surface only high-impact gaps blocking `Now`.

## Skip-Spec Light-Cycle Summary Format (5–8 Lines, `REQ-22`)
When the user selects **`Skip spec file — hand summary straight to /flow-plan (Light Cycle)`**, output this compact chat summary without writing `docs/specs/<slug>-requirements.md`:
```markdown
**Light Cycle Handoff Summary (`<Title>`)**
- **Goal & Target**: <Plain-language goal + affected modules/files (`<= ~10` prod files)>
- **Requirements**: <1–3 concise bulleted behaviors + key acceptance checks>
- **States & Reuse**: <Empty/loading/error handling + Front Doors/UI tokens reused>
- **Hard Boundaries / NFRs**: <Verified `Never` limits or `None beyond universal defaults`; zero Risk Zones / schema / external contracts>
- **Next**: Run `/flow-plan` (Light Cycle) referencing this summary.
```

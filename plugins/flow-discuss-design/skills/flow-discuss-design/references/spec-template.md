# Exported Specification Template & Traceability Rules

Write finalized specifications to `docs/specs/<slug>-requirements.md` inside the active project workspace (automatically creating `docs/specs/` if missing).

*(Quick Outline Mode uses this same structure concisely—capturing core goal, `Now / Next / Later` slices, and compact inline `Key Entities & Rules` while omitting inapplicable deep sections—so `/flow-plan` consumes Quick Outlines and Deep Specs uniformly.)*

---

## Traceability & Revision Rules (`REQ-14`)

1. **ID Format**:
   - **Single-spec project**: `REQ-01`, `REQ-02`, … and `NFR-01`, `NFR-02`, …
   - **Multi-spec project** (when another `*-requirements.md` file already exists in `docs/specs/`): Prefix every ID in the new file with a short 3–5 letter uppercase tag so IDs never collide across files—e.g., `NUTR-REQ-01`, `AUTH-REQ-01`, `SHARE-NFR-01` (assign prefixes from Spec #1 when multiple specs are anticipated upfront; if a second spec is added later to an unprefixed project, keep Spec #1's existing IDs immutable and prefix new specs).
2. **ID Immutability Across Updates**:
   - When revising an existing structured spec, **NEVER renumber** existing IDs.
   - **Added requirements**: Assign the next sequential unused number (scan the whole file, including deprecated items, to find the highest used number).
   - **Removed requirements**: Keep the ID in place and mark it:
     - `- ~~**REQ-04 — <Old Title>**~~ *(Deprecated / Superseded on YYYY-MM-DD — see REQ-12)*`
   - **Modified requirements**: Keep the original ID, update the Acceptance Criteria, and record the change in **Revision History**.
3. **Preserving Unresolved Items (`REQ-12`)**:
   - Never fabricate answers or silently drop unresolved items from the Board. Copy any remaining *Open Questions*, *Unconfirmed Assumptions*, and *Pending Research* items verbatim into Section 7 of the exported spec.
4. **Legacy Markdown Import & Archiving (`REQ-04`)**:
   - **Import & Audit**: Parse candidate `REQ-*`/`NFR-*` onto the Board, cross-check against existing code (flagging *already built* vs. *unbuilt* vs. *doc/code mismatches*), and pull vague/conflicting items into **Open Questions**.
   - **On Export**: Record `"Imported and normalized from <legacy-path>"` in **Revision History**. Never silently delete the original `.md`; ask via `ask_question` to **Move superseded `.md` to `docs/specs/archive/`**, **Add pointer banner to original file** (`> Superseded by docs/specs/<slug>-requirements.md`), or **Leave untouched**.

---

## Export File Template (`docs/specs/<slug>-requirements.md`)

```markdown
# Requirements Specification: <Title>

## 1. Problem Statement, Goals & Non-Goals

### Problem Statement
<Clear, plain-language description of the problem, desired outcome, and concise 3-line User Profile: who the users are, what they already know/use (devices, habits, vocabulary), and what they care about most.>

### Goals
- <Primary outcome 1>
- <Primary outcome 2>

### Explicit Non-Goals / Deferred Scope
- <Out-of-scope or future-phase item preserved from Parking Lot>

### Anti-Goals
- <What makes this a failure even if it technically works, or "None identified">

### Hard Boundaries & Confirmation Gates
- **Never**: <Testable limits across Never touch, Never send, Never store/upload, Never cost — or "None beyond universal security defaults">
- **Never without my yes**: <Context-relevant confirmation gates (destructive deletes, spending money/paid signups, sending messages as user, publishing live, touching secrets) — or "None beyond universal security defaults">

---

## 2. Architecture Context, Recommended Stack & Visual Flows

### Tech Stack & Platform Context
- **Target Platform(s)**: <Web, Mobile, Desktop, CLI, etc.>
- **Stack / Integration Context**: <Recommended best-practice stack (for greenfield) or summary of existing repo architecture and integration touchpoints>
- **Languages & Regions**: <Yes (see NFR-XX) | No — asked once per project>

### Greenfield Structure Blueprint *(Optional — Deep Spec / Multi-Module Greenfield only; omit in Quick Outline or trivial single-slice apps)*
| Module | Owns | Planned Front Door | Talks To |
| :--- | :--- | :--- | :--- |
| `<Module>` | `<Core responsibility>` | `<Planned service/repo/gateway>` | `<Adjacent module or external boundary>` |

- **State & Trust Topology**: Source of truth: `<DB/local store>`; Offline/Sync: `<none | queue/cache>`; Auth boundary: `<client/server/rules>`.
- **Top-Level Folder Skeleton** *(conceptual 5–8 dirs, never a file-by-file coding plan)*: `src/ui/`, `src/domain/`, `src/data/`, `src/services/`, `src/shared/`, `tests/`.

### System / Workflow Diagrams *(Include when applicable)*
```mermaid
flowchart TD
    Start(["Actor Trigger"]) --> Action["Core Process"] --> Result(["Expected State"])
```

---

## 3. Functional Requirements, Key Entities & Vertical Slices

### Key Entities & Rules *(Compact Inline Constraints — omit separate `data-model.md`)*
| Entity | Fields, Types & Nullability | Max Lengths / Enums | State Transition Rules |
| :--- | :--- | :--- | :--- |
| `<Entity>` | `<id: string (req), note: string (nullable)>` | `<note <= 280; status: draft \| active>` | `<draft -> active -> archived>` |

### Iterative Vertical Slices (`Now (Single Slice)` or `Now / Next / Later`)
*(Keep cohesive single-cycle changes `<= ~10` prod files with no Phase 0 and no user-requested staged rollout in **`Now (Single Slice)`**, omitting empty/artificial `Next (Slice 2)` and `Later` buckets. Check small-tail `Next (Slice 2)` buckets (`<= 2–3` items / `<= ~3–4` prod files) for merging into `Now` before export per `REQ-23`. Use `Now (Slice 1 — MVP)` / `Next (Slice 2)` / `Later` when multi-slice rollout applies.)*
- **`Now (Single Slice)`** *(or `Now (Slice 1 — MVP)`)*:
  - [ ] **`REQ-01` — <Requirement Title>**: <What the system must do> *(optional: so that <benefit>)*
    - **Given** <initial state>, **When** <user/system action>, **Then** <verifiable outcome>.
- **`Next (Slice 2)`** *(include only when deferred staged slices exist)*:
  - [ ] **`REQ-02` — <Requirement Title>**: <Lightweight outline until reached>
- **`Later`** *(include only when deferred future scope exists)*:
  - [ ] <Deferred future slice note>

---

## 4. Non-Functional & Engineering Best-Practice Requirements

- **`NFR-01` — <Quality / Security / UX State / Accessibility / Data Integrity Title>**
  - **Description**: <Requirement detail and plain-language engineering rationale>
  - **Acceptance Criteria**:
    - <Verifiable condition>
- *(Include only if Languages & Regions = Yes)* **`NFR-XX` — Localization & Regional Formatting**:
  - **Description**: Keep all user-facing text in one localization source (never inline); format dates, numbers, and currency via the shared formatter Front Door.
  - **Acceptance Criteria**:
    - Zero inline user-facing string literals in UI components; dates/numbers/currency use the shared formatter Front Door.

---

## 5. Domain Knowledge, External Data Sources & References *(Include when applicable)*

- **Chosen / Evaluated Data Sources & APIs**:
  - <Provider / Dataset Name> (<URL>) — <Pricing tier, rate limits, licensing/attribution obligations>
- **Domain Rules & Formulas**:
  - <Verified calculation rules, unit conversions, or compliance constraints + source URLs>

---

## 6. Decision Rationale Log

| Decision Area | Chosen Approach | Rationale |
| :--- | :--- | :--- |
| <Topic> | <Selected Option> | <Why this option was chosen over alternatives> |

---

## 7. Open Questions, Unconfirmed Assumptions & Pending Research

### Open Questions
- <Preserved unresolved questions, or "None">

### Unconfirmed Assumptions
- <Preserved unconfirmed assumptions, or "None">

### Pending Research
- <Deferred external domain, API, cost, or licensing research items, or "None">

---

## 8. Revision History

| Date | Version | Summary |
| :--- | :--- | :--- |
| YYYY-MM-DD | `v1.0` | Initial specification created via `/flow-discuss-design`. |
```

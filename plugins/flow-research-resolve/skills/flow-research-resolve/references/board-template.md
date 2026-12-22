# Live Research & Resolution Board Template (`research-resolution-board.md`)

Maintain a single user-facing artifact named `research-resolution-board.md` (or `<slug>-resolution-board.md`) inside `<appDataDir>/brain/<conversation-id>/` (`UserFacing: true`, `RequestFeedback: false` during ongoing investigation and discussion turns).

Patch the Board with targeted `edit_file` edits whenever code paths are traced, follow-up questions are answered, options are refined, or a solution is locked in (avoid full `write_file(Overwrite: true)` rewrites after initial creation).

---

## Template Structure

```markdown
# Research & Resolution Board: <Feature, Bug, or Workflow Title>

> [!NOTE]
> **Investigation Mode**: <Feature Change / Extension | Bug / Root-Cause Investigation | Workflow / Architecture Untangling>
> **Target Screen(s) / Module(s)**: <e.g., `SCR-003` (`MealDefinitionPage`) + `log_core`>
> **Status**: <Investigating & Exploring Options | Solution Locked — Ready for Wrap-Up> — *100% Read-Only (No application code modified).*

---

## 1. Investigation Goal & Symptom / Change Summary
- **What We Are Investigating**: <Plain-language summary of the question, bug symptom, or desired change>
- **Scope & Non-Goals**: <What we want to solve now vs. what is intentionally out of scope>

---

## 2. How It Works Right Now ("As-Is" Code Reality)

### Visual Execution / State Flow
```mermaid
flowchart TD
    A["Entry Point: <Screen/Trigger>"] --> B["Controller / State: <Notifier/Union>"]
    B --> C["Service / Front Door: <Service>"]
    C --> D["Storage / External: <Repo/DB/API>"]
```
*(Use only supported Mermaid diagram types: `flowchart`, `sequenceDiagram`, `stateDiagram-v2`, `classDiagram`, `erDiagram`. Always quote node labels containing parentheses, colons, or special characters.)*

### Plain-Language "As-Is" Walkthrough
1. **Trigger / Entry**: <Plain-English explanation of how the flow starts> — see [file.ext](file:///absolute/path/to/file.ext#L10-L35).
2. **State & Logic**: <What happens in state/controllers and where data is transformed> — see [file.ext](file:///absolute/path/to/file.ext#L40-L85).
3. **Persistence / External Call**: <How it saves, queries, or calls external APIs> — see [file.ext](file:///absolute/path/to/file.ext#L90-L120).

### Key Code Touchpoints & Shared Front Doors
| Role / Layer | File & Line Range | Current Responsibility | Shared Front Door / `GEMINI.md` Status |
| :--- | :--- | :--- | :--- |
| **UI / Screen (`SCR-xxx`)** | [file.ext](file:///absolute/path#L1-L50) | `<Summary>` | `<Registered / Needs Sync>` |
| **State / Controller** | [file.ext](file:///absolute/path#L1-L50) | `<Summary>` | `<Explicit Union / Implicit Booleans>` |
| **Service / Repository** | [file.ext](file:///absolute/path#L1-L50) | `<Summary>` | `<Shared Front Door / Local Helper>` |

---

## 3. Root Cause / Key Constraints Discovered
- **Primary Finding / Bottleneck**: <Plain-language explanation of why the bug happens or why the current code resists the desired change, with `file:line` citation>
- **Callers & Blast-Radius Check**: <Other screens, background syncs, backups, or sibling apps (e.g., `FitLog`/`BiteLog`/`log_core`) that depend on this code>

---

## 4. Candidate Solution Options

### Option 1 (Recommended): <Short Descriptive Title>
- **Why Recommended**: *<One-sentence plain-English engineering reason — e.g., reuses existing Shared Front Door, keeps blast radius contained, eliminates race condition>*
- **How It Works (Plain English)**: <Clear explanation of what changes and how it works>
- **Blast Radius (Files Touched)**:
  - [file1.ext](file:///absolute/path#L10-L40) — `<What changes>`
  - [file2.ext](file:///absolute/path#L50-L75) — `<What changes>`
- **Pros**: <Benefits>
- **Cons / Trade-Offs**: <Costs or limitations>
- **Regression Risk**: `<Low | Medium | High>` — *What existing behavior to verify: <Specific check>*

### Option 2: <Short Descriptive Title>
- **How It Works (Plain English)**: <Clear explanation>
- **Blast Radius (Files Touched)**: <Files affected>
- **Pros**: <Benefits>
- **Cons / Trade-Offs**: <Costs or limitations>
- **Regression Risk**: `<Low | Medium | High>` — *What existing behavior to verify: <Specific check>*

*(Add Option 3 when a third distinct architectural path exists.)*

---

## 5. Locked Resolution & Foundation Check *(Populated as User Converges)*
- **Chosen Option**: <Pending user selection | Option X — Title>
- **Decision Rationale**: <Why this option was chosen>
- **4-Point Foundation & Reuse Check**:
  1. **Shared Front Doors & UI Consistency**: <Existing `GEMINI.md` / `log_core` / Theme modules reused or registered>
  2. **Screen / Workflow States**: <Explicit states covered: happy path, empty, loading/saving, error>
  3. **Interruptions, Concurrency & Idempotency**: <Back/close mid-flow, double-tap guard, retry/offline safety, background sync>
  4. **Evolution, Backward Compatibility & Security Sync**: <Clean state refactor vs. bolt-on, DB/backup compatibility, `firestore-rules-author` if Firestore, `GEMINI.md` updates; optional 1-line Intentional Prototype Shortcut (`Rule bent | Why | Cleanup trigger` — never Floor Guard or Security)>

---

## 6. Open Questions & Follow-Up Traces
- [ ] <Focused plain-language question for the user, or follow-up code question to trace>
```

---

## Board Maintenance Rules
1. **Do not repeat the full Board in chat**: After creating or updating the Board, point the user to it, provide a full plain-language summary of findings/updates plus a concise mirrored summary of your questions right above the **1–4 clickable `ask_question` cards** (drop to 1 card when a single foundational decision gates downstream choices or needs a follow-up code trace; fall back to plain text only for truly open-ended prompts).
2. **Every code claim must cite a verified `file:line` link**: Never list unverified file names or guess how a method works without reading it first.
3. **Keep language accessible**: Write explanations so a non-programmer or product thinker can follow the cause-and-effect logic effortlessly while still having exact file links ready for `/flow-plan`.

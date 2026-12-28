# Greenfield Design & Structure Guide (`REQ-24`)

> **Lazy-Load Boundary**: Read **only** when Step 1 detects an empty workspace (**Greenfield App Mode**) or when the user explicitly pitches a brand-new standalone app. Brownfield and spec-revision sessions must **never** read this file (`0` extra tokens). Preserves `/flow-discuss-design`'s Design-Only boundary (never write code or file-by-file coding plans).

---

## 1. Open-First Discovery (Single Gentle Check-In, No Nagging)
- Start with **open-ended, plain-text Socratic questions** (zero `ask_question` option menus) with **no automatic Turn-2 cutoff**, so the user can think freely until the *why* and core shape of the app are clear.
- **Skip open-first only if** the user's opening pitch already states the *why* and core shape clearly, or if the user explicitly asks for structured cards earlier.
- **Single Check-In Rule**: After **3–4 open turns**, ask **once** whether they are ready to move to structured `ask_question` cards or want to stay open-ended.
- **Zero Nagging**: If the user chooses to stay open-ended, **do not ask or nudge again**—remain in open-ended plain text until the user initiates moving to structured cards or wrapping up.

---

## 2. Short Mid-Session "Play It Back"
- As each discovery bucket settles, play back **~150–200 words** summarizing **only that newly settled bucket**:
  - Separate **Your Decisions** (explicitly chosen by the user) from **My Call** (agent-proposed engineering/default suggestions).
  - End with: *"What's wrong or missing?"*
- **Never re-dump** earlier settled buckets or the full Requirements Board in chat.
- In **Quick Outline** pace, use a single compact playback right before the Approaches Gate / Readiness Check.

---

## 3. Dedicated 1-Turn "Approaches" Gate
- Before locking the Board/spec (and before Step 4 Readiness), spend **one dedicated turn** comparing **2–3 concrete architectural or product approaches**:
  - State plain-English trade-offs (simplicity, UX, cost, offline/sync, maintenance) and give a clear recommendation.
  - If the problem genuinely has only one sensible approach, say so explicitly and explain *why* alternatives fall short rather than inventing filler options.

---

## 4. Explicit "My Call vs. Your Decision" Attribution & Red Flags
- Label every agent-chosen default or technical proposal as ***My Call*** (never present it as a user-agreed requirement; unconfirmed product inferences still belong in `Unconfirmed Assumptions` / `Open Questions` per `REQ-21`).

| Red Flag | Why It Hurts | Correct Move |
| :--- | :--- | :--- |
| Firing `ask_question` menus on Turn 1 | Steers early ideation before the *why* is clear | Stay in plain-text Socratic discovery first |
| Auto-switching to cards on Turn 2 or re-asking after user stays open | Breaks flow and feels pushy | Ask **once** after 3–4 open turns; never nag again |
| Re-dumping the entire Board during Play It Back | Bloats chat and hides what actually changed | Play back only the newly settled bucket (~150–200 words) |
| Blending agent defaults into locked `REQ-*` | User thinks they agreed to unreviewed assumptions | Tag defaults ***My Call***; park product guesses in `Unconfirmed Assumptions` |
| Writing a file-by-file coding plan in Section 2 | Violates Design-Only boundary and duplicates `/flow-plan` | Keep Section 2 conceptual (modules, boundaries, 5–8 top-level dirs) |

---

## 5. Compact Greenfield Structure Blueprint *(Spec Section 2)*
- **Scope Gate**: Include the optional ~15-line **Greenfield Structure Blueprint** in exported Spec Section 2 (per [spec-template.md](spec-template.md)) **only** for **Deep Spec** multi-module greenfield apps. **Omit** it in Quick Outline and trivial single-slice utilities.
- **Contents (conceptual Day-0 handoff only—never file-by-file tasks)**:
  1. **Module / Front-Door Boundary Table**: `Module | Owns | Planned Front Door | Talks To` (3–6 core modules).
  2. **State & Trust Topology**: 2–3 bullets covering source of truth, offline/sync model, and auth/trust boundary.
  3. **Top-Level Folder Skeleton**: 5–8 conceptual directories (`src/ui/`, `src/domain/`, `src/data/`, etc.).

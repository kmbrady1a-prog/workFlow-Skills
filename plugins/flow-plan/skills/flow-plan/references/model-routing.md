# Dynamic Model & Thinking-Level Routing (`PLAN-REQ-08`)

At the end of a completed `/flow-*` run, evaluate the **actual next step** from your current context (slice scope, file count, Risk Zones, or parallelizability) and emit **one concrete next-chat model + thinking-level recommendation with a 1-line reason**. Never dump this full table into the closing block, and **never switch models mid-chat** (apply recommendations in a fresh chat or at Turn 1 to preserve prompt caching).

## 1. Classify the Next Step (Pick One Tier)

| Tier | When to Pick It |
| :--- | :--- |
| **Light** | `1–2` files, localized `/flow-debug` fix, copy/styling/doc tweak, or Light Cycle with no Risk Zones. |
| **Standard** | `3–10` files, normal `/flow-plan` slice, `/flow-qa`, `/flow-research-resolve`, or routine `/flow-spec-check`. |
| **Deep / Risk Zone** | Auth, security rules, payments, DB schema/migrations, external APIs, `/flow-security-audit`, full `/flow-refactor-audit`, `/flow-spec-check` Mode 1/3, or high-stakes architecture. |
| **Parallel (`4+`)** | `4+` independent slices, modules, or audit/research streams that can run concurrently. |

## 2. Map Tier to Model + Thinking Level

*Check the workspace root instruction file (`GEMINI.md`, `CLAUDE.md`, or `AGENTS.md`) for an optional `Model Lineup:` line first (e.g., `Model Lineup: Claude (Haiku / Sonnet / Opus)` or `Model Lineup: Antigravity Free (Hydrogen)`). If present, map the chosen tier to that lineup instead of the default table below.*

| Tier | Default Antigravity Recommendation (Next Chat / Turn 1) |
| :--- | :--- |
| **Light** | **Gemini 4 Hydrogen** *(or **Gemini 4 Neon (Low)**)* |
| **Standard** | **Gemini 4 Neon (Medium–High)** or **Orchestrator (Neon)** |
| **Deep / Risk Zone** | **Gemini 4 Carbon (High–XHigh)** or **Orchestrator (Carbon)** |
| **Parallel (`4+`)** | **`/swarm`** *(Neon/Carbon coordinator + Hydrogen/Neon workers)* |

*(If the user's harness has no configured lineup or model names, fall back to **Fast / Low**, **Standard / Medium**, **Deep Reasoning / High**, or **Parallel Subagents**.)*

## 3. Closing-Block Format

- **Staying warm** (direct follow-up tweaks in the exact same files): advise staying in this warm chat on the current model (never switch models mid-chat).
- **Fresh chat / Turn 1**: emit **one** concrete pick + 1-line reason, e.g.:
  - *Start a fresh chat referencing `@docs/specs/<slug>-requirements.md` on **Orchestrator (Carbon)** or **Gemini 4 Carbon (High)** — Slice 1 touches auth, external APIs, and persistence (Risk Zone).*
  - *Start a fresh chat on **Gemini 4 Hydrogen** — localized 2-file UI fix with no Risk Zones.*

# Mandatory Plan & Approval Gate (`flow-research-resolve`)

1. **When Required**: Before file edits/mutating commands on non-trivial work (multi-file, new feature, logic/state fix, refactor, migration, `/flow-plan`, `/plan`, `/grill-me`, `/flow-research-resolve`, `/flow-discuss-design`, `/flow-refactor-audit`).
   - **Skip Gate**: Read-only work, rerunning checks, edits inside active skill limits (`/flow-debug` `<= 2` files, `/flow-plan` in-cycle tweaks), or **small & safe** edits (`<= 2` files, no risk zone/Front Door/data/logic/state change). Stop and plan if scope outgrows this.
   - **Risk Zones**: Auth, security rules, payments, schema/migrations, secrets/deploy config, user-data deletion, or outbound comms (see `reliability-loop.md` § Risk zones).
2. **4-Point Check** (Goal, ordered file changes, verification):
   1. *Front Doors & UI*: Reuse `GEMINI.md`/`docs/PROJECT_MAP.md`/theme/shared packages; register new Front Doors.
   2. *States*: Happy, empty, loading/saving, error, explicit unions.
   3. *Concurrency*: Mid-flow back/close, double-tap/race guards, offline/retry, sync.
   4. *Evolution & Security*: Clean refactor vs. flags, DB compat, `firestore-rules-author` for Firestore rules, map sync; optional 1-line **Intentional Prototype Shortcut** (`Rule bent | Why | Cleanup trigger` — never Floor Guard or Security).
3. **Present & Wait (Hard Stop)**:
   - Write `<appDataDir>/brain/<conversation-id>/implementation_plan.md` (`UserFacing: true`, `RequestFeedback: true`) and call `ask_question` (`"Do you approve this implementation plan?"`, `["Approve", "More to discuss"]`, plain-text fallback).
   - **`"More to discuss"`**: Brief plain-chat prompt (no cards, zero edits), wait for reply, then re-present gate, save spec, or cancel.
   - **Read-Only Plan Mode**: If `write_file` is blocked, call `exit_plan_mode` with an **ARTIFACT-ONLY** hand-off to write `implementation_plan.md` + `ask_question` (`["Approve", "More to discuss"]`) and stop.
   - **Never Auto-Execute**: Zero edits or mutating commands before explicit `Approve` in a subsequent turn.

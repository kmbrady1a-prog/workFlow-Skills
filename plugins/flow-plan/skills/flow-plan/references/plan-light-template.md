# Compact Light Cycle Template (`flow-plan`)

Auto-select when `<= ~10` prod files, no Phase 0, no `reliability-loop.md` § Risk zones match, no new DB schema/migration, and no new external/shared boundary contract. Automatically upgrade to **Standard Cycle** (`plan-template.md`) if a Risk Zone, schema/contract, or `> ~10–15` prod files is discovered.

## `implementation_plan.md` (~15–25 Lines)

```markdown
# Light Implementation Plan: <Cycle / Slice Title>

## Goal & Scope
- **Source & Active Scope**: `<docs/specs/<slug>-requirements.md | Prompt (zero-spec)>` — `<Slice N / Batched Slices N–M (REQ-*) | Straightforward change (<= ~10 prod files)>` *(Confirm or trim bundled slices at `Approve`.)*
- **Before Snapshot / Save Guard**: `<First Approve takes hidden before snapshot · Save guard active / offer install | No Git: limited undo + declinable Git setup>`
- **Bucket ① / Live Reminder** *(include only if non-empty)*: `<Top Bucket ① item | unconfirmed ready-* tag ("never confirmed live; say *it's live* if it went out")>`

## Ordered Steps & Files (`<= ~10` prod files; logic/data tests before code)
- [ ] `[TEST]` `<Acceptance test(s) for REQ-* / zero-spec 1–3 checks -> refs/flow/tests-red/<id>>`
- [ ] `[NEW/MODIFY]` `<file path> — <what changes>`

## Verification Commands
- `<Exact build, lint, and unit/integration test commands (+ visual attestation if UI)>`

## Reuse, State & Risk Check
- **Front Doors & States**: Reuses `<PROJECT_MAP.md / GEMINI.md modules & tokens>`; handles `<empty/loading/error states>`.
- **Risk & Hard Boundaries**: Zero Risk Zones, DB schema/migrations, or external boundary contracts (`escalates to Standard Cycle if discovered`); `<Hard Boundaries preserved | N/A>`.
```

## Light Cycle Compact Close-Out
Present the `reliability-loop.md` § Change table (`File | What changed | Risk level`, riskiest highlighted, `"⚠ Test changed after code"` if flagged) plus a 1-line pass summary (expanding into full `Done means...` bullets from `plan-template.md` §3 **only** if a check failed, deviated, or has an active Prototype Shortcut):
```markdown
- **Done means**: All checks green through save guard (`<tests + lint + build + Cheat scan 0 issues>`); `<acceptance tests + UI states verified; map synced/skipped (non-structural); ready to save working checkpoint>`.
```

## Close-Out Gate (3 Options)
Call `ask_question` with:
1. `Update spec & save working checkpoint` *(zero-spec Light Cycle defaults to `Save working checkpoint`, Quick Outline opt-in only; omit save if red/secret changed; without Git use `Update living spec & check off verified slice`)*
2. `Keep tweaking first`
3. `Skip spec update for now` *(or `Skip for now` on zero-spec Light Cycles)*
Add 1-line tip: `*Tip: run /flow-spec-check Mode 2 to verify spec-vs-code drift (or Mode 3 when no spec exists).*`

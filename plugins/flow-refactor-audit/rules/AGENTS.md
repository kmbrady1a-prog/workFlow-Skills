# Architectural Guardrails (`flow-refactor-audit`)

Universal Layer 1 invariants (workspace `GEMINI.md` Layer 3 overrides win). Details load via `model_decision` rules.

1. **Law 1 — One Front Door & Reuse**: Keep UI views strictly to layout and interactions; route APIs, DB queries, OS bridges, domain math, and theme tokens through Shared Front Doors. Check `docs/PROJECT_MAP.md` before adding helpers; extract on 2nd use and register new Front Doors.
2. **Law 2 — Explicit State**: Past a 2-state toggle, model state with exhaustive discriminated unions (`sealed class`, `enum`, TS `status`) instead of booleans or nullable sidecars.
3. **Law 3 — Async Safety**: Guard mutations/sync against double-taps and races (`RequestGuard`, `AbortController`, queues, idempotency). Drive spinners from state, cancel timers/streams/listeners on dispose, and handle every `catch`.
4. **Law 4 — Data & Security Parity**: Enforce auth/ownership server-/DB-side, use appropriate atomicity, guard older records, and delegate `firestore.rules` to `firestore-rules-author`.
5. **Law 5 — Modularity**: Split modules before >400–500 lines; keep edits scoped to functional goals and add characterization tests before splitting fragile logic.

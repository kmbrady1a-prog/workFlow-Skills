# Architectural Guardrails (`flow-refactor-audit`)

Universal Layer 1 invariants (workspace `GEMINI.md` Layer 3 overrides win). Details load via `model_decision` rules.

1. **Law 1 — One Front Door & Reuse**: UI views handle layout/interactions only—no raw APIs, DB queries, OS bridges, inline domain math, or magic tokens. Check `docs/PROJECT_MAP.md` before adding helpers; extract on 2nd use and register new Front Doors.
2. **Law 2 — Explicit State**: Past a 2-state toggle, use discriminated unions (`sealed class`, `enum`, TS `status`) with exhaustive handling—no extra booleans or nullable sidecars.
3. **Law 3 — Async Safety**: Guard mutations/sync against double-taps and races (`RequestGuard`, `AbortController`, queues, idempotency). Drive spinners from state; cancel timers/streams/listeners on dispose; no empty `catch`.
4. **Law 4 — Data & Security Parity**: Enforce auth/ownership server-/DB-side, use appropriate atomicity, guard older records, and delegate `firestore.rules` to `firestore-rules-author`.
5. **Law 5 — Modularity**: Split before >400–500 lines. No style-only rewrites; add characterization tests before splitting fragile logic.

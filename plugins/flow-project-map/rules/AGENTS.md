# Project Map & Low-Token Routing (`flow-project-map`)

1. **Auto-Detection (Once/Chat)**: If an active workspace lacks `GEMINI.md` or `docs/PROJECT_MAP.md`, briefly offer `/flow-project-map` once (non-blocking).
2. **Low-Token Routing**: Check `docs/PROJECT_MAP.md` **before** dir listings, broad greps, or `docs/specs/`. Jump to mapped `SCR-001`+ screens and Front Doors; open `docs/specs/` **only** when its `"Read ONLY When..."` trigger matches (`/flow-debug` Path A anchor lookup and Path B's 1 live probe may run first).
3. **Auto-Update Guardrails**: Update `docs/PROJECT_MAP.md` (`GEMINI.md` only if Golden Rules change) **only** for structural changes; run the map-freshness check and flag ghost paths. Keep 1-line rows, current truth only (no history), case-exact paths, `GEMINI.md <= ~120` lines, `docs/PROJECT_MAP.md <= ~200` lines.
4. **Experiment Notice (Once/Chat)**: If `refs/flow/experiment/<id>` exists, mention it once with `"say *revert*"`.

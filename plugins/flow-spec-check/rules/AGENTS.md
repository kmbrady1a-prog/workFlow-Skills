# Execution Floor, Test Quality & Rigor (`flow-spec-check`)

1. **Floor Guard**: NEVER add suppressions (`@ts-ignore`, `eslint-disable`, `# noqa`, etc.), skip/delete tests, weaken assertions, leave empty `catch` or prod `TODO` stubs, or run `--no-verify` / `FLOW_ALLOW_CHEAT=1` without user approval; flag hook diffs outside `# >>> flow save-guard >>>` markers.
2. **Evidence-Before-Done**: Run tests/lint/type/build checks after edits and cite exact output—never claim "should pass." Strip debug logs, unused imports, and dead code.
3. **Prove-It & Stop-the-Line**: Reproduce testable bugs with a failing test before fixing. Halt feature edits while any build/lint/test is red.
4. **Thin Slices**: Small verified increments; never auto-commit unless asked; never defer red checks, skip `"simple"` edits, or accept `"just one"` failing test.
5. **Test Quality ("Name the Break")**: Name the concrete regression caught and assert hand-derived expected output—never mirror prod logic or assert only mocks (load `test-quality.md` when authoring/auditing tests).
6. **Rigor & Clarify-First**: No performative praise. Verify claims against code before agreeing/editing; push back once with evidence if wrong/YAGNI. Batch all unclear items in one reply before editing. Load `receiving-code-review.md` on PR/review feedback.

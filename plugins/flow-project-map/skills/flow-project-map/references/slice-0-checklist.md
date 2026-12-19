# Slice #0: Stack-Specific How-To Notes (`flow-project-map`)

For the canonical **Slice #0** checklist items (Universal Core and UI-only items—omit UI items for CLI, backend, or library repos), load `plugins/flow-refactor-audit/rules/day-0-greenfield.md`. Completing Slice #0 via `/flow-plan` (which auto-bundles missing items as **Phase 0** inside Cycle 1 on brand-new repos, or via built-in `/plan`) before Feature #1 ensures future AI sessions follow clean patterns instead of prototype shortcuts. See [mechanical-checks.md](mechanical-checks.md) for deterministic map-freshness, boundary-check, and local save-guard (`scripts/save-guard.sh` + `scripts/check-cheat.sh`) installation recipes.

---

## Stack-Specific How-To Notes *(Include Only What Matches the Chosen Stack)*

- **Web / React / TypeScript / Firebase**: Enable `tsc --strict` + ESLint (`no-restricted-imports` + `no-restricted-globals` on UI layers) + Node `check-map.mjs`; keep secrets out of client-bundled `VITE_*` / `REACT_APP_*` vars; guard async fetches with `AbortController`; verify responsive breakpoints & keyboard a11y; wire Firebase Emulator for local auth/Firestore rules testing before touching live projects.
- **Flutter / Dart / Android**: Enable strict `analysis_options.yaml` (`strict-casts`, `strict-inference`, `unawaited_futures`, `cancel_subscriptions`) + Dart boundary & `project_map_test.dart` tests; use Dart 3 `sealed class` / `enum` state unions; keep `android/` release/R8 rules and secure storage configured cleanly.
- **Native Android / Kotlin (Jetpack Compose)**: Enable strict Kotlin compiler warnings, Detekt `ForbiddenImport` + `ProjectMapTest.kt`, Compose stability/state hoisting with `sealed interface` UI states, safe-area/IME insets and lifecycle-aware `StateFlow` collection (`collectAsStateWithLifecycle`), offline Room/DataStore migrations, and release R8/ProGuard rules.
- **Python**: Enable Ruff (`TID251` banned-api) + `pytest` `test_project_map.py` alongside `mypy`/`pyright`.

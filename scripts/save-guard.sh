#!/bin/sh
# Local Save Guard — runs map freshness -> cheat scan -> lint -> type check -> tests (fastest first, fail-fast).
# Set each CMD_* to the project's configured script (leave "" only if no script exists -> N/A).
# Keep build out (runs at close-out/release).

CMD_MAP="powershell -ExecutionPolicy Bypass -File ./scripts/validate-suite.ps1"
CMD_CHEAT="sh scripts/check-cheat.sh --staged"
CMD_LINT='for f in docs/*.js scripts/*.mjs; do node --check "$f" || exit 1; done'
CMD_TYPECHECK=""
CMD_TEST="node scripts/check-deep-dive-parity.mjs --all --full && node scripts/test-deep-dive-parity.mjs && node --test scripts/test-check-cheat.mjs && node --test scripts/test-marketplace-bundle.mjs"

run_step() {
  label="$1"
  cmd="$2"
  if [ -z "$cmd" ]; then
    echo "Save guard: $label -> N/A (not configured)"
    return 0
  fi
  tool="${cmd%% *}"
  if ! command -v "$tool" >/dev/null 2>&1; then
    echo "Save guard BLOCKED: $label failed — '$tool' not found on PATH." >&2
    exit 1
  fi
  echo "Save guard: running $label..."
  if ! sh -c "$cmd"; then
    echo "Save guard BLOCKED: $label failed. Fix before saving." >&2
    exit 1
  fi
}

run_step "map freshness" "$CMD_MAP"
run_step "cheat scan" "$CMD_CHEAT"
run_step "lint" "$CMD_LINT"
run_step "type check" "$CMD_TYPECHECK"
run_step "tests" "$CMD_TEST"
echo "Save guard PASSED."
exit 0

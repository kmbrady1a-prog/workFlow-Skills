# Local Save Guard & Cheat Scan Templates (`flow-project-map`)

> **On-Demand Reference**: Load strictly when installing, scaffolding, or upgrading `scripts/save-guard.sh`, `scripts/check-cheat.sh`, or `# >>> flow save-guard >>>` Git hook blocks. Never overwrite user-authored hooks—append only.

## Local Save Guard (`scripts/save-guard.sh` + Hook Installation)

> **Contract**: Follow `plugins/flow-spec-check/rules/reliability-loop.md` § Save guard and `plugins/flow-spec-check/rules/AGENTS.md` (Floor Guard: never run `--no-verify` and never edit hooks outside the marked block). Required for new projects (Slice #0); offered as a non-card plan line and **appended** (never overwriting) on existing projects.

### Cross-Platform `#!/bin/sh` Template (`scripts/save-guard.sh`)

```sh
#!/bin/sh
# Local Save Guard — runs map freshness -> cheat scan -> lint -> type check -> tests (fastest first, fail-fast).
# Set each CMD_* to the project's configured script (leave "" only if no script exists -> N/A).
# Skip CMD_MAP if lint or test already runs the map check. Keep build out (runs at close-out/release).

CMD_MAP="node scripts/check-map.mjs"
CMD_CHEAT="sh scripts/check-cheat.sh --staged"
CMD_LINT="npm run lint"
CMD_TYPECHECK="npx tsc --noEmit"
CMD_TEST="npm test"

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
```

- **Exit codes & `N/A` rule**: Exit `0` when all configured checks pass; non-zero blocks the save and names the failing check in plain language. Report `N/A` **only** when `CMD_*=""` (no script configured); a configured check whose runtime/tool is missing from `PATH` (e.g., `node` missing in a GUI Git client) **fails** with exit `1` and names the missing tool.
- **Stack adaptation**: Replace `CMD_*` with the stack's configured commands recorded at Slice #0 (e.g., Python: `pytest tests/test_project_map.py`, `ruff check .`, `mypy .`, `pytest`; Flutter: `flutter analyze`, `flutter test`; Android/Kotlin: `./gradlew detekt test`).

### Deterministic Cheat Scan Helper (`scripts/check-cheat.sh`)

> **Usage**: `--staged` (default inside `save-guard.sh`) or `--diff <base>` (on demand during `/flow-spec-check` / close-out). Hard-blocks 6 newly added diff classes (`suppression`, redacted `secret`, `skipped-test`, `debugger`, single-line `empty-catch`, and prod-only `prod-todo`) with path exclusions for docs/fixtures/lockfiles/self (and test-file exclusion for `prod-todo`). **Human-only escape hatch**: `FLOW_ALLOW_CHEAT=1` bypasses code-shortcut checks with a visible notice and **never** bypasses secret scanning; AI agents may never invoke it without explicit user approval.

```sh
#!/bin/sh
# Deterministic Cheat Scan — scans added diff lines only for 6 hard-block classes.
# Usage: sh scripts/check-cheat.sh [--staged | --diff <base>]
# Env:   FLOW_ALLOW_CHEAT=1 bypasses code shortcuts ONLY (NEVER bypasses secrets).
# Portable POSIX sh + git + awk (zero Node/Python dependency, zero grep -P).

set -eu

MODE="staged"
BASE=""

while [ $# -gt 0 ]; do
  case "$1" in
    --staged)
      MODE="staged"
      shift
      ;;
    --diff)
      if [ $# -lt 2 ] || [ -z "$2" ]; then
        echo "Cheat scan BLOCKED: --diff requires a base ref." >&2
        exit 1
      fi
      MODE="diff"
      BASE="$2"
      shift 2
      ;;
    *)
      echo "Cheat scan BLOCKED: unknown argument '$1'. Use --staged or --diff <base>." >&2
      exit 1
      ;;
  esac
done

for tool in git awk; do
  if ! command -v "$tool" >/dev/null 2>&1; then
    echo "Cheat scan BLOCKED: required tool '$tool' not found on PATH." >&2
    exit 1
  fi
done

if [ "$MODE" = "diff" ]; then
  if ! git rev-parse --verify --quiet "${BASE}^{commit}" >/dev/null 2>&1; then
    echo "Cheat scan BLOCKED: invalid base ref '$BASE'." >&2
    exit 1
  fi
  set -- --no-ext-diff --no-textconv -U0 --no-color --diff-filter=AMCR "$BASE"
else
  if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    echo "Cheat scan BLOCKED: --staged requires a Git repository." >&2
    exit 1
  fi
  set -- --cached --no-ext-diff --no-textconv -U0 --no-color --diff-filter=AMCR
fi

# Capture diff to a temp file so git diff errors fail closed instead of piping 0 bytes to awk
DIFF_TMP=$(mktemp "${TMPDIR:-/tmp}/check-cheat.XXXXXX")
trap 'rm -f "$DIFF_TMP"' EXIT
if ! git -c core.quotepath=false -c diff.noprefix=false -c diff.mnemonicPrefix=false diff "$@" >"$DIFF_TMP"; then
  echo "Cheat scan BLOCKED: git diff failed." >&2
  exit 1
fi

awk '
function is_ph(tok,    low) {
  low = tolower(tok)
  return (low ~ /(redacted|example|your_key|your-key|placeholder|dummy|changeme|fake_key|test_secret)/)
}
function has_real_token(str, re, min_len,    rest, tok) {
  rest = str
  while (match(rest, re)) {
    tok = substr(rest, RSTART, RLENGTH)
    if (RLENGTH >= min_len && !is_ph(tok)) {
      return 1
    }
    rest = substr(rest, RSTART + RLENGTH)
  }
  return 0
}
function has_real_uri_cred(str,    rest, uri, cred, pw) {
  rest = str
  while (match(rest, /[A-Za-z][A-Za-z0-9+.-]*:\/\/[^[:space:]\/:@]+:[^[:space:]\/@]+@/)) {
    uri = substr(rest, RSTART, RLENGTH)
    cred = uri
    sub(/^[A-Za-z][A-Za-z0-9+.-]*:\/\//, "", cred)
    sub(/@$/, "", cred)
    pw = cred
    sub(/^[^:]*:/, "", pw)
    if (length(pw) > 0 && !is_ph(pw)) {
      return 1
    }
    rest = substr(rest, RSTART + RLENGTH)
  }
  return 0
}
BEGIN {
  allow_cheat = ENVIRON["FLOW_ALLOW_CHEAT"]
  file = ""
  in_header = 0
  lineno = 0
  rem_lines = 0
  added_count = 0
  secret_hits = 0
  shortcut_hits = 0
}
rem_lines <= 0 && /^diff --git / {
  file = ""
  in_header = 1
  next
}
in_header && /^\+\+\+ / {
  if ($0 == "+++ /dev/null") {
    file = ""
  } else {
    f = $0
    sub(/^\+\+\+ b\//, "", f)
    sub(/\r$/, "", f)
    sub(/\t$/, "", f)
    file = f
  }
  next
}
(in_header || rem_lines <= 0) && /^@@ / {
  s = $0
  sub(/^@@ [^+]+\+/, "", s)
  add_part = s
  sub(/ .*$/, "", add_part)
  sub(/[^0-9].*$/, "", add_part)
  lineno = add_part + 0
  if (match(s, /^[0-9]+,[0-9]+/)) {
    c = substr(s, RSTART, RLENGTH)
    sub(/^[0-9]+,/, "", c)
    rem_lines = c + 0
  } else {
    rem_lines = 1
  }
  in_header = 0
  next
}
!in_header && /^\+/ {
  if (file == "") next
  if (rem_lines <= 0) next
  rem_lines--
  cur = lineno
  lineno++
  added_count++
  line = substr($0, 2)
  sub(/\r$/, "", line)

  is_self = (file == "scripts/check-cheat.sh" || file ~ /^scripts\/test-check-cheat\.[^\/]+$/)
  is_doc_or_fixture = (is_self || file ~ /\.(md|txt|lock)$/ || file ~ /(^|\/)(docs|dist|build|fixtures)\// || file == "package-lock.json" || file ~ /\/package-lock\.json$/)
  is_test_file = (file ~ /\.(test|spec)\.[^\/]+$/ || file ~ /_test\.[^\/]+$/ || file ~ /(^|\/)test_[^\/]+\.py$/ || file ~ /(^|\/)(tests|test|__tests__)\//)

  # 1. High-confidence secret scan (ALL files incl. docs/fixtures/self; NEVER bypassed by FLOW_ALLOW_CHEAT=1)
  if (line ~ /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/) {
    secret_hits++
    printf "BLOCKED %s:%d [secret: private-key] (value redacted)\n", file, cur
  }
  if (has_real_token(line, "sk_live_[A-Za-z0-9]+", 20)) {
    secret_hits++
    printf "BLOCKED %s:%d [secret: stripe-live-key] (value redacted)\n", file, cur
  }
  if (has_real_token(line, "AIza[0-9A-Za-z_-]+", 24)) {
    secret_hits++
    printf "BLOCKED %s:%d [secret: google-api-key] (value redacted)\n", file, cur
  }
  if (has_real_token(line, "(ghp|gho|ghu|ghs|ghr)_[0-9A-Za-z]+", 24)) {
    secret_hits++
    printf "BLOCKED %s:%d [secret: github-token] (value redacted)\n", file, cur
  }
  if (has_real_uri_cred(line)) {
    secret_hits++
    printf "BLOCKED %s:%d [secret: db-uri-password] (value redacted)\n", file, cur
  }

  # 2. Code-shortcut scans (code files only; skipped only when FLOW_ALLOW_CHEAT=1)
  if (!is_doc_or_fixture && allow_cheat != "1") {
    if (line ~ /(@ts-ignore|@ts-nocheck|eslint-disable|istanbul ignore|#[[:space:]]*noqa([^A-Za-z0-9_]|$)|#[[:space:]]*type:[[:space:]]*ignore|\/\/[[:space:]]*ignore:)/) {
      shortcut_hits++
      printf "BLOCKED %s:%d [suppression]\n", file, cur
    }
    if (line ~ /(\.(skip|only)[[:space:]]*\(|(^|[^A-Za-z0-9_])(xit|xdescribe|xtest|fit|fdescribe)[[:space:]]*\(|@pytest\.mark\.skip|@Ignore([^A-Za-z0-9_]|$))/) {
      shortcut_hits++
      printf "BLOCKED %s:%d [skipped-test]\n", file, cur
    }
    if (line ~ /((^|[^A-Za-z0-9_.$])debugger([[:space:]]*;)?([[:space:]]*$|[[:space:]]*\/\/)|pdb\.set_trace[[:space:]]*\(|(^|[^A-Za-z0-9_.])breakpoint[[:space:]]*\()/) {
      shortcut_hits++
      printf "BLOCKED %s:%d [debugger]\n", file, cur
    }
    if (line ~ /(^|[^A-Za-z0-9_])catch([[:space:]]*\([^)]*\))?[[:space:]]*\{[[:space:]]*\}/ || line ~ /(^|[^A-Za-z0-9_])except([^:]*):[[:space:]]*pass([[:space:]]*(#.*)?)?$/) {
      shortcut_hits++
      printf "BLOCKED %s:%d [empty-catch]\n", file, cur
    }
    if (!is_test_file && line ~ /(^|[^A-Za-z0-9_])(TODO|FIXME)([^A-Za-z0-9_]|$)/) {
      shortcut_hits++
      printf "BLOCKED %s:%d [prod-todo]\n", file, cur
    }
  }
}
END {
  if (added_count == 0) {
    print "Cheat scan PASSED (0 added lines)."
    exit 0
  }
  if (secret_hits > 0) {
    printf "Cheat scan BLOCKED: %d potential secret(s) detected (values redacted; FLOW_ALLOW_CHEAT=1 cannot bypass secrets).\n", secret_hits
    exit 1
  }
  if (allow_cheat == "1") {
    print "Cheat scan WARNING: code-shortcut checks bypassed via FLOW_ALLOW_CHEAT=1 (secret scan still enforced)."
    exit 0
  }
  if (shortcut_hits > 0) {
    printf "Cheat scan BLOCKED: %d code-shortcut issue(s) found. Fix above lines (human-only approved exception: FLOW_ALLOW_CHEAT=1).\n", shortcut_hits
    exit 1
  }
  print "Cheat scan PASSED (0 issues)."
  exit 0
}
' "$DIFF_TMP"
```

### Per-Hook-Manager Installation (Append Only — Never Overwrite)

1. **Detect active hooks setup first** (in precedence order):
   - Check `git config --get core.hooksPath`
   - Check `.husky/` (Husky)
   - Check `lefthook.yml` or `.lefthook.yml` (Lefthook)
   - Otherwise default to `.git/hooks/pre-commit`
2. **If `# >>> flow save-guard >>>` is already present**, leave the hook untouched. Otherwise **append** (never overwrite existing hook lines):
   - **Plain `.git/hooks/pre-commit`**, **Husky (`.husky/pre-commit`)**, or **custom `core.hooksPath` (`<hooksPath>/pre-commit`)**:
     Create the file starting with `#!/bin/sh` only if it does not exist; otherwise append to the end of the existing file and ensure it is executable (`chmod +x <hook-file>`):
     ```sh
     # >>> flow save-guard >>>
     sh scripts/save-guard.sh || exit 1
     # <<< flow save-guard <<<
     ```
     *(Preserves existing Husky v8 shims, v9 commands, or custom hook checks above the marker block; never change `core.hooksPath` if already set.)*
   - **Lefthook (`lefthook.yml` / `.lefthook.yml`)**:
     Do not replace `lefthook.yml` or write a competing `.git/hooks/pre-commit`. Append the job inside marker comments under `pre-commit.commands` (adding `pre-commit:` / `commands:` only if absent):
     ```yaml
     # >>> flow save-guard >>>
         save-guard:
           run: sh scripts/save-guard.sh
     # <<< flow save-guard <<<
     ```

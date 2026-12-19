# Mechanical Guardrail Recipes (`flow-project-map`)

> **On-Demand Reference**: Load this file only during `/flow-project-map` Modes 1–3 or when wiring deterministic checks into a project. Never overwrite user-authored linter or CI configs—merge non-destructively (and follow the Plan Approval Gate before modifying existing repo files in Mode 2).

---

## 1. Deterministic `PROJECT_MAP.md` Freshness Check

### Shared Contract (All Stacks)
1. **Size Cap & Segmentation**: Enforce `<= 200` lines per map file. When a large repo outgrows a single table, keep `docs/PROJECT_MAP.md` (`<= 200` lines) as a root router linking domain sub-maps (`docs/maps/<domain>.md`, each `<= 200` lines); traverse all linked sub-maps and fail on orphaned files in `docs/maps/`.
2. **Strict Backtick-Path Grammar & Case-Exact Matching**:
   - Strip fenced code blocks (` ```...``` `) first so illustrative snippets never trigger false positives.
   - Extract backticked tokens containing `/` (or matching an explicit root-file allowlist such as `README.md`, `GEMINI.md`), skipping URLs (`http://`, `https://`) and placeholders/globs (`*`, `<`, `>`, `...`).
   - Strip `#L...` / `:line` anchors, normalize `\` to `/`, verify trailing `/` paths as directories, and verify all file paths **case-exactly** against parent directory listings (so `Src/App.ts` vs. `src/app.ts` fails locally on Windows/macOS before Linux CI).
3. **Smart Omission Config (`watchedDirs` + `ignorePatterns`)**: Keep config inside the check script/test (never HTML comments inside `PROJECT_MAP.md`). Default to broad source roots (`src/`, `lib/`, `app/`, `docs/specs/`) paired with default ignores: `*.test.*`, `*.spec.*`, `*_test.*`, `index.*`, `types.*`, `*.d.ts`, `archive/**`.
4. **Trigger Wiring**: Wire into normal `test` or `lint` commands so agents, humans, and CI run the same check automatically (optional CI/pre-commit snippet below).

### Copy-Ready Map-Check Recipes

#### A. JS / TS (`scripts/check-map.mjs` — zero dependencies, wire into `package.json` `"test"`/`"lint"`)
```js
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ROOT_ALLOWLIST = new Set(['README.md', 'GEMINI.md', 'package.json']);
const WATCHED_DIRS = ['src', 'docs/specs'];
const IGNORE_RE = [/(^|\/)archive\//, /\.(test|spec)\.[^/]+$/, /(^|\/)(index|types)\.[^/]+$/, /\.d\.ts$/];
const MAX_LINES = 200;

function existsCaseExact(rel) {
  const parts = rel.replace(/\/+$/, '').split('/').filter(Boolean);
  let cur = ROOT;
  for (const part of parts) {
    if (!fs.existsSync(cur) || !fs.statSync(cur).isDirectory()) return false;
    if (!fs.readdirSync(cur).includes(part)) return false;
    cur = path.join(cur, part);
  }
  return rel.endsWith('/') ? fs.statSync(cur).isDirectory() : fs.statSync(cur).isFile();
}

const visited = new Set(), mapped = new Set(), errs = [];
const queue = ['docs/PROJECT_MAP.md'];
while (queue.length) {
  const relMap = queue.shift();
  if (visited.has(relMap)) continue;
  visited.add(relMap);
  if (!existsCaseExact(relMap)) { errs.push(`Missing map: ${relMap}`); continue; }
  const raw = fs.readFileSync(path.join(ROOT, relMap), 'utf8');
  if (raw.split(/\r?\n/).length > MAX_LINES) errs.push(`${relMap} exceeds ${MAX_LINES} lines`);
  const cleaned = raw.replace(/```[\s\S]*?```/g, '');
  for (const [, tok] of cleaned.matchAll(/`([^`\r\n]+)`/g)) {
    const clean = tok.trim().replace(/#L\d+.*$/, '').replace(/:\d+$/, '').replaceAll('\\', '/');
    if (!clean || /[*<>]|https?:\/\/|\.\.\./.test(clean)) continue;
    if (!clean.includes('/') && !ROOT_ALLOWLIST.has(clean)) continue;
    mapped.add(clean.replace(/\/+$/, ''));
    if (!existsCaseExact(clean)) errs.push(`Ghost path in ${relMap}: ${clean}`);
    if (/^docs\/maps\/[^/]+\.md$/.test(clean) && !visited.has(clean)) queue.push(clean);
  }
}

const walk = (dir) => !fs.existsSync(dir) ? [] : fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  const full = path.join(dir, e.name);
  return e.isDirectory() ? walk(full) : [path.relative(ROOT, full).replaceAll('\\', '/')];
});
for (const rootDir of WATCHED_DIRS) {
  for (const file of walk(path.join(ROOT, rootDir))) {
    if (!IGNORE_RE.some((r) => r.test(file)) && !mapped.has(file)) errs.push(`Unmapped watched file: ${file}`);
  }
}
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
```

#### B. Python (`tests/test_project_map.py` — runs with `pytest`)
```python
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
WATCHED = ["src", "docs/specs"]
IGNORE = (r"(^|/)archive/", r"(_test|^test_).*\.py$", r"(^|/)(__init__|types)\.py$")
ROOT_OK = {"README.md", "GEMINI.md", "pyproject.toml"}

def exists_exact(rel: str) -> bool:
    parts = [p for p in rel.rstrip("/").split("/") if p]
    cur = ROOT
    for p in parts:
        if not cur.is_dir() or p not in {c.name for c in cur.iterdir()}:
            return False
        cur = cur / p
    return cur.is_dir() if rel.endswith("/") else cur.is_file()

def test_project_map_freshness():
    queue, seen, mapped, errs = ["docs/PROJECT_MAP.md"], set(), set(), []
    while queue:
        m = queue.pop(0)
        if m in seen: continue
        seen.add(m)
        if not exists_exact(m): errs.append(f"Missing map: {m}"); continue
        raw = (ROOT / m).read_text(encoding="utf-8")
        if len(raw.splitlines()) > 200: errs.append(f"{m} > 200 lines")
        body = re.sub(r"```[\s\S]*?```", "", raw)
        for tok in re.findall(r"`([^`\r\n]+)`", body):
            clean = re.sub(r"(#L\d+.*|:\d+)$", "", tok.strip()).replace("\\", "/")
            if not clean or re.search(r"[*<>]|https?://|\.\.\.", clean): continue
            if "/" not in clean and clean not in ROOT_OK: continue
            mapped.add(clean.rstrip("/"))
            if not exists_exact(clean): errs.append(f"Ghost path in {m}: {clean}")
            if re.match(r"^docs/maps/[^/]+\.md$", clean): queue.append(clean)
    for w in WATCHED:
        base = ROOT / w
        if not base.exists(): continue
        for p in base.rglob("*"):
            rel = p.relative_to(ROOT).as_posix()
            if p.is_file() and not any(re.search(rx, rel) for rx in IGNORE) and rel not in mapped:
                errs.append(f"Unmapped watched file: {rel}")
    assert not errs, "\n".join(errs)
```

#### C. Dart / Flutter (`test/project_map_test.dart`) & Kotlin / Android (`ProjectMapTest.kt`)
- Apply the identical `200`-line + non-fenced `/` grammar + case-exact `Directory.listSync()` (`File.listFiles()` on JVM) + broad `lib/` (or `app/src/main/`) minus `*_test.dart` / `Test.kt` / `index.dart` check directly inside `flutter_test` or JUnit so `./gradlew test` / `flutter test` enforces it automatically.

#### D. PowerShell Doc / Skill Repos
- Reuse the pattern in `scripts/validate-suite.ps1` (Section `# 6`) rather than duplicating a separate generic PowerShell script.

#### E. Optional CI / Git Pre-Commit Hook Snippet
```yaml
# .github/workflows/ci.yml (or add to existing test job)
- name: Verify PROJECT_MAP & Front-Door Boundaries
  run: npm run lint && npm test
```
*(Optional `.git/hooks/pre-commit`: run `node scripts/check-map.mjs` or `pytest tests/test_project_map.py` before commit—never require third-party hook managers.)*

---

## 2. Mechanical Front-Door Boundary Enforcement (Imports & Restricted Globals)

> **Scope Honesty**: Linter import/global rules mechanically reject **forbidden module imports** and **restricted global APIs** (`fetch`, `localStorage`). Inline hardcoded theme literals (`#hex`) and duplicated business math remain enforced via `/flow-debug` checks, `/flow-spec-check` Mode 3 Doubt Diff, and `/flow-refactor-audit` Specialist B. If a repo has no supported linter/test runner (e.g., pure Markdown docs), record boundary enforcement as `N/A (no supported linter)`.

### Brownfield Adoption: Scoped Ratchet (Non-Destructive)
- Never break a legacy brownfield build on Day 1 by turning boundary rules on globally across unmigrated screens.
- Instead, keep the boundary rule **`error` for all new/modified files** and isolate pre-existing offenders in an explicit **Scoped Ratchet** allowlist (`overrides` in ESLint, `per-file-ignores` in Ruff, or `detekt-baseline.xml` in Detekt). During reviews/audits, prohibit adding new files to the legacy list and burn down existing entries in Phase 2 refactoring.

### Stack Recipes

#### A. JS / TS (ESLint Built-In — Zero Extra Plugins)
```js
// Merge into eslint.config.js (flat config) or .eslintrc.*
{
  files: ['src/screens/**/*.{ts,tsx,js,jsx}', 'src/pages/**/*.{ts,tsx,js,jsx}'],
  rules: {
    'no-restricted-imports': ['error', {
      patterns: ['firebase/*', '@supabase/*', 'axios', '**/rawDb*'],
    }],
    'no-restricted-globals': ['error',
      { name: 'fetch', message: 'Route HTTP calls through ApiClient Front Door.' },
      { name: 'localStorage', message: 'Route persistence through StorageGateway Front Door.' },
    ],
  },
}
// Exclude tests (*.test.*, *.spec.*) and isolate legacy brownfield files via a dedicated overrides block.
```

#### B. Python (`pyproject.toml` — Ruff Built-In `TID251`)
```toml
[tool.ruff.lint]
extend-select = ["TID251"]

[tool.ruff.lint.flake8-tidy-imports.banned-api]
"httpx".msg = "Route outbound HTTP through src/gateways/http_client.py."
"sqlite3".msg = "Route DB queries through registered Front-Door repositories."

[tool.ruff.lint.per-file-ignores]
"src/gateways/*.py" = ["TID251"]
# Optional brownfield Scoped Ratchet: list legacy UI files here for Phase 2 burn-down.
```

#### C. Kotlin / Android (`detekt.yml` — Detekt Built-In `ForbiddenImport`)
```yaml
style:
  ForbiddenImport:
    active: true
    imports: ['retrofit2.*', 'okhttp3.*', 'com.google.firebase.firestore.*']
    excludes: ['**/data/**', '**/gateway/**', '**/test/**', '**/androidTest/**']
# Brownfield Scoped Ratchet: generate detekt-baseline.xml once and reject baseline growth.
```

#### D. Dart / Flutter & Generic Stacks (~30-Line Architecture Boundary Unit Test)
```dart
import 'dart:io';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('UI screens do not bypass Front Doors with raw SDK imports', () {
    final banned = RegExp(r'''import\s+['"](package:(cloud_firestore|http|sqflite)/|dart:io)''');
    final violations = <String>[];
    for (final f in Directory('lib/screens').listSync(recursive: true).whereType<File>()) {
      if (!f.path.endsWith('.dart')) continue;
      final lines = f.readAsLinesSync();
      for (var i = 0; i < lines.length; i++) {
        final line = lines[i].trimLeft();
        if (line.startsWith('//')) continue;
        if (banned.hasMatch(line)) violations.add('${f.path}:${i + 1}: $line');
      }
    }
    expect(violations, isEmpty, reason: 'Use registered Front Doors in docs/PROJECT_MAP.md');
  });
}
```
*(Update `allowedFrontDoors` / `excludes` whenever registering a new Front Door in `docs/PROJECT_MAP.md`.)*

---

## 3. Local Save Guard (`scripts/save-guard.sh` + Hook Installation)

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
  set -- --cached --no-ext-diff --no-textconv -U0 --no-color --diff-filter=AMCR
fi

# Stream diff into POSIX awk with normalized git diff config (prevents quotepath/prefix bypasses)
git -c core.quotepath=false -c diff.noprefix=false -c diff.mnemonicPrefix=false diff "$@" | awk '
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
'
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

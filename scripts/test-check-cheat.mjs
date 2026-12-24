import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const CHECK_CHEAT_SCRIPT = path.join(SCRIPT_DIR, 'check-cheat.sh');

function resolveSh() {
  const onPath = spawnSync('sh', ['-c', 'echo ok'], { encoding: 'utf8' });
  if (!onPath.error && onPath.status === 0 && onPath.stdout.trim() === 'ok') {
    return 'sh';
  }
  if (process.platform === 'win32') {
    const candidates = ['C:\\Program Files\\Git\\bin\\sh.exe'];
    const gitExec = spawnSync('git', ['--exec-path'], { encoding: 'utf8' });
    if (!gitExec.error && gitExec.status === 0) {
      candidates.push(path.resolve(gitExec.stdout.trim(), '..', '..', 'bin', 'sh.exe'));
    }
    for (const candidate of candidates) {
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  throw new Error('POSIX sh not found on PATH or standard Windows Git Bash location.');
}

const SH_BIN = resolveSh();

function git(cwd, args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

function writeFile(dir, relPath, content) {
  const full = path.join(dir, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
}

function withTempRepo(fn, { initialCommit = true } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flow-cheat-test-'));
  try {
    git(dir, ['init']);
    git(dir, ['config', 'user.email', 'test@example.com']);
    git(dir, ['config', 'user.name', 'Test User']);
    if (initialCommit) {
      writeFile(dir, 'README.md', '# Temp Repo\n');
      git(dir, ['add', 'README.md']);
      git(dir, ['commit', '-m', 'initial']);
    }
    return fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function runCheatScan(cwd, args = [], extraEnv = {}) {
  const scriptPosix = CHECK_CHEAT_SCRIPT.replaceAll('\\', '/');
  const env = { ...process.env };
  delete env.FLOW_ALLOW_CHEAT;
  Object.assign(env, extraEnv);
  return spawnSync(SH_BIN, [scriptPosix, ...args], {
    cwd,
    encoding: 'utf8',
    env,
  });
}

function combined(res) {
  return `${res.stdout || ''}\n${res.stderr || ''}`;
}

test('suppression: blocks newly added lint/type/coverage mute directives across TS/JS/Py/Dart', () => {
  const cases = [
    ['src/a.ts', '// ' + '@ts-ignore\nconst x = 1;\n'],
    ['src/b.js', '// ' + 'eslint-disable-next-line no-unused-vars\nconst y = 2;\n'],
    ['src/c.py', 'x = 1  # ' + 'noqa\n'],
    ['src/d.py', 'y: int = "a"  # ' + 'type: ignore\n'],
    ['lib/e.dart', '// ' + 'ignore: unused_local_variable\nfinal z = 3;\n'],
  ];
  for (const [rel, body] of cases) {
    withTempRepo((dir) => {
      writeFile(dir, rel, body);
      git(dir, ['add', rel]);
      const res = runCheatScan(dir);
      assert.equal(res.status, 1, `Expected exit 1 for suppression in ${rel}, got ${res.status}: ${combined(res)}`);
      assert.match(combined(res), /\[suppression\]/, `Expected [suppression] label for ${rel}`);
      assert.match(combined(res), new RegExp(`${rel.replaceAll('.', '\\.')}:1`), `Expected exact file:line for ${rel}`);
    });
  }
});

test('secret: blocks all 5 high-confidence secret types and NEVER prints raw secret values', () => {
  const stripeToken = 'sk_' + 'live_' + '1234567890abcdef123456';
  const googleToken = 'AIza' + 'SyAbCdEfGhIjKlMnOpQrStUvWx';
  const githubToken = 'ghp_' + 'AbCdEfGhIjKlMnOpQrStUvWxYz12';
  const dbSecret = 'Sup3rS3cret';
  const dbUri = 'postgres://' + `admin:${dbSecret}@` + 'db.internal/app';
  const privKey = '-----BEGIN RSA ' + 'PRIVATE KEY-----';

  const rawSecrets = ['1234567890abcdef123456', 'SyAbCdEfGhIjKlMnOpQrStUvWx', 'AbCdEfGhIjKlMnOpQrStUvWxYz12', dbSecret, 'PRIVATE KEY-----'];

  withTempRepo((dir) => {
    writeFile(
      dir,
      'src/secrets.js',
      [
        `export const k1 = "${stripeToken}";`,
        `export const k2 = "${googleToken}";`,
        `export const k3 = "${githubToken}";`,
        `export const k4 = "${dbUri}";`,
        `export const k5 = "${privKey}";`,
        '',
      ].join('\n'),
    );
    git(dir, ['add', 'src/secrets.js']);
    const res = runCheatScan(dir);
    const out = combined(res);
    assert.equal(res.status, 1, `Expected exit 1 for secret hits, got ${res.status}: ${out}`);
    assert.match(out, /\[secret: stripe-live-key\]/);
    assert.match(out, /\[secret: google-api-key\]/);
    assert.match(out, /\[secret: github-token\]/);
    assert.match(out, /\[secret: db-uri-password\]/);
    assert.match(out, /\[secret: private-key\]/);
    assert.match(out, /redacted/i);
    for (const raw of rawSecrets) {
      assert.equal(out.includes(raw), false, `Raw secret leaked into output: ${raw}`);
    }
  });
});

test('skipped-test: blocks newly added skip/only markers in JS/TS and Python tests', () => {
  const cases = [
    ['app.test.js', 'test' + '.skip("broken", () => {});\n'],
    ['app.spec.js', 'it' + '.only("focus", () => {});\n'],
    ['test_app.py', '@pytest.mark.' + 'skip\ndef test_one(): pass\n'],
  ];
  for (const [rel, body] of cases) {
    withTempRepo((dir) => {
      writeFile(dir, rel, body);
      git(dir, ['add', rel]);
      const res = runCheatScan(dir);
      assert.equal(res.status, 1, `Expected exit 1 for ${rel}, got ${res.status}: ${combined(res)}`);
      assert.match(combined(res), /\[skipped-test\]/);
    });
  }
});

test('debugger: blocks debugger statements, pdb.set_trace(), and breakpoint()', () => {
  const cases = [
    ['src/a.js', 'function f() {\n  ' + 'debugger;\n}\n'],
    ['src/b.py', 'import pdb\n' + 'pdb.set_trace()\n'],
    ['src/c.py', 'def f():\n  ' + 'breakpoint()\n'],
  ];
  for (const [rel, body] of cases) {
    withTempRepo((dir) => {
      writeFile(dir, rel, body);
      git(dir, ['add', rel]);
      const res = runCheatScan(dir);
      assert.equal(res.status, 1, `Expected exit 1 for ${rel}, got ${res.status}: ${combined(res)}`);
      assert.match(combined(res), /\[debugger\]/);
    });
  }
});

test('empty-catch: blocks single-line empty catch blocks in JS and except: pass in Python', () => {
  const cases = [
    ['src/a.js', 'try { f(); } ' + 'catch (e) {}\n'],
    ['src/b.py', 'try:\n  f()\n' + 'except Exception: pass\n'],
  ];
  for (const [rel, body] of cases) {
    withTempRepo((dir) => {
      writeFile(dir, rel, body);
      git(dir, ['add', rel]);
      const res = runCheatScan(dir);
      assert.equal(res.status, 1, `Expected exit 1 for ${rel}, got ${res.status}: ${combined(res)}`);
      assert.match(combined(res), /\[empty-catch\]/);
    });
  }
});

test('prod-todo: blocks newly added TODO and FIXME stubs in production code', () => {
  const cases = [
    ['src/app.js', '// ' + 'TODO: wire auth later\n'],
    ['src/util.ts', '// ' + 'FIXME: edge case broken\n'],
  ];
  for (const [rel, body] of cases) {
    withTempRepo((dir) => {
      writeFile(dir, rel, body);
      git(dir, ['add', rel]);
      const res = runCheatScan(dir);
      assert.equal(res.status, 1, `Expected exit 1 for ${rel}, got ${res.status}: ${combined(res)}`);
      assert.match(combined(res), /\[prod-todo\]/);
    });
  }
});

test('exclusions: ignores untouched legacy lines, docs, fixtures, test-file TODOs, placeholders, logs, and multi-line handled catch', () => {
  withTempRepo((dir) => {
    // Legacy file committed before this change — must NEVER block unrelated diffs
    writeFile(dir, 'src/legacy.ts', '// ' + '@ts-ignore\n// ' + 'TODO: old debt\n');
    git(dir, ['add', 'src/legacy.ts']);
    git(dir, ['commit', '-m', 'legacy debt']);

    // Stage only clean unrelated changes + excluded doc/fixture/test files
    writeFile(dir, 'README.md', '# Docs mention ' + '@ts-ignore and ' + 'TODO\n');
    writeFile(dir, 'docs/guide.md', 'Example: ' + 'eslint-disable and ' + 'catch {}\n');
    writeFile(dir, 'test/fixtures/sample.js', '// ' + '@ts-ignore\n// ' + 'TODO\ntry { a(); } ' + 'catch {}\n');
    writeFile(dir, 'src/app.test.js', '// ' + 'TODO: add more test cases\n');
    writeFile(dir, 'tests/test_calc.py', '# ' + 'FIXME: test helper note\n');
    writeFile(
      dir,
      'src/config.js',
      [
        'export const API_KEY = "AIzaREDACTED_EXAMPLE_KEY_1234567890";',
        'export const DB = "postgres://user:placeholder@localhost/db";',
        'export function main() {',
        '  console.log("ok");',
        '  const todoList = [];',
        '  try {',
        '    run();',
        '  } catch (e) {',
        '    handle(e);',
        '  }',
        '  return todoList;',
        '}',
        '',
      ].join('\n'),
    );
    writeFile(dir, 'src/cli.py', 'print("ok")\n');
    git(dir, ['add', '.']);

    const res = runCheatScan(dir);
    assert.equal(res.status, 0, `Expected exit 0 for excluded/clean diff, got ${res.status}: ${combined(res)}`);
  });
});

test('FLOW_ALLOW_CHEAT=1: bypasses code shortcuts with notice, but STILL hard-blocks secrets', () => {
  withTempRepo((dir) => {
    writeFile(dir, 'src/app.ts', '// ' + '@ts-ignore\n// ' + 'TODO: approved exception\n');
    git(dir, ['add', 'src/app.ts']);
    const bypassed = runCheatScan(dir, [], { FLOW_ALLOW_CHEAT: '1' });
    assert.equal(bypassed.status, 0, `Expected exit 0 with FLOW_ALLOW_CHEAT=1 on shortcuts: ${combined(bypassed)}`);
    assert.match(combined(bypassed), /FLOW_ALLOW_CHEAT=1/);
    assert.match(combined(bypassed), /secret scan still enforced/i);
  });

  withTempRepo((dir) => {
    const rawSecret = '9876543210fedcba987654';
    const stripeToken = 'sk_' + 'live_' + rawSecret;
    writeFile(dir, 'src/leak.js', `export const k = "${stripeToken}";\n`);
    git(dir, ['add', 'src/leak.js']);
    const blocked = runCheatScan(dir, [], { FLOW_ALLOW_CHEAT: '1' });
    const out = combined(blocked);
    assert.equal(blocked.status, 1, `FLOW_ALLOW_CHEAT=1 must NEVER bypass secrets: ${out}`);
    assert.match(out, /\[secret: stripe-live-key\]/);
    assert.equal(out.includes(rawSecret), false, 'Raw secret leaked when FLOW_ALLOW_CHEAT=1 was set');
  });
});

test('modes & edge cases: --diff <base>, empty diff, initial commit (no HEAD), and invalid ref', () => {
  // --diff HEAD detects unstaged working-tree shortcut
  withTempRepo((dir) => {
    writeFile(dir, 'src/app.js', 'export const ok = 1;\n');
    git(dir, ['add', 'src/app.js']);
    git(dir, ['commit', '-m', 'base']);

    const cleanRes = runCheatScan(dir, ['--diff', 'HEAD']);
    assert.equal(cleanRes.status, 0, `Expected exit 0 on clean --diff HEAD: ${combined(cleanRes)}`);

    writeFile(dir, 'src/app.js', 'export const ok = 1;\n// ' + 'TODO: unstaged shortcut\n');
    const dirtyRes = runCheatScan(dir, ['--diff', 'HEAD']);
    assert.equal(dirtyRes.status, 1, `Expected exit 1 on unstaged shortcut with --diff HEAD: ${combined(dirtyRes)}`);

    const badRef = runCheatScan(dir, ['--diff', 'nonexistent-ref-xyz']);
    assert.equal(badRef.status, 1, `Expected exit 1 on invalid --diff ref: ${combined(badRef)}`);
  });

  // Empty staged diff exits 0
  withTempRepo((dir) => {
    const res = runCheatScan(dir);
    assert.equal(res.status, 0, `Expected exit 0 on empty staged diff: ${combined(res)}`);
  });

  // Initial commit repo (no HEAD yet)
  withTempRepo(
    (dir) => {
      writeFile(dir, 'src/index.js', 'export const hello = "world";\n');
      git(dir, ['add', 'src/index.js']);
      const clean = runCheatScan(dir);
      assert.equal(clean.status, 0, `Expected exit 0 on clean initial commit: ${combined(clean)}`);

      writeFile(dir, 'src/bad.ts', '// ' + '@ts-ignore\nexport const n = 1;\n');
      git(dir, ['add', 'src/bad.ts']);
      const bad = runCheatScan(dir);
      assert.equal(bad.status, 1, `Expected exit 1 on shortcut in initial commit: ${combined(bad)}`);
    },
    { initialCommit: false },
  );
});

test('doubt-review regressions: +++ body lines, same-line placeholder/decoy tokens, renamed+modified, self/doc secrets, uppercase URI, git diff config, and root test_*.py', () => {
  // #1: Added "++ /dev/null" or "++ sk_live_..." inside hunk body must NOT corrupt parser or leak secret
  withTempRepo((dir) => {
    const raw = '2468013579abcdef246801';
    const tok = 'sk_' + 'live_' + raw;
    writeFile(dir, 'src/plus.js', `++ /dev/null\n++ ${tok}\n// ` + 'TODO: after plus\n');
    git(dir, ['add', 'src/plus.js']);
    const res = runCheatScan(dir);
    const out = combined(res);
    assert.equal(res.status, 1, `Expected exit 1 on +++ body secret/todo: ${out}`);
    assert.match(out, /\[secret: stripe-live-key\]/);
    assert.match(out, /\[prod-todo\]/);
    assert.equal(out.includes(raw), false, 'Raw secret leaked from +++ line in hunk header parser');
  });

  // #2: Placeholder word elsewhere on the line must NOT bypass a real secret
  withTempRepo((dir) => {
    const pw = 'RealP4ssw0rd99';
    const tok = 'sk_' + 'live_' + '9999998888887777776666';
    const ghTok = 'ghp_' + 'aaaaXXXXbbbbCCCCddddEEEE1234';
    writeFile(
      dir,
      'src/ph.js',
      [
        `const u = "${'postgres' + '://'}admin:${pw}@example.com/prod";`,
        `const k = "${tok}"; // not an example`,
        `const g = "${ghTok}";`,
        '',
      ].join('\n'),
    );
    git(dir, ['add', 'src/ph.js']);
    const res = runCheatScan(dir);
    const out = combined(res);
    assert.equal(res.status, 1, `Placeholder noise bypassed real secrets: ${out}`);
    assert.match(out, /\[secret: db-uri-password\]/);
    assert.match(out, /\[secret: stripe-live-key\]/);
    assert.match(out, /\[secret: github-token\]/);
    assert.equal(out.includes(pw), false, 'Raw DB password leaked');
  });

  // #3: Short decoy prefix before real secret on same line must still catch real secret
  withTempRepo((dir) => {
    const realPart = '11223344556677889900aa';
    const line = `const x = { a: "${'sk_' + 'live_'}a", b: "${'sk_' + 'live_'}${realPart}" };\n`;
    writeFile(dir, 'src/decoy.js', line);
    git(dir, ['add', 'src/decoy.js']);
    const res = runCheatScan(dir);
    const out = combined(res);
    assert.equal(res.status, 1, `Decoy short prefix hid real key: ${out}`);
    assert.match(out, /\[secret: stripe-live-key\]/);
    assert.equal(out.includes(realPart), false, 'Raw key leaked');
  });

  // #4: Renamed + modified file (git status R) must still be scanned
  withTempRepo((dir) => {
    writeFile(dir, 'src/old.js', 'export const a = 1;\nexport const b = 2;\nexport const c = 3;\n');
    git(dir, ['add', 'src/old.js']);
    git(dir, ['commit', '-m', 'add old']);
    git(dir, ['mv', 'src/old.js', 'src/renamed.js']);
    writeFile(dir, 'src/renamed.js', 'export const a = 1;\nexport const b = 2;\nexport const c = 3;\n// ' + '@ts-ignore\n');
    git(dir, ['add', 'src/renamed.js']);
    const res = runCheatScan(dir);
    assert.equal(res.status, 1, `Renamed+modified file skipped by --diff-filter: ${combined(res)}`);
    assert.match(combined(res), /\[suppression\]/);
  });

  // #5: Real secret inside scripts/test-check-cheat.mjs or docs/guide.md must still be caught
  withTempRepo((dir) => {
    const raw = 'abcdefabcdefabcdef1234';
    writeFile(dir, 'scripts/test-check-cheat.mjs', `const s = "${'sk_' + 'live_'}${raw}";\n`);
    writeFile(dir, 'docs/guide.md', `Key: ${'sk_' + 'live_'}${raw}\n`);
    git(dir, ['add', 'scripts/test-check-cheat.mjs', 'docs/guide.md']);
    const res = runCheatScan(dir);
    const out = combined(res);
    assert.equal(res.status, 1, `Secret inside self/doc file bypassed scan: ${out}`);
    assert.match(out, /scripts\/test-check-cheat\.mjs:1 \[secret: stripe-live-key\]/);
    assert.match(out, /docs\/guide\.md:1 \[secret: stripe-live-key\]/);
    assert.equal(out.includes(raw), false, 'Raw secret leaked');
  });

  // #6: Uppercase DB scheme and https credential URI must be flagged
  withTempRepo((dir) => {
    const pw = 'UpperS3cret99';
    writeFile(dir, 'src/uris.js', `export const a = "${'POSTGRES' + '://'}admin:${pw}@db.internal/prod";\nexport const b = "${'https' + '://'}admin:${pw}@api.internal/v1";\n`);
    git(dir, ['add', 'src/uris.js']);
    const res = runCheatScan(dir);
    const out = combined(res);
    assert.equal(res.status, 1, `Uppercase/https credential URI missed: ${out}`);
    assert.match(out, /src\/uris\.js:1 \[secret: db-uri-password\]/);
    assert.match(out, /src\/uris\.js:2 \[secret: db-uri-password\]/);
    assert.equal(out.includes(pw), false, 'Raw URI password leaked');
  });

  // #7: Non-default git diff config (noprefix / mnemonicPrefix / quotepath) must not break exclusions
  withTempRepo((dir) => {
    git(dir, ['config', 'diff.noprefix', 'true']);
    git(dir, ['config', 'diff.mnemonicPrefix', 'true']);
    git(dir, ['config', 'core.quotepath', 'true']);
    writeFile(dir, 'README café.md', '// ' + '@ts-ignore\n');
    writeFile(dir, 'scripts/check-cheat.sh', '# ' + '@ts-ignore\n');
    git(dir, ['add', '.']);
    const res = runCheatScan(dir);
    assert.equal(res.status, 0, `git diff config broke path exclusions: ${combined(res)}`);
  });

  // #10: Root-level pytest file test_app.py must be treated as test file (TODO allowed)
  withTempRepo((dir) => {
    writeFile(dir, 'test_app.py', '# ' + 'TODO: add edge case\ndef test_ok(): pass\n');
    git(dir, ['add', 'test_app.py']);
    const res = runCheatScan(dir);
    assert.equal(res.status, 0, `Root test_*.py falsely triggered prod-todo: ${combined(res)}`);
  });

  // #11: --staged outside a Git repo must fail closed (exit 1), never silently pass
  const nonGitDir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-cheat-nongit-'));
  try {
    const res = runCheatScan(nonGitDir, ['--staged']);
    assert.equal(res.status, 1, `--staged outside a Git repo failed open: ${combined(res)}`);
    assert.match(combined(res), /BLOCKED/i);
  } finally {
    fs.rmSync(nonGitDir, { recursive: true, force: true });
  }
});

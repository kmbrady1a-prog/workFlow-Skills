import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.dirname(SCRIPT_DIR);
const EXPORT_SCRIPT = path.join(SCRIPT_DIR, 'export-marketplace-bundle.ps1');
const VALIDATE_SCRIPT = path.join(SCRIPT_DIR, 'validate-suite.ps1');
const SYNC_SCRIPT = path.join(SCRIPT_DIR, 'sync-plugins.ps1');

const EXPECTED_SKILLS = [
  'flow-debug',
  'flow-discuss-design',
  'flow-plan',
  'flow-project-map',
  'flow-qa',
  'flow-refactor-audit',
  'flow-research-resolve',
  'flow-security-audit',
  'flow-spec-check',
];

const EXPECTED_TOPIC_RULES = [
  'day-0-greenfield.md',
  'receiving-code-review.md',
  'reliability-loop.md',
  'shared-code-buckets.md',
  'storage-data-integrity.md',
  'test-quality.md',
  'ui-screens-and-debug-ids.md',
];

const UPSTREAM_PLUGINS = ['deep-research', 'gemini-frontend-design', 'floorplan'];

function runPs(scriptPath, args = []) {
  return spawnSync(
    'powershell',
    ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', scriptPath, ...args],
    { cwd: REPO_ROOT, encoding: 'utf8' },
  );
}

function withTempDir(prefix, fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  try {
    return fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function listFilesRecursive(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listFilesRecursive(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

function hasUtf8Bom(filePath) {
  const buf = fs.readFileSync(filePath);
  return buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf;
}

function copyDirRecursive(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const dstPath = path.join(dst, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, dstPath);
    } else {
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

test('MKT-REQ-02/03/04/NFR-02..05: valid assembled bundle matches manifest, layout, byte budget, privacy, and portability contracts', () => {
  // Break caught: missing skill/rule, upstream plugin leak, BOM header, broken path rewrite, or personal handle/script leak.
  withTempDir('wf-mkt-valid-', (outDir) => {
    const res = runPs(EXPORT_SCRIPT, ['-OutputPath', outDir, '-SkipAgyValidate']);
    assert.equal(res.status, 0, `export failed:\nSTDOUT:\n${res.stdout}\nSTDERR:\n${res.stderr}`);

    for (const rel of ['plugin.json', 'README.md', 'LICENSE', 'assets/logo.svg', 'assets/flow-suite-cycle.png', 'rules/AGENTS.md']) {
      assert.equal(fs.existsSync(path.join(outDir, rel)), true, `missing root file: ${rel}`);
    }
    const pngMagic = fs.readFileSync(path.join(outDir, 'assets/flow-suite-cycle.png')).subarray(0, 8);
    assert.deepEqual(
      pngMagic,
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      'assets/flow-suite-cycle.png must have valid PNG magic bytes',
    );

    assert.equal(hasUtf8Bom(path.join(outDir, 'plugin.json')), false, 'plugin.json must not have UTF-8 BOM');
    assert.equal(hasUtf8Bom(path.join(outDir, 'rules/AGENTS.md')), false, 'rules/AGENTS.md must not have UTF-8 BOM');
    assert.equal(hasUtf8Bom(path.join(outDir, 'skills/flow-plan/SKILL.md')), false, 'skills/flow-plan/SKILL.md must not have UTF-8 BOM');

    const manifest = JSON.parse(fs.readFileSync(path.join(outDir, 'plugin.json'), 'utf8'));
    assert.equal(manifest.$schema, 'https://antigravity.google/schemas/v1/plugin.json');
    assert.equal(manifest.name, 'workflow-skills');
    assert.equal(manifest.displayName, 'WorkFlow Skills');
    assert.equal(manifest.version, '1.0.0');
    assert.deepEqual(manifest.author, { name: 'JigCrafted', url: 'https://github.com/jigcrafted' });
    assert.equal(manifest.homepage, 'https://github.com/jigcrafted');
    assert.equal(manifest.repository, 'https://github.com/jigcrafted/workflow-skills');
    assert.equal(manifest.logo, 'assets/logo.svg');
    assert.equal(typeof manifest.description, 'string');
    assert.ok(manifest.description.length > 0 && manifest.description.length <= 200);
    assert.ok(Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length === 3);
    for (const p of manifest.suggestedPrompts) {
      assert.equal(typeof p, 'string');
      assert.ok(p.trim().length > 0 && p.length <= 100);
    }

    const skills = fs.readdirSync(path.join(outDir, 'skills')).sort();
    assert.deepEqual(skills, EXPECTED_SKILLS);
    for (const up of UPSTREAM_PLUGINS) {
      assert.equal(skills.includes(up), false, `upstream plugin leaked: ${up}`);
    }
    assert.equal(fs.existsSync(path.join(outDir, 'scripts')), false, 'scripts/ must not be exported');
    assert.equal(fs.existsSync(path.join(outDir, 'docs')), false, 'docs/ must not be exported');

    const ruleFiles = fs.readdirSync(path.join(outDir, 'rules')).sort();
    assert.deepEqual(ruleFiles, ['AGENTS.md', ...EXPECTED_TOPIC_RULES].sort());

    const agentsPath = path.join(outDir, 'rules/AGENTS.md');
    const agentsBytes = fs.statSync(agentsPath).size;
    const agentsText = fs.readFileSync(agentsPath, 'utf8');
    assert.ok(agentsBytes <= 6000, `merged AGENTS.md too large: ${agentsBytes}`);
    assert.equal(agentsText.startsWith('---'), false, 'merged AGENTS.md must not have YAML frontmatter');
    for (const anchor of [
      'Auto-Detection',
      'Low-Token Routing',
      'Law 1',
      'Law 5',
      'When Required',
      'Present & Wait',
      'Floor Guard',
      'Evidence-Before-Done',
    ]) {
      assert.ok(agentsText.includes(anchor), `merged AGENTS.md missing invariant anchor: ${anchor}`);
    }

    const winDriveRe = /(?<![A-Za-z0-9])[A-Za-z]:\\/;
    for (const filePath of listFilesRecursive(outDir)) {
      if (filePath.toLowerCase().endsWith('.png')) continue;
      const content = fs.readFileSync(filePath, 'utf8');
      const rel = path.relative(outDir, filePath).replaceAll('\\', '/');
      assert.equal(/kmbrady1a-prog/i.test(content), false, `personal handle leaked in ${rel}`);
      assert.equal(/sync-plugins\.ps1|validate-suite\.ps1|export-marketplace-bundle\.ps1/.test(content), false, `repo script leaked in ${rel}`);
      assert.equal(/plugins\/flow-/.test(content), false, `legacy cross-plugin path leaked in ${rel}`);
      assert.equal(winDriveRe.test(content), false, `Windows drive path leaked in ${rel}`);
    }
  });
});

test('MKT-REQ-07: idempotent mirror preserves .git/ and prunes stale files', () => {
  // Break caught: re-export wipes .git/ metadata or leaves obsolete files behind in the release repo.
  withTempDir('wf-mkt-mirror-', (outDir) => {
    const first = runPs(EXPORT_SCRIPT, ['-OutputPath', outDir, '-SkipAgyValidate']);
    assert.equal(first.status, 0, first.stderr || first.stdout);

    fs.mkdirSync(path.join(outDir, '.git'), { recursive: true });
    fs.writeFileSync(path.join(outDir, '.git', 'HEAD'), 'ref: refs/heads/main\n', 'utf8');
    fs.writeFileSync(path.join(outDir, 'stale-old.txt'), 'remove me\n', 'utf8');

    const second = runPs(EXPORT_SCRIPT, ['-OutputPath', outDir, '-SkipAgyValidate']);
    assert.equal(second.status, 0, second.stderr || second.stdout);

    assert.equal(fs.readFileSync(path.join(outDir, '.git', 'HEAD'), 'utf8'), 'ref: refs/heads/main\n');
    assert.equal(fs.existsSync(path.join(outDir, 'stale-old.txt')), false, 'stale file was not pruned');
  });
});

test('MKT-REQ-07: failed validation leaves target output directory untouched', () => {
  // Break caught: exporter overwrites or deletes target directory before staging validation passes.
  withTempDir('wf-mkt-broken-src-', (brokenSrc) => {
    withTempDir('wf-mkt-untouched-out-', (outDir) => {
      fs.mkdirSync(path.join(brokenSrc, 'scripts'), { recursive: true });
      fs.copyFileSync(VALIDATE_SCRIPT, path.join(brokenSrc, 'scripts', 'validate-suite.ps1'));
      fs.mkdirSync(path.join(brokenSrc, 'marketplace'), { recursive: true });
      // Intentionally omit marketplace/plugin.json to force failure.
      fs.writeFileSync(path.join(outDir, 'keep-me.txt'), 'untouched\n', 'utf8');

      const res = runPs(EXPORT_SCRIPT, ['-SourceRoot', brokenSrc, '-OutputPath', outDir, '-SkipAgyValidate']);
      assert.notEqual(res.status, 0, 'broken export must fail');
      assert.equal(fs.existsSync(path.join(outDir, 'keep-me.txt')), true, 'target file was deleted on failed export');
      assert.equal(fs.readFileSync(path.join(outDir, 'keep-me.txt'), 'utf8'), 'untouched\n');
    });
  });
});

test('MKT-REQ-05: validate-suite.ps1 -MarketplaceBundlePath rejects privacy, path, upstream, broken-link, and byte-cap drift', () => {
  // Break caught: validator silently passes defective Marketplace bundles.
  withTempDir('wf-mkt-base-', (baseDir) => {
    const exported = runPs(EXPORT_SCRIPT, ['-OutputPath', baseDir, '-SkipAgyValidate']);
    assert.equal(exported.status, 0, exported.stderr || exported.stdout);

    const cases = [
      {
        name: 'personal handle leak',
        mutate: (dir) => fs.appendFileSync(path.join(dir, 'skills/flow-plan/SKILL.md'), '\nhttps://github.com/kmbrady1a-prog\n'),
      },
      {
        name: 'legacy cross-plugin path',
        mutate: (dir) => fs.appendFileSync(path.join(dir, 'skills/flow-plan/SKILL.md'), '\nSee plugins/flow-spec-check/rules/reliability-loop.md\n'),
      },
      {
        name: 'upstream plugin directory',
        mutate: (dir) => {
          const upDir = path.join(dir, 'skills/deep-research');
          fs.mkdirSync(upDir, { recursive: true });
          fs.writeFileSync(path.join(upDir, 'SKILL.md'), '---\nname: deep-research\ndescription: Use when testing (/deep-research)\n---\n');
        },
      },
      {
        name: 'broken relative link',
        mutate: (dir) => fs.appendFileSync(path.join(dir, 'skills/flow-plan/SKILL.md'), '\n[missing](../../rules/missing.md)\n'),
      },
      {
        name: 'merged AGENTS.md exceeds 6000 bytes',
        mutate: (dir) => fs.appendFileSync(path.join(dir, 'rules/AGENTS.md'), `\n${'x'.repeat(2000)}\n`),
      },
    ];

    for (const tc of cases) {
      withTempDir('wf-mkt-neg-', (copyDir) => {
        copyDirRecursive(baseDir, copyDir);
        tc.mutate(copyDir);
        const res = runPs(VALIDATE_SCRIPT, ['-MarketplaceBundlePath', copyDir]);
        assert.equal(res.status, 1, `expected validator exit 1 for "${tc.name}", got ${res.status}:\n${res.stdout}\n${res.stderr}`);
      });
    }
  });
});

test('MKT-REQ-05/NFR-06: sync-plugins.ps1 -RemoveLegacyFlowPlugins rejects PullFromGlobal and supports PushToGlobal -WhatIf safely', () => {
  // Break caught: destructive legacy cleanup runs during PullFromGlobal or mutates global plugins under -WhatIf.
  const pullRes = runPs(SYNC_SCRIPT, ['-Direction', 'PullFromGlobal', '-RemoveLegacyFlowPlugins']);
  assert.notEqual(pullRes.status, 0, 'PullFromGlobal with -RemoveLegacyFlowPlugins must fail');
  const pullOutput = `${pullRes.stdout}\n${pullRes.stderr}`;
  assert.match(pullOutput, /PushToGlobal/i, 'error must state PushToGlobal requirement');

  const whatIfRes = runPs(SYNC_SCRIPT, ['-Direction', 'PushToGlobal', '-WhatIf', '-RemoveLegacyFlowPlugins']);
  assert.equal(whatIfRes.status, 0, `PushToGlobal -WhatIf failed:\n${whatIfRes.stdout}\n${whatIfRes.stderr}`);
  assert.match(whatIfRes.stdout, /What if:/i, 'expected -WhatIf preview output');
});

test('INST-REQ-05: sync-plugins.ps1 -Uninstall rejects PullFromGlobal, previews with -WhatIf, and PushToGlobal defaults to 9 flow-* plugins only', () => {
  // Break caught: uninstall runs during PullFromGlobal, mutates disk under -WhatIf, or PushToGlobal syncs removed/third-party plugins.
  const pullUninstall = runPs(SYNC_SCRIPT, ['-Direction', 'PullFromGlobal', '-Uninstall']);
  assert.notEqual(pullUninstall.status, 0, 'PullFromGlobal with -Uninstall must fail');
  const pullOutput = `${pullUninstall.stdout}\n${pullUninstall.stderr}`;
  assert.match(pullOutput, /PushToGlobal/i, 'error must mention PushToGlobal requirement');

  const whatIfUninstall = runPs(SYNC_SCRIPT, ['-Uninstall', '-WhatIf']);
  assert.equal(whatIfUninstall.status, 0, `-Uninstall -WhatIf failed:\n${whatIfUninstall.stdout}\n${whatIfUninstall.stderr}`);
  assert.match(whatIfUninstall.stdout, /Uninstall|What if:/i, 'expected -Uninstall -WhatIf preview output');

  const pushWhatIf = runPs(SYNC_SCRIPT, ['-Direction', 'PushToGlobal', '-WhatIf']);
  assert.equal(pushWhatIf.status, 0, `PushToGlobal -WhatIf failed:\n${pushWhatIf.stdout}\n${pushWhatIf.stderr}`);
  for (const up of UPSTREAM_PLUGINS) {
    assert.equal(pushWhatIf.stdout.includes(up), false, `PushToGlobal -WhatIf must not target third-party plugin: ${up}`);
  }
  assert.match(pushWhatIf.stdout, /flow-project-map/, 'expected PushToGlobal to target flow-* plugins');
  assert.match(pushWhatIf.stdout, /always-on/i, 'expected PushToGlobal to disclose always-on rules');
});

test('INST-REQ-07: repo plugins/ contains strictly the 9 flow-* plugins and zero removed upstream plugins', () => {
  // Break caught: removed third-party upstream plugins remain or reappear under plugins/.
  const pluginsDir = path.join(REPO_ROOT, 'plugins');
  const dirs = fs.readdirSync(pluginsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  assert.deepEqual(dirs, EXPECTED_SKILLS, `expected strictly 9 flow-* plugins in plugins/, got: ${dirs.join(', ')}`);
  for (const up of UPSTREAM_PLUGINS) {
    assert.equal(dirs.includes(up), false, `removed upstream plugin still present: ${up}`);
  }
});

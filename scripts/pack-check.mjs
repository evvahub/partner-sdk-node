#!/usr/bin/env node
/**
 * Release-readiness check WITHOUT publishing: build, `npm pack`, install the tarball into a throw-away clean
 * project, and prove that
 *   · `import` (ESM) and `require` (CJS) both load the package and expose the public API;
 *   · the tarball contains only dist/, README, CHANGELOG, LICENSE, NOTICE, contract-manifest.json and package.json (no src,
 *     tests, keys, .env) — the manifest ships with the package (SDK-SPEC addendum 2026-12-01);
 *   · `scripts/smoke.mjs --offline` runs from the clean project.
 * Nothing is uploaded anywhere. Requires network access only if npm insists on registry metadata.
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
const fail = (message) => {
  console.error(`PACK-CHECK FAIL: ${message}`);
  process.exit(1);
};

run('npm', ['run', 'build'], root);
const packed = JSON.parse(run('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', tmpdir()], root))[0];
const tarball = join(tmpdir(), packed.filename);
const files = packed.files.map((f) => f.path).sort();

const allowed = /^(dist\/(esm|cjs)\/.+\.(js|d\.ts)|dist\/(esm|cjs)\/package\.json|README\.md|CHANGELOG\.md|LICENSE|NOTICE|SECURITY\.md|contract-manifest\.json|package\.json)$/;
const unexpected = files.filter((f) => !allowed.test(f));
if (unexpected.length > 0) fail(`unexpected files in the tarball: ${unexpected.join(', ')}`);
for (const required of ['dist/esm/index.js', 'dist/esm/index.d.ts', 'dist/cjs/index.js', 'dist/cjs/index.d.ts', 'dist/cjs/package.json', 'README.md', 'LICENSE', 'NOTICE', 'contract-manifest.json']) {
  if (!files.includes(required)) fail(`missing ${required}`);
}
console.log(`tarball ${packed.filename}: ${files.length} files, ${packed.size} bytes`);

const project = mkdtempSync(join(tmpdir(), 'evva-sdk-clean-'));
try {
  writeFileSync(join(project, 'package.json'), JSON.stringify({ name: 'clean-consumer', private: true, type: 'module' }));
  run('npm', ['install', '--no-audit', '--no-fund', '--no-package-lock', tarball], project);

  const names = ['EvvaPartnerClient', 'ClientCredentialsTokenProvider', 'FeedConsumer', 'RealtimeClient', 'EventStream', 'verifyWebhook', 'FileCheckpointStore', 'FileDedupStore', 'AuthError', 'ApprovalRequiredError', 'RateLimitedError', 'MarketplaceResource', 'AiResource', 'wsPackageWebSocketFactory', 'messageStatusWord', 'contract'];
  writeFileSync(
    join(project, 'esm.mjs'),
    `import * as sdk from '@evvahub/partner-sdk';\nconst missing = ${JSON.stringify(names)}.filter((n) => !(n in sdk));\nif (missing.length) { console.error('esm missing', missing); process.exit(1); }\nconsole.log('esm ok', sdk.SDK_USER_AGENT);\n`
  );
  writeFileSync(
    join(project, 'cjs.cjs'),
    `const sdk = require('@evvahub/partner-sdk');\nconst missing = ${JSON.stringify(names)}.filter((n) => !(n in sdk));\nif (missing.length) { console.error('cjs missing', missing); process.exit(1); }\nconst { verifyWebhook, signWebhook } = sdk;\nconst secret = 'whsec_' + Buffer.alloc(32, 1).toString('base64');\nconst ts = Math.floor(Date.now() / 1000);\nverifyWebhook({ secret, headers: { 'webhook-id': 'm', 'webhook-timestamp': String(ts), 'webhook-signature': signWebhook({ secret, id: 'm', timestamp: ts, body: '{}' }) }, body: '{}' });\nconsole.log('cjs ok', sdk.SDK_USER_AGENT);\n`
  );
  process.stdout.write(run('node', ['esm.mjs'], project));
  process.stdout.write(run('node', ['cjs.cjs'], project));
  copyFileSync(join(root, 'scripts', 'smoke.mjs'), join(project, 'smoke.mjs'));
  process.stdout.write(run('node', ['smoke.mjs', '--offline'], project));
  console.log('PACK-CHECK OK');
} finally {
  rmSync(project, { recursive: true, force: true });
  rmSync(tarball, { force: true });
}

// The package root is `"type": "module"`, so Node would read the CommonJS build in dist/cjs as ESM.
// A nested package.json scopes that directory back to CommonJS. The ESM tree gets an explicit marker too,
// so the two builds never depend on what the root declares.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const write = (dir, type) =>
  writeFileSync(fileURLToPath(new URL(`../dist/${dir}/package.json`, import.meta.url)), `${JSON.stringify({ type }, null, 2)}\n`);

write('cjs', 'commonjs');
write('esm', 'module');

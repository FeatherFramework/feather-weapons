// Discover current contracts recursively; archived fixtures are never test roots.
import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const excluded = new Set(['archive', 'support', 'models']);
function discover(folder) {
  return readdirSync(folder, { withFileTypes: true }).flatMap(entry => {
    if (entry.isDirectory()) return excluded.has(entry.name) ? [] : discover(join(folder, entry.name));
    return entry.isFile() && entry.name.endsWith('.test.mjs') ? [join(folder, entry.name)] : [];
  });
}
const files = discover(dirname(fileURLToPath(import.meta.url))).sort();
if (!files.length) throw new Error('No current JavaScript contracts found');
const result = spawnSync(process.execPath, ['--test', ...files], { stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;

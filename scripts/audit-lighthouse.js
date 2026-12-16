import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createServer } from 'node:net';

const target = new URL(process.argv[2] || 'http://127.0.0.1:3000/');
if (!['http:', 'https:'].includes(target.protocol)) {
  throw new Error('Supply an HTTP or HTTPS URL to audit.');
}
const outputDir = fileURLToPath(new URL('../test-results/lighthouse/', import.meta.url));
mkdirSync(outputDir, { recursive: true });
const env = { ...process.env };
// Edge may omit Chrome's dynamic-port log line. Select a free port explicitly.
const probe = createServer();
await new Promise((resolve, reject) => {
  probe.once('error', reject);
  probe.listen(0, '127.0.0.1', resolve);
});
const port = probe.address().port;
await new Promise((resolve, reject) => probe.close(error => error ? reject(error) : resolve()));
if (!env.CHROME_PATH && process.platform === 'win32') {
  env.CHROME_PATH = [
    join(env['PROGRAMFILES(X86)'] || 'C:/Program Files (x86)', 'Microsoft/Edge/Application/msedge.exe'),
    join(env.PROGRAMFILES || 'C:/Program Files', 'Microsoft/Edge/Application/msedge.exe'),
    join(env.PROGRAMFILES || 'C:/Program Files', 'Google/Chrome/Application/chrome.exe'),
  ].find(existsSync);
}
const result = spawnSync(process.execPath, [
  fileURLToPath(new URL('../node_modules/lighthouse/cli/index.js', import.meta.url)),
  target.href,
  `--port=${port}`,
  '--chrome-flags=--headless',
  '--output=html',
  '--output=json',
  `--output-path=${join(outputDir, 'latest')}`,
  '--no-enable-error-reporting',
], { env, stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;

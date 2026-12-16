import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('../', import.meta.url));
const compiler = 'node_modules/@tailwindcss/cli/dist/index.mjs';
const commands = [
  [compiler, '-i', 'assets/styles/public.css', '-o', 'public/styles.css', '--watch=always', '--minify'],
  [compiler, '-i', 'assets/styles/admin.css', '-o', 'public/admin.css', '--watch=always', '--minify'],
  ['--watch', 'server.js'],
];
const children = commands.map(args => spawn(process.execPath, args, { cwd, stdio: 'inherit' }));
let stopping = false;
function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of children) if (!child.killed) child.kill('SIGTERM');
}
for (const child of children) {
  child.on('error', error => { console.error(error.message); stop(1); });
  child.on('exit', code => { if (!stopping) stop(code ?? 1); });
}
process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());

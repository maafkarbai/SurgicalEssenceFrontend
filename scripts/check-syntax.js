import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const transpiler = new Bun.Transpiler({ loader: 'js' });
function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? files(path) : path.endsWith('.js') ? [path] : [];
  });
}
const paths = ['server.js', ...['src', 'public', 'scripts', 'api', '.storybook', 'stories'].flatMap(files)];
for (const path of paths) {
  try { transpiler.transformSync(readFileSync(path, 'utf8')); }
  catch (error) { console.error(`Syntax check failed: ${path}`); throw error; }
}
console.log(`Syntax checks passed for ${paths.length} JavaScript files.`);

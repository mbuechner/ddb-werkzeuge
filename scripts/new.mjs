import fs from 'node:fs/promises';
import path from 'node:path';
import { root } from './resources.mjs';

const [name, ...extra] = process.argv.slice(2);
if (!name || extra.length || !/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(name)) {
  throw new Error('Aufruf: npm run new -- mein-vortrag (Name ohne Endung, Leerzeichen oder Pfad)');
}
const target = path.join(root, 'presentations', `${name}.md`);
await fs.mkdir(path.dirname(target), { recursive: true });
await fs.writeFile(target, await fs.readFile(path.join(root, 'examples/start/start.md')), { flag: 'wx' });
console.log(`Angelegt: presentations/${name}.md\nExport: npm run build -- presentations/${name}.md`);

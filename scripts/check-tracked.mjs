import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { root, readPresentation } from './resources.mjs';
import { examples, themeNames, media, reportFiles } from './catalog.mjs';

const required = [
  ...themeNames.flatMap(name => [`marp/${name}.css`, `powerpoint/${name}.potx`]),
  ...examples.flatMap(e => [e.source, e.source.replace(/\.md$/, '.pdf'), e.source.replace(/\.md$/, '.pptx'), path.posix.dirname(e.source) + '/preview.jpg']),
  ...media.map(name => 'examples/assets/' + name),
  ...reportFiles.map(name => 'examples/wochenbericht/' + name),
  'marp/theme.json', 'src/catalog.json', 'docs/images/markenvarianten.jpg', 'docs/images/fakten.jpg',
  'downloads/ddb-marp-template.zip', 'downloads/ddb-praesentationen-plugin.zip', 'downloads/ddb-praesentationen-marketplace.zip',
  '.agents/plugins/marketplace.json', 'plugins/ddb-praesentationen/plugin.json',
];
execFileSync('git', ['ls-files', '--error-unmatch', '--', ...required], { cwd: root, windowsHide: true, stdio: ['ignore', 'ignore', 'inherit'] });
const gitOptions = { cwd: root, windowsHide: true, encoding: 'utf8' };
const records = execFileSync('git', ['ls-files', '--stage', '-z'], gitOptions).split('\0').filter(Boolean);
const excluded = /(?:^|\/)(?:references|\.cache|archive|output|presentations|node_modules|__pycache__|\.ssh|\.aws)(?:\/|$)|(?:^|\/)(?:\.env(?:\..*)?|\.npmrc|id_rsa|id_ed25519|~\$[^/]*|Thumbs\.db|\.DS_Store)$|\.(?:py[cod]|pem|key|p8|p12|pfx|log)$/i;
for (const record of records) {
  const filename = record.slice(record.indexOf('\t') + 1);
  if (excluded.test(filename)) throw new Error(`Privater oder generierter Pfad im Git-Index: ${filename}`);
  if (!/^100(?:644|755) [a-f0-9]+ 0\t/.test(record)) {
    throw new Error(`Für die Veröffentlichung werden reguläre Dateien erwartet: ${filename}`);
  }
}
for (const source of [...examples.map(e => e.source), 'examples/wochenbericht/folien.md']) {
  await readPresentation(path.join(root, source));
}

// Nur Dateinamen lesen. Ein Fund darf den Schlüssel selbst nie ins CI-Protokoll schreiben.
const credentialPatterns = [
  '-----BEGIN ([A-Z0-9]+ )*PRIVATE KEY-----',
  'gh[pousr]_[A-Za-z0-9]{36,}', 'github_pat_[A-Za-z0-9_]{40,}',
  'AKIA[A-Z0-9]{16}', 'ASIA[A-Z0-9]{16}', 'sk-(proj-|svcacct-)?[A-Za-z0-9_-]{32,}',
];
try {
  const hits = execFileSync('git', ['grep', '--cached', '-IlzE', ...credentialPatterns.flatMap(p => ['-e', p]), '--'], gitOptions);
  if (hits) throw new Error(`Mögliches Zugangsmittel im Git-Index. Betroffene Dateien: ${hits.split('\0').filter(Boolean).join(', ')}`);
} catch (error) {
  if (error.status !== 1) throw error;
}
console.log(`${required.length} freigegebene Dateien vorhanden, ${records.length} Indexeinträge geprüft.`);

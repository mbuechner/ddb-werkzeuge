import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { root } from '../scripts/resources.mjs';

test('Startseite und Anleitungen verlinken vorhandene Dateien und Überschriften', async () => {
  const files = ['README.md', ...(await fs.readdir(path.join(root, 'docs'))).filter(name => name.endsWith('.md')).map(name => `docs/${name}`)];
  const slug = heading => heading.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, '').replace(/ /g, '-');
  for (const file of files) {
    const markdown = (await fs.readFile(path.join(root, file), 'utf8')).replace(/```[\s\S]*?```/g, '');
    for (const [, href] of markdown.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(?:https?:|mailto:)/.test(href)) continue;
      const [link, anchor] = href.split('#');
      const target = link ? path.resolve(root, path.dirname(file), decodeURIComponent(link)) : path.join(root, file);
      assert.ok((await fs.stat(target).catch(() => null)), `${file} → ${href}`);
      if (anchor && target.endsWith('.md')) {
        const text = await fs.readFile(target, 'utf8');
        const headings = [...text.matchAll(/^#{1,6}\s+(.+)$/gm)].map(([, heading]) => slug(heading.trim()));
        assert.ok(headings.includes(decodeURIComponent(anchor)), `${file} → Überschrift ${href}`);
      }
    }
  }
});

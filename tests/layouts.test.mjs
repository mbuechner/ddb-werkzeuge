import test from 'node:test';
import assert from 'node:assert/strict';
import { ddbLayouts, layoutKey } from '../scripts/pptx-layouts.mjs';

test('Positiv- und Negativpaare werden eindeutig zu nativen Layouts zugeordnet', () => {
  assert.equal(ddbLayouts.length, 38);
  for (const key of ['titel', 'abschnitt', 'statement', 'schluss']) {
    for (const variant of ['positiv', 'negativ']) {
      const name = `${key}-${variant}`;
      assert.equal(layoutKey({ classes: `${variant} ${key}`, hasPhoto: false }), name);
      const layout = ddbLayouts.find(l => l.key === name);
      assert.equal(layout.dark, variant === 'negativ');
      assert.ok(layout.slots.every(s => s.x + s.w <= 1216 && s.y + s.h <= 652));
      if (variant === 'negativ') assert.ok(layout.slots.every(s => !s.color), 'Keine dunklen Textvorgaben auf negativem Grund.');
    }
  }
  assert.equal(layoutKey({ classes: 'titel positiv', hasPhoto: true }), 'titel-bild');
});

test('Arbeitslayouts nutzen die Fläche ohne Titel, Bildnachweis oder Logo zu überlagern', () => {
  const basic = ddbLayouts.slice(0, 10);
  assert.equal(new Set(ddbLayouts.map(layout => layout.key)).size, ddbLayouts.length);
  for (const layout of [...basic, ...ddbLayouts.filter(layout => ['fakten', 'demo'].includes(layout.key))]) {
    assert.equal(layoutKey({ classes: layout.key, hasPhoto: !!layout.photo }), layout.key);
    for (const slot of layout.slots) {
      assert.ok(slot.x >= 64 && slot.x + slot.w <= 1216, `${layout.key}: Seitenrand`);
      assert.ok(slot.y >= 140 && slot.y + slot.h <= 654, `${layout.key}: Logo/Fußzeile`);
      assert.ok(slot.w > 0 && slot.h > 0);
      for (const other of layout.slots.filter(other => other !== slot)) {
        const overlapX = Math.min(slot.x + slot.w, other.x + other.w) - Math.max(slot.x, other.x);
        const overlapY = Math.min(slot.y + slot.h, other.y + other.h) - Math.max(slot.y, other.y);
        assert.ok(overlapX <= 0 || overlapY <= 0, `${layout.key}: ${slot.name} überlappt ${other.name}`);
      }
    }
  }
  const text = basic.find(layout => layout.key === 'text').slots[1];
  assert.ok(text.w * text.h >= 1080 * 360 * 1.2, 'Mindestens 20 Prozent mehr Textfläche als zuvor.');
  for (const key of ['text-bild', 'bild-text-basis', 'bild-gross']) {
    const photo = basic.find(layout => layout.key === key).slots.find(slot => slot.type === 'pic');
    assert.ok(photo.w >= 560 && photo.h >= 366);
  }
});

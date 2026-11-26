import { textBodyXml } from './pptx-text.mjs';

// Executed in the same browser as the text reader, after CSS layout.
export function readTables() {
  const color = value => {
    const n = value.match(/rgba?\(([^)]+)\)/)?.[1].split(/[ ,/]+/).map(Number);
    return n && (n[3] ?? 1) > 0 ? n.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase() : null;
  };
  return [...document.querySelectorAll('section')].map(section => {
    const origin = section.getBoundingClientRect();
    return [...section.querySelectorAll('table')].map(table => {
      const rect = table.getBoundingClientRect();
      const rows = [...table.rows].map(row => ({ h: row.getBoundingClientRect().height,
        cells: [...row.cells].map(cell => {
          if (cell.colSpan !== 1 || cell.rowSpan !== 1) throw new Error('PowerPoint-Tabellen: verbundene HTML-Zellen bitte vor dem Export in normale Zellen aufteilen.');
          const css = getComputedStyle(cell), r = cell.getBoundingClientRect();
          let background;
          for (let el = cell; el && el !== section.parentElement; el = el.parentElement) {
            background = color(getComputedStyle(el).backgroundColor);
            if (background) break;
          }
          return { x: r.x - origin.x, y: r.y - origin.y, w: r.width, h: r.height,
            background: background || 'FFFFFF', align: css.verticalAlign,
            textAlign: css.textAlign === 'center' ? 'ctr' : css.textAlign === 'right' ? 'r' : 'l',
            lineHeight: parseFloat(css.lineHeight) || parseFloat(css.fontSize) * 1.2,
            base: { fontSize: parseFloat(css.fontSize), weight: parseInt(css.fontWeight), color: color(css.color),
              italic: css.fontStyle === 'italic', spacing: parseFloat(css.letterSpacing) || 0 },
            padding: ['Top', 'Right', 'Bottom', 'Left'].map(side => parseFloat(css[`padding${side}`])),
            borders: ['Left', 'Right', 'Top', 'Bottom'].map(side => ({ color: color(css[`border${side}Color`]),
              width: css[`border${side}Style`] === 'none' ? 0 : parseFloat(css[`border${side}Width`]) })) };
        }) }));
      const columns = rows[0]?.cells.map(cell => cell.w) || [];
      if (!columns.length || rows.some(row => row.cells.length !== columns.length)) throw new Error('PowerPoint-Tabellen benötigen gleich viele Zellen pro Zeile.');
      return { x: rect.x - origin.x, y: rect.y - origin.y, w: rect.width, h: rect.height, columns, rows };
    });
  });
}

const emu = value => Math.round(value * 9525);
const fill = color => `<a:solidFill><a:srgbClr val="${color}"/></a:solidFill>`;

export function tableXml(table, linkId) {
  const rows = table.rows.map(row => `<a:tr h="${emu(row.h)}">${row.cells.map(cell => {
    const [top, right, bottom, left] = cell.padding;
    const x = cell.x + left, w = cell.w - left - right;
    // Empty cells retain their font and paragraph defaults for later typing.
    const block = cell.text || { paragraphs: [{ x, w, firstIndent: 0, align: cell.textAlign,
      lineHeight: cell.lineHeight, spaceAfter: 0, base: cell.base, runs: [] }] };
    const body = textBodyXml({ ...block, x, w, nowrap: false }, linkId).replace(/p:txBody/g, 'a:txBody');
    // Cell margins belong to tcPr; bodyPr insets remain zero. Top anchoring
    // gives the same editable paragraph flow as in normal PowerPoint tables.
    const borders = cell.borders.map((border, i) => `<a:ln${['L', 'R', 'T', 'B'][i]} w="${emu(border.width)}">${border.width && border.color ? fill(border.color) : '<a:noFill/>'}<a:prstDash val="solid"/></a:ln${['L', 'R', 'T', 'B'][i]}>`).join('');
    const anchor = cell.align === 'middle' ? 'ctr' : cell.align === 'bottom' ? 'b' : 't';
    return `<a:tc>${body}<a:tcPr marL="${emu(left)}" marR="${emu(right)}" marT="${emu(top)}" marB="${emu(bottom)}" anchor="${anchor}">${borders}${fill(cell.background)}</a:tcPr></a:tc>`;
  }).join('')}</a:tr>`).join('');
  return `<a:tbl><a:tblPr firstRow="1" bandRow="0"><a:tableStyleId>{5C22544A-7EE6-4342-B048-85BDC9FD1C3A}</a:tableStyleId></a:tblPr><a:tblGrid>${table.columns.map(w => `<a:gridCol w="${emu(w)}"/>`).join('')}</a:tblGrid>${rows}</a:tbl>`;
}

// The browser supplies semantic paragraphs and inline runs, never visual lines
// as separate shapes. This function is self-contained for page.evaluate().
export function readTextBlocks() {
  const color = value => {
    const parts = value.match(/rgba?\(([^)]+)\)/)?.[1].split(/[ ,/]+/).map(Number);
    return parts ? parts.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase() : '000000';
  };
  const styleOf = el => {
    const css = getComputedStyle(el);
    return { fontSize: parseFloat(css.fontSize), weight: parseInt(css.fontWeight), italic: css.fontStyle === 'italic',
      spacing: parseFloat(css.letterSpacing) || 0, color: color(css.color), underline: css.textDecorationLine.includes('underline'),
      strike: css.textDecorationLine.includes('line-through'), link: el.closest('a')?.getAttribute('href') };
  };
  const blocks = new Set(['block', 'flow-root', 'list-item', 'table-cell', 'flex', 'grid']);
  return [...document.querySelectorAll('section')].map(section => {
    const origin = section.getBoundingClientRect(), paragraphs = [], usedBullets = new Set();
    const contentBox = el => {
      const r = el.getBoundingClientRect(), c = getComputedStyle(el);
      const left = parseFloat(c.paddingLeft) + parseFloat(c.borderLeftWidth);
      const right = parseFloat(c.paddingRight) + parseFloat(c.borderRightWidth);
      return { x: r.x - origin.x + left, w: r.width - left - right };
    };
    const ownerOf = el => {
      if (el.closest('td,th')) return el.closest('td,th');
      let owner = el;
      for (let current = el; current !== section; current = current.parentElement) {
        const css = getComputedStyle(current), parent = current.parentElement;
        if (/^(H1|H2|TD|TH|HEADER|FOOTER)$/.test(current.tagName) || current.classList.contains('quelle')
          || css.position === 'absolute' || (current.tagName === 'H3' && parent === section)) return current;
        owner = current;
        if (parent === section || ['grid', 'flex'].includes(getComputedStyle(parent).display) && parent !== section) return current;
        // Decorated agenda/overview entries are separate cards, not one list.
        if (current.tagName === 'LI' && parseFloat(css.borderTopWidth) > 0) return current;
      }
      return owner;
    };
    function visit(el) {
      const css = getComputedStyle(el), r = el.getBoundingClientRect();
      if (css.display === 'none' || css.visibility === 'hidden' || !r.width || !r.height || /^(IMG|SVG)$/.test(el.tagName)) return;
      let runs = [], glyphs = [];
      function flush() {
        let atStart = true;
        for (const run of runs) {
          if (run.br) atStart = true;
          else { if (atStart) run.text = run.text.trimStart(); if (run.text) atStart = false; }
        }
        while (runs.length && !runs[0].br && !runs[0].text.trim()) runs.shift();
        while (runs.length && !runs.at(-1).br && !runs.at(-1).text.trim()) runs.pop();
        if (runs[0] && !runs[0].br) runs[0].text = runs[0].text.trimStart();
        if (runs.at(-1) && !runs.at(-1).br) runs.at(-1).text = runs.at(-1).text.trimEnd();
        if (!runs.some(run => run.text?.trim()) || !glyphs.length) { runs = []; glyphs = []; return; }
        const box = contentBox(el), base = styleOf(el);
        const firstY = Math.min(...glyphs.map(g => g.y)), lastY = Math.max(...glyphs.map(g => g.y));
        const largestFont = Math.max(...runs.map(run => run.fontSize));
        const lineHeight = Math.max(parseFloat(css.lineHeight) || base.fontSize * 1.2,
          largestFont > base.fontSize * 1.25 ? largestFont * 1.2 : 0);
        const li = el.closest('li'), listCss = li && getComputedStyle(li);
        let bullet;
        if (li && listCss.listStyleType !== 'none' && !usedBullets.has(li)) {
          usedBullets.add(li);
          const list = li.parentElement, type = listCss.listStyleType;
          const level = Math.max(0, [...(function* () { for (let p = list; p !== section; p = p.parentElement) yield p; })()].filter(p => /^(UL|OL)$/.test(p.tagName)).length - 1);
          const number = [...list.children].indexOf(li) + Number(list.getAttribute('start') || 1);
          bullet = { level: Math.min(8, level), number: li === list.firstElementChild ? number : undefined, color: color(getComputedStyle(li, '::marker').color),
            type: list.tagName === 'OL' ? ({ 'lower-alpha': 'alphaLcPeriod', 'lower-roman': 'romanLcPeriod' }[type] || 'arabicPeriod') : undefined,
            char: type === 'circle' ? '◦' : type.includes('–') ? '–' : '•' };
        }
        const owner = ownerOf(el);
        paragraphs.push({ owner, element: el, ...box, y: firstY, bottom: Math.max(...glyphs.map(g => g.y + g.h)),
          firstIndent: css.textAlign === 'center' || css.textAlign === 'right' ? 0 : Math.max(0, glyphs[0].x - box.x),
          lineCount: Math.round((lastY - firstY) / lineHeight) + 1, lineHeight,
          align: css.textAlign === 'center' ? 'ctr' : css.textAlign === 'right' ? 'r' : 'l', base, runs, bullet });
        runs = []; glyphs = [];
      }
      function inline(node) {
        if (node.nodeType === Node.TEXT_NODE) {
          const parent = node.parentElement, c = getComputedStyle(parent);
          const value = /pre/.test(c.whiteSpace) ? node.data : node.data.replace(/\s+/g, ' ');
          if (!value) return;
          runs.push({ text: value, ...styleOf(parent) });
          const range = document.createRange();
          // Ignore collapsed whitespace in the geometry, retain it in the run.
          for (let i = 0; i < node.length; i++) {
            if (/\s/.test(node.data[i])) continue;
            range.setStart(node, i); range.setEnd(node, i + 1);
            const b = range.getBoundingClientRect();
            if (b.width && b.height) glyphs.push({ x: b.x - origin.x, y: b.y - origin.y, h: b.height });
          }
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          const c = getComputedStyle(node);
          if (c.display === 'none' || c.visibility === 'hidden' || /^(IMG|SVG)$/.test(node.tagName)) return;
          if (node.tagName === 'BR') runs.push({ br: true, ...styleOf(node.parentElement) });
          else if (blocks.has(c.display) || c.position === 'absolute') { flush(); visit(node); }
          else for (const child of node.childNodes) inline(child);
        }
      }
      for (const node of el.childNodes) inline(node);
      flush();
    }
    visit(section);
    const groups = [];
    for (const paragraph of paragraphs) {
      let group = groups.find(group => group.owner === paragraph.owner);
      if (!group) { group = { owner: paragraph.owner, paragraphs: [] }; groups.push(group); }
      group.paragraphs.push(paragraph);
    }
    // Adjacent prose paragraphs in the same column form one editable text box.
    for (let i = groups.length - 1; i > 0; i--) {
      const previous = groups[i - 1], current = groups[i], a = previous.owner, b = current.owner;
      const p = previous.paragraphs.at(-1), q = current.paragraphs[0];
      if (a.tagName === 'P' && b.tagName === 'P' && a.parentElement === b.parentElement
        && a.nextElementSibling === b && !a.querySelector('img') && !b.querySelector('img')
        && Math.abs(p.x - q.x) < 2 && Math.abs(p.w - q.w) < 2 && p.base.fontSize === q.base.fontSize) {
        previous.paragraphs.push(...current.paragraphs); groups.splice(i, 1);
      }
    }
    const result = groups.map(group => {
      const ps = group.paragraphs, owner = group.owner;
      let x = Math.min(...ps.map(p => p.x)), right = Math.max(...ps.map(p => p.x + p.w));
      if (ps.some(p => p.bullet)) x = Math.min(x, owner.getBoundingClientRect().x - origin.x);
      const y = Math.min(...ps.map(p => p.y)), bottom = Math.max(...ps.map(p => p.bottom));
      const maxFont = Math.max(...ps.flatMap(p => p.runs.filter(r => !r.br).map(r => r.fontSize)));
      const nowrap = owner.matches('header,footer,[data-ddb-pseudo]');
      if (nowrap) right += Math.max(12, maxFont * .45 - Math.min(...ps.flatMap(p => p.runs.map(r => r.spacing))) * owner.textContent.length);
      const extraHeight = Math.min(24, maxFont * .7, Math.max(0, 710 - bottom));
      return { x, y, w: right - x, h: bottom - y + Math.max(4, extraHeight), nowrap,
        flow: /^(P|UL|OL)$/.test(owner.tagName) && owner.parentElement === section
          || owner.tagName === 'DIV' && !!owner.querySelector('p,ul,ol') && !owner.classList.contains('quelle'),
        tableCell: owner.matches('td,th') ? { table: [...section.querySelectorAll('table')].indexOf(owner.closest('table')), row: owner.parentElement.rowIndex, cell: owner.cellIndex } : undefined,
        label: owner.matches('h1,h2,h3') ? 'Überschrift' : owner.classList.contains('quelle') ? 'Nachweis' : 'Textblock',
        paragraphs: ps.map((p, i) => {
          const next = ps[i + 1];
          return { ...Object.fromEntries(Object.entries(p).filter(([key]) => !['owner', 'element'].includes(key))),
            spaceAfter: next ? Math.max(0, next.y - p.y - p.lineCount * p.lineHeight) : 0 };
        }) };
    });
    // Reserve available space for later editing, protecting captions/footer.
    for (const block of result) {
      if (block.flow) {
        const below = result.filter(other => other !== block && other.y > block.y + 8
          && other.x < block.x + block.w - 2 && other.x + other.w > block.x + 2);
        const end = Math.min(652, ...below.map(other => other.y - 16));
        block.h = Math.max(block.h, end - block.y);
      }
      delete block.flow;
    }
    return result;
  });
}

const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);
const emu = px => Math.round(px * 9525);
const pts = px => Math.round(px * 75);
function properties(run, linkId, tag = 'a:rPr') {
  const face = run.weight === 500 ? 'Inter Medium' : run.weight === 600 ? 'Inter SemiBold' : 'Inter';
  let link = '';
  if (run.link) link = `<a:hlinkClick r:id="${linkId(run.link)}"><a:extLst><a:ext uri="{A12FA001-AC4F-418D-AE19-62706E023703}"><ahyp:hlinkClr xmlns:ahyp="http://schemas.microsoft.com/office/drawing/2018/hyperlinkcolor" val="tx"/></a:ext></a:extLst></a:hlinkClick>`;
  return `<${tag} lang="de-DE" sz="${pts(run.fontSize)}" b="${run.weight >= 700 ? 1 : 0}" i="${run.italic ? 1 : 0}" u="${run.underline ? 'sng' : 'none'}" strike="${run.strike ? 'sngStrike' : 'noStrike'}" spc="${pts(run.spacing)}" kern="0">` +
    `<a:solidFill><a:srgbClr val="${run.color}"/></a:solidFill><a:latin typeface="${face}"/><a:ea typeface="${face}"/><a:cs typeface="${face}"/>${link}</${tag}>`;
}

export function textBodyXml(block, linkId) {
  const paragraphs = block.paragraphs.map(p => {
    const indent = p.x - block.x, right = Math.max(0, block.x + block.w - p.x - p.w), b = p.bullet;
    let bullets = '<a:buNone/>';
    if (b) bullets = `<a:buClr><a:srgbClr val="${b.color}"/></a:buClr><a:buSzPct val="100000"/><a:buFont typeface="Inter SemiBold"/>` +
      (b.type ? `<a:buAutoNum type="${b.type}"${b.number !== undefined ? ` startAt="${b.number}"` : ''}/>` : `<a:buChar char="${esc(b.char)}"/>`);
    const pPr = `<a:pPr marL="${emu(indent)}" marR="${block.nowrap ? 0 : emu(right)}" lvl="${b?.level || 0}" indent="${b ? -emu(Math.min(indent, p.base.fontSize * 1.15)) : emu(p.firstIndent)}" algn="${p.align}" fontAlgn="base">` +
      `<a:lnSpc><a:spcPts val="${pts(p.lineHeight)}"/></a:lnSpc><a:spcBef><a:spcPts val="0"/></a:spcBef><a:spcAft><a:spcPts val="${pts(p.spaceAfter)}"/></a:spcAft>` +
      bullets + properties(p.base, linkId, 'a:defRPr') + '</a:pPr>';
    const runs = p.runs.map(run => run.br ? `<a:br>${properties(run, linkId)}</a:br>` : `<a:r>${properties(run, linkId)}<a:t xml:space="preserve">${esc(run.text)}</a:t></a:r>`).join('');
    return `<a:p>${pPr}${runs}${properties(p.runs.at(-1) || p.base, linkId, 'a:endParaRPr')}</a:p>`;
  }).join('');
  return `<p:txBody><a:bodyPr wrap="${block.nowrap ? 'none' : 'square'}" lIns="0" tIns="0" rIns="0" bIns="0" anchor="t"><a:normAutofit/></a:bodyPr><a:lstStyle/>${paragraphs}</p:txBody>`;
}

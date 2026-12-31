/* OpenSpecs: reads the text of a PDF in the visitor's browser with PDF.js (vendor/, loaded only when someone chooses a PDF).
   paras(pages) is plain code, tested in tools/openspecs.test.mjs: it turns lines into clauses and drops running headers and footers. */
((root, make) => { if (typeof module === 'object' && module.exports) module.exports = make(); else root.OBSpecPdf = make(); })(typeof self === 'object' ? self : this, () => {
  'use strict';
  const HERE = typeof document === 'object' && document.currentScript ? document.currentScript.src : '', MAX_PAGES = 400;
  const START = /^(?:(?:PART|SECTION)\s+\d|\d{1,2}\.\d{1,2}\b|[A-Z]\.\s|\(?[a-z]\)\s|\d{1,2}[.)]\s|[a-z]\.\s|END OF SECTION|[•▪–-]\s)/;
  /* items as PDF.js gives them to lines: { text, y, h } */
  const lines = items => {
    const out = []; let at = null;
    for (const i of items) {
      if (!i.str) { continue; }
      const x = i.transform[4], y = i.transform[5], h = i.height || Math.abs(i.transform[3]) || 10;
      if (at && Math.abs(at.y - y) < h * .5) { at.text += (x - at.end > h * .18 && !/\s$/.test(at.text) && !/^\s/.test(i.str) ? ' ' : '') + i.str; at.end = x + i.width; at.h = Math.max(at.h, h); }
      else out.push(at = { text: i.str, y, h, end: x + i.width });
    }
    return out.map(l => ({ ...l, text: l.text.replace(/\s+/g, ' ').trim() })).filter(l => l.text);
  };
  /* pages: [[{ text, y, h }]] */
  const paras = pages => {
    const same = new Map(), key = l => `${Math.round(l.y / 4)}|${l.text.replace(/\d+/g, '#')}`, real = pages.filter(p => p.length).length;
    for (const p of pages) for (const k of new Set([...p.slice(0, 3), ...p.slice(-3)].map(key))) same.set(k, (same.get(k) || 0) + 1);
    const out = [], empty = []; let cut = 0;
    pages.forEach((p, n) => {
      if (p.reduce((s, l) => s + l.text.length, 0) < 20) empty.push(n + 1);
      let last = null, prev = null;
      p.forEach((l, i) => {
        if (real > 2 && (i < 3 || i >= p.length - 3) && same.get(key(l)) > real / 2) { cut++; return; }
        const gap = prev ? Math.abs(prev.y - l.y) : 0;
        if (!last || START.test(l.text) || gap > l.h * 1.9 || l.y > prev.y + l.h) out.push(last = { text: l.text, page: n + 1 });
        else last.text = /[a-z]-$/.test(last.text) && /^[a-z]/.test(l.text) ? last.text + l.text : last.text + ' ' + l.text;
        prev = l;
      });
    });
    const notes = ['The text came from a PDF, so check numbers, tables and columns against the original.'];
    if (cut) notes.push('Repeated page headers and footers were left out.');
    if (empty.length) notes.push(`${empty.length === 1 ? 'Page' : 'Pages'} ${empty.slice(0, 12).join(', ')}${empty.length > 12 ? ' and others' : ''} ${empty.length === 1 ? 'has' : 'have'} no readable text and may be scanned. The review doesn’t cover ${empty.length === 1 ? 'it' : 'them'}.`);
    return { paras: out, notes, empty };
  };
  const read = async bytes => {
    const lib = await import(new URL('vendor/pdf.min.mjs', HERE)); lib.GlobalWorkerOptions.workerSrc = new URL('vendor/pdf.worker.min.mjs', HERE).href;
    const task = lib.getDocument({ data: bytes, isEvalSupported: false, enableXfa: false, disableFontFace: true, useSystemFonts: false, stopAtErrors: false, verbosity: 0 });
    try {
      const doc = await task.promise; if (doc.numPages > MAX_PAGES) throw new Error('too long');
      const pages = []; for (let n = 1; n <= doc.numPages; n++) { const p = await doc.getPage(n); pages.push(lines((await p.getTextContent()).items)); p.cleanup(); }
      return paras(pages);
    } catch (e) { throw e && e.name === 'PasswordException' ? new Error('locked') : e; } finally { task.destroy(); }
  };
  return { read, paras, lines, MAX_PAGES };
});

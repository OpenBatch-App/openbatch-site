/* OpenSpecs: writes a small Word file, and reads the text out of one, in the visitor's browser. No library: a .docx is a zip of XML.
   write(blocks) takes the list from OBSpecDraft.flat() and returns bytes. read(bytes) returns the paragraphs with Word's own numbering, and notes on
   what it left out. */
((root, make) => { if (typeof module === 'object' && module.exports) module.exports = make(); else root.OBSpecDocx = make(); })(typeof self === 'object' ? self : this, () => {
  'use strict';
  const enc = new TextEncoder(), dec = new TextDecoder();
  const TABLE = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
  const crc = b => { let c = ~0; for (const x of b) c = TABLE[(c ^ x) & 255] ^ c >>> 8; return ~c >>> 0; };
  const zip = files => {
    const parts = [], dir = []; let at = 0;
    for (const [name, body] of files) {
      const n = enc.encode(name), b = enc.encode(body), head = new DataView(new ArrayBuffer(26));
      [[0, 20], [2, 0x800], [4, 0], [6, 0], [8, 0x21]].forEach(([o, v]) => head.setUint16(o, v, true));
      head.setUint32(10, crc(b), true); head.setUint32(14, b.length, true); head.setUint32(18, b.length, true); head.setUint16(22, n.length, true); head.setUint16(24, 0, true);
      const h = new Uint8Array(head.buffer);
      parts.push(Uint8Array.of(80, 75, 3, 4), h, n, b);
      const tail = new DataView(new ArrayBuffer(14)); tail.setUint32(10, at, true);
      dir.push(Uint8Array.of(80, 75, 1, 2, 20, 0), h, new Uint8Array(tail.buffer), n);
      at += 30 + n.length + b.length;
    }
    const size = dir.reduce((s, x) => s + x.length, 0), end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, size, true); end.setUint32(16, at, true);
    const all = [...parts, ...dir, new Uint8Array(end.buffer)], out = new Uint8Array(at + size + 22); let o = 0;
    for (const x of all) { out.set(x, o); o += x.length; }
    return out;
  };
  const x = s => String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"', XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const para = (style, t, more = '') => `<w:p><w:pPr><w:pStyle w:val="${style}"/>${more}</w:pPr><w:r><w:t xml:space="preserve">${x(t)}</w:t></w:r></w:p>`;
  const STYLE = { title: 'SpecTitle', p0: 'Normal', note: 'SpecNote', todo: 'SpecTodo', h: 'Heading1', a: 'Heading2', p: 'SpecPara', sub: 'SpecSub', end: 'SpecTitle', h3: 'Heading2', quote: 'SpecSub' };
  const W = 9720; /* the text width of a letter page with 0.875 in margins, in twentieths of a point */
  const table = t => {
    const wide = t.wide || t.head.map((_, i) => i === 1 ? 2 : 1), sum = wide.reduce((s, n) => s + n, 0), cols = wide.map(n => Math.floor(W * n / sum));
    const row = (cells, head) => `<w:tr><w:trPr><w:cantSplit/>${head ? '<w:tblHeader/>' : ''}</w:trPr>${cells.map((c, i) => `<w:tc><w:tcPr><w:tcW w:w="${cols[i]}" w:type="dxa"/>${head ? '<w:shd w:val="clear" w:color="auto" w:fill="E8E7DF"/>' : ''}</w:tcPr>${para(head ? 'SpecCellHead' : 'SpecCell', c)}</w:tc>`).join('')}</w:tr>`;
    const edge = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(e => `<w:${e} w:val="single" w:sz="4" w:space="0" w:color="8A948F"/>`).join('');
    return `<w:tbl><w:tblPr><w:tblW w:w="${W}" w:type="dxa"/><w:tblBorders>${edge}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="70" w:type="dxa"/><w:right w:w="70" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${cols.map(c => `<w:gridCol w:w="${c}"/>`).join('')}</w:tblGrid>${row(t.head, true)}${t.rows.map(r => row(r)).join('')}</w:tbl><w:p/>`;
  };
  const style = (id, name, ppr, rpr, base = 'Normal') => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="${base}"/><w:qFormat/><w:pPr>${ppr}</w:pPr><w:rPr>${rpr}</w:rPr></w:style>`;
  const STYLES = `${XML}<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial" w:eastAsia="Arial"/><w:sz w:val="20"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:pPr><w:spacing w:after="100"/></w:pPr></w:style>${[
    style('SpecTitle', 'Spec Title', '<w:spacing w:before="240" w:after="160"/>', '<w:b/><w:sz w:val="24"/>'), style('Heading1', 'heading 1', '<w:keepNext/><w:spacing w:before="320" w:after="120"/><w:outlineLvl w:val="0"/>', '<w:b/><w:sz w:val="22"/>'),
    style('Heading2', 'heading 2', '<w:keepNext/><w:spacing w:before="220" w:after="100"/><w:outlineLvl w:val="1"/>', '<w:b/>'), style('SpecPara', 'Spec Paragraph', '<w:ind w:left="720" w:hanging="360"/>', ''), style('SpecSub', 'Spec Subparagraph', '<w:spacing w:after="60"/><w:ind w:left="1200" w:hanging="360"/>', ''),
    style('SpecNote', 'Spec Note', '<w:shd w:val="clear" w:color="auto" w:fill="E9F6D2"/>', '<w:i/>'), style('SpecHead', 'Spec Head', '<w:jc w:val="right"/>', '<w:b/><w:color w:val="52635D"/><w:sz w:val="16"/>'), style('SpecTodo', 'Spec To Decide', '<w:shd w:val="clear" w:color="auto" w:fill="E9F6D2"/><w:spacing w:after="40"/><w:ind w:left="360"/>', ''), style('SpecCell', 'Spec Cell', '<w:spacing w:before="40" w:after="40"/>', '<w:sz w:val="16"/>'), style('SpecCellHead', 'Spec Cell Head', '<w:keepNext/>', '<w:b/>', 'SpecCell')].join('')}</w:styles>`;
  const write = blocks => zip([
    ['[Content_Types].xml', `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>`],
    ['_rels/.rels', `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`],
    ['word/_rels/document.xml.rels', `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/></Relationships>`],
    ['word/header1.xml', `${XML}<w:hdr ${NS}>${para('SpecHead', 'DRAFT FOR PROFESSIONAL REVIEW')}</w:hdr>`],
    ['word/styles.xml', STYLES],
    ['word/document.xml', `${XML}<w:document ${NS}><w:body>${blocks.map(b => b.type === 'table' ? table(b) : para(STYLE[b.type] || 'Normal', b.text)).join('')}<w:sectPr><w:headerReference w:type="default" r:id="rId2"/><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1260" w:right="1260" w:bottom="1260" w:left="1260" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>`]
  ]);
  /* ---------- reading ---------- */
  const MAX = 30e6;
  const inflate = async (b, room) => {
    const r = new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), got = []; let n = 0;
    for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > room) { await r.cancel(); throw new Error('too large'); } got.push(value); }
    const out = new Uint8Array(n); let o = 0; for (const g of got) { out.set(g, o); o += g.length; } return out;
  };
  const unzip = async (bytes, want) => {
    const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), out = {}, names = []; let e = bytes.length - 22, room = MAX;
    while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('not a Word file');
    for (let i = 0, at = v.getUint32(e + 16, true), n = v.getUint16(e + 10, true); i < n; i++) {
      const method = v.getUint16(at + 10, true), size = v.getUint32(at + 20, true), nl = v.getUint16(at + 28, true), name = dec.decode(bytes.subarray(at + 46, at + 46 + nl)), local = v.getUint32(at + 42, true); names.push(name);
      if (want.includes(name)) {
        const from = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true), raw = bytes.subarray(from, from + size), body = method === 8 ? await inflate(raw, room) : raw;
        room -= body.length; if (room < 0) throw new Error('too large'); out[name] = dec.decode(body);
      }
      at += 46 + nl + v.getUint16(at + 30, true) + v.getUint16(at + 32, true);
    }
    return { out, names };
  };
  /* a small XML reader: elements as { n: name without its prefix, a: attributes, k: children }, text as strings. Nothing is ever turned into HTML */
  const ENT = { lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' };
  const plain = t => t.replace(/&(?:#(\d+)|#x([\da-f]+)|(lt|gt|quot|apos|amp));/gi, (m, d, h, k) => { const c = d ? +d : h ? parseInt(h, 16) : 0; return k ? ENT[k.toLowerCase()] : c > 0 && c < 0x110000 ? String.fromCodePoint(c) : ''; });
  const tree = xml => {
    const root = { n: '', a: {}, k: [] }, up = [root];
    for (const m of xml.matchAll(/<(\/?)(?:[\w-]+:)?([\w-]+)((?:\s+[\w:-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g)) {
      const top = up[up.length - 1];
      if (m[5] != null) { top.k.push(plain(m[5])); continue; }
      if (m[1]) { if (up.length > 1) up.pop(); continue; }
      const e = { n: m[2], a: {}, k: [] }; for (const a of m[3].matchAll(/([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) e.a[a[1]] = plain(a[2] ?? a[3]);
      top.k.push(e); if (!m[4]) { if (up.length > 400) throw new Error('not a Word file'); up.push(e); }
    }
    return root;
  };
  const kid = (e, ...path) => path.reduce((x, n) => x && x.k.find(c => c.n === n), e), val = (e, ...path) => { const x = kid(e, ...path); return x && x.a.val; };
  const roman = n => [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].reduce((s, [v, c]) => { while (n >= v) { s += c; n -= v; } return s; }, '');
  const letter = n => String.fromCharCode(65 + (n - 1) % 26).repeat(Math.ceil(n / 26));
  const count = (n, f) => f === 'upperLetter' ? letter(n) : f === 'lowerLetter' ? letter(n).toLowerCase() : f === 'upperRoman' ? roman(n) : f === 'lowerRoman' ? roman(n).toLowerCase() : f === 'decimalZero' ? String(n).padStart(2, '0') : String(n);
  /* Word keeps "2.3" and "B." as automatic numbering, not as text, so they are counted here the way Word does */
  const numbering = (numXml, styles) => {
    const abs = {}, nums = {}, counts = {}, used = new Set(), root = numXml ? kid(tree(numXml), 'numbering') : null;
    for (const e of root ? root.k : []) {
      if (e.n === 'abstractNum') abs[e.a.abstractNumId] = Object.fromEntries(e.k.filter(l => l.n === 'lvl').map(l => [l.a.ilvl, { start: +(val(l, 'start') ?? 1), fmt: val(l, 'numFmt'), text: val(l, 'lvlText') || '', style: val(l, 'pStyle'), legal: !!kid(l, 'isLgl') }]));
      if (e.n === 'num') nums[e.a.numId] = { abs: val(e, 'abstractNumId'), over: Object.fromEntries(e.k.filter(o => o.n === 'lvlOverride' && kid(o, 'startOverride')).map(o => [o.a.ilvl, +val(o, 'startOverride')])) };
    }
    return (ppr, sid) => {
      let np = ppr && kid(ppr, 'numPr'), id = np && val(np, 'numId'), lv = np && val(np, 'ilvl');
      for (let s = sid, i = 0; s && styles[s] && (id == null || lv == null) && i < 12; s = styles[s].base, i++) { id ??= styles[s].num; if (id != null && lv == null && nums[id]) lv = Object.entries(abs[nums[id].abs] || {}).find(([, l]) => l.style === s)?.[0] ?? styles[s].lvl; }
      const num = nums[id], set = num && abs[num.abs]; lv = +(lv || 0); const l = set && set[lv]; if (!l) return '';
      const c = counts[num.abs] ||= {}; if (!used.has(id)) { used.add(id); for (const k in num.over) c[k] = num.over[k] - 1; }
      for (let i = 0; i < lv; i++) c[i] ??= set[i] ? set[i].start : 1;
      c[lv] = (c[lv] ?? l.start - 1) + 1; for (const k in c) if (+k > lv) delete c[k];
      return l.fmt === 'bullet' || l.fmt === 'none' ? '' : l.text.replace(/%(\d)/g, (m, d) => count(c[d - 1] ?? 1, l.legal || !set[d - 1] ? 'decimal' : set[d - 1].fmt));
    };
  };
  /* bytes of a .docx to { paras: [{ text, head }], notes: what was left out }. Deleted text in tracked changes is left out, added text is kept */
  const read = async bytes => {
    if (bytes[0] === 0xD0 && bytes[1] === 0xCF) throw new Error('old or locked');
    const { out, names } = await unzip(bytes, ['word/document.xml', 'word/styles.xml', 'word/numbering.xml']);
    if (names.some(n => /vbaProject/i.test(n))) throw new Error('macros');
    if (!out['word/document.xml']) throw new Error('not a Word file');
    const styles = {}, seen = {}, paras = [];
    for (const s of out['word/styles.xml'] ? kid(tree(out['word/styles.xml']), 'styles').k : []) if (s.n === 'style') styles[s.a.styleId] = { base: val(s, 'basedOn'), num: val(s, 'pPr', 'numPr', 'numId'), lvl: val(s, 'pPr', 'numPr', 'ilvl'), head: /^heading/i.test(val(s, 'name') || '') };
    const label = numbering(out['word/numbering.xml'], styles);
    const words = e => { let t = ''; for (const c of e.k) { if (typeof c === 'string') continue;
      if (c.n === 't') t += c.k.join(''); else if (c.n === 'tab' || c.n === 'br' || c.n === 'cr') t += ' '; else if (c.n === 'noBreakHyphen') t += '-';
      else if (c.n === 'del' || c.n === 'moveFrom') seen.del = 1; else if (c.n === 'footnoteReference' || c.n === 'endnoteReference') seen.foot = 1; else if (c.n === 'AlternateContent' || c.n === 'drawing' || c.n === 'pict') seen.pic = 1; else if (c.n === 'object') seen.obj = 1;
      else if (c.n === 'ins') { seen.ins = 1; t += words(c); } else if (!['pPr', 'rPr', 'instrText', 'delText', 'sdtPr'].includes(c.n)) t += words(c); } return t; };
    const walk = (e, cell) => { for (const c of e.k) { if (typeof c === 'string') continue;
      if (c.n === 'p') { const ppr = kid(c, 'pPr'), sid = ppr && val(ppr, 'pStyle'), t = `${label(ppr, sid)} ${words(c)}`.trim(); if (t) (cell || paras).push({ text: t, head: !!(styles[sid] && styles[sid].head) }); }
      else if (c.n === 'tr') { seen.table = 1; const row = c.k.filter(x => x.n === 'tc').map(x => { const got = []; walk(x, got); return got.map(p => p.text).join(' '); }); if (row.join('').trim()) (cell || paras).push({ text: row.join(' | ') }); }
      else if (c.n !== 'sectPr' && c.n !== 'del') walk(c, cell); } };
    walk(kid(tree(out['word/document.xml']), 'document', 'body') || { k: [] });
    if (names.some(n => /^word\/(?:embeddings|activeX)\//.test(n))) seen.obj = 1;
    const notes = [seen.del || seen.ins ? 'The file has tracked changes. Added text was read and deleted text was left out.' : '', seen.table ? 'Tables were read one row at a time. Check them against the original.' : '', seen.foot ? 'Footnotes and endnotes weren’t read.' : '', seen.pic ? 'Pictures and text boxes weren’t read.' : '', seen.obj ? 'Embedded objects weren’t opened.' : '', names.some(n => /^word\/(?:header|footer)\d/.test(n)) ? 'Headers and footers weren’t read.' : ''].filter(Boolean);
    return { paras, notes };
  };
  return { write, read };
});

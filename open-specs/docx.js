/* OpenSpecs: writes a small Word file, and reads the text out of one, in the visitor's browser. No library: a .docx is a zip of XML.
   write(blocks) takes the list from OBSpecDraft.flat() and returns bytes. read(bytes) returns the text, one paragraph to a line. */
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
  const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"', XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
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
    style('SpecNote', 'Spec Note', '<w:shd w:val="clear" w:color="auto" w:fill="E9F6D2"/>', '<w:i/>'), style('SpecTodo', 'Spec To Decide', '<w:shd w:val="clear" w:color="auto" w:fill="E9F6D2"/><w:spacing w:after="40"/><w:ind w:left="360"/>', ''), style('SpecCell', 'Spec Cell', '<w:spacing w:before="40" w:after="40"/>', '<w:sz w:val="16"/>'), style('SpecCellHead', 'Spec Cell Head', '<w:keepNext/>', '<w:b/>', 'SpecCell')].join('')}</w:styles>`;
  const write = blocks => zip([
    ['[Content_Types].xml', `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>`],
    ['_rels/.rels', `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`],
    ['word/_rels/document.xml.rels', `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
    ['word/styles.xml', STYLES],
    ['word/document.xml', `${XML}<w:document ${NS}><w:body>${blocks.map(b => b.type === 'table' ? table(b) : para(STYLE[b.type] || 'Normal', b.text)).join('')}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1260" w:right="1260" w:bottom="1260" w:left="1260" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>`]
  ]);
  const MAX = 30e6;
  const inflate = async b => {
    const r = new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), got = []; let n = 0;
    for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > MAX) { await r.cancel(); throw new Error('too large'); } got.push(value); }
    const out = new Uint8Array(n); let o = 0; for (const g of got) { out.set(g, o); o += g.length; } return out;
  };
  const read = async bytes => {
    const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength); let e = bytes.length - 22;
    while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('not a Word file');
    for (let i = 0, at = v.getUint32(e + 16, true), n = v.getUint16(e + 10, true); i < n; i++) {
      const method = v.getUint16(at + 10, true), size = v.getUint32(at + 20, true), nl = v.getUint16(at + 28, true), name = dec.decode(bytes.subarray(at + 46, at + 46 + nl)), local = v.getUint32(at + 42, true);
      if (name === 'word/document.xml') {
        const from = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true), raw = bytes.subarray(from, from + size);
        const xml = dec.decode(method === 8 ? await inflate(raw) : raw);
        /* deleted text in tracked changes is <w:delText>, so it is left out */
        return xml.replace(/<w:(?:tab|br|cr)\b[^>]*>/g, ' ').replace(/<\/w:p>/g, '\n').replace(/<w:instrText[^>]*>[^<]*<\/w:instrText>|<w:delText[^>]*>[^<]*<\/w:delText>/g, '').replace(/<[^>]+>/g, '')
          .replace(/&(?:#(\d+)|#x([\da-f]+)|(lt|gt|quot|apos|amp));/gi, (m, d, h, k) => d ? String.fromCodePoint(+d) : h ? String.fromCodePoint(parseInt(h, 16)) : { lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' }[k.toLowerCase()]).replace(/\n{2,}/g, '\n').trim();
      }
      at += 46 + nl + v.getUint16(at + 30, true) + v.getUint16(at + 32, true);
    }
    throw new Error('not a Word file');
  };
  return { write, read };
});

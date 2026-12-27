/* The card pictures on the OpenSCM and OpenBinder pages: each powder as it might look under a magnifier. Drawings, not to scale.
   scm-lens/lens.js replaces them with a moving glass where it can. A new kind needs an entry here in LOOK and one in KINDS there. */
const LOOK = { slag: ['#DDE6DF', '#F7F8F3', '#C3CFC6'], ash: ['#C9CFD1', '#8D979B', '#6F7A7F'], fume: ['#B9BEC2', '#4B5357', '#383F43'], clay: ['#EBD6C4', '#D79A78', '#C07F5C'],
  pumice: ['#E6DFCB', '#F6F0DE', '#D2C6A6'], zeolite: ['#CFE0D2', '#8FB79C', '#6B9A7C'], glass: ['#CFE4E4', '#A5D6D3', '#7DBDBB'], new: ['#E3E8D2', '#BDEB73', '#D79A78'],
  'b-point': ['#DDE6DF'], 'b-plc': ['#DCDDD3'], 'b-sulfate': ['#DDE6DF'], 'b-activated': ['#D6E2E6'], 'b-lc3': ['#E7DACB'], 'b-vaterite': ['#E3EBD3'], 'b-alkali': ['#D3E0E6'], 'b-recycled': ['#DFD9D0'] };
/* OpenBinder powders are blends: [grain shape, colour], repeated to show more of one than another. Not measured proportions */
const SLAG = ['slag', '#EEF1EA'], CLINKER = ['slag', '#6F7A7F'], LIME = ['slag', '#EFE8D4'], GYPSUM = ['zeolite', '#F3C9B4'], CLAY = ['clay', '#CB7F58'], ALKALI = ['ash', '#7FB2C9'], ASH = ['ash', '#8D979B'], VAT = ['ash', '#D3EFA4'], PASTE = ['pumice', '#B3A79C'];
const BLEND = { 'b-point': [SLAG, SLAG, SLAG, SLAG, GYPSUM], 'b-plc': [CLINKER, CLINKER, CLINKER, CLINKER, CLINKER, LIME], 'b-sulfate': [SLAG, SLAG, SLAG, SLAG, GYPSUM, SLAG, SLAG, GYPSUM, CLINKER], 'b-activated': [SLAG, SLAG, SLAG, GYPSUM, ALKALI],
  'b-lc3': [CLINKER, CLINKER, CLINKER, CLINKER, CLINKER, CLAY, CLAY, CLAY, LIME], 'b-vaterite': [VAT, VAT, VAT, CLINKER], 'b-alkali': [SLAG, SLAG, ASH, ASH, ALKALI], 'b-recycled': [PASTE, PASTE, PASTE, CLINKER] };
const INK = '#123B32';
const picture = kind => {
  let s = [...kind].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7);
  const r = () => ((s = s * 1103515245 + 12345 & 0x7fffffff) >> 8) % 10000 / 10000, n = v => v.toFixed(1);
  const [bg, a, b] = LOOK[kind], poly = (x, y, q, k, squash = 1) => { const t = r() * 6.3; return Array.from({ length: k }, (_, i) => { const g = t + (i + r() * .5) / k * 6.283, d = q * (.72 + r() * .4); return n(x + Math.cos(g) * d) + ',' + n(y + Math.sin(g) * d * squash) }).join(' ') };
  const shape = (kd, x, y, q, f) => ({
    slag: () => `<polygon points="${poly(x, y, q, 5)}" fill="${f}"/>`, glass: () => `<polygon points="${poly(x, y, q * 1.15, 3 + (r() > .6), .8)}" fill="${f}" fill-opacity=".85"/>`,
    ash: () => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(q * .85)}" fill="${f}"/><circle cx="${n(x - q * .28)}" cy="${n(y - q * .3)}" r="${n(q * .2)}" fill="#fff" fill-opacity=".7" stroke="none"/>`,
    fume: () => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(q * .8)}" fill="${f}"/>`,
    clay: () => `<g transform="rotate(${n(r() * 70 - 35)} ${n(x)} ${n(y)})">${[0, 1, 2].map(i => `<rect x="${n(x - q)}" y="${n(y - q * .55 + i * q * .4)}" width="${n(q * 2)}" height="${n(q * .4)}" rx="1.5" fill="${f}"/>`).join('')}</g>`,
    pumice: () => `<polygon points="${poly(x, y, q * 1.1, 8)}" fill="${f}"/>` + [[-.35, -.2, .2], [.3, -.3, .14], [.1, .3, .22], [-.3, .4, .11]].map(h => `<circle cx="${n(x + h[0] * q)}" cy="${n(y + h[1] * q)}" r="${n(h[2] * q)}" fill="#B7A982" stroke="none"/>`).join(''),
    zeolite: () => { const hex = (cx, cy, d) => Array.from({ length: 6 }, (_, i) => n(cx + Math.cos(i * 1.0472) * d) + ',' + n(cy + Math.sin(i * 1.0472) * d)).join(' '); return `<polygon points="${hex(x, y, q)}" fill="${f}"/><polygon points="${hex(x, y, q * .5)}" fill="#EDF5EE"/>` }
  })[kd]();
  const kinds = ['slag', 'ash', 'clay', 'zeolite'], size = kind === 'fume' ? 7 : 17, step = kind === 'fume' ? 13 : 32, bits = [];
  for (let y = 75 - 72, row = 0; y < 150; y += step * .86, row++) for (let x = 180 - 84 + (row % 2) * step / 2; x < 270; x += step) {
    if (Math.hypot(x - 180, y - 75) > 80) continue;
    if (BLEND[kind]) { const g = BLEND[kind][Math.floor(r() * BLEND[kind].length)]; bits.push(shape(g[0], x + (r() - .5) * step * .24, y + (r() - .5) * step * .24, size * (.78 + r() * .3), g[1])); continue }
    bits.push(shape(kind === 'new' ? kinds[Math.floor(r() * 4)] : kind, x + (r() - .5) * step * .24, y + (r() - .5) * step * .24, size * (.78 + r() * .3), r() > .45 ? a : b));
  }
  return `<span class="tl-pic sc-lens" data-lens="${kind}"><svg viewBox="0 0 360 150" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><defs><clipPath id="lens-${kind}"><circle cx="180" cy="75" r="62"/></clipPath></defs><rect width="360" height="150" fill="${bg}"/><path d="M226 119l44 40" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><circle cx="180" cy="75" r="62" fill="#fff"/><g clip-path="url(#lens-${kind})" stroke="${INK}" stroke-width="${kind === 'fume' ? 1 : 1.8}" stroke-linejoin="round">${bits.join('')}</g><circle cx="180" cy="75" r="62" fill="none" stroke="${INK}" stroke-width="7"/></svg></span>`;
};
module.exports = picture;

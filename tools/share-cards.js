/* The picture LinkedIn, email and text messages show for a page when someone shares it: 1200 by 630, a small JPEG.
   page.njk asks for one with the shareCard filter; eleventy.config.js draws them all once the pages are built.
   A page that names its own photograph gets its title beside it, with the photo credit. A film or a finished graphic fills the
   card. A page with neither, or with only the site's everyday jobsite photograph, gets its title alone: beside the name of a
   cement or a question, that photograph could suggest the material was used in that pour. The home page keeps it. */
const fs = require('fs'), path = require('path');
const PHOTO = require('./photo-credit.js').PHOTO, { photoCredit } = require('../src/_data/site.json');
const FOREST = '#123B32', LIME = '#BDEB73', W = 1200, H = 630;
const MARK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="6 4 88 96"><g fill="${LIME}"><path d="M50 4 94 29 77 39 50 24 23 39 6 29z"/><path d="M6 37 23 47v22l20 12v19L6 79z"/><path d="M94 37v42L57 100V81l20-12V47z"/></g></svg>`;
const uri = (type, data) => `data:${type};base64,${Buffer.from(data).toString('base64')}`;
const wanted = new Map();

/* the address of a page's card. `tall` is an upright video's picture. `term` is a word from OpenTerms: its card carries the definition. */
const shareCard = (url, title, image, tall, term) => {
  if (/^\/opennews\/share\//.test(image || '')) return image; /* OpenNews draws its own (opennews-art.js) */
  const at = `/cards/${url.replace(/^\/|\/$/g, '').replace(/[^\w-]+/g, '-').toLowerCase() || 'home'}.jpg`, was = wanted.get(at);
  if (was && was.url !== url) throw new Error(`${url} and ${was.url} would share the card ${at}`);
  if (image === '/img/pe-screeding.jpg' && url !== '/') image = null;
  wanted.set(at, { url, title, image, tall, term });
  return at;
};

const el = (type, style, ...children) => ({ type, props: { style: { display: 'flex', ...style }, children } });
const pic = (src, width, height, style = {}) => ({ type: 'img', props: { src, width, height, style } });
let fonts;
async function draw({ title, image, tall, term }) {
  const sharp = require('sharp'), file = image && image.slice(1);
  const jpg = s => s.jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  if (file && !tall && !PHOTO.test(image) && !image.startsWith('/img/')) {
    const { width, height } = await sharp(file).metadata();
    if (width / height > 1.65) return jpg(sharp(file).resize(W, H, { fit: 'cover' }));
    return jpg(sharp(file).resize(W, H, { fit: 'contain', background: '#F7F7F2' }).flatten({ background: '#F7F7F2' }));
  }
  const mod = require('satori'), satori = mod.default || mod, { Resvg } = require('@resvg/resvg-js');
  fonts ||= [600, 800].map(weight => ({ name: 'Noto Sans', weight, style: 'normal', data: fs.readFileSync(require.resolve(`@fontsource/noto-sans/files/noto-sans-latin-${weight}-normal.woff2`)) }));
  if (term) {
    const n = term.def.length, size = n > 300 ? 30 : n > 220 ? 34 : n > 130 ? 39 : 46, name = term.term.length;
    const svg = await satori(el('div', { flexDirection: 'column', justifyContent: 'space-between', width: W, height: H, boxSizing: 'border-box', padding: '50px 64px 46px', background: FOREST, color: '#fff', fontFamily: 'Noto Sans' },
      el('div', { alignItems: 'center', justifyContent: 'space-between' }, el('div', { alignItems: 'center' }, pic(uri('image/svg+xml', MARK), 46, 50), el('div', { marginLeft: 16, fontSize: 32, fontWeight: 800, letterSpacing: '-0.03em' }, 'OpenBatch')), el('div', { fontSize: 32, fontWeight: 800, letterSpacing: '-0.03em', color: LIME }, 'OpenTerms')),
      el('div', { flexDirection: 'column' }, el('div', { fontSize: name > 36 ? 50 : name > 24 ? 60 : 76, lineHeight: 1.08, fontWeight: 800, letterSpacing: '-0.03em' }, term.term), el('div', { marginTop: 22, fontSize: size, lineHeight: 1.38, fontWeight: 600, color: '#E6EEEA' }, term.def)),
      el('div', { borderTop: `4px solid ${LIME}`, paddingTop: 18, justifyContent: 'space-between', fontSize: 23, fontWeight: 600, color: '#D3DED9' }, el('div', {}, 'openbatch.app/terms'), el('div', {}, term.by.replace('OpenTerms by OpenBatch.', '').trim()))), { width: W, height: H, fonts });
    return jpg(sharp(new Resvg(svg).render().asPng()));
  }
  const side = file ? (tall ? 354 : 460) : 0, room = W - side - 128, n = title.length;
  const size = side ? (n > 75 ? 46 : n > 48 ? 54 : n > 26 ? 62 : 72) : (n > 75 ? 64 : n > 40 ? 76 : 92);
  const parts = [el('div', { position: 'relative', flexDirection: 'column', justifyContent: 'space-between', width: W - side, height: H, boxSizing: 'border-box', padding: '54px 64px 52px' },
    el('div', { alignItems: 'center' }, pic(uri('image/svg+xml', MARK), 50, 54), el('div', { marginLeft: 18, fontSize: 36, fontWeight: 800, letterSpacing: '-0.03em' }, 'OpenBatch')),
    el('div', { width: room, fontSize: size, lineHeight: 1.1, fontWeight: 800, letterSpacing: '-0.03em' }, title),
    el('div', { borderTop: `4px solid ${LIME}`, paddingTop: 20, width: room, fontSize: 26, fontWeight: 600, color: '#D3DED9' }, 'openbatch.app'))];
  if (!side) parts.unshift(pic(uri('image/svg+xml', MARK.replace(LIME, '#1A4A3E')), 620, 676, { position: 'absolute', right: -150, top: 40 }));
  if (side) {
    const photo = await sharp(file).resize(side, H, { fit: 'cover', position: tall ? 'centre' : 'attention' }).flatten({ background: FOREST }).png().toBuffer();
    parts.push(el('div', { position: 'relative', width: side, height: H }, pic(uri('image/png', photo), side, H),
      ...(PHOTO.test(image) ? [el('div', { position: 'absolute', right: 0, bottom: 0, padding: '6px 12px', background: 'rgba(18,59,50,.88)', fontSize: 17, fontWeight: 600 }, photoCredit)] : [])));
  }
  const svg = await satori(el('div', { position: 'relative', width: W, height: H, overflow: 'hidden', background: FOREST, color: '#fff', fontFamily: 'Noto Sans' }, ...parts), { width: W, height: H, fonts });
  return jpg(sharp(new Resvg(svg).render().asPng()));
}

async function drawCards(out) {
  fs.mkdirSync(path.join(out, 'cards'), { recursive: true });
  const left = [...wanted];
  await Promise.all(Array.from({ length: 6 }, async () => { while (left.length) { const [at, card] = left.shift(); fs.writeFileSync(path.join(out, at), await draw(card)) } }));
}
module.exports = { shareCard, drawCards };

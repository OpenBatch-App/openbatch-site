/* One small script for each widget that has a page here. It keeps the widget working without a signal once it has been opened:
   the newest version when there is a connection, and the saved one when there isn't or it takes over four seconds.
   OpenFieldVoice has its own in field-voice/. */
const fs = require('fs'), path = require('path'), { createHash } = require('crypto');
const run = (ID, VERSION) => {
  const NAME = `obw-${ID}-${VERSION}`, FONTS = 'obw-fonts', HOME = `/${ID}/`;
  self.addEventListener('install', e => e.waitUntil((async () => {
    const c = await caches.open(NAME), r = await fetch(HOME, { cache: 'reload' }); if (!r.ok) throw new Error('page');
    const html = await r.clone().text(); await c.put(HOME, r);
    const files = [...new Set([...html.matchAll(/(?:src|href)="(\/[^"#]+\.(?:js|css|png|svg|ico|webmanifest)(?:\?[^"]*)?)"/g)].map(m => m[1]))];
    await Promise.allSettled(files.map(f => c.add(f))); await self.skipWaiting();
  })()));
  self.addEventListener('activate', e => e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith(`obw-${ID}-`) && k !== NAME) await caches.delete(k);
    await self.clients.claim();
  })()));
  self.addEventListener('fetch', e => {
    const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || q.headers.has('range')) return;
    if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) { e.respondWith(caches.open(FONTS).then(async c => (await c.match(q)) || fetch(q).then(r => { if (r.ok || r.type === 'opaque') c.put(q, r.clone()); return r; }))); return; }
    const page = q.mode === 'navigate' && u.pathname === HOME; if (u.origin !== location.origin || !(page || /\.(js|css|png|svg|ico|jpg|webp|webmanifest)$/.test(u.pathname))) return;
    e.respondWith((async () => {
      const c = await caches.open(NAME), key = page ? HOME : q, had = await c.match(key);
      const net = fetch(q).then(r => { if (r.ok) c.put(key, r.clone()); return r; }); if (!had) return net;
      return Promise.race([net.then(r => r.ok ? r : had), new Promise(ok => setTimeout(() => ok(had), 4000))]).catch(() => had);
    })());
  });
};
module.exports = class {
  data() { return { pagination: { data: 'widgets', size: 1, alias: 'widget', before: all => all.filter(w => !w.own) }, eleventyExcludeFromCollections: true, permalink: d => `/${d.widget.id}/sw.js` }; }
  render({ widget: w, build }) {
    const h = createHash('sha256').update(build.css + build.js), root = path.join(__dirname, '..');
    for (const d of ['widget-kit', w.id]) for (const f of fs.readdirSync(path.join(root, d)).sort()) h.update(fs.readFileSync(path.join(root, d, f)));
    return `/* Written by src/widget-offline.11ty.js */\n(${run})(${JSON.stringify(w.id)}, ${JSON.stringify(h.digest('hex').slice(0, 10))});\n`;
  }
};

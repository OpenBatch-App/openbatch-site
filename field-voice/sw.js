// Keeps OpenFieldVoice working without a signal once it has been opened. Handles /field-voice/ only.
// Raise VERSION whenever a file in this folder changes.
const VERSION = 'openfieldvoice-v2';
const FILES = ['./', 'app.css', 'app.js', 'photo.js', 'core/model.js', 'core/store.js', 'vendor/qrcode.js', 'card.html', 'manifest.webmanifest', 'pour.webp', 'wordmark.svg', 'icon.svg', 'icon-192.png'];
const FONTS = 'openfieldvoice-fonts';
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES))));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('openfieldvoice-') && k !== VERSION && k !== FONTS) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open(FONTS).then(async c => (await c.match(e.request)) || fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; })));
    return;
  }
  // The app's files always come from one saved version, so a new page never runs with an old script.
  if (e.request.url.startsWith(self.registration.scope)) e.respondWith(caches.open(VERSION).then(async c => (await c.match(e.request, { ignoreSearch: true })) || fetch(e.request)));
});

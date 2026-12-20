// Field Record service worker. Scope: /field-app/ only. It never handles the website,
// /platform/ or any other path, and never caches the private API.
const VERSION = 'obfr-shell-v1';
const FONTS = 'obfr-fonts-v1';
const SHELL = ['./', 'index.html', 'app.css', 'app.js', 'core/model.js', 'core/store.js', 'core/sync.js', 'core/sample.js', 'vendor/qrcode.js', 'config.json', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/wordmark.svg'];
const SCOPE = new URL('./', self.location).href;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)));
  // Do not skipWaiting: the page offers "Reload now" so an open form is never swapped mid-entry.
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('obfr-') && k !== VERSION && k !== FONTS) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === 'https://fonts.googleapis.com' || u.origin === 'https://fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then(async c => { const hit = await c.match(e.request); const net = fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }).catch(() => hit); return hit || net; }));
    return;
  }
  if (!u.href.startsWith(SCOPE) || u.pathname.includes('/api/')) return;
  if (e.request.mode === 'navigate' || u.pathname.endsWith('/config.json')) {
    // Network first so a deployed update or new config is seen; cached shell when offline.
    e.respondWith(fetch(e.request).then(r => { if (r.ok) caches.open(VERSION).then(c => c.put(e.request.mode === 'navigate' ? 'index.html' : e.request, r.clone())); return r; })
      .catch(async () => (await caches.match(e.request.mode === 'navigate' ? 'index.html' : e.request, { ignoreSearch: true })) || caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); } return r; })));
});

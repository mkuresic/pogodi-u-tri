/* Network first, then cache: always fresh online, and playable from the cache when offline or on a slow network. */
const CACHE = 'pogodi3-v3';
const FILES = ['./', 'index.html', 'css/style.css', 'js/engine.js', 'js/packs.js', 'js/cards.js', 'js/strings.js', 'js/storage.js', 'js/device.js', 'js/app.js',
  'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('pogodi3-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request.url, { cache: 'no-cache' }).then((r) => { if (r.ok && cached) e.waitUntil(cache.put(e.request, r.clone())); return r; });
    if (!cached) return net;
    const slow = new Promise((ok) => setTimeout(ok, 2000, cached));
    return Promise.race([net.then((r) => (r.ok ? r : cached)), slow]).catch(() => cached);
  })());
});

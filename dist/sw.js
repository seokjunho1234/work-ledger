const cacheName = 'work-ledger-v2';
const shell = ['/', '/report.css', '/report.js', '/ledger-data.js', '/install.js',
  '/Regular.woff2', '/Bold.woff2', '/digits.woff2', '/manifest.webmanifest',
  '/icon192.png', '/icon512.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(shell.map(path => new Request(path, {cache:'reload'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('work-ledger-') && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  const path = url.pathname === '/index.html' ? '/' : url.pathname;
  if (req.method !== 'GET' || url.origin !== self.location.origin || !shell.includes(path)) return;
  // Show the saved app immediately and refresh it for the next opening.
  const cached = caches.open(cacheName).then(cache => cache.match(path));
  const refresh = (async () => {
    const live = await fetch(req, {cache:'no-cache'});
    if (live.ok && !live.redirected && !url.search) {
      const cache = await caches.open(cacheName);
      await cache.put(path,live.clone()).catch(() => {});
    }
    return live;
  })();
  event.waitUntil(refresh.then(() => {}, () => {}));
  event.respondWith(cached.then(hit => hit || refresh).catch(() => Response.error()));
});

/* AFPOS service worker: makes the app installable and keeps the shell available offline.
   Live data (Supabase, APIs) is never cached. Bump VERSION to force clients to refresh. */
const VERSION = 'afpos-v33';
/* only tiny files are precached; the big pages are cached the first time they load normally, so install never competes with the page for bandwidth */
const SHELL = ['/adflare-splash.js', '/manifest.webmanifest', '/img/af-icon-192.png', '/img/af-icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== VERSION).map((n) => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  /* the pinned Supabase library never changes: serve it from the cache so the app starts without waiting for the CDN */
  if (req.method === 'GET' && url.hostname === 'cdn.jsdelivr.net' && /\/@supabase\/supabase-js@\d+\.\d+\.\d+\//.test(url.pathname)) {
    e.respondWith(caches.open(VERSION).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => { if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()); return res; }))));
    return;
  }
  /* the main app script has a version in its address (?v=...), so a saved copy is always the right one: use it at once (no download, and the browser can reuse its compiled code) */
  if (req.method === 'GET' && url.origin === location.origin && url.pathname === '/pos-app.main.js' && url.search) {
    e.respondWith(caches.open(VERSION).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => { if (res && res.ok) c.put(req, res.clone()); return res; }))));
    return;
  }
  if (req.method !== 'GET' || url.origin !== location.origin) return;           // Supabase / CDN / fonts go straight to network
  if (/^\/(admin|login|private)(\.html)?(\/|$)/.test(url.pathname)) return;      // master admin is never cached
  const isPage = req.mode === 'navigate';
  /* a connection that is "up" but hangs (weak signal) must not freeze the page: after 1.5s the cached copy is used */
  const net = fetch(req).then((res) => {
    if (res && res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
    return res;
  });
  net.catch(() => {});
  const guarded = isPage ? Promise.race([net, new Promise((_, rej) => setTimeout(rej, 1500))]) : net;
  e.respondWith(guarded.catch(() => caches.match(req).then((hit) => hit || (isPage ? caches.match('/pos') : Response.error()))));
});

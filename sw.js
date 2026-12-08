/* AFPOS service worker: makes the app installable and keeps the shell available offline.
   Live data (Supabase, APIs) is never cached. Bump VERSION to force clients to refresh. */
const VERSION = 'afpos-v11';
/* only tiny files are precached; the big pages are cached the first time they load normally, so install never competes with the page for bandwidth */
const SHELL = ['/manifest.webmanifest', '/img/af-icon-192.png', '/img/af-icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== VERSION).map((n) => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;           // Supabase / CDN / fonts go straight to network
  if (/^\/(admin|login|private)(\.html)?(\/|$)/.test(url.pathname)) return;      // master admin is never cached
  const isPage = req.mode === 'navigate';
  e.respondWith(
    fetch(req).then((res) => {
      if (res && res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || (isPage ? caches.match('/pos') : Response.error())))
  );
});

/* So Far: keeps the app's own files on the device so it opens with no signal.
   Saved tiles are not handled here; they live in the page's own storage. */
const CACHE = 'sofar-shell-v1';
const SCOPE = self.registration.scope;
const SHELL = ['index.html', 'manifest.webmanifest', 'fonts/bricolage-grotesque.woff2', 'fonts/instrument-sans.woff2',
  'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png'].map((p) => new URL(p, SCOPE).href);
const INDEX = SHELL[0];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(SHELL.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('sofar-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Answer from the saved copy right away, and refresh that copy in the background when there is a connection. */
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(SCOPE)) return;
  const key = req.mode === 'navigate' ? INDEX : url.origin + url.pathname;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(key, { ignoreVary: true });
    const fresh = fetch(key, { cache: 'no-cache' })
      .then((res) => { if (res && res.ok) cache.put(key, res.clone()); return res; })
      .catch(() => null);
    if (saved) { event.waitUntil(fresh); return saved; }
    const res = await fresh;
    return res || new Response('So Far is offline and this file is not on the device yet.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  })());
});

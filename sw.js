/* So Far: keeps the app's own files on the device so it opens with no signal.
   What you check is not handled here; it lives in the page's own storage. */
const CACHE = 'sofar-shell-v2';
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

function tell(msg) {
  return self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    .then((list) => list.forEach((c) => c.postMessage(msg)));
}

/* Fetch the app's page again and keep it. Resolves true when it differs from the copy that was saved. */
async function refreshIndex(mode) {
  const cache = await caches.open(CACHE);
  const old = await cache.match(INDEX, { ignoreVary: true });
  const res = await fetch(INDEX, { cache: mode || 'no-cache' });
  if (!res || !res.ok) throw new Error('unreachable');
  const [before, after] = await Promise.all([old ? old.text() : Promise.resolve(null), res.clone().text()]);
  await cache.put(INDEX, res);
  return before !== null && before !== after;
}

/* Answer from the saved copy right away, and refresh that copy in the background when there is a connection.
   If the page itself changed, tell the open app so it can offer the new version. */
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(SCOPE)) return;
  const key = req.mode === 'navigate' ? INDEX : url.origin + url.pathname;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(key, { ignoreVary: true });
    if (saved) {
      event.waitUntil(key === INDEX
        ? refreshIndex().then((changed) => (changed ? tell({ type: 'sofar-update' }) : null)).catch(() => null)
        : fetch(key, { cache: 'no-cache' }).then((res) => (res && res.ok ? cache.put(key, res) : null)).catch(() => null));
      return saved;
    }
    try {
      const res = await fetch(key, { cache: 'no-cache' });
      if (res && res.ok) await cache.put(key, res.clone());
      return res;
    } catch (e) {
      return new Response('So Far is offline and this file is not on the device yet.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
  })());
});

/* The app can ask whether a newer version exists. */
self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type !== 'sofar-check') return;
  event.waitUntil(
    refreshIndex('no-store')
      .then((changed) => ({ changed, ok: true }), () => ({ changed: false, ok: false }))
      .then((r) => event.source && event.source.postMessage({ type: 'sofar-checked', changed: r.changed, ok: r.ok, quiet: !!data.quiet }))
  );
});

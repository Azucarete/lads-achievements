// Lets the site be installed and work without a connection.
// The two lines below are written when publishing (.github/build-sw.js): every change gets its own copy, complete,
// so files of two versions never mix. In the repository they are empty, and nothing is kept.
const VERSION = '';
const FILES = [];
const SITE = 'atlas-' + VERSION, READER = 'atlas-reader-7'; // the video reader is big and rarely changes: it has its own copy

self.addEventListener('install', e => e.waitUntil(
  caches.open(SITE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));

// other projects share this address: only touch our own copies
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('atlas-') && k !== SITE && k !== READER).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), home = new URL('./', self.location).href;
  if (r.method !== 'GET' || !VERSION || !u.href.startsWith(home)) return;
  e.respondWith((async () => {
    const kept = await (await caches.open(SITE)).match(r.url, {ignoreSearch: true});
    if (kept) return kept;
    if (u.pathname.includes('/reader/')) {
      const c = await caches.open(READER), have = await c.match(r.url);
      if (have) return have;
      const res = await fetch(r);
      if (res.ok) await c.put(r.url, res.clone());
      return res;
    }
    try { return await fetch(r); }
    catch (err) { if (r.mode === 'navigate') return caches.match(home); throw err; }
  })());
});

// Lets the site be installed and work without a connection.
// The two lines below are written when publishing (.github/build-sw.js): every change gets its own copy, complete,
// so files of two versions never mix. In the repository they are empty, and nothing is kept.
const VERSION = '';
const FILES = {};
const SITE = 'atlas-' + VERSION, READER = 'atlas-reader-7'; // the video reader is big and rarely changes: it has its own copy

// FILES says what each file must contain. What has not changed is taken from the copy already on the device, so an
// update is small, and one cut short goes on where it was. Anything that is not the expected version stops the
// update, which is tried again the next time
const sum = async res => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await res.arrayBuffer()))].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
self.addEventListener('install', e => e.waitUntil((async () => {
  const site = await caches.open(SITE), olds = await Promise.all((await caches.keys()).filter(k => k.startsWith('atlas-') && k !== READER).map(k => caches.open(k)));
  await Promise.all(Object.entries(FILES).map(async ([f, want]) => {
    const url = new URL(f, self.location).href;
    for (const c of olds) { const have = await c.match(url); if (have && await sum(have.clone()) === want) return c === site ? null : site.put(url, have); }
    const res = await fetch(url + '?v=' + VERSION, {cache: 'reload'});
    if (!res.ok || await sum(res.clone()) !== want) throw Error('Not the new version yet: ' + f);
    await site.put(url, res);
  }));
  await self.skipWaiting();
})()));

// other projects share this address: only touch our own copies
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('atlas-') && k !== SITE && k !== READER).map(k => caches.delete(k)))).then(() => self.clients.claim())));

// the page asks which version is kept here, to know if it is behind
self.addEventListener('message', e => { if (e.data === 'version') e.ports[0]?.postMessage(VERSION); });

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

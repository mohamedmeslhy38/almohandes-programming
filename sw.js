/* sw.js — main service worker (scope: site root).
   v37 changes vs v36:
   - versioned cache name (almohandes-v37);
   - cache matching ignores the query string, so app.js?v=64 matches the
     precached app.js (and vice versa) instead of missing every bump;
   - scope-safe activation: only caches with OUR prefix (almohandes-)
     are deleted — other apps/workers on the same origin (e.g. math/)
     keep their caches;
   - runtime caching for same-origin GETs;
   - navigations are network-first (fresh HTML, cache fallback offline);
   - scripts/styles are network-first too, so a version bump is picked
     up immediately despite ignoreSearch matching. */
const C = 'almohandes-v37';
const PREFIX = 'almohandes-';
const A = ['./', './index.html', './style.css', './examfix.css', './examfix.js',
  './homeauth.js', './app.js', './hardening.js', './fix1.js', './supabase.js',
  './speed1.js', './manifest.json', './icon-192.png', './icon-512.png',
  './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(C)
      /* addAll is all-or-nothing; cache what exists, skip what 404s */
      .then(c => Promise.all(A.map(u => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(k => k.startsWith(PREFIX) && k !== C) /* only our own old caches */
          .map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

function putInCache(request, response) {
  if (!response || !response.ok || response.type === 'opaque') return;
  const copy = response.clone();
  caches.open(C).then(c => c.put(request, copy)).catch(() => {});
}

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== self.location.origin) return; /* never cache cross-origin */
  if (r.headers.has('range')) return;             /* let range requests pass */

  const isNavigation = r.mode === 'navigate' || u.pathname.endsWith('/index.html') || u.pathname.endsWith('/');
  const isCode = /\.(?:js|css|json|webmanifest)$/i.test(u.pathname);

  if (isNavigation || isCode) {
    /* Network-first: fresh code/HTML whenever online, cache when offline.
       Query strings are ignored when falling back to the cache. */
    e.respondWith(
      fetch(r, { cache: 'no-cache' })
        .then(res => { putInCache(r, res); return res; })
        .catch(() => caches.match(r, { ignoreSearch: true })
          .then(m => m || (isNavigation ? caches.match('./index.html', { ignoreSearch: true }) : undefined)))
    );
    return;
  }

  /* Everything else same-origin (images, fonts, icons):
     cache-first with background refresh (stale-while-revalidate),
     matching ignoring the query string. */
  e.respondWith(
    caches.match(r, { ignoreSearch: true }).then(m => {
      const net = fetch(r)
        .then(res => { putInCache(r, res); return res; })
        .catch(() => m);
      if (m) e.waitUntil(net.catch(() => {}));
      return m || net;
    })
  );
});

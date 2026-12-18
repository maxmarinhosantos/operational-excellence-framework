'use strict';
/* App shell offline: cache-first com atualizacao em segundo plano (stale-while-revalidate). */
const CACHE = 'opex-shell-v2';
const ASSETS = [
  './',
  'index.html',
  'styles.css',
  'app.js',
  'ui.js',
  'app-shell.js',
  'leads.js',
  'manifest.webmanifest',
  'assets/InterVariable.woff2',
  'assets/max.png',
  'assets/icon-180.png',
  'assets/icon-192.png',
  'assets/icon-512.png',
  'assets/icon-maskable-512.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(req, {ignoreSearch: true}).then(hit => {
      const refresh = fetch(req)
        .then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(req, copy));
          }
          return res;
        })
        .catch(() => hit || caches.match('index.html'));
      if (hit) {
        e.waitUntil(refresh.catch(() => {}));
        return hit;
      }
      return refresh;
    })
  );
});

// Swarmforge Arena – service worker: gra działa offline po pierwszym uruchomieniu.
// Strona: najpierw sieć (nowe wersje docierają od razu), przy braku sieci – kopia z pamięci.
// Zmień VERSION przy większych zmianach plików, żeby wymusić odświeżenie pamięci podręcznej.
const VERSION = 'build-1.0.2e';
const CACHE = 'swarmforge-arena-' + VERSION;
const FILES = [
  './',
  './index.html',
  './gra.js',
  './czesc-2/index.html',
  './czesc-2/zlomiarz.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('swarmforge-arena-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});

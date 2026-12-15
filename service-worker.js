const CACHE = 'freetv-v1';
const SHELL = [
  '/free-tv/',
  '/free-tv/index.html',
  '/free-tv/css/app.css',
  '/free-tv/js/app.js',
  '/free-tv/js/channels.js',
  '/free-tv/js/views/home.js',
  '/free-tv/js/views/guide.js',
  '/free-tv/js/views/local.js',
  '/free-tv/js/views/search.js',
  '/free-tv/data/stations.json',
  '/free-tv/svg/home.svg',
  '/free-tv/svg/guide.svg',
  '/free-tv/svg/local.svg',
  '/free-tv/svg/search.svg',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request))
  );
});

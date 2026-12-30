/* Офлайн-кэш для установки как веб-приложения (PWA). В APK не используется. */
var CACHE = 'shagi-v5';
var FILES = [
  './',
  'index.html',
  'research.html',
  'css/app.css',
  'css/intro.css',
  'js/content.js',
  'js/intro.js',
  'fonts/cormorant-garamond-cyrillic-600-italic.woff2',
  'fonts/cormorant-garamond-latin-600-italic.woff2',
  'fonts/cormorant-sc-cyrillic-700-normal.woff2',
  'fonts/cormorant-sc-latin-700-normal.woff2',
  'js/chapters.js',
  'js/trail.js',
  'css/trail.css',
  'css/writing.css',
  'css/scenes.css',
  'js/scenes.js',
  'js/prompts.js',
  'js/writing.js',
  ...Array.from({ length: 12 }, (_, i) => 'art/chapters/' + (i + 1) + '.webp'),
  'art/entry.webp',
  'art/trail.webp',
  'fonts/manrope-cyrillic.woff2',
  'fonts/manrope-latin.woff2',
  'js/app.js',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

/* Сначала сеть (чтобы обновления доходили), при отсутствии сети — кэш. */
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return res;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
        return hit || caches.match('index.html');
      });
    })
  );
});

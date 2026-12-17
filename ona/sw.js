/* ONA service worker: the app works offline after the first visit */
const CACHE = 'ona-1.2.2';
const CORE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'css/fonts.css',
  'js/app.js',
  'js/plus.js',
  'js/config.js',
  'js/db.js',
  'js/demo.js',
  'js/i18n.js',
  'js/icons.js',
  'js/render.js',
  'js/state.js',
  'img/apple-touch-icon.png',
  'img/favicon.png',
  'img/icon-192.png',
  'img/icon-512.png',
  'img/icon-maskable-512.png',
  'img/logo-full.png',
  'img/logo-mark.png',
  'img/logo-word.png',
  'img/tickly-mark.png',
  'img/tickly-word.png',
  'fonts/CormorantGaramond-500-latin-ext.woff2',
  'fonts/CormorantGaramond-500-latin.woff2',
  'fonts/CormorantGaramond-500i-latin-ext.woff2',
  'fonts/CormorantGaramond-500i-latin.woff2',
  'fonts/CormorantGaramond-600-latin-ext.woff2',
  'fonts/CormorantGaramond-600-latin.woff2',
  'fonts/CormorantGaramond-700-latin-ext.woff2',
  'fonts/CormorantGaramond-700-latin.woff2',
  'fonts/IBMPlexSansArabic-400-arabic.woff2',
  'fonts/IBMPlexSansArabic-400-latin-ext.woff2',
  'fonts/IBMPlexSansArabic-400-latin.woff2',
  'fonts/IBMPlexSansArabic-500-arabic.woff2',
  'fonts/IBMPlexSansArabic-500-latin-ext.woff2',
  'fonts/IBMPlexSansArabic-500-latin.woff2',
  'fonts/IBMPlexSansArabic-600-arabic.woff2',
  'fonts/IBMPlexSansArabic-600-latin-ext.woff2',
  'fonts/IBMPlexSansArabic-600-latin.woff2',
  'fonts/IBMPlexSansArabic-700-arabic.woff2',
  'fonts/IBMPlexSansArabic-700-latin-ext.woff2',
  'fonts/IBMPlexSansArabic-700-latin.woff2'
];
const LAZY = ['vendor/jspdf.umd.min.js', 'vendor/xlsx.full.min.js'];
self.addEventListener('install', e => { const fresh = l => l.map(u => new Request(u, { cache: 'reload' }));
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(fresh(CORE))).then(() => caches.open(CACHE).then(c => c.addAll(fresh(LAZY)).catch(() => {})))); });
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // cloud calls always go to the network
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match('index.html'))));
});

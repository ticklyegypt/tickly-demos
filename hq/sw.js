// Tickly HQ: keeps only the app's own files for a fast start. Never stores data or files from the database.
const C = 'tkhq-v13';
const SHELL = ['./', 'index.html', 'hq.css?v=9', 'i18n.js?v=6', 'data.js?v=1', 'app.js?v=12', 'rescue.js?v=1', 'icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.includes('/hq/')) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok && SHELL.some(s => u.pathname.endsWith(s.split('?')[0]) || (s === './' && u.pathname.endsWith('/hq/')))) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request)));
});

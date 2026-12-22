// Daily outfit service worker: keeps the app working offline.
const CACHE = 'daily-outfit-v12';
const SHELL = ["./", "index.html", "upload-a93433628b9fb2f8.json", "upload-83973e7d5c32e658.png", "upload-0ccead19205c9692.png", "upload-cbede3e24f23070e.png", "upload-39b9cdcd3cd2924e.png"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('daily-outfit-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'api.open-meteo.com') return; // weather always comes fresh from the network
  if (url.origin === location.origin) {
    if (req.mode === 'navigate') {
      // the app page: always try the newest copy first, use the saved one offline
      e.respondWith(caches.open(CACHE).then(c => fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => { if (r.ok) c.put('./', r.clone()); return r; }).catch(async () => (await c.match('./')) || c.match('index.html'))));
      return;
    }
    // other app files: show the saved copy at once, refresh it in the background
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(req, { ignoreSearch: true });
      const net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
  } else if (url.hostname.endsWith('googleapis.com') || url.hostname.endsWith('gstatic.com')) {
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      const r = await fetch(req); c.put(req, r.clone()); return r;
    }));
  }
});

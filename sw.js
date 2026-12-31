const V = 'be-kham-pha-v4';
const FILES = ['./', 'index.html', 'app.css', 'art.js', 'app.js', 'village.js', 'village-rice.js', 'village-farm.js', 'space.js', 'body.js', 'scientists.js', 'tales.js', 'careers.js', 'studio.js', 'worldtales.js', 'nature.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});

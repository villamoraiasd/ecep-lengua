/* Funciona sin conexión una vez instalada: red primero (para recibir actualizaciones) y copia en caché. */
const C = 'ecep-lengua-v3';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png',
  './data/ofi-2017.js', './data/ofi-2018.js', './data/ofi-2019.js', './data/ofi-2020.js', './data/ofi-2021.js',
  './data/ofi-2022.js', './data/ofi-2024.js', './data/nuevas.js', './data/estudio.js'];

self.addEventListener('install', e => {
  /* cada archivo por separado: si uno aún no existe, los demás igual se guardan */
  e.waitUntil(caches.open(C).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => {
    if (r.ok && r.status === 200) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});

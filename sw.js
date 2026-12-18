/* Service worker TEMAN: menyimpan tampilan aplikasi agar cepat dibuka.
   Data (Google Sheet) TIDAK disimpan di sini. Naikkan VERSI setiap ada pembaruan tampilan. */
const VERSI = 'teman-v1';
const FILE = ['./', './index.html', './config.js', './manifest.json',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(c => c.addAll(FILE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSI).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
/* Ambil versi terbaru dari internet dulu; jika gagal (tidak ada sinyal) pakai salinan tersimpan. */
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then(res => {
      const salin = res.clone();
      caches.open(VERSI).then(c => c.put(e.request, salin));
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});

/* Klinik Pro — Service Worker. Hanya meng-cache ASET STATIS.
   Permintaan ke Google Apps Script TIDAK PERNAH di-cache (data medis & sesi). */
const VERSI = 'klinikpro-2.0.0-f3';
const ASET = ['./', './index.html', './css/style.css', './js/config.js', './js/app.js', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(c => Promise.all(ASET.map(u => c.add(u).catch(() => { })))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSI).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;                                              // POST (API) lewat langsung
  if (/(^|\.)script\.google(usercontent)?\.com$/.test(u.hostname)) return;      // backend: jangan di-cache
  if (r.mode === 'navigate') {                                                 // halaman: jaringan dulu, cadangan offline
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(VERSI).then(c => c.put('./index.html', cp)); return res; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(hit => {                                  // aset: cache dulu + segarkan di latar
    const net = fetch(r).then(res => { if (res && res.ok && (u.origin === location.origin || /cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com/.test(u.hostname))) { const cp = res.clone(); caches.open(VERSI).then(c => c.put(r, cp)); } return res; }).catch(() => hit);
    return hit || net;
  }));
});

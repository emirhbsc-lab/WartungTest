// Offline-Speicher: Seite zuerst aus dem Netz, sonst aus dem Speicher; Bibliotheken aus dem Speicher
const C = 'ibs-offline-v1';
const lib = u => /cdnjs\.cloudflare|cdn\.jsdelivr|unpkg\.com|fonts\.(googleapis|gstatic)/.test(u.host);
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => e.waitUntil(caches.open(C).then(c => Promise.all((e.data || []).map(u => fetch(u).then(r => (r.ok || r.type === 'opaque') && c.put(u, r)).catch(() => {}))))));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || (u.origin !== location.origin && !lib(u))) return; // Datenbank und Karte nie zwischenspeichern
  const net = () => fetch(q).then(r => { if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(C).then(c => c.put(q, copy)); } return r; });
  e.respondWith(lib(u) ? caches.match(q).then(r => r || net()) : net().catch(() => caches.match(q, { ignoreSearch: true })));
});

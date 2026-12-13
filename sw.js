/* Çevrimdışı destek: önce ağ, ağ yoksa son kaydedilen sürüm.
   Güncellemeler hiç bekletilmez (her istek önce sunucuya gider). Sadece bu sitenin statik dosyaları saklanır. */
const AD = 'ltf-v1';
const TUR = /\.(?:html|js|css|json|webmanifest|png|webp|jpg|jpeg|svg|ico|woff2?)$/i;
self.addEventListener('install', e => {
  e.waitUntil(caches.open(AD).then(c => c.addAll(['./app.html', './config.js', './crest.webp', './manifest.webmanifest']).catch(() => {})).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== AD && k !== 'ltf-kart-resim').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  const sayfa = r.mode === 'navigate';
  if (!sayfa && !TUR.test(u.pathname)) return;
  e.respondWith(fetch(r).then(res => {
    if (res && res.ok && res.type === 'basic') { const k = res.clone(); caches.open(AD).then(c => c.put(r, k)).catch(() => {}); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (sayfa ? caches.match('./app.html') : Response.error()))));
});

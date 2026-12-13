/* Ağ durumu: service worker kaydı + çevrimdışı/çevrim içi bildirimi. config.js ve giriş sayfaları yükler. */
// Çevrimdışı destek (sw.js: önce ağ, bağlantı yoksa kayıtlı sürüm) + bağlantı durumu bildirimi.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  // Kayıt yalnız çevrim içiyken; sw.js tarayıcı önbelleğinden okunmaz; güncelleme hatası sessizce yutulur.
  window.addEventListener('load', () => {
    if (navigator.onLine === false) return;
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
      .then(r => { try { const u = r.update(); if (u && u.catch) u.catch(() => {}); } catch (e) {} })
      .catch(() => {});
  });
}
(() => {
  const T = s => (window.__lefT ? window.__lefT(s) : s);
  let el = null, t = 0;
  const goster = (yaz, kal) => {
    if (!el) {
      el = document.createElement('div');
      el.setAttribute('role', 'status');
      el.style.cssText = 'position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top));z-index:var(--z-bildirim,95);transform:translate(-50%,-140%);transition:transform var(--t-orta,.24s) var(--e-cik,ease);padding:9px 16px;border-radius:var(--r-panel,6px);background:rgba(16,22,43,.94);border:1px solid var(--cizgi-koyu,rgba(217,188,130,.22));border-top-color:var(--altin-1,#D9BC82);color:var(--yazi-1,#F1EBDD);font:600 12.5px/1.2 var(--sans,system-ui),sans-serif;letter-spacing:.02em;box-shadow:0 8px 24px rgba(0,0,0,.35);pointer-events:none;white-space:nowrap';
      document.body.appendChild(el);
    }
    el.textContent = T(yaz);
    requestAnimationFrame(() => { el.style.transform = 'translate(-50%,0)'; });
    clearTimeout(t);
    if (!kal) t = setTimeout(() => { el.style.transform = 'translate(-50%,-140%)'; }, 2600);
  };
  window.addEventListener('offline', () => goster('Çevrimdışısın · kayıtlı sürüm açık', true));
  window.addEventListener('online', () => goster('Bağlantı geri geldi'));
})();

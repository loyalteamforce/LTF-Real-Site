/* ============================================================
   OTOMATİK GÜNCELLEME: site yeniden yayınlanınca herkes kendiliğinden en yeni sürüme geçer
   - GitHub Pages her yayında bütün dosyaların Last-Modified zamanını aynı anda değiştirir.
     Dakikada bir (ve uygulamaya geri dönülünce) robots.txt'nin başlığına bakılır.
   - Yeni sürüm varsa: sayfanın kullandığı dosyalar önbellek atlanarak yeniden indirilir,
     sonra sayfa yenilenir. Bir şey yazarken ya da bir pencere açıkken beklenir.
   - Aynı sürüm için en fazla bir kez yenilenir (döngü olmaz).
   - config.js bu dosyayı kendisi yükler.
   ============================================================ */
const KONTROL = new URL('./robots.txt', import.meta.url).href;
let ilk = null;              // bu sayfanın açıldığı sürüm
const sayfaSurum = Date.parse(document.lastModified) || 0;

async function surum() {
  try {
    const r = await fetch(KONTROL, { method: 'HEAD', cache: 'no-store' });
    if (!r.ok) return null;
    return r.headers.get('last-modified') || r.headers.get('etag');
  } catch (_) { return null; }
}
const mesgul = () => {
  const a = document.activeElement;
  if (a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && !/button|checkbox|radio/.test(a.type)) || a.isContentEditable) && (a.value || a.textContent || '').trim()) return true;
  return !!document.querySelector('.em,.em-pen,.o3,.kp,.kq,.fa,.od,.kc-zoom,.kc-lu,.od.on,.st.on .st-card,.fx-sh:not([hidden]),.dl-sh.on,.kc-col .kc-ke');
};
async function tazele(v) {
  try { if (sessionStorage.getItem('lefSurum') === v) return; sessionStorage.setItem('lefSurum', v); } catch (_) {}
  // sayfanın kullandığı dosyaları önbelleği atlayarak yeniden indir (yenileyince eskisi gelmesin)
  const ayni = location.origin;
  const list = new Set([location.href.split('#')[0]]);
  performance.getEntriesByType('resource').forEach(e => { if (e.name.indexOf(ayni) === 0 && /\.(js|css|html)(\?|$)/.test(e.name)) list.add(e.name); });
  await Promise.all([...list].map(u => fetch(u, { cache: 'reload' }).catch(() => {})));
  location.reload();
}
async function bak() {
  if (document.hidden) return;
  const v = await surum(); if (!v) return;
  if (ilk === null) {
    ilk = v;
    // sayfa önbellekten eski sürümle açıldıysa (sunucudaki 1 dakikadan daha yeni) hemen güncelle
    const sv = Date.parse(v);
    if (sv && sayfaSurum && sv - sayfaSurum > 60000 && !mesgul()) tazele(v);
    return;
  }
  if (v !== ilk) { if (mesgul()) { setTimeout(bak, 15000); return; } tazele(v); }
}
setTimeout(bak, 4000);
setInterval(bak, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) bak(); });
window.__lefSurum = { bak };

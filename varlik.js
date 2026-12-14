/* ============================================================
   VARLIKLAR: resimler yalnız dosyadan gelir (kodla çizim yok).
   - Liste: assets/manifest.json -> { id, file, size, license, source }.
     id biçimi: 'kart/<kart id>', 'kapak/<hikâye adı>', 'bg/<ad>' ...
   - Dosyası olmayan resmin yerinde düz, nötr yer tutucu kalır (çağıran öğenin kendi zemini).
   - window.__varlik(id)    -> Promise<url | null>
   - window.__kartResim(k)  -> Promise<url | null>   (eski adla uyumlu)
   - window.__kapak(baslik) -> url | null (liste yüklendiyse; yoksa null)
   ============================================================ */
const KOK = new URL('./', import.meta.url).href;
let HARITA = null;
const hazir = fetch(KOK + 'assets/manifest.json', { cache: 'no-cache' })
  .then(r => (r.ok ? r.json() : null))
  .then(m => { HARITA = {}; ((m && m.assets) || []).forEach(a => { if (a && a.id && a.file) HARITA[a.id] = KOK + a.file.replace(/^\//, ''); }); return HARITA; })
  .catch(() => (HARITA = {}));

const varlik = id => hazir.then(h => h[id] || null);
window.__varlik = varlik;
window.__kartResim = k => (k && k.id ? varlik('kart/' + k.id) : Promise.resolve(null));
window.__kapak = baslik => (HARITA && HARITA['kapak/' + baslik]) || null;

/* hikâye kapakları: dosyası olanlara resim konur, olmayanlar yazılı yer tutucu olarak kalır */
const css = document.createElement('style');
css.textContent = '.mg-cover .kp{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;border-radius:inherit;pointer-events:none}' +
  '.mg-cover.has-kp::after{display:none}.mg-cover.has-kp::before{z-index:1;background:linear-gradient(180deg,transparent 40%,rgba(0,0,0,.8))}';
document.head.appendChild(css);
function kapaklar(root) {
  if (!HARITA) return;
  (root || document).querySelectorAll('.mg-cover:not(.has-kp)').forEach(c => {
    const t = (c.querySelector('b') || {}).textContent, u = t && HARITA['kapak/' + t];
    if (!u) return;
    const im = new Image(); im.className = 'kp'; im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.src = u;
    c.prepend(im); c.classList.add('has-kp');
  });
}
hazir.then(() => {
  if (!Object.keys(HARITA).some(k => k.startsWith('kapak/'))) return;   // kapak dosyası yoksa izlemeye gerek yok
  kapaklar();
  new MutationObserver(() => kapaklar()).observe(document.body, { childList: true, subtree: true });
});

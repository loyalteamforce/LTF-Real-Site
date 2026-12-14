/* ============================================================
   AD KARTLARI: sahip olduğun karakter kartının görseli, profil başlığında ve arkadaş listesinde
   - Seçim profiles.ad_karti (kart id). Takmayı sunucu denetler: karta sahip değilsen 'owned_required'.
   - Profil: kişisel banner yoksa başlık alanında ad kartı görünür (banner her zaman önceliklidir).
   - Arkadaş listesi: satırın sağında, sola doğru kaybolan ince bir görsel şerit.
   - Görsel yalnız dosyadan gelir (assets/manifest.json, 'kart/<id>'); dosyası olmayan kart listelenmez.
   - "Profil tasarımı" paneli (dolap.js) önizleme için window.__lefAdKarti kullanır.
   - config.js bu dosyayı kendisi yükler.
   ============================================================ */
import { supabase } from './config.js';

const url = k => (k && window.__kartResim ? Promise.resolve(window.__kartResim({ id: k })) : Promise.resolve(null));

const css = document.createElement('style');
css.textContent =
  '#pfAk{position:absolute;top:-6%;left:-9%;width:118%;height:112%;max-width:none;object-fit:cover;object-position:center 10%;z-index:0;pointer-events:none;opacity:0;transition:opacity var(--t-orta,.3s) ease}' +
  '#pfAk.on{opacity:1}#pfAk[hidden]{display:none}' +
  '.pf-banner.ak-var:not(.has){border-style:solid!important;border-color:color-mix(in srgb,var(--fildisi-1) 10%,transparent)!important}' +
  '.pf-banner.ak-var:not(.has) #pfAdd{align-self:end;justify-self:end;margin:0 12px 12px 0}.pf-banner.ak-var:not(.has) > :not(#pfAk){z-index:1}.pf-banner.has #pfAk{display:none}' +
  '.fr-row.ak{position:relative;isolation:isolate;overflow:hidden}' +
  '.fr-row.ak::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:var(--ak) right -6% top 16%/72% auto no-repeat;' +
  '-webkit-mask-image:linear-gradient(90deg,transparent 30%,rgba(0,0,0,.5) 70%,#000);mask-image:linear-gradient(90deg,transparent 30%,rgba(0,0,0,.5) 70%,#000);opacity:.42}' +
  '.fr-row.ak::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(90deg,transparent 40%,color-mix(in srgb,var(--gece-0,#0a0f1e) 45%,transparent))}' +
  '@media (prefers-reduced-motion:reduce){#pfAk{transition:none}}';
document.head.appendChild(css);

const memo = {};          // kullanıcı id -> ad_karti (null = yok)
async function oku(ids) {
  const eksik = ids.filter(id => !Object.prototype.hasOwnProperty.call(memo, id));
  if (eksik.length) {
    try {
      const r = await supabase.from('profiles').select('id,ad_karti').in('id', eksik);
      if (!r.error) (r.data || []).forEach(p => { if (eksik.includes(p.id)) memo[p.id] = p.ad_karti || null; });
    } catch (_) {}
    eksik.forEach(id => { if (!Object.prototype.hasOwnProperty.call(memo, id)) memo[id] = null; });
  }
  return ids.map(id => memo[id]);
}

window.__lefAdKarti = { url, memo, preview() {}, restore() {}, saved(id, k) { memo[id] = k || null; } };

/* ---------- profil başlığı ---------- */
(function profil() {
  const ban = document.getElementById('pfBan'); if (!ban) return;
  const im = document.createElement('img'); im.id = 'pfAk'; im.alt = ''; im.hidden = true; im.decoding = 'async';
  ban.prepend(im);
  let cur = null, gosterilen = null, sira = 0;
  async function goster(k) {
    const n = ++sira;
    const u = await url(k);
    if (n !== sira) return;
    gosterilen = k || null;
    if (!u) { im.hidden = true; im.classList.remove('on'); im.removeAttribute('src'); ban.classList.remove('ak-var'); return; }
    if (im.getAttribute('src') !== u) { im.classList.remove('on'); im.onload = () => im.classList.add('on'); im.src = u; }
    else im.classList.add('on');
    im.hidden = false; ban.classList.add('ak-var');
  }
  async function onProfile() {
    const P = window.__lefProfile; if (!P) return;
    if (cur !== P.id && !Object.prototype.hasOwnProperty.call(memo, P.id)) goster(null);   // başkasınınki kalmasın
    cur = P.id; const [k] = await oku([P.id]); if (cur === P.id) goster(k);
  }
  window.addEventListener('lef-profile', onProfile); onProfile();
  window.addEventListener('lef-profile-temizle', () => { cur = null; goster(null); });
  window.addEventListener('lef-equip', e => { const P = window.__lefProfile; if (P && P.mine && e.detail && 'ad_karti' in e.detail) { memo[P.id] = e.detail.ad_karti || null; goster(memo[P.id]); } });
  window.addEventListener('hashchange', () => { const P = window.__lefProfile; if (P && P.mine && location.hash.slice(1) === 'profil') { delete memo[P.id]; onProfile(); } });
  Object.assign(window.__lefAdKarti, {
    preview: goster,
    restore: () => { const P = window.__lefProfile; goster(P ? memo[P.id] : null); },
    aktif: () => gosterilen
  });
})();

/* ---------- arkadaş listesi ---------- */
let bekle = 0;
function satirlar() {
  bekle = 0;
  const rows = [...document.querySelectorAll('.fr-row:not([data-ak])')].filter(r => r.querySelector('.fr-av[data-akid]'));
  if (!rows.length) return;
  rows.forEach(r => { r.dataset.ak = ''; });
  const ids = [...new Set(rows.map(r => r.querySelector('.fr-av[data-akid]').dataset.akid))];
  oku(ids).then(() => rows.forEach(r => {
    const k = memo[r.querySelector('.fr-av[data-akid]').dataset.akid];
    if (!k) return;
    url(k).then(u => { if (!u || !r.isConnected) return; r.style.setProperty('--ak', 'url("' + u + '")'); r.classList.add('ak'); });
  }));
}
new MutationObserver(() => { if (!bekle) bekle = requestAnimationFrame(satirlar); }).observe(document.body, { childList: true, subtree: true });
satirlar();

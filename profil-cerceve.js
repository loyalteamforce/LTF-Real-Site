/* ============================================================
   PROFİL ÇERÇEVELERİ: profil ekranının kenarlarını saran süs (Mağaza'dan alınır)
   - İlk tasarım: Mor Kelebek (mor kelebekler, sarmaşıklar). Resmi cerceveler/pcer-mor.webp, arka planı yok.
   - Profili sarar: banner'ın üstünden biyografinin altına kadar, sayfayla birlikte kayar; köşeler oranını korur.
   - Tıklamaları engellemez, animasyon yok.
   - Seçim profiles.pf_cerceve sütunundadır; herkes başkasının profil çerçevesini görür.
   - Mağaza ve "Profil tasarımı" paneli önizleme için window.__lefPcer kullanır.
   - Yeni tasarım: cerceveler/pcer-ANAHTAR.webp ekle, PC listesine bir satır yaz,
     SQL'deki pf_cerceve listesine anahtarı ekle (profil-cerceve-kurulum.sql).
   - config.js bu dosyayı kendisi yükler.
   ============================================================ */
import { supabase } from './config.js';

// S: resmin kenarı (kare, px), c: köşe parçasının boyu (resim pikseli)
const PC = {
  mor: { n: 'Mor Kelebek', S: 1080, c: 380 }
};
const url = k => new URL('./cerceveler/pcer-' + k + '.webp', import.meta.url).href;

// Mağaza / panel önizlemesi: koyu örnek ekran ve etrafında çerçeve
function preview(canvas, k, w, h, dpr) {
  const P = PC[k]; if (!P) return;
  dpr = dpr || Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
  const im = new Image();
  im.onload = () => {
    const x = canvas.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
    const s = Math.min(w, h), ox = (w - s) / 2, oy = (h - s) / 2;
    x.fillStyle = '#17141d'; x.beginPath(); x.roundRect ? x.roundRect(ox, oy, s, s, 10) : x.rect(ox, oy, s, s); x.fill();
    x.drawImage(im, ox, oy, s, s);
  };
  im.src = url(k);
}
window.__lefPcer = { PC, preview, name: k => (PC[k] ? PC[k].n : ''), apply() {}, restore() {}, saved() {} };

(function main() {
  const pv = document.getElementById('v-profil'); if (!pv) return;
  const css = document.createElement('style');
  css.textContent =
    '#v-profil{position:relative}' +
    '.pcer{position:absolute;left:0;top:0;z-index:6;pointer-events:none;border-style:solid;border-color:transparent;box-sizing:border-box;' +
    'border-width:var(--pc-w);border-image-repeat:stretch;display:none;' +
    // koyu temalarda da seçilsin: hafif parlaklık + açık renkli dış ışık (açık zeminde fark edilmez)
    'filter:brightness(1.22) saturate(1.25) drop-shadow(0 0 3px rgba(255,235,255,.55)) drop-shadow(0 0 10px rgba(200,150,255,.45))}' +
    '.pcer.on{display:block}';
  document.head.appendChild(css);
  const el = document.createElement('div'); el.className = 'pcer'; el.setAttribute('aria-hidden', 'true'); pv.appendChild(el);
  // Çerçeve profili sarar: banner'ın üstünden biyografinin altına kadar (sayfayla birlikte kayar)
  function size() {
    const k = el.dataset.k, P = PC[k]; if (!P) return;
    const bw = pv.querySelector('.pf-bwrap'), bio = pv.querySelector('#bio') || pv.querySelector('.bio');
    if (!bw || !bw.offsetWidth) return;
    const pr = pv.getBoundingClientRect(), r1 = bw.getBoundingClientRect(), r2 = (bio && bio.offsetHeight ? bio : bw).getBoundingClientRect();
    const pad = 10, L = Math.min(r1.left, r2.left) - pr.left - pad, T = r1.top - pr.top - pad;
    const Wd = Math.max(r1.right, r2.right) - pr.left + pad - L, Hd = r2.bottom - pr.top + pad + 18 - T;
    el.style.left = L + 'px'; el.style.top = T + 'px'; el.style.width = Wd + 'px'; el.style.height = Hd + 'px';
    const w = Math.round(Math.min(Wd, Hd) * (P.c / P.S) * .9);
    el.style.setProperty('--pc-w', Math.max(70, Math.min(w, 260)) + 'px');
  }
  if (window.ResizeObserver) { const ro = new ResizeObserver(() => size()); ro.observe(pv); }
  new MutationObserver(() => requestAnimationFrame(size)).observe(pv, { attributes: true, attributeFilter: ['class'] });
  function apply(k) {
    const P = PC[k];
    if (!P) { el.classList.remove('on'); delete el.dataset.k; return; }
    el.dataset.k = k;
    el.style.borderImageSource = 'url(' + url(k) + ')';
    el.style.borderImageSlice = String(P.c);
    el.classList.add('on'); size(); requestAnimationFrame(size); setTimeout(size, 400);
  }
  window.addEventListener('resize', size);

  const memo = {};
  async function load(id) {
    if (Object.prototype.hasOwnProperty.call(memo, id)) return memo[id];
    try {
      const r = await supabase.from('profiles').select('pf_cerceve').eq('id', id).maybeSingle();
      if (r.error) return null; memo[id] = (r.data && r.data.pf_cerceve) || null; return memo[id];
    } catch (_) { return null; }
  }
  let cur = null;
  async function onProfile() { const P = window.__lefProfile; if (!P) return;
    if (cur !== P.id && !Object.prototype.hasOwnProperty.call(memo, P.id)) apply(null);
    cur = P.id; const k = await load(P.id); if (cur === P.id) apply(k); }
  window.addEventListener('lef-profile', onProfile); onProfile();
  window.addEventListener('lef-profile-temizle', () => { cur = null; apply(null); });

  // Profil sekmesine her girişte kendi profilinin takılı seçimini sunucudan yeniden oku:
  // Mağaza'dan / başka sekmeden / başka cihazdan takılan şey yenilemeden görünür.
  function fresh() { const P = window.__lefProfile; if (P && P.mine && location.hash.slice(1) === 'profil') { delete memo[P.id]; onProfile(); } }
  window.addEventListener('hashchange', fresh);
  window.addEventListener('lef-equip', () => { const P = window.__lefProfile; if (P && P.mine) { delete memo[P.id]; onProfile(); } });
  Object.assign(window.__lefPcer, {
    apply,
    restore: () => { const P = window.__lefProfile; apply(P ? memo[P.id] : null); },
    saved: (id, k) => { memo[id] = k || null; }
  });
})();

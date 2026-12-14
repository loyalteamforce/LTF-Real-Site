/* ============================================================
   AYLIK GİRİŞ TAKVİMİ — ödül yalnız sunucudan (giris_durum / giris_al RPC, giris-takvimi-kurulum.sql).
   - Ayın kaçıncı girişiyse o kutu açılır; kaçırılan gün sonradan alınamaz, ay başında sıfırlanır.
   - Her kutu 20 puan; 7., 14., 21., 28. kutu 60 puan (tutarı sunucu belirler, burada yalnız gösterilir).
   - Oyun günü Türkiye saatiyle 04:00'te değişir. Günün ilk girişinde lobide bir kez kendiliğinden açılır.
   - window.__lefGiris.ac() menüden açar.
   ============================================================ */
import { supabase } from './config-temel.js';
import { ikon } from './ikonlar.js';
const T = s => (window.__lefT ? window.__lefT(s) : s);
const ses = a => { try { window.__lefSes && window.__lefSes.play(a); } catch (_) {} };
const en = () => window.__lefDil === 'en';
const fmt = n => Number(n || 0).toLocaleString(en() ? 'en-US' : 'tr-TR');

const css = document.createElement('style');
css.textContent = `
.gt-ust{ display:flex; align-items:flex-end; justify-content:space-between; gap:12px; margin-bottom:16px; }
.gt-ust small{ display:block; font-size:11px; letter-spacing:.12em; text-transform:uppercase; color:var(--altin-1,#C9A43A); margin-bottom:4px; }
.gt-ust b{ font:700 20px/1.2 var(--serif); }
.gt-ust span{ font-size:12px; color:var(--yazi-2); text-align:right; font-variant-numeric:tabular-nums; }
.gt-iz{ display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:8px; }
@media (max-width:380px){ .gt-iz{ gap:6px; } .gt-k small{ font-size:9.5px; letter-spacing:-.01em; } }
.gt-k{ position:relative; display:flex; flex-direction:column; align-items:center; justify-content:space-between; gap:4px; aspect-ratio:1/1.18; padding:8px 4px 7px; border-radius:10px;
  border:1px solid var(--cizgi-koyu,rgba(255,255,255,.08)); background:var(--gece-1,#10162B); font-variant-numeric:tabular-nums; }
.gt-k small{ font-size:10px; color:var(--yazi-2); }
.gt-k svg{ width:20px; height:20px; fill:none; stroke:var(--altin-1,#C9A43A); stroke-width:1.6; stroke-linecap:round; stroke-linejoin:round; }
.gt-k b{ font-size:13px; font-weight:700; }
.gt-k.buyuk{ background:color-mix(in srgb,var(--altin-1,#C9A43A) 9%,var(--gece-1,#10162B)); border-color:color-mix(in srgb,var(--altin-1,#C9A43A) 30%,transparent); }
.gt-k.buyuk b{ color:var(--altin-1,#C9A43A); }
.gt-k.alindi{ opacity:.42; }
.gt-k.alindi::after{ content:""; position:absolute; inset:0; border-radius:inherit; background:no-repeat center/22px url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23C9A43A' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 6 9 17l-5-5'/%3E%3C/svg%3E"); }
.gt-k.alindi svg, .gt-k.alindi b{ visibility:hidden; }
.gt-k.siradaki{ border-color:var(--altin-1,#C9A43A); box-shadow:inset 0 0 0 1px var(--altin-1,#C9A43A); }
.gt-k.damga{ animation:gtDamga 260ms cubic-bezier(.2,.8,.2,1); }
@keyframes gtDamga{ 0%{ transform:scale(1.12); } 100%{ transform:none; } }
html.ltf-azalt .gt-k.damga{ animation:none; }
.gt-alt{ position:sticky; bottom:0; margin-top:18px; padding-top:12px; background:linear-gradient(transparent, var(--gece-0,#0A0F22) 30%); }
.gt-al{ width:100%; height:50px; border:0; border-radius:12px; background:var(--altin-1,#C9A43A); color:var(--murekkep-1,#141414); font:inherit; font-size:15px; font-weight:700; cursor:pointer; transition:transform 100ms ease-out, opacity .2s; }
.gt-al:active{ transform:scale(.98); }
.gt-al:disabled{ background:var(--gece-2,#1A2140); color:var(--yazi-2); cursor:default; }
.gt-not{ margin-top:10px; font-size:12px; line-height:1.5; color:var(--yazi-2); text-align:center; }
.gt-yok{ padding:40px 0; text-align:center; color:var(--yazi-2); }`;
document.head.appendChild(css);

let D = null;   // son durum
const durumAl = async () => { const { data, error } = await supabase.rpc('giris_durum'); if (error) throw error; D = data; return data; };
const saat = iso => { try { return new Date(iso).toLocaleTimeString(en() ? 'en-GB' : 'tr-TR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' }); } catch (_) { return '04:00'; } };

function ciz(g) {
  const d = D, ay = new Date(d.ay + 'T12:00:00');
  const ayAd = ay.toLocaleDateString(en() ? 'en-GB' : 'tr-TR', { month: 'long', year: 'numeric' });
  const siradaki = d.bugun_alindi ? -1 : d.alinan + 1;
  g.innerHTML = `<div class="gt-ust"><div><small></small><b></b></div><span></span></div><div class="gt-iz" role="list"></div>
    <div class="gt-alt"><button type="button" class="gt-al"></button><p class="gt-not"></p></div>`;
  g.querySelector('.gt-ust small').textContent = ayAd;
  g.querySelector('.gt-ust b').textContent = T('Bu ay #. giriş').replace('#', d.alinan);
  g.querySelector('.gt-ust span').textContent = T('Yenilenme') + ' ' + saat(d.yenilenme);
  const iz = g.querySelector('.gt-iz');
  d.odul.forEach((p, i) => {
    const s = i + 1, k = document.createElement('div'); k.setAttribute('role', 'listitem');
    k.className = 'gt-k' + (p > 20 ? ' buyuk' : '') + (s <= d.alinan ? ' alindi' : '') + (s === siradaki ? ' siradaki' : '');
    k.innerHTML = `<small></small>${ikon('para')}<b>${fmt(p)}</b>`;
    k.querySelector('small').textContent = T('#. gün').replace('#', s);
    k.setAttribute('aria-label', T('#. gün').replace('#', s) + ', ' + fmt(p) + ' ' + T('puan') + (s <= d.alinan ? ', ' + T('alındı') : ''));
    iz.appendChild(k);
  });
  const b = g.querySelector('.gt-al'), not = g.querySelector('.gt-not');
  if (d.bugun_alindi) { b.disabled = true; b.textContent = T('Bugünkü ödül alındı'); not.textContent = T('Yarın yeni kutu açılır. Kaçırılan gün sonradan alınamaz.'); }
  else if (d.alinan >= d.gun_sayisi) { b.disabled = true; b.textContent = T('Bu ayın bütün ödülleri alındı'); }
  else {
    b.textContent = T('Bugünü al') + ' · +' + fmt(d.odul[d.alinan]);
    not.textContent = T('Kaçırılan gün sonradan alınamaz. Takvim ay başında sıfırlanır.');
    b.addEventListener('click', () => al(g, b));
  }
}

async function al(g, b) {
  b.disabled = true;
  try {
    const { data, error } = await supabase.rpc('giris_al'); if (error) throw error;
    D = data; ciz(g);
    const pb = document.querySelector('.ae .ae-para b'); if (pb && data.bakiye != null) pb.textContent = fmt(data.bakiye);
    if (data.yeni) {
      const k = g.querySelectorAll('.gt-k')[data.sira - 1]; if (k) k.classList.add('damga');
      ses('esya');
      try { window.__lefWallet && window.__lefWallet.refresh(); } catch (_) {}
      if (window.__lefEsya) window.__lefEsya([{ ad: 'Puan', adet: data.puan }]);
      window.dispatchEvent(new Event('lef-gorev'));   // günlük görev "Günün selamı" tamamlandı
    }
    gostergeler();
  } catch (_) {
    b.disabled = false;
    const n = g.querySelector('.gt-not'); if (n) n.textContent = T('Ödül şu an alınamadı, biraz sonra tekrar dene.');
    ses('hata');
  }
}

export async function ac() {
  const { ac: ekran } = await import('./alt-ekran.js');
  const { govde } = ekran({ baslik: 'Giriş takvimi', icerik: '' });
  try { await durumAl(); ciz(govde); }
  catch (_) { govde.innerHTML = '<p class="gt-yok"></p>'; govde.firstChild.textContent = T('Takvimi görmek için giriş yapmalısın.'); }
}

/* Alınacak ödül varsa lobideki Menü düğmesinde ve menü kutusunda kırmızı nokta */
function gostergeler() {
  const bekliyor = !!(D && !D.bugun_alindi && D.alinan < D.gun_sayisi);
  window.__lefGirisBekliyor = bekliyor;
  document.querySelectorAll('.lb-h[data-menu]').forEach(h => {
    const u = h.querySelector('u'); if (bekliyor && !u) h.insertAdjacentHTML('beforeend', '<u aria-hidden="true"></u>'); else if (!bekliyor && u) u.remove();
  });
}

window.__lefGiris = { ac, durum: () => D };

/* Günün ilk girişinde (oyun günü başına bir kez) lobide kendiliğinden aç */
(async () => {
  const { data } = await supabase.auth.getSession().catch(() => ({ data: null }));
  if (!data || !data.session) return;
  try { await durumAl(); } catch (_) { return; }
  gostergeler();
  if (D.bugun_alindi || D.alinan >= D.gun_sayisi) return;
  const anahtar = D.ay + ':' + D.alinan;
  let gosterildi = ''; try { gosterildi = localStorage.getItem('lefGirisGoster') || ''; } catch (_) {}
  if (gosterildi === anahtar) return;
  const bekle = () => {
    const ana = document.getElementById('v-ana-sayfa');
    const orta = document.elementFromPoint(innerWidth / 2, innerHeight / 2);   // ortada açık bir pencere varsa bekle
    const mesgul = !orta || !orta.closest('#app');
    if (!ana || !ana.classList.contains('on') || mesgul || document.hidden) return false;
    try { localStorage.setItem('lefGirisGoster', anahtar); } catch (_) {}
    ac(); return true;
  };
  let n = 0; const t = setInterval(() => { if (bekle() || ++n > 40) clearInterval(t); }, 1500);
})();

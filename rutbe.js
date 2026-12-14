/* ============================================================
   MACERA RÜTBESİ — hesap seviyesi. XP ve ödül yalnız sunucuda (macera-rutbesi-kurulum.sql):
   rutbe_durum() okur, rutbe_odul_al() bekleyen rütbe ödüllerini bir kerede verir.
   - lobi: adın üstünde "Rütbe N" + ince XP çizgisi
   - Lefi menüsü başlığı: rütbe satırı (dokununca rütbe ekranı)
   - rütbe ekranı: büyük rütbe, XP çizgisi, ödüller, XP kaynakları
   - rütbe yükselince kısa, sade bir duyuru
   ============================================================ */
import { supabase } from './config-temel.js';
import { ac as ekranAc } from './alt-ekran.js';
import { ikon } from './ikonlar.js';
const T = s => (window.__lefT ? window.__lefT(s) : s);
const Tn = (s, ...n) => { let i = 0; return T(s).replace(/#/g, () => n[i++]); };
const ses = a => { try { window.__lefSes && window.__lefSes.play(a); } catch (_) {} };
const fmt = n => Number(n || 0).toLocaleString(window.__lefDil === 'en' ? 'en-US' : 'tr-TR');
const yuzde = d => d.gerekli ? Math.min(100, Math.round(d.seviyede / d.gerekli * 100)) : 100;
const ANAHTAR = 'lefRutbe';

const css = document.createElement('style');
css.textContent = `
.am-ad.rt-var > small{ display:none; }
.rt-cip{ display:flex; align-items:center; gap:8px; height:14px; }
.rt-cip em{ font-style:normal; font-size:11px; letter-spacing:.08em; text-transform:uppercase; color:var(--altin-1,#C9A43A); font-variant-numeric:tabular-nums; white-space:nowrap; }
.rt-cip i, .lm-rt i, .rt-bar{ display:block; height:3px; border-radius:2px; background:color-mix(in srgb,var(--yazi-1) 14%,transparent); overflow:hidden; }
.rt-cip i{ width:44px; }
.rt-cip i::after, .lm-rt i::after, .rt-bar::after{ content:""; display:block; height:100%; width:var(--o,0%); background:var(--altin-1,#C9A43A); transition:width .5s ease; }
.lm-rt{ display:flex; align-items:center; gap:8px; margin:2px 0 4px; padding:0; border:0; background:none; color:var(--yazi-2); font:inherit; font-size:12px; cursor:pointer; text-align:left; }
.lm-rt em{ font-style:normal; color:var(--altin-1,#C9A43A); letter-spacing:.06em; text-transform:uppercase; font-size:11px; white-space:nowrap; }
.lm-rt i{ width:56px; flex:none; }
.lm-rt u{ text-decoration:none; color:var(--altin-1,#C9A43A); }
.rt{ display:flex; flex-direction:column; gap:22px; }
.rt-bas{ display:flex; flex-direction:column; align-items:center; gap:6px; padding:18px 0 4px; text-align:center; }
.rt-bas small{ font-size:11px; letter-spacing:.14em; text-transform:uppercase; color:var(--yazi-2); }
.rt-bas b{ font:700 64px/1 var(--serif); color:var(--yazi-1); font-variant-numeric:tabular-nums; }
.rt-bas b sub{ font-size:16px; font-weight:400; color:var(--yazi-2); vertical-align:baseline; margin-left:4px; }
.rt-bar{ width:100%; height:4px; margin-top:10px; }
.rt-xp{ display:flex; justify-content:space-between; width:100%; font-size:12px; color:var(--yazi-2); font-variant-numeric:tabular-nums; }
.rt h3{ margin:0 0 8px; font-size:11px; font-weight:600; letter-spacing:.12em; text-transform:uppercase; color:var(--altin-1,#C9A43A); }
.rt-liste{ display:flex; flex-direction:column; border-top:1px solid var(--cizgi-koyu,rgba(255,255,255,.08)); }
.rt-sat{ display:flex; align-items:center; justify-content:space-between; gap:12px; min-height:48px; border-bottom:1px solid var(--cizgi-koyu,rgba(255,255,255,.08)); font-size:14px; }
.rt-sat span{ color:var(--yazi-1); } .rt-sat em{ font-style:normal; color:var(--yazi-2); font-variant-numeric:tabular-nums; white-space:nowrap; }
.rt-sat.hazir em{ color:var(--altin-1,#C9A43A); }
.rt-sat.kilit span{ color:var(--yazi-2); }
.rt-al{ width:100%; height:48px; margin-top:12px; border:0; border-radius:12px; background:var(--altin-1,#C9A43A); color:var(--murekkep-1,#141414); font:inherit; font-weight:700; font-size:15px; cursor:pointer; transition:transform 100ms ease-out, opacity .2s; }
.rt-al:active{ transform:scale(.98); } .rt-al:disabled{ opacity:.5; cursor:default; }
.rt-not{ margin:0; font-size:12px; line-height:1.5; color:var(--yazi-2); }
.rt-yuk{ position:fixed; inset:0; z-index:80; display:grid; place-items:center; padding:24px; background:color-mix(in srgb,var(--gece-0,#0A0F22) 86%,transparent); animation:rtGir 240ms ease-out both; cursor:pointer; }
.rt-yuk.cik{ animation:rtCik 180ms ease-in both; }
.rt-yuk div{ display:flex; flex-direction:column; align-items:center; gap:10px; text-align:center; }
.rt-yuk small{ font-size:11px; letter-spacing:.16em; text-transform:uppercase; color:var(--altin-1,#C9A43A); }
.rt-yuk b{ font:700 88px/1 var(--serif); color:var(--yazi-1); font-variant-numeric:tabular-nums; animation:rtSayi 420ms cubic-bezier(.2,.8,.2,1) 80ms both; }
.rt-yuk hr{ width:120px; height:1px; margin:4px 0; border:0; background:var(--altin-1,#C9A43A); transform-origin:center; animation:rtCizgi 420ms ease-out 160ms both; }
.rt-yuk span{ font-size:13px; color:var(--yazi-2); }
@keyframes rtGir{ from{ opacity:0; } } @keyframes rtCik{ to{ opacity:0; } }
@keyframes rtSayi{ from{ opacity:0; transform:translateY(10px); } }
@keyframes rtCizgi{ from{ transform:scaleX(0); } }
html.ltf-azalt .rt-yuk, html.ltf-azalt .rt-yuk *{ animation:none !important; }`;
document.head.appendChild(css);

let R = null;          // null: bilinmiyor, false: oturum yok
let ekran = null;      // açık rütbe ekranı { govde, kapat }

function sakla(n) { try { localStorage.setItem(ANAHTAR, String(n)); } catch (_) {} }
function oku() { try { return +localStorage.getItem(ANAHTAR) || 0; } catch (_) { return 0; } }

async function yukle(duyur = true) {
  try {
    const { data, error } = await supabase.rpc('rutbe_durum'); if (error || !data) return;
    const once = oku();
    R = data; sakla(R.seviye);
    if (duyur && once && R.seviye > once) yukseldi(R.seviye);
    ciz();
  } catch (_) {}
}
let zT = 0; const yenile = (ms = 700) => { clearTimeout(zT); zT = setTimeout(yukle, ms); };

function ciz() {
  window.__lefRutbeBekliyor = !!(R && R.bekleyen && R.bekleyen.length);
  const ad = document.querySelector('#v-ana-sayfa .am-ad');
  if (ad && R) {
    let c = ad.querySelector('.rt-cip');
    if (!c) { c = document.createElement('span'); c.className = 'rt-cip'; c.innerHTML = '<em></em><i></i>'; ad.prepend(c); }
    ad.classList.add('rt-var');
    c.querySelector('em').textContent = Tn('Rütbe #', R.seviye);
    c.querySelector('i').style.setProperty('--o', yuzde(R) + '%');
  }
  document.querySelectorAll('.lm-rt').forEach(satirDoldur);
  if (ekran && ekran.govde.isConnected) govdeCiz(ekran.govde);
}

function satirDoldur(b) {
  if (!R) { b.hidden = true; return; }
  b.hidden = false;
  b.innerHTML = '<em></em><i></i><span></span>';
  b.querySelector('em').textContent = Tn('Rütbe #', R.seviye);
  b.querySelector('i').style.setProperty('--o', yuzde(R) + '%');
  const s = b.querySelector('span');
  if (R.bekleyen && R.bekleyen.length) { s.innerHTML = '<u></u>'; s.firstChild.textContent = T('Ödül hazır'); }
  else s.textContent = R.gerekli ? fmt(R.seviyede) + ' / ' + fmt(R.gerekli) + ' XP' : T('En yüksek rütbe');
}

// Lefi menüsü başlığı için satır
function satir() {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'lm-rt'; b.setAttribute('data-ses-tur', 'tik');
  b.setAttribute('aria-label', T('Macera rütbesi'));
  satirDoldur(b);
  b.addEventListener('click', () => { if (window.__lefMenu) window.__lefMenu.kapat(); setTimeout(ac, 60); });
  return b;
}

const KAYNAK = [['Giriş takvimi', 50], ['Her günlük görev', 100], ['Günün bonusu', 200]];

function govdeCiz(g) {
  if (!R) { g.innerHTML = `<p class="rt-not">${T('Rütbeni görmek için giriş yap.')}</p>`; return; }
  const bek = R.bekleyen || [], top = bek.reduce((a, x) => a + x.puan, 0);
  const sonraki = []; for (let r = R.seviye + 1; r <= Math.min(R.max || 60, R.seviye + 5); r++) sonraki.push({ rutbe: r, puan: r % 5 === 0 ? 80 : 20 });
  g.innerHTML = `<div class="rt">
    <div class="rt-bas"><small>${T('Macera rütbesi')}</small><b></b><span class="rt-bar"></span><div class="rt-xp"><span></span><span></span></div></div>
    <section><h3>${T('Rütbe ödülleri')}</h3><div class="rt-liste rt-od"></div></section>
    <section><h3>${T('XP kazanma yolları')}</h3><div class="rt-liste rt-ky"></div>
    <p class="rt-not" style="margin-top:10px">${T('XP harcanmaz, rütbe düşmez. Günde en fazla 650 XP.')}</p></section></div>`;
  const b = g.querySelector('.rt-bas b'); b.textContent = R.seviye; b.insertAdjacentHTML('beforeend', `<sub>/ ${R.max || 60}</sub>`);
  g.querySelector('.rt-bar').style.setProperty('--o', yuzde(R) + '%');
  const xp = g.querySelectorAll('.rt-xp span');
  xp[0].textContent = R.gerekli ? fmt(R.seviyede) + ' / ' + fmt(R.gerekli) + ' XP' : T('En yüksek rütbe');
  xp[1].textContent = Tn('Toplam # XP', fmt(R.xp));
  const od = g.querySelector('.rt-od');
  const satirEkle = (kap, sol, sag, cls) => { const d = document.createElement('div'); d.className = 'rt-sat' + (cls ? ' ' + cls : ''); d.innerHTML = '<span></span><em></em>'; d.firstChild.textContent = sol; d.lastChild.textContent = sag; kap.appendChild(d); };
  (bek.length ? bek : sonraki).forEach(x => satirEkle(od, Tn('Rütbe #', x.rutbe), '+' + x.puan + ' ' + T('puan'), bek.length ? 'hazir' : 'kilit'));
  if (bek.length) {
    const al = document.createElement('button'); al.type = 'button'; al.className = 'rt-al'; al.textContent = Tn('Hepsini al (+#)', top);
    al.addEventListener('click', () => odulAl(al));
    od.after(al);
  }
  const ky = g.querySelector('.rt-ky');
  KAYNAK.forEach(([a, n]) => satirEkle(ky, T(a), '+' + n + ' XP'));
}

async function odulAl(btn) {
  btn.disabled = true;
  try {
    const { data, error } = await supabase.rpc('rutbe_odul_al'); if (error) throw error;
    R = Object.assign({}, data); delete R.puan; delete R.bakiye;
    ses('esya');
    if (window.__lefEsya) window.__lefEsya([{ ad: 'Puan', adet: data.puan }]);
    const p = document.querySelector('.ae .ae-para b'); if (p && data.bakiye != null) p.textContent = fmt(data.bakiye);
    try { window.__lefWallet && window.__lefWallet.refresh(); } catch (_) {}
    ciz();
  } catch (e) { btn.disabled = false; ses('hata'); yukle(false); }
}

export function ac() {
  if (ekran && ekran.govde.isConnected) return;
  const kap = document.createElement('div');
  govdeCiz(kap);
  ekran = ekranAc({ baslik: 'Macera rütbesi', icerik: kap, kapaninca: () => { ekran = null; } });
  yukle();
}

function yukseldi(n) {
  if (document.querySelector('.rt-yuk')) return;
  const el = document.createElement('div'); el.className = 'rt-yuk'; el.setAttribute('role', 'status');
  el.innerHTML = `<div><small>${T('Rütbe yükseldi')}</small><b></b><hr><span>${T('Ödülün rütbe ekranında')}</span></div>`;
  el.querySelector('b').textContent = n;
  let bitti = false;
  const kapat = () => { if (bitti) return; bitti = true; removeEventListener('keydown', esc, true); el.classList.add('cik'); setTimeout(() => el.remove(), 180); };
  const esc = e => { if (e.key === 'Escape') { e.stopPropagation(); kapat(); } };
  addEventListener('keydown', esc, true);
  el.addEventListener('click', kapat);
  document.body.appendChild(el); ses('basari');
  setTimeout(kapat, 2800);
}

window.addEventListener('lef-gorev', () => yenile(1500));   // takvim ödülü (sunucu XP verdi)
window.addEventListener('lef-gunluk', () => yenile());       // görev ödülü / görev durumu yenilendi
document.addEventListener('visibilitychange', () => { if (!document.hidden && R) yenile(400); });
window.addEventListener('hashchange', () => setTimeout(ciz, 50));
supabase.auth.getSession().then(r => { if (r && r.data && r.data.session) yukle(); else R = false; }).catch(() => {});
setTimeout(ciz, 900);
window.__lefRutbe = { ac, satir, durum: () => R, yenile: yukle };

/* ============================================================
   ETKİNLİK: "Kış Masalları" (kis-2026)
   - Görevler, Kar Kristali ve etkinlik mağazası SUNUCUDA (kis-etkinlik-kurulum.sql):
     etkinlik_durum / etkinlik_gorev_al / etkinlik_magaza_al. İlerleme sunucu kayıtlarından
     sayılır (giriş takvimi, hikâye ödülleri, günlük bonus, çekiliş); tarayıcı hiçbir şey vermez.
   - Ekran alt-ekran kabuğunda açılır: üstte etkinlik kartı + kalan süre + kristal,
     altta Görevler, Mağaza, Kurallar.
   - Keşfet'te "Etkinlik" kutusu; window.__lefEtkinlik.open().
   ============================================================ */
import { supabase } from './config.js';

const ETK = { anahtar: 'kis-2026', ad: 'Kış Masalları', kart: 'ay-isiginda-soz--ela', bitis: new Date('2027-01-01T00:00:00+03:00') };
const T = s => (window.__lefT ? window.__lefT(s) : s);
const ses = n => { try { window.__lefSes && window.__lefSes.play(n); } catch (_) {} };
const KAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="m9 4 3 2.5L15 4M9 20l3-2.5 3 2.5M4.2 10.2l3.7-.4-1.6-3.4M19.8 13.8l-3.7.4 1.6 3.4M4.2 13.8l3.7.4-1.6 3.4M19.8 10.2l-3.7-.4 1.6-3.4"/></svg>';

const GOREV = {
  giris3: { ad: 'Takvimden 3 günün ödülünü al', git: () => import('./giris-takvim.js').then(m => m.ac()) },
  giris7: { ad: 'Takvimden 7 günün ödülünü al', git: () => import('./giris-takvim.js').then(m => m.ac()) },
  hikaye1: { ad: 'Bir hikâyeyi baştan sona oku', git: () => { location.hash = 'manga'; } },
  hikaye3: { ad: '3 hikâyeyi baştan sona oku', git: () => { location.hash = 'manga'; } },
  bonus3: { ad: 'Günlük görev bonusunu 3 gün al', git: () => window.__lefGorevler && window.__lefGorevler.open() },
  cekilis10: { ad: '10 kart çek', git: () => { location.hash = 'magaza'; scrollTo(0, 0); } }
};

const css = document.createElement('style');
css.textContent = `
.ek{ display:flex; flex-direction:column; gap:22px; }
.ek-ust{ display:grid; grid-template-columns:118px 1fr; gap:16px; align-items:center; }
.ek-kw .kc-card{ width:100%; }
.ek-bil small{ display:block; font-size:11px; letter-spacing:.18em; text-transform:uppercase; color:var(--altin-1,#C9A43A); }
.ek-bil h3{ margin:6px 0 4px; font-family:var(--serif,'Cormorant Garamond',serif); font-size:28px; line-height:1.1; font-weight:600; }
.ek-bil p{ margin:0; font-size:13px; color:var(--yazi-2); }
.ek-kr{ display:inline-flex; align-items:center; gap:6px; margin-top:12px; height:32px; padding:0 12px; border-radius:999px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); font-weight:700; font-size:14px; font-variant-numeric:tabular-nums; }
.ek svg{ width:16px; height:16px; fill:none; stroke:currentColor; stroke-width:1.6; stroke-linecap:round; stroke-linejoin:round; }
.ek-kr svg{ color:#9fc6dc; }
.ek-h{ display:flex; justify-content:space-between; align-items:baseline; margin:0 0 8px; font-size:12px; letter-spacing:.14em; text-transform:uppercase; color:var(--yazi-2); font-weight:600; }
.ek-h em{ font-style:normal; letter-spacing:0; text-transform:none; font-variant-numeric:tabular-nums; }
.ek-ls{ border-top:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); }
.ek-s{ display:grid; grid-template-columns:1fr auto; gap:6px 14px; align-items:center; padding:14px 2px; border-bottom:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); }
.ek-s b{ font-size:14px; font-weight:600; line-height:1.35; }
.ek-s .ek-il{ grid-column:1; display:flex; align-items:center; gap:10px; font-size:12px; color:var(--yazi-2); font-variant-numeric:tabular-nums; }
.ek-il span{ flex:1; max-width:160px; height:3px; border-radius:2px; background:rgba(255,255,255,.1); overflow:hidden; }
.ek-il i{ display:block; height:100%; background:var(--altin-1,#C9A43A); }
.ek-il strong{ display:inline-flex; align-items:center; gap:4px; color:var(--yazi-1); font-weight:600; }
.ek-il strong svg{ width:13px; height:13px; color:#9fc6dc; }
.ek-s button{ grid-column:2; grid-row:1 / span 2; min-width:78px; height:34px; padding:0 14px; border-radius:999px; font:inherit; font-size:13px; font-weight:700; cursor:pointer;
  border:1px solid var(--cizgi-koyu,rgba(255,255,255,.14)); background:transparent; color:var(--yazi-1); }
.ek-s button.al{ border-color:transparent; background:var(--altin-1,#C9A43A); color:#16130a; }
.ek-s button.on{ border-color:var(--altin-1,#C9A43A); color:var(--altin-1,#C9A43A); }
.ek-s button:disabled{ cursor:default; color:var(--yazi-2); opacity:.7; }
.ek-s.bitti b{ color:var(--yazi-2); }
.ek-ur{ display:grid; grid-template-columns:44px 1fr auto; gap:12px; align-items:center; padding:12px 2px; border-bottom:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); }
.ek-ur .ik{ width:44px; height:44px; border-radius:8px; display:grid; place-items:center; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.12)); background:rgba(255,255,255,.03); font-weight:700; color:var(--altin-1,#C9A43A); overflow:hidden; }
.ek-ur .ik img{ width:100%; height:100%; object-fit:cover; }
.ek-ur div b{ display:block; font-size:14px; font-weight:600; }
.ek-ur div small{ font-size:12px; color:var(--yazi-2); font-variant-numeric:tabular-nums; }
.ek-ur button{ min-width:86px; height:34px; padding:0 12px; border-radius:999px; font:inherit; font-size:13px; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; gap:5px;
  border:1px solid var(--cizgi-koyu,rgba(255,255,255,.14)); background:transparent; color:var(--yazi-1); font-variant-numeric:tabular-nums; }
.ek-ur button svg{ width:13px; height:13px; color:#9fc6dc; }
.ek-ur button.on{ border-color:var(--altin-1,#C9A43A); background:var(--altin-1,#C9A43A); color:#16130a; }
.ek-ur button.on svg{ color:#16130a; }
.ek-ur button:disabled{ cursor:default; opacity:.55; }
.ek-ku{ margin:0; padding:0 0 0 18px; font-size:13px; line-height:1.65; color:var(--yazi-2); }
.ek-msg{ min-height:18px; margin:-10px 0 0; font-size:13px; color:var(--yazi-2); }
.ek-bos{ font-size:14px; color:var(--yazi-2); }
.ek-git{ height:44px; border-radius:999px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.14)); background:transparent; color:var(--yazi-1); font:inherit; font-size:14px; font-weight:600; cursor:pointer; }
@media (min-width:640px){ .ek-ust{ grid-template-columns:150px 1fr; } }
`;
document.head.appendChild(css);

const kalan = () => {
  const ms = ETK.bitis - Date.now(); if (ms <= 0) return T('Etkinlik bitti');
  const g = Math.floor(ms / 864e5), s = Math.floor(ms % 864e5 / 36e5);
  return T('# gün # saat kaldı').replace('#', g).replace('#', s);
};
const hataMetni = m => /insufficient/.test(m) ? T('Kar Kristali yetmiyor.') : /sinir/.test(m) ? T('Bu ürünün sınırına ulaştın.') : /bitti/.test(m) ? T('Etkinlik bitti') : /hazir_degil/.test(m) ? T('Görev henüz bitmedi.') : T('Bir sorun oldu. Tekrar dene.');

let acik = null, D = null, kartV = null, dukkanBen = null;

async function yukle() {
  const { data, error } = await supabase.rpc('etkinlik_durum', { p_etkinlik: ETK.anahtar });
  if (error) throw error;
  D = data; return D;
}

function ciz() {
  if (!acik || !D) return;
  const g = acik.govde.querySelector('.ek');
  g.querySelector('.ek-kr b').textContent = D.jeton;
  const biten = D.gorevler.filter(x => x.alindi).length;
  const gh = g.querySelector('.ek-gh em'); if (gh) gh.textContent = biten + '/' + D.gorevler.length;
  const gl = g.querySelector('.ek-gl'); if (gl) gl.replaceChildren();
  if (gl) D.gorevler.forEach(x => {
    const tn = GOREV[x.id] || { ad: x.id };
    const s = document.createElement('div'); s.className = 'ek-s' + (x.alindi ? ' bitti' : '');
    const hazir = !x.alindi && x.ilerleme >= x.hedef;
    s.innerHTML = `<b></b><div class="ek-il"><span><i style="width:${Math.round(x.ilerleme / x.hedef * 100)}%"></i></span>${x.ilerleme}/${x.hedef}<strong>${KAR}+${x.jeton}</strong></div><button type="button"></button>`;
    s.querySelector('b').textContent = T(tn.ad);
    const b = s.querySelector('button');
    if (x.alindi) { b.textContent = T('Alındı'); b.disabled = true; }
    else if (hazir) { b.textContent = T('Al'); b.className = 'al'; b.addEventListener('click', () => gorevAl(x, b)); }
    else { b.textContent = T('Git'); b.addEventListener('click', () => { ses('tik'); kapat(); setTimeout(() => { try { tn.git && tn.git(); } catch (_) {} }, 80); }); }
    if (!D.acik && !x.alindi) { b.disabled = true; b.className = ''; b.textContent = T('Bitti'); }
    gl.appendChild(s);
  });
  const ul = g.querySelector('.ek-ul'); ul.replaceChildren();
  D.urunler.forEach(x => {
    const r = document.createElement('div'); r.className = 'ek-ur';
    const kart = x.tur === 'kart';
    r.innerHTML = `<span class="ik"></span><div><b></b><small></small></div><button type="button">${KAR}<span>${x.fiyat}</span></button>`;
    const ik = r.querySelector('.ik');
    if (kart) { ik.textContent = (kartV ? kartV.ad : 'N')[0]; if (window.__kartResim) Promise.resolve(window.__kartResim({ id: x.deger })).then(src => { if (src && ik.isConnected) { const im = new Image(); im.alt = ''; im.onload = () => ik.replaceChildren(im); im.src = src; } }).catch(() => {}); }
    else ik.textContent = x.deger;
    r.querySelector('b').textContent = kart ? (kartV ? kartV.ad : 'Nefertari') + ' · 4★' : T('# puan').replace('#', x.deger);
    r.querySelector('small').textContent = T('Alınan') + ' ' + x.alinan + '/' + x.sinir;
    const b = r.querySelector('button');
    if (x.alinan >= x.sinir) { b.disabled = true; b.textContent = T('Alındı'); }
    else if (!D.acik || D.jeton < x.fiyat) b.disabled = true;
    else b.addEventListener('click', () => magazaAl(x, b));
    ul.appendChild(r);
  });
}

function mesaj(m) { const e = acik && acik.govde.querySelector('.ek-msg'); if (e) e.textContent = m || ''; }

async function gorevAl(x, b) {
  b.disabled = true; b.textContent = '…';
  const { data, error } = await supabase.rpc('etkinlik_gorev_al', { p_etkinlik: ETK.anahtar, p_gorev: x.id });
  if (error) { ses('hata'); mesaj(hataMetni(error.message || '')); try { await yukle(); } catch (_) {} ciz(); return; }
  x.alindi = true; D.jeton = data.jeton; ses('satin'); mesaj(T('+# Kar Kristali').replace('#', data.kazanilan)); ciz();
}

let onayT = 0;
async function magazaAl(x, b) {
  if (!b.classList.contains('on')) {   // iki dokunuşla onay
    acik.govde.querySelectorAll('.ek-ur button.on').forEach(o => { o.classList.remove('on'); o.innerHTML = `${KAR}<span>${o.dataset.f}</span>`; });
    b.dataset.f = x.fiyat; b.classList.add('on'); b.textContent = T('Onayla'); ses('tik');
    clearTimeout(onayT); onayT = setTimeout(() => { if (b.isConnected && b.classList.contains('on')) { b.classList.remove('on'); b.innerHTML = `${KAR}<span>${x.fiyat}</span>`; } }, 4000);
    return;
  }
  clearTimeout(onayT); b.disabled = true; b.textContent = '…';
  const { data, error } = await supabase.rpc('etkinlik_magaza_al', { p_etkinlik: ETK.anahtar, p_urun: x.id });
  if (error) { ses('hata'); mesaj(hataMetni(error.message || '')); try { await yukle(); } catch (_) {} ciz(); return; }
  D.jeton = data.jeton; x.alinan++;
  ciz();
  try { window.__lefWallet && window.__lefWallet.refresh(); } catch (_) {}
  if (data.tur === 'kart') {
    try { window.__lefKart && window.__lefKart.temizle && window.__lefKart.temizle(); } catch (_) {}
    const k = data.kart || kartV;
    if (window.__lefOdul) await window.__lefOdul.show({ ad: k.ad, alt: k.ad, kart: k, yildiz: Number(k.nadirlik) || 4 });
  } else {
    ses('satin'); mesaj(T('+# puan').replace('#', data.puan));
  }
}

async function open() {
  if (acik) return;
  const { ac } = await import('./alt-ekran.js');
  const kap = document.createElement('div'); kap.className = 'ek';
  kap.innerHTML = `<div class="ek-ust"><div class="ek-kw"></div><div class="ek-bil"><small>${T('Sınırlı etkinlik')}</small><h3></h3><p class="ek-kl"></p>
      <span class="ek-kr" title="${T('Kar Kristali')}">${KAR}<b>—</b><span>${T('Kar Kristali')}</span></span></div></div>
    <p class="ek-msg" role="status"></p>
    <section><h4 class="ek-h ek-gh">${T('Görevler')}<em></em></h4><div class="ek-ls ek-gl"><p class="ek-bos">${T('Yükleniyor…')}</p></div></section>
    <section><h4 class="ek-h">${T('Etkinlik mağazası')}</h4><div class="ek-ls ek-ul"></div></section>
    <section><h4 class="ek-h">${T('Kurallar')}</h4><ol class="ek-ku">
      <li>${T('Görevler etkinlik süresince yaptıklarından sayılır; ilerleme sunucuda tutulur.')}</li>
      <li>${T('Her görevin Kar Kristali bir kez alınır.')}</li>
      <li>${T('Kar Kristali yalnız bu etkinliğin mağazasında geçer; etkinlik bitince mağaza kapanır.')}</li>
      <li>${T('Şans yok: her ödül kesin.')}</li></ol></section>`;
  kap.querySelector('h3').textContent = T(ETK.ad);
  kap.querySelector('.ek-kl').textContent = kalan();
  const e = ac({ baslik: ETK.ad, icerik: kap, kapaninca: () => { acik = null; } });
  acik = e; ses('ac');
  try { if (!kartV) { const r = await supabase.from('kartlar').select('id,ad,rol,hikaye,nadirlik,donem').eq('id', ETK.kart).maybeSingle(); if (r.data) kartV = r.data; } } catch (_) {}
  if (acik !== e) return;
  const k = kartV || { id: ETK.kart, ad: 'Nefertari', rol: "II. Ramses'in kraliçesi", hikaye: 'Ay Işığında Söz', nadirlik: 4, donem: 'Eski Mısır · MÖ 13. yy' };
  if (window.__lefKart) kap.querySelector('.ek-kw').appendChild(window.__lefKart.cardEl(k, {}));
  const s = await supabase.auth.getSession().catch(() => null);
  if (!(s && s.data && s.data.session)) { kap.querySelector('.ek-gl').innerHTML = `<p class="ek-bos">${T('Etkinliğe katılmak için giriş yapmalısın.')}</p>`; return; }
  try { await yukle(); } catch (_) { kap.querySelector('.ek-gl').innerHTML = `<p class="ek-bos">${T('Etkinlik şu an yüklenemedi.')}</p>`; return; }
  if (acik !== e) return;
  ciz();
}
function kapat() { if (acik) acik.kapat(); }

// Mağaza merkezi "Etkinlik" sekmesi: yalnız kristal + mağaza listesi, ayrı ekran açmadan
async function dukkan(hedef) {
  const kap = document.createElement('div'); kap.className = 'ek';
  kap.innerHTML = `<div class="ek-bil"><small>${T('Sınırlı etkinlik')}</small><h3></h3><p class="ek-kl"></p>
      <span class="ek-kr" title="${T('Kar Kristali')}">${KAR}<b>—</b><span>${T('Kar Kristali')}</span></span></div>
    <p class="ek-msg" role="status"></p>
    <section><h4 class="ek-h">${T('Etkinlik mağazası')}</h4><div class="ek-ls ek-ul"><p class="ek-bos">${T('Yükleniyor…')}</p></div></section>
    <button type="button" class="ek-git">${T('Etkinlik görevlerine git')}</button>`;
  kap.querySelector('h3').textContent = T(ETK.ad);
  kap.querySelector('.ek-kl').textContent = kalan();
  hedef.replaceChildren(kap);
  const ben = { govde: hedef, kapat() {} };
  acik = dukkanBen = ben;
  kap.querySelector('.ek-git').addEventListener('click', () => { ses('tik'); birak(); open(); });
  try { if (!kartV) { const r = await supabase.from('kartlar').select('id,ad,rol,hikaye,nadirlik,donem').eq('id', ETK.kart).maybeSingle(); if (r.data) kartV = r.data; } } catch (_) {}
  const s = await supabase.auth.getSession().catch(() => null);
  if (acik !== ben) return;
  if (!(s && s.data && s.data.session)) { kap.querySelector('.ek-ul').innerHTML = `<p class="ek-bos">${T('Etkinliğe katılmak için giriş yapmalısın.')}</p>`; return; }
  try { await yukle(); } catch (_) { if (acik === ben) kap.querySelector('.ek-ul').innerHTML = `<p class="ek-bos">${T('Etkinlik şu an yüklenemedi.')}</p>`; return; }
  if (acik === ben) ciz();
}
function birak() { if (acik && acik === dukkanBen) acik = null; dukkanBen = null; }
window.__lefEtkinlik = { open, dukkan, birak, durum: () => D, bitti: () => Date.now() >= ETK.bitis };

// Keşfet kutusu
function kutu() {
  const g = document.querySelector('#v-kesfet .x-grid'); if (!g || g.querySelector('[data-f="etkinlik"]')) return;
  const b = document.createElement('button'); b.className = 'x-tile-hub'; b.dataset.f = 'etkinlik';
  b.innerHTML = '<b>' + KAR.replace('aria-hidden="true"', 'aria-hidden="true" style="width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8"') + '</b><span></span><small></small>';
  b.querySelector('span').textContent = T('Etkinlik') + ': ' + T(ETK.ad);
  b.querySelector('small').textContent = T('Görevleri bitir, Kar Kristali topla');
  b.addEventListener('click', ev => { ev.stopPropagation(); open(); }, true);
  g.prepend(b);
}
const ex = document.getElementById('v-kesfet');
if (ex && Date.now() < ETK.bitis) { kutu(); new MutationObserver(kutu).observe(ex, { childList: true, subtree: true }); }

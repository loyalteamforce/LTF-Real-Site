/* ============================================================
   KOLEKSİYON + KART AYRINTISI (yeni kart sistemi)
   - Koleksiyon: seri / nadirlik / yakınlık / sahiplik süzgeçleri, eksikler gölge, seri tamamlanma yüzdesi.
   - Ayrıntı sekmeleri: Özellikler · Seviye · Yükseliş · Rütbe · Kaplama · Hikâye.
     Bütün değişiklikler sunucu RPC'leriyle (kart_seviye, kart_yuksel, lotm_ilerle, kart_kaplama_sec, kart_favori).
   - Vitrin (profilde 4 kart), lobide göster, favori, unvan seçimi.
   - Başkasının koleksiyonu salt okunur açılır.
   ac(userId?, ad?) · ayrinti(kartId) — window.__lefKoleksiyon
   ============================================================ */
import { supabase } from './config-temel.js';
import { ac as ekranAc } from './alt-ekran.js';
import { T, Tn, L, fmt, esc, ses, rpc, uid, hataMetni, katalog, seriler, kaplamalar, esyalar, esyaAd, kartEl, kaynakCubugu,
  envanter, envanterGuncelle, degerler, rutbeAd, sinir, yakinlikAd, YAKINLIK, tribute, azalt, en } from './kart-veri.js';

const css = document.createElement('style');
css.textContent = `
.ko{ max-width:1100px; margin:0 auto; }
.ko-ust{ display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-bottom:12px; }
.ko-yz{ display:grid; grid-template-columns:repeat(auto-fit,minmax(120px,1fr)); gap:8px; margin-bottom:14px; }
.ko-yz div{ padding:10px 12px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.08)); border-radius:10px; background:var(--gece-1,#10162B); }
.ko-yz small{ display:block; font-size:11px; color:var(--yazi-2); letter-spacing:.04em; }
.ko-yz b{ display:block; margin-top:2px; font-size:16px; font-variant-numeric:tabular-nums; }
.ko-yz i{ display:block; height:2px; margin-top:8px; background:rgba(255,255,255,.08); } .ko-yz i::after{ content:""; display:block; height:100%; width:var(--p); background:var(--altin-1,#C9A43A); }
.ko-sz{ display:flex; gap:6px; overflow-x:auto; scrollbar-width:none; margin-bottom:8px; } .ko-sz::-webkit-scrollbar{ display:none; }
.ko-sz button,.ko-sel{ flex:none; height:34px; padding:0 13px; border-radius:17px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.12)); background:none; color:var(--yazi-2);
  font:inherit; font-size:12.5px; cursor:pointer; }
.ko-sz button[aria-pressed="true"]{ color:var(--yazi-1); border-color:var(--altin-1,#C9A43A); background:rgba(201,164,58,.08); }
.ko-sel{ background:var(--gece-1,#10162B); color:var(--yazi-1); }
.ko-iz{ display:grid; grid-template-columns:repeat(auto-fill,minmax(98px,1fr)); gap:10px; margin-top:12px; }
@media (min-width:900px){ .ko-iz{ grid-template-columns:repeat(auto-fill,minmax(132px,1fr)); } }
.ko-iz .kv{ width:100%; padding:0; border:0; cursor:pointer; transition:transform 120ms ease-out; }
.ko-iz .kv:active{ transform:scale(.97); } .ko-iz .kv:focus-visible{ outline:2px solid var(--altin-1); outline-offset:2px; }
.ko-bos{ padding:40px 0; text-align:center; color:var(--yazi-2); font-size:13px; }
.ko-fav{ position:absolute; z-index:6; top:5%; right:6%; width:9px; height:9px; transform:rotate(45deg); background:var(--altin-1,#C9A43A); }
/* ayrıntı */
.kd{ display:grid; gap:18px; max-width:1000px; margin:0 auto; }
@media (min-width:860px){ .kd{ grid-template-columns:340px minmax(0,1fr); align-items:start; } .kd-sol{ position:sticky; top:0; } }
.kd-sol .kv{ width:min(68vw,320px); margin:0 auto; }
.kd-bas{ margin:12px auto 0; width:min(68vw,320px); }
.kd-bas h3{ margin:0; font-size:20px; font-weight:700; } .kd-bas p{ margin:3px 0 0; font-size:12.5px; color:var(--yazi-2); }
.kd-ek{ display:flex; gap:6px; margin-top:10px; flex-wrap:wrap; }
.kd-ek button{ height:32px; padding:0 12px; border-radius:16px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.12)); background:none; color:var(--yazi-1); font:inherit; font-size:12px; cursor:pointer; }
.kd-ek button[aria-pressed="true"]{ border-color:var(--altin-1); color:var(--altin-1); }
.kd-sek{ display:flex; gap:2px; overflow-x:auto; scrollbar-width:none; border-bottom:1px solid var(--cizgi-koyu,rgba(255,255,255,.08)); }
.kd-sek::-webkit-scrollbar{ display:none; }
.kd-sek button{ flex:none; height:42px; padding:0 14px; border:0; background:none; color:var(--yazi-2); font:inherit; font-size:13.5px; font-weight:600; cursor:pointer; box-shadow:inset 0 -2px 0 transparent; }
.kd-sek button[aria-selected="true"]{ color:var(--yazi-1); box-shadow:inset 0 -2px 0 var(--altin-1,#C9A43A); }
.kd-gv{ padding:16px 2px 30px; animation:kdGir 180ms ease-out both; } html.ltf-azalt .kd-gv{ animation:none; }
@keyframes kdGir{ from{ opacity:0; transform:translateY(6px); } to{ opacity:1; transform:none; } }
.kd-tb{ width:100%; border-collapse:collapse; font-size:14px; font-variant-numeric:tabular-nums; }
.kd-tb td{ height:42px; border-top:1px solid var(--cizgi-koyu,rgba(255,255,255,.07)); } .kd-tb td:last-child{ text-align:right; font-weight:600; }
.kd-tb tr:first-child td{ border-top:0; }
.kd h4{ margin:18px 0 8px; font-size:11px; font-weight:600; letter-spacing:.12em; text-transform:uppercase; color:var(--altin-1,#C9A43A); }
.kd p.kd-m{ margin:0 0 8px; font-size:13.5px; line-height:1.6; color:var(--yazi-2); }
.kd q{ display:block; margin:10px 0 0; padding-left:12px; border-left:2px solid var(--altin-1); font-size:13.5px; color:var(--yazi-1); quotes:none; }
.kd-sv{ display:flex; align-items:baseline; gap:6px; font-size:28px; font-weight:700; font-variant-numeric:tabular-nums; } .kd-sv small{ font-size:14px; color:var(--yazi-2); font-weight:500; }
.kd-bar{ height:3px; margin:10px 0 14px; background:rgba(255,255,255,.08); } .kd-bar i{ display:block; height:100%; width:var(--p); background:var(--altin-1); transition:width .35s cubic-bezier(.2,.8,.2,1); }
.kd-ad{ display:flex; align-items:center; gap:8px; margin:6px 0 14px; } .kd-ad button{ width:44px; height:40px; border-radius:10px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.12)); background:var(--gece-1); color:var(--yazi-1); font:inherit; font-size:13px; cursor:pointer; }
.kd-ad b{ min-width:54px; text-align:center; font-size:18px; font-variant-numeric:tabular-nums; }
.kd-ode{ display:flex; gap:6px; margin-bottom:12px; } .kd-ode button{ flex:1; height:38px; border-radius:10px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.12)); background:none; color:var(--yazi-2); font:inherit; font-size:12.5px; cursor:pointer; }
.kd-ode button[aria-pressed="true"]{ color:var(--yazi-1); border-color:var(--altin-1); }
.kd-btn{ width:100%; height:48px; border:0; border-radius:12px; background:var(--altin-1,#C9A43A); color:#16120A; font:inherit; font-size:15px; font-weight:700; cursor:pointer; transition:transform 100ms, opacity .2s; }
.kd-btn:active{ transform:scale(.98); } .kd-btn:disabled{ opacity:.4; cursor:default; }
.kd-btn.ikinci{ background:none; color:var(--yazi-1); border:1px solid var(--cizgi-koyu,rgba(255,255,255,.16)); }
.kd-msg{ min-height:20px; margin:10px 0 0; font-size:13px; color:var(--yazi-2); } .kd-msg.ok{ color:var(--altin-1); } .kd-msg.err{ color:#E58C8C; }
.kd-ely{ display:flex; gap:8px; margin:6px 0 14px; } .kd-ely i{ width:14px; height:14px; transform:rotate(45deg); border:1px solid rgba(255,255,255,.35); }
.kd-ely i.on{ background:var(--altin-1); border-color:var(--altin-1); }
.kd-mal{ display:flex; justify-content:space-between; align-items:center; height:44px; border-top:1px solid var(--cizgi-koyu,rgba(255,255,255,.07)); font-size:13.5px; }
.kd-mal b.az{ color:#E58C8C; }
.kd-kp{ display:grid; grid-template-columns:repeat(auto-fill,minmax(104px,1fr)); gap:10px; }
.kd-kp button{ padding:0; border:0; background:none; color:var(--yazi-1); font:inherit; text-align:left; cursor:pointer; }
.kd-kp button span{ display:block; margin-top:6px; font-size:12px; } .kd-kp button small{ display:block; font-size:11px; color:var(--yazi-2); }
.kd-kp button[aria-pressed="true"] .kv{ outline:2px solid var(--altin-1); outline-offset:2px; }
.kd-st li{ padding:11px 0; border-top:1px solid var(--cizgi-koyu,rgba(255,255,255,.07)); font-size:13.5px; line-height:1.55; list-style:none; }
.kd-st{ margin:0; padding:0; } .kd-st li.kilit{ color:var(--yazi-2); } .kd-st li small{ display:block; font-size:11px; color:var(--altin-1); letter-spacing:.06em; margin-bottom:2px; }
/* sinematik: seviye / yükseliş */
.kd-sin{ position:fixed; inset:0; z-index:90; display:flex; align-items:center; justify-content:center; background:rgba(5,7,14,.72); pointer-events:none;
  animation:kdSin 1.4s ease both; }
.kd-sin div{ width:100%; padding:22px 24px; text-align:center; background:rgba(5,7,14,.92); border-top:1px solid rgba(201,164,58,.6); border-bottom:1px solid rgba(201,164,58,.6); }
.kd-sin small{ display:block; font-size:11px; letter-spacing:.24em; text-transform:uppercase; color:var(--altin-1); } .kd-sin b{ display:block; margin-top:6px; font-size:26px; }
@keyframes kdSin{ 0%{ opacity:0; } 15%{ opacity:1; } 80%{ opacity:1; } 100%{ opacity:0; } }
html.ltf-azalt .kd-sin{ animation-duration:.9s; }
/* lobi kartı */
.lb-sahne{ position:relative; } .lb-kart{ position:absolute; z-index:0; left:22%; right:16%; top:-10px; bottom:0; background:center 12% / contain no-repeat; pointer-events:none;
  -webkit-mask-image:linear-gradient(180deg,#000 55%,transparent 98%); mask-image:linear-gradient(180deg,#000 55%,transparent 98%); opacity:.92; }
.lb-sahne > :not(.lb-kart){ position:relative; z-index:1; }
.pf-un{ display:inline-flex; gap:8px; align-items:center; margin-top:6px; font-size:12px; color:var(--yazi-2); } .pf-un b{ color:var(--altin-1,#C9A43A); font-weight:600; }
`;
document.head.appendChild(css);

const SERI_AD = s => L(s, 'ad');
let VERI = { sahip: {}, kaplama: [], seri: {}, set: {} }, BEN = null, HEDEF = null;
async function yukle(u) { VERI = await rpc('kart_koleksiyon', { p_user: u || null }).catch(() => ({ sahip: {}, kaplama: [], seri: {}, set: {} })); return VERI; }

/* ---------- koleksiyon ---------- */
export async function ac(userId, ad, ilk) {
  BEN = await uid(); HEDEF = userId || BEN;
  if (!HEDEF) return;
  const kendi = HEDEF === BEN;
  const kok = document.createElement('div'); kok.className = 'ko';
  const e = ekranAc({ baslik: kendi ? T('Kartlarım') : Tn('# · Kartlar', ad || ''), icerik: kok });
  ses('ac');
  const [K, S] = await Promise.all([katalog(), seriler(), yukle(HEDEF)]);
  const f = Object.assign({ seri: 'hepsi', n: 0, y: '', s: 'hepsi', sira: 'nad' }, ilk || {});
  kok.innerHTML = `${kendi ? '<div class="ko-kc"></div>' : ''}<div class="ko-yz"></div>
    <div class="ko-sz" data-f="seri" role="group" aria-label="${T('Seri')}"></div>
    <div class="ko-sz" data-f="n" role="group" aria-label="${T('Nadirlik')}"></div>
    <div class="ko-ust"><select class="ko-sel" data-f="y" aria-label="${T('Yakınlık')}"><option value="">${T('Bütün yakınlıklar')}</option>${Object.keys(YAKINLIK).map(y => `<option value="${y}">${esc(yakinlikAd(y))}</option>`).join('')}</select>
      <select class="ko-sel" data-f="s" aria-label="${T('Sahiplik')}"><option value="hepsi">${T('Hepsi')}</option><option value="var">${T('Sahip olunan')}</option><option value="yok">${T('Eksik')}</option></select>
      <select class="ko-sel" data-f="sira" aria-label="${T('Sırala')}"><option value="nad">${T('Nadirlik')}</option><option value="sv">${T('Seviye')}</option><option value="ad">${T('Ad')}</option></select>
      ${kendi ? `<button type="button" class="ko-sel" data-a="unvan">${T('Unvan')}</button>` : ''}</div>
    <div class="ko-iz" role="list"></div>`;
  if (kendi) kok.querySelector('.ko-kc').appendChild(kaynakCubugu(['puan', 'toz', 'ani', 'tas-1', 'tas-2', 'tas-3']));
  const yz = kok.querySelector('.ko-yz');
  const top = Object.values(VERI.seri || {}).reduce((a, x) => [a[0] + x.sahip, a[1] + x.toplam], [0, 0]);
  yz.innerHTML = `<div style="--p:${top[1] ? Math.round(top[0] / top[1] * 100) : 0}%"><small>${T('Toplam')}</small><b>${top[0]} / ${top[1]}</b><i></i></div>` +
    S.map(s => { const x = (VERI.seri || {})[s.id] || { sahip: 0, toplam: K.filter(k => k.seri === s.id).length }; const p = x.toplam ? Math.round(x.sahip / x.toplam * 100) : 0;
      return `<div style="--p:${p}%"><small>${esc(SERI_AD(s))}</small><b>${en() ? p + "%" : "%" + p}</b><i></i></div>`; }).join('');
  const chip = (grp, v, t) => `<button type="button" data-v="${v}" aria-pressed="${String(f[grp] == v)}">${esc(t)}</button>`;
  kok.querySelector('[data-f="seri"]').innerHTML = chip('seri', 'hepsi', T('Bütün seriler')) + S.map(s => chip('seri', s.id, SERI_AD(s))).join('');
  kok.querySelector('[data-f="n"]').innerHTML = chip('n', 0, T('Bütün yıldızlar')) + [5, 4, 3].map(n => chip('n', n, n + '★')).join('');
  kok.querySelectorAll('.ko-sz').forEach(g => g.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return; const k = g.dataset.f; f[k] = k === 'n' ? Number(b.dataset.v) : b.dataset.v;
    g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); ses('sekme'); ciz(); }));
  kok.querySelectorAll('select.ko-sel').forEach(s => s.addEventListener('change', () => { f[s.dataset.f] = s.value; ciz(); }));
  const ub = kok.querySelector('[data-a="unvan"]'); if (ub) ub.addEventListener('click', unvanSec);
  const iz = kok.querySelector('.ko-iz');
  function ciz() {
    let l = K.filter(k => (f.seri === 'hepsi' || k.seri === f.seri) && (!f.n || k.nadirlik === f.n) && (!f.y || k.yakinlik === f.y)
      && (f.s === 'hepsi' || (f.s === 'var') === !!VERI.sahip[k.id]));
    const sv = k => (VERI.sahip[k.id] || {}).seviye || 0;
    l.sort((a, b) => (f.sira === 'ad' ? a.ad.localeCompare(b.ad, 'tr') : f.sira === 'sv' ? sv(b) - sv(a) : 0)
      || (!!VERI.sahip[b.id] - !!VERI.sahip[a.id]) || ((VERI.sahip[b.id] || {}).favori - (VERI.sahip[a.id] || {}).favori) || b.nadirlik - a.nadirlik || a.sira - b.sira);
    iz.textContent = '';
    if (!l.length) { iz.innerHTML = `<p class="ko-bos">${T('Bu süzgeçte kart yok.')}</p>`; return; }
    l.forEach(k => {
      const s = VERI.sahip[k.id], el = kartEl(k, { boyut: 'k', sahip: s, yok: !s, dugme: true });
      el.setAttribute('role', 'listitem');
      if (s && s.favori) el.insertAdjacentHTML('beforeend', '<i class="ko-fav" aria-hidden="true"></i>');
      el.addEventListener('click', () => ayrinti(k.id, { kendi, yenile: () => { ciz(); } }));
      iz.appendChild(el);
    });
  }
  ciz();
  return e;
}

/* ---------- ayrıntı ---------- */
export async function ayrinti(id, o) {
  o = o || {};
  if (!BEN) BEN = await uid();
  if (!HEDEF) { HEDEF = BEN; await yukle(BEN); }
  const kendi = o.kendi !== false && HEDEF === BEN;
  const K = await katalog(), k = K.find(x => x.id === id); if (!k) return;
  const kok = document.createElement('div'); kok.className = 'kd';
  const e = ekranAc({ baslik: k.ad, icerik: kok, kapaninca: () => o.yenile && o.yenile() });
  ses('ac');
  const SEK = [['oz', 'Özellikler'], ['sv', 'Seviye'], ['yk', 'Yükseliş'], ['rt', 'Rütbe'], ['kp', 'Kaplama'], ['hk', 'Hikâye']];
  kok.innerHTML = `<div class="kd-sol"><div class="kd-kart"></div><div class="kd-bas"><h3></h3><p></p><div class="kd-ek"></div></div></div>
    <div class="kd-sag"><div class="kd-sek" role="tablist">${SEK.map(([s, t], i) => `<button type="button" role="tab" data-s="${s}" aria-selected="${i === 0}">${T(t)}</button>`).join('')}</div><div class="kd-gv" role="tabpanel"></div></div>`;
  kok.querySelector('.kd-bas h3').textContent = L(k, 'unvan') || k.rol || '';
  const tri = (await seriler()).find(s => s.id === k.seri);
  const kartKutu = kok.querySelector('.kd-kart'), gv = kok.querySelector('.kd-gv');
  let sek = o.sekme || 'oz', E = await esyalar();
  kok.querySelectorAll('.kd-sek button').forEach(x => x.setAttribute('aria-selected', String(x.dataset.s === sek)));
  const s = () => VERI.sahip[k.id];
  function sol() {
    kartKutu.textContent = ''; kartKutu.appendChild(kartEl(k, { boyut: 'b', sahip: s(), yok: !s(), hemen: true }));
    const st = s(); kok.querySelector('.kd-bas p').textContent = st ? `${T('Sv.')} ${st.seviye} / ${sinir(st.yukselis)} · ${rutbeAd(k, st.rutbe)} · ${st.adet === 1 ? T('1 kopya') : Tn('# kopya', st.adet)}` : T('Henüz sahip değilsin.');
    const ek = kok.querySelector('.kd-ek'); ek.textContent = '';
    if (st && kendi) {
      const fav = btn(T('Favori'), async () => { try { await rpc('kart_favori', { p_kart: k.id, p_on: !st.favori }); st.favori = !st.favori; ses('tik'); sol(); } catch (x) { msg(hataMetni(x), 'err'); } });
      fav.setAttribute('aria-pressed', String(!!st.favori)); ek.appendChild(fav);
      ek.appendChild(btn(T('Vitrine koy'), () => vitrin(k.id)));
      ek.appendChild(btn(T('Lobide göster'), () => { try { localStorage.setItem('lefLobiKart', JSON.stringify({ id: k.id, kaplama: st.kaplama || null })); } catch (_) {} lobiKart(); msg(T('Lobide gösteriliyor.'), 'ok'); ses('tik'); }));
      if (k.seri === 'dal') ek.appendChild(btn(T('Randevu'), () => import('./randevu.js').then(m => m.ac(k.id))));
    }
    if (tri && tri.tribute && !kok.querySelector('.tri')) kok.querySelector('.kd-bas').insertAdjacentHTML('beforeend', `<p class="tri">${esc(tribute())}</p>`);
  }
  const btn = (t, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', f); return b; };
  let msgEl = null;
  const msg = (t, c) => { if (msgEl) { msgEl.textContent = t || ''; msgEl.className = 'kd-msg' + (c ? ' ' + c : ''); } };
  kok.querySelector('.kd-sek').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; sek = b.dataset.s;
    kok.querySelectorAll('.kd-sek button').forEach(x => x.setAttribute('aria-selected', String(x === b))); ses('sekme'); ciz(); });
  kok.querySelector('.kd-sek').addEventListener('keydown', ev => { if (!/Arrow(Left|Right)/.test(ev.key)) return; const bs = [...kok.querySelectorAll('.kd-sek button')];
    const i = bs.findIndex(x => x.getAttribute('aria-selected') === 'true'), j = (i + (ev.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length; bs[j].click(); bs[j].focus(); });

  async function ciz() {
    const st = s(); gv.textContent = ''; gv.style.animation = 'none'; void gv.offsetWidth; gv.style.animation = '';
    if (sek === 'oz') {
      const setY = (VERI.set || {})[k.faksiyon] || 0, d = degerler(k, st, setY);
      gv.innerHTML = `<table class="kd-tb"><tbody>${Object.entries(d).map(([a, v]) => `<tr><td>${a}</td><td>${fmt(v)}</td></tr>`).join('')}
        <tr><td>${T('Seri')}</td><td>${esc(SERI_AD(tri || {}))}</td></tr><tr><td>${T('Faksiyon')}</td><td>${esc(k.faksiyon || '—')}</td></tr>
        <tr><td>${T('Yakınlık')}</td><td>${esc(yakinlikAd(k.yakinlik) || '—')}</td></tr>${st ? `<tr><td>${T('Bağ')}</td><td>${st.bag || 0} / 100</td></tr>` : ''}</tbody></table>
        <h4>${T('Set bonusu')}</h4><p class="kd-m">${setY ? Tn('# faksiyonundan topladığın kartlar değerlere %# ekliyor.', esc(k.faksiyon), setY) : Tn('Aynı faksiyondan 2 kart: %5 · 4 kart: %12. (#)', esc(k.faksiyon || '—'))}</p>
        <h4>${T('Kişilik')}</h4><p class="kd-m"></p>${L(k, 'soz') ? '<q></q>' : ''}`;
      gv.querySelector('p.kd-m:last-of-type').textContent = L(k, 'bio') || [k.rol, k.donem].filter(Boolean).join(' · ');
      if (gv.querySelector('q')) gv.querySelector('q').textContent = L(k, 'soz');
      return;
    }
    if (!st) { gv.innerHTML = `<p class="kd-m">${T('Bu karta sahip olunca açılır. Kartlar çekilişten, mağazadan ve etkinliklerden gelir.')}</p>`; return; }
    if (!kendi) { gv.innerHTML = `<p class="kd-m">${T('Başkasının kartı: yalnız görüntüleme.')}</p>`; if (sek !== 'hk') return; }
    msgEl = null;
    if (sek === 'sv') {
      const cap = sinir(st.yukselis), env = await envanter();
      let adet = 1, ode = 'ani';
      const bedel = () => { let t = 0; for (let i = 0; i < Math.min(adet, cap - st.seviye); i++) t += (st.seviye + i) * (k.nadirlik - 2) * (ode === 'puan' ? 5 : 1); return t; };
      gv.innerHTML = `<div class="kd-sv">${st.seviye}<small>/ ${cap}</small></div><div class="kd-bar" style="--p:${st.seviye / cap * 100}%"><i></i></div>
        ${st.seviye >= cap ? `<p class="kd-m">${T('Seviye sınırındasın. Yükseliş sekmesinden sınırı aç.')}</p>` : `
        <div class="kd-ode" role="group" aria-label="${T('Ödeme')}"><button type="button" data-o="ani" aria-pressed="true">${esc(esyaAd('ani', E))}</button><button type="button" data-o="puan" aria-pressed="false">${T('Puan')}</button></div>
        <div class="kd-ad"><button type="button" data-d="-1" aria-label="${T('Azalt')}">−</button><b class="kd-n">+1</b><button type="button" data-d="1" aria-label="${T('Artır')}">+</button><button type="button" data-d="99">${T('En çok')}</button></div>
        <div class="kd-mal"><span>${T('Bedel')}</span><b class="kd-bd"></b></div><div class="kd-mal"><span>${T('Sende')}</span><b class="kd-sd"></b></div>
        <button type="button" class="kd-btn">${T('Seviye yükselt')}</button>`}<p class="kd-msg" role="status"></p>`;
      msgEl = gv.querySelector('.kd-msg');
      if (st.seviye >= cap) return;
      const g = () => { const b = bedel(), sd = ode === 'puan' ? env.puan : (env.esya || {}).ani || 0;
        gv.querySelector('.kd-n').textContent = '+' + Math.min(adet, cap - st.seviye); gv.querySelector('.kd-bd').textContent = fmt(b) + ' ' + (ode === 'puan' ? T('Puan') : esyaAd('ani', E));
        const sdEl = gv.querySelector('.kd-sd'); sdEl.textContent = fmt(sd); sdEl.className = 'kd-sd' + (sd < b ? ' az' : ''); gv.querySelector('.kd-btn').disabled = sd < b; };
      gv.querySelector('.kd-ode').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; ode = b.dataset.o;
        gv.querySelectorAll('.kd-ode button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); g(); });
      gv.querySelector('.kd-ad').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; const d = Number(b.dataset.d);
        adet = d === 99 ? cap - st.seviye : Math.max(1, Math.min(cap - st.seviye, adet + d)); ses('tik'); g(); });
      g();
      gv.querySelector('.kd-btn').addEventListener('click', async ev => {
        const b = ev.currentTarget; b.disabled = true;
        try { const r = await rpc('kart_seviye', { p_kart: k.id, p_adet: adet, p_odeme: ode }); const once = st.seviye; st.seviye = r.seviye;
          await envanter(true); sinema(T('Seviye'), `${once} → ${r.seviye}`); ses('satin'); sol(); ciz(); }
        catch (x) { msg(hataMetni(x), 'err'); ses('hata'); b.disabled = false; }
      });
      return;
    }
    if (sek === 'yk') {
      const yk = st.yukselis, env = await envanter();
      const esya = yk < 2 ? 'tas-1' : yk < 4 ? 'tas-2' : 'tas-3', ad = 2 * (k.nadirlik - 2) + (yk % 2), puan = 75 * (yk + 1) * (k.nadirlik - 2);
      const varE = (env.esya || {})[esya] || 0, hazir = yk < 6 && st.seviye >= sinir(yk);
      gv.innerHTML = `<div class="kd-ely" aria-label="${Tn('Yükseliş #/6', yk)}">${Array.from({ length: 6 }, (_, i) => `<i class="${i < yk ? 'on' : ''}"></i>`).join('')}</div>
        ${yk >= 6 ? `<p class="kd-m">${T('Bütün yükselişler tamam. Bütün hikâye satırları açık.')}</p>` : `
        <p class="kd-m">${Tn('Yükseliş # → #: seviye sınırı # olur ve yeni bir hikâye satırı açılır.', yk, yk + 1, sinir(yk + 1))}</p>
        <div class="kd-mal"><span>${esc(esyaAd(esya, E))}</span><b class="${varE < ad ? 'az' : ''}">${fmt(varE)} / ${ad}</b></div>
        <div class="kd-mal"><span>${T('Puan')}</span><b class="${env.puan < puan ? 'az' : ''}">${fmt(env.puan)} / ${fmt(puan)}</b></div>
        ${hazir ? '' : `<p class="kd-m">${Tn('Önce seviye #\'e ulaş.', sinir(yk))}</p>`}
        <button type="button" class="kd-btn" ${hazir && varE >= ad && env.puan >= puan ? '' : 'disabled'}>${T('Yükselt')}</button>`}<p class="kd-msg" role="status"></p>`;
      msgEl = gv.querySelector('.kd-msg');
      const b = gv.querySelector('.kd-btn'); if (!b) return;
      b.addEventListener('click', async () => { b.disabled = true;
        try { const r = await rpc('kart_yuksel', { p_kart: k.id }); st.yukselis = r.yukselis; await envanter(true); sinema(T('Yükseliş'), Tn('Sınır #', r.sinir)); ses('yildiz5'); sol(); ciz(); }
        catch (x) { msg(hataMetni(x), 'err'); ses('hata'); b.disabled = false; } });
      return;
    }
    if (sek === 'rt') {
      const r = st.rutbe || 0;
      gv.innerHTML = `<div class="kd-sv">${esc(rutbeAd(k, r))}</div><div class="kd-ely">${Array.from({ length: 6 }, (_, i) => `<i class="${i < r ? 'on' : ''}"></i>`).join('')}</div>`;
      if (k.seri === 'lotm') return lotmPanel(gv, k, st);
      gv.insertAdjacentHTML('beforeend', `<p class="kd-m">${k.seri === 'dal'
        ? T('Mühür Seviyesi kopyalarla ve randevuyu mühürleyince artar. 3 randevuyu bitir, toplam yakınlık 70\'e ulaşınca ruh mühürlenir.')
        : T('Her kopya rütbeyi 1 artırır (en çok R6). R6\'dan sonraki kopyalar Yıldız Tozu verir.')}</p>
        <p class="kd-m">${Tn('Her rütbe değerlere %3 ekler. Şu an: %#.', r * 3)}</p>`);
      if (k.seri === 'dal') { const b = btn(T('Randevuya çık'), () => import('./randevu.js').then(m => m.ac(k.id))); b.className = 'kd-btn'; gv.appendChild(b); }
      return;
    }
    if (sek === 'kp') {
      const P = (await kaplamalar()).filter(x => x.kart_id === k.id), sahip = new Set(VERI.kaplama || []);
      gv.innerHTML = `<div class="kd-kp"></div><p class="kd-msg" role="status"></p>`; msgEl = gv.querySelector('.kd-msg');
      const kp = gv.querySelector('.kd-kp');
      [{ id: null, ad_tr: 'Varsayılan', ad_en: 'Default' }].concat(P).forEach(p => {
        const var_ = p.id === null || sahip.has(p.id), b = document.createElement('button'); b.type = 'button';
        b.setAttribute('aria-pressed', String((st.kaplama || null) === p.id));
        b.appendChild(kartEl(k, { boyut: 'k', kaplama: p.id || undefined, yok: !var_ }));
        b.insertAdjacentHTML('beforeend', `<span>${esc(L(p, 'ad'))}</span><small>${var_ ? '' : p.kaynak === 'randevu' ? T('Randevu mühründen') : T('Mağazada')}</small>`);
        b.addEventListener('click', async () => {
          if (!var_) { if (p.kaynak !== 'randevu') import('./dukkan.js').then(m => m.ac('kaplama')); return; }
          try { await rpc('kart_kaplama_sec', { p_kart: k.id, p_kaplama: p.id }); st.kaplama = p.id; ses('tik'); sol(); ciz(); } catch (x) { msg(hataMetni(x), 'err'); }
        });
        kp.appendChild(b);
      });
      return;
    }
    if (sek === 'hk') {
      const sat = Array.isArray(k.satirlar) && k.satirlar.length ? k.satirlar : sablon(k);
      gv.innerHTML = `<p class="kd-m"></p><ul class="kd-st">${sat.map((x, i) => (st.yukselis > i
        ? `<li><small>${Tn('Yükseliş #', i + 1)}</small>${esc((window.__lefDil === 'en' ? x.en : x.tr) || x.tr || '')}</li>` : `<li class="kilit"><small>${Tn('Yükseliş #', i + 1)}</small>${T('Kilitli')}</li>`)).join('')}</ul>`;
      gv.querySelector('p').textContent = L(k, 'bio') || [k.rol, k.donem].filter(Boolean).join(' · ');
    }
  }
  sol(); ciz();
  return e;
}
const sablon = k => [
  { tr: `${k.donem || ''} döneminden: ${k.rol || ''}.`, en: `From the era of ${k.donem || ''}: ${k.rol || ''}.` },
  { tr: `Adı ilk kez "${k.hikaye || ''}" hikâyesinde geçti.`, en: `First named in the story "${k.hikaye || ''}".` },
  { tr: 'Kayıtlar onu az sözle, çok işle anlatır.', en: 'The records describe few words and many deeds.' },
  { tr: 'Yanındakiler onun sessizliğine güvenirdi.', en: 'Those beside them trusted their silence.' },
  { tr: 'Bir karar anında geri çekilmedi.', en: 'At the moment of decision, they did not step back.' },
  { tr: 'Adı, kendisinden uzun yaşadı.', en: 'Their name outlived them.' }];

/* LotM: Sekans ilerletme (iksir) */
async function lotmPanel(gv, k, st) {
  const [d, E] = await Promise.all([rpc('lotm_durum').catch(() => ({ esya: {} })), esyalar()]);
  const ozler = Object.values(E).filter(x => x.tur === 'oz'), r = st.rutbe || 0, kopya = Math.max(0, st.adet - 1 - r), esya = d.esya || {};
  gv.insertAdjacentHTML('beforeend', r >= 6 ? `<p class="kd-m">${T('En yüksek sekansa ulaştın.')}</p>` : `
    <p class="kd-m">${Tn('İksir: # formülü (harcanmaz) + doğru yolun özü × # + 2 yardımcı malzeme + 1 kullanılmamış kopya ya da Yıldız Tozu.', esc(k.faksiyon || ''), r + 1)}</p>
    <div class="kd-mal"><span>${esc(esyaAd('formul-' + k.yol, E))}</span><b class="${esya['formul-' + k.yol] ? '' : 'az'}">${esya['formul-' + k.yol] ? T('Var') : T('Yok')}</b></div>
    <div class="kd-mal"><label for="lmOz">${T('Öz')}</label><select id="lmOz" class="ko-sel">${ozler.map(o => `<option value="${o.id}">${esc(L(o, 'ad'))} (${fmt(esya[o.id] || 0)})</option>`).join('')}</select></div>
    <div class="kd-mal"><span>${esc(esyaAd('yardimci', E))}</span><b class="${(esya.yardimci || 0) < 2 ? 'az' : ''}">${fmt(esya.yardimci || 0)} / 2</b></div>
    <div class="kd-ode" role="group" aria-label="${T('Kaynak')}"><button type="button" data-o="kopya" aria-pressed="${kopya > 0}">${Tn('Kopya (#)', kopya)}</button><button type="button" data-o="toz" aria-pressed="${kopya < 1}">${Tn('Yıldız Tozu (#)', k.nadirlik === 5 ? 90 : 40)}</button></div>
    <button type="button" class="kd-btn">${T('İksiri iç')}</button>`);
  gv.insertAdjacentHTML('beforeend', '<p class="kd-msg" role="status"></p>');
  const m = gv.querySelector('.kd-msg'), b = gv.querySelector('.kd-btn'); if (!b) return;
  const sel = gv.querySelector('#lmOz'); sel.value = 'oz-' + k.yol;
  let kay = kopya > 0 ? 'kopya' : 'toz';
  gv.querySelector('.kd-ode').addEventListener('click', ev => { const x = ev.target.closest('button'); if (!x) return; kay = x.dataset.o; gv.querySelectorAll('.kd-ode button').forEach(y => y.setAttribute('aria-pressed', String(y === x))); });
  b.addEventListener('click', async () => {
    b.disabled = true; m.textContent = '';
    try { const r2 = await rpc('lotm_ilerle', { p_kart: k.id, p_oz: sel.value, p_kaynak: kay }); st.rutbe = r2.rutbe; if (kay === 'toz') st.adet++;
      await iksir(Tn('Sekans #', r2.sekans)); ses('yildiz5'); envanter(true); const kd = gv.closest('.kd'); if (kd) kd.querySelector('.kd-sek button[data-s="rt"]').click(); }
    catch (x) { m.textContent = hataMetni(x); m.className = 'kd-msg err'; ses('hata'); b.disabled = false; }
  });
}
// iksir sineması: kısa, sade — koyu perde, gri sis, tek satır
function iksir(t) {
  return new Promise(res => {
    const d = document.createElement('div'); d.className = 'kd-sin'; d.style.background = 'radial-gradient(ellipse at 50% 60%,rgba(150,160,180,.35),rgba(5,7,14,.9) 70%)';
    d.innerHTML = `<div><small>${T('İksir')}</small><b></b></div>`; d.querySelector('b').textContent = t; document.body.appendChild(d);
    setTimeout(() => { d.remove(); res(); }, azalt() ? 900 : 1400);
  });
}
function sinema(baslik, deger) {
  const d = document.createElement('div'); d.className = 'kd-sin'; d.innerHTML = `<div><small></small><b></b></div>`;
  d.querySelector('small').textContent = baslik; d.querySelector('b').textContent = deger; document.body.appendChild(d);
  setTimeout(() => d.remove(), azalt() ? 900 : 1400);
}

/* ---------- vitrin (profildeki 4 kart) ---------- */
async function vitrin(id) {
  const u = BEN || await uid(); if (!u) return;
  const r = await supabase.from('profiles').select('vitrin').eq('id', u).maybeSingle();
  let v = (r.data && r.data.vitrin) || [];
  v = v.includes(id) ? v.filter(x => x !== id) : [id].concat(v).slice(0, 4);
  const w = await supabase.from('profiles').update({ vitrin: v.length ? v : null }).eq('id', u);
  const t = document.querySelector('.kd-msg');
  if (t) { t.textContent = w.error ? hataMetni(w.error) : (v.includes(id) ? T('Vitrine kondu.') : T('Vitrinden çıkarıldı.')); t.className = 'kd-msg ' + (w.error ? 'err' : 'ok'); }
  if (!w.error) { ses('tik'); try { dispatchEvent(new CustomEvent('lef-vitrin', { detail: v })); } catch (_) {} }
}

/* ---------- unvan ---------- */
async function unvanSec() {
  const u = BEN || await uid(); if (!u) return;
  const [E, env, p] = await Promise.all([esyalar(), envanter(true), supabase.from('profiles').select('unvan').eq('id', u).maybeSingle()]);
  const list = Object.values(E).filter(x => x.tur === 'unvan' && (env.esya || {})[x.id] > 0);
  const kok = document.createElement('div'); kok.className = 'kd';
  const e = ekranAc({ baslik: T('Unvan'), icerik: kok });
  kok.innerHTML = list.length ? `<ul class="kd-st"></ul><p class="kd-msg" role="status"></p>` : `<p class="kd-m">${T('Henüz unvanın yok. Randevuyu mühürle ya da Tingen Soruşturmasının gerçek sonunu bul.')}</p>`;
  const ul = kok.querySelector('ul'); if (!ul) return;
  const cur = p.data && p.data.unvan;
  [{ id: null, ad_tr: 'Unvan yok', ad_en: 'No title' }].concat(list).forEach(x => {
    const li = document.createElement('li'); const b = document.createElement('button'); b.type = 'button'; b.className = 'kd-btn ikinci';
    b.textContent = L(x, 'ad') + (cur === x.id ? ' ✓' : ''); li.appendChild(b); ul.appendChild(li);
    b.addEventListener('click', async () => { const w = await supabase.from('profiles').update({ unvan: x.id }).eq('id', u);
      kok.querySelector('.kd-msg').textContent = w.error ? hataMetni(w.error) : T('Unvan güncellendi.'); if (!w.error) { ses('tik'); setTimeout(e.kapat, 400); profilEk(); } });
  });
}

/* ---------- profil: unvan + koleksiyon yüzdesi ---------- */
async function profilEk() {
  const P = window.__lefProfile, n = document.getElementById('pfNick'); if (!P || !n) return;
  const [p, k] = await Promise.all([supabase.from('profiles').select('unvan').eq('id', P.id).maybeSingle(), rpc('kart_koleksiyon', { p_user: P.id }).catch(() => null), esyalar()]);
  if (window.__lefProfile !== P) return;
  let el = n.parentNode.parentNode.querySelector('.pf-un');
  if (!el) { el = document.createElement('div'); el.className = 'pf-un'; n.parentNode.after(el); }
  const E = await esyalar(), un = p.data && p.data.unvan && E[p.data.unvan];
  const t = k ? Object.values(k.seri || {}).reduce((a, x) => [a[0] + x.sahip, a[1] + x.toplam], [0, 0]) : [0, 0];
  el.innerHTML = (un ? `<b>${esc(L(un, 'ad'))}</b>` : '') + (t[1] ? `<span>${Tn('Koleksiyon %#', Math.round(t[0] / t[1] * 100))}</span>` : '');
}
addEventListener('lef-profile', profilEk);

/* ---------- lobide kart ---------- */
export async function lobiKart() {
  const sh = document.querySelector('.lb-sahne'); if (!sh) return;
  let v = null; try { v = JSON.parse(localStorage.getItem('lefLobiKart') || 'null'); } catch (_) {}
  let el = sh.querySelector('.lb-kart');
  if (!v || !window.__varlik) { if (el) el.remove(); return; }
  const u = (v.kaplama && await window.__varlik('kaplama/' + v.kaplama)) || await window.__varlik('kart/' + v.id);
  if (!u) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.className = 'lb-kart'; el.setAttribute('aria-hidden', 'true'); sh.prepend(el); }
  el.style.backgroundImage = `url("${u}")`;
}
if (document.querySelector('.lb-sahne')) lobiKart();
else if (document.getElementById('v-ana-sayfa')) new MutationObserver((m, o) => { if (document.querySelector('.lb-sahne')) { o.disconnect(); lobiKart(); } }).observe(document.body, { childList: true, subtree: true });

window.__lefKoleksiyon = { ac, ayrinti, lobiKart };

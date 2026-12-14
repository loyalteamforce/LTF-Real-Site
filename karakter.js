/* ============================================================
   KARAKTERLER — koleksiyonun oyun tarzı ekranı: solda kart listesi, sağda büyük kart ve sekmeler.
   - Bilgi: seviye, yükseliş, değerler (kristal bonusu dahil), yetenek; "Güçlendir" var olan kart ekranını açar.
   - Takımyıldız: 6 kristal, durum, Yıldız Tozu mağazasına geçiş.
   - Hikâye: ilk görünüş (hikâyeyi aç), dönem, yol, kaç kopya, ilk kazanıldığı gün.
   Veri: kartlar + kart_sahip (yalnız okuma). Değişiklik yapan her iş kart-cekilis.js'teki sunucu çağrılarından geçer.
   ac() — alt ekran; window.__lefKarakter = { ac }
   ============================================================ */
import { supabase } from './config-temel.js';
import { ac as ekranAc } from './alt-ekran.js';
const T = s => (window.__lefT ? window.__lefT(s) : s);
const Tn = (s, ...n) => { let i = 0; return T(s).replace(/#/g, () => n[i++]); };
const ses = a => { try { window.__lefSes && window.__lefSes.play(a); } catch (_) {} };
const en = () => window.__lefDil === 'en';
const RENK = { 3: 'var(--nadir-3,#79B8FF)', 4: 'var(--nadir-4,#B48CE0)', 5: 'var(--nadir-5,#C9A43A)' };

const css = document.createElement('style');
css.textContent = `
.kr{ display:grid; grid-template-columns:68px minmax(0,1fr); grid-template-rows:auto minmax(0,1fr); gap:12px 14px;
  height:calc(100svh - 70px - 36px - env(safe-area-inset-top) - env(safe-area-inset-bottom)); max-width:900px !important; }
.kr-ust{ grid-column:1 / -1; display:flex; align-items:center; gap:8px; }
.kr-ust button{ height:32px; padding:0 12px; border-radius:16px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.12)); background:none; color:var(--yazi-2); font:inherit; font-size:12px; cursor:pointer; }
.kr-ust button[aria-pressed="true"]{ color:var(--yazi-1); border-color:var(--altin-1,#C9A43A); }
.kr-ust span{ margin-left:auto; font-size:12px; color:var(--yazi-2); font-variant-numeric:tabular-nums; }
.kr-ls{ display:flex; flex-direction:column; gap:8px; overflow-y:auto; overscroll-behavior:contain; scrollbar-width:none; padding:2px; }
.kr-ls::-webkit-scrollbar{ display:none; }
.kr-o{ position:relative; flex:none; width:60px; height:60px; padding:0; border-radius:12px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); background:var(--gece-1,#10162B) center 18% / cover no-repeat;
  overflow:hidden; cursor:pointer; transition:border-color .2s, transform 100ms ease-out; }
.kr-o:active{ transform:scale(.96); }
.kr-o::after{ content:""; position:absolute; left:0; right:0; bottom:0; height:3px; background:var(--r); }
.kr-o i{ position:absolute; inset:0; display:grid; place-items:center; font-style:normal; font:600 20px/1 var(--serif); color:var(--yazi-2); }
.kr-o.yok{ opacity:.38; filter:grayscale(1); }
.kr-o[aria-current="true"]{ border-color:var(--altin-1,#C9A43A); box-shadow:0 0 0 1px var(--altin-1,#C9A43A); }
.kr-ana{ min-width:0; overflow-y:auto; overscroll-behavior:contain; padding-bottom:8px; }
.kr-kart{ width:min(220px,72%); margin:4px auto 14px; }
.kr-ad{ text-align:center; }
.kr-ad b{ display:block; font:700 24px/1.2 var(--serif); }
.kr-ad em{ display:block; margin-top:2px; font-style:normal; font-size:13px; letter-spacing:.1em; color:var(--r); }
.kr-ad small{ display:block; margin-top:4px; font-size:13px; color:var(--yazi-2); }
.kr-sek{ display:flex; gap:4px; padding:4px; margin:16px 0 14px; border-radius:12px; background:var(--gece-1,#10162B); }
.kr-sek button{ flex:1; height:38px; border:0; border-radius:9px; background:none; color:var(--yazi-2); font:inherit; font-size:13px; font-weight:600; cursor:pointer; }
.kr-sek button[aria-selected="true"]{ background:var(--gece-0,#0A0F22); color:var(--yazi-1); box-shadow:inset 0 -2px 0 var(--altin-1,#C9A43A); }
.kr-st{ display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:8px; margin:0 0 14px; }
.kr-st div{ padding:10px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.08)); border-radius:12px; }
.kr-st dt{ font-size:11px; color:var(--yazi-2); } .kr-st dd{ margin:2px 0 0; font-size:18px; font-weight:700; font-variant-numeric:tabular-nums; }
.kr-sat{ display:flex; align-items:center; justify-content:space-between; gap:10px; min-height:44px; border-bottom:1px solid var(--cizgi-koyu,rgba(255,255,255,.08)); font-size:14px; }
.kr-sat:first-child{ border-top:1px solid var(--cizgi-koyu,rgba(255,255,255,.08)); }
.kr-sat span{ color:var(--yazi-2); } .kr-sat b{ font-weight:600; text-align:right; }
.kr-dia{ display:flex; gap:5px; } .kr-dia i{ width:9px; height:9px; transform:rotate(45deg); border:1px solid var(--altin-1,#C9A43A); }
.kr-dia i.on{ background:var(--altin-1,#C9A43A); }
.kr h4{ margin:18px 0 6px; font-size:11px; font-weight:600; letter-spacing:.12em; text-transform:uppercase; color:var(--altin-1,#C9A43A); }
.kr p{ margin:0 0 8px; font-size:13px; line-height:1.55; color:var(--yazi-2); }
.kr-kr{ display:flex; align-items:center; gap:12px; min-height:48px; border-bottom:1px solid var(--cizgi-koyu,rgba(255,255,255,.08)); font-size:14px; }
.kr-kr:first-child{ border-top:1px solid var(--cizgi-koyu,rgba(255,255,255,.08)); }
.kr-kr em{ flex:none; width:26px; height:26px; display:grid; place-items:center; border-radius:50%; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.18)); font-style:normal; font-size:12px; color:var(--yazi-2); }
.kr-kr.on em{ border-color:var(--altin-1,#C9A43A); background:var(--altin-1,#C9A43A); color:var(--murekkep-1,#141414); font-weight:700; }
.kr-kr b{ flex:1; font-weight:500; } .kr-kr small{ font-size:12px; color:var(--yazi-2); }
.kr-kr:not(.on) b{ color:var(--yazi-2); }
.kr-btn{ display:flex; gap:8px; margin-top:14px; }
.kr-btn button{ flex:1; height:46px; border-radius:12px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.14)); background:none; color:var(--yazi-1); font:inherit; font-size:14px; font-weight:600; cursor:pointer; transition:transform 100ms ease-out; }
.kr-btn button.ana{ border:0; background:var(--altin-1,#C9A43A); color:var(--murekkep-1,#141414); }
.kr-btn button:active{ transform:scale(.98); } .kr-btn button:disabled{ opacity:.45; cursor:default; }
@media (min-width:760px){ .kr{ grid-template-columns:76px minmax(0,1fr); } .kr-ana{ display:grid; grid-template-columns:260px minmax(0,1fr); gap:0 28px; align-content:start; }
  .kr-sol{ position:sticky; top:0; } .kr-kart{ width:100%; } }`;
document.head.appendChild(css);

const L = () => window.__lefKart;
const kristal = a => Math.max(0, Math.min(6, (a || 0) - 1));
const tarih = t => { try { return new Date(t).toLocaleDateString(en() ? 'en-GB' : 'tr-TR', { timeZone: 'Europe/Istanbul', day: 'numeric', month: 'long', year: 'numeric' }); } catch (_) { return ''; } };

async function veri() {
  if (!L()) await import('./kart-cekilis.js').catch(() => {});
  const all = L() ? await L().kartlar() : [];
  const s = await supabase.auth.getSession(), u = s && s.data && s.data.session && s.data.session.user.id;
  const own = {};
  if (u) { const r = await supabase.from('kart_sahip').select('kart_id,adet,seviye,yukselis,ilk').eq('user_id', u); (r.data || []).forEach(x => own[x.kart_id] = x); }
  return { all, own, u };
}

function hikayeAc(baslik) {
  document.querySelectorAll('.ae').forEach(e => { const k = e.querySelector('.ae-kapat'); if (k) k.click(); });
  location.hash = 'hikayeler';
  let n = 0; const dene = () => {
    const c = [...document.querySelectorAll('#mgGrid .mg-cover')].find(x => (x.querySelector('b') || {}).textContent === baslik);
    if (c) c.click(); else if (++n < 20) setTimeout(dene, 150);
  };
  setTimeout(dene, 250);
}

export async function ac(baslangic) {
  const kap = document.createElement('div'); kap.className = 'kr';
  kap.innerHTML = `<p>${T('Yükleniyor…')}</p>`;
  ekranAc({ baslik: 'Karakterler', icerik: kap });
  // kart ekranı / kristal ekranı bu ekranın üstünde açılır; Esc önce onları kapatsın
  const esc = e => {
    if (e.key !== 'Escape') return;
    const z = [...document.body.querySelectorAll(':scope > .kc-zoom, :scope > .kc-lu')].pop();
    if (z) { e.stopPropagation(); e.preventDefault(); z.remove(); }
  };
  addEventListener('keydown', esc, true);
  new MutationObserver((m, o) => { if (!kap.isConnected) { removeEventListener('keydown', esc, true); o.disconnect(); } }).observe(document.body, { childList: true });

  let { all, own, u } = await veri();
  if (!kap.isConnected) return;
  if (!all.length) { kap.innerHTML = `<p>${T('Kartlar şu an yüklenemedi.')}</p>`; return; }
  let filtre = u && Object.keys(own).length ? 'sahip' : 'tum', secili = null, sekme = 'bilgi';
  kap.innerHTML = `<div class="kr-ust" role="group" aria-label="${T('Süz')}"><button type="button" data-f="sahip">${T('Sahip olduklarım')}</button><button type="button" data-f="tum">${T('Tümü')}</button><span></span></div>
    <nav class="kr-ls" aria-label="${T('Karakter listesi')}"></nav><div class="kr-ana"></div>`;
  const ls = kap.querySelector('.kr-ls'), ana = kap.querySelector('.kr-ana');
  const sira = () => all.filter(k => filtre === 'tum' || own[k.id])
    .sort((a, b) => (own[b.id] ? 1 : 0) - (own[a.id] ? 1 : 0) || b.nadirlik - a.nadirlik || (a.sira || 0) - (b.sira || 0));

  function liste() {
    kap.querySelectorAll('.kr-ust [data-f]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === filtre)));
    kap.querySelector('.kr-ust span').textContent = Object.keys(own).filter(id => all.some(k => k.id === id)).length + ' / ' + all.length;
    ls.replaceChildren();
    const L2 = sira();
    if (!L2.length) { ana.innerHTML = `<p>${u ? T('Henüz kartın yok. Mağazadaki çekilişten kart kazanabilirsin.') : T('Kartlarını görmek için giriş yap.')}</p>`; return; }
    L2.forEach(k => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'kr-o' + (own[k.id] ? '' : ' yok'); b.dataset.id = k.id;
      b.style.setProperty('--r', RENK[k.nadirlik] || RENK[3]); b.setAttribute('aria-label', k.ad);
      b.innerHTML = `<i>${(k.ad || '?').replace(/^[IVX]+\.\s*/, '').charAt(0)}</i>`;
      try { Promise.resolve(window.__kartResim && window.__kartResim(k)).then(url => { if (url) { b.style.backgroundImage = `url("${url}")`; b.querySelector('i').remove(); } }).catch(() => {}); } catch (_) {}
      b.addEventListener('click', () => { if (secili !== k.id) { ses('sekme'); sec(k.id); } });
      ls.appendChild(b);
    });
    sec(L2.some(k => k.id === secili) ? secili : (baslangic && L2.some(k => k.id === baslangic) ? baslangic : L2[0].id), true);
  }

  function sec(id, sessiz) {
    secili = id; const k = all.find(x => x.id === id); if (!k) return;
    ls.querySelectorAll('.kr-o').forEach(b => b.setAttribute('aria-current', String(b.dataset.id === id)));
    if (!sessiz) { const b = ls.querySelector(`[data-id="${CSS.escape(id)}"]`); if (b) b.scrollIntoView({ block: 'nearest' }); }
    const o = own[id], adet = o ? o.adet : 0, n = Number(k.nadirlik);
    ana.style.setProperty('--r', RENK[n] || RENK[3]);
    ana.innerHTML = `<div class="kr-sol"><div class="kr-kart"></div><div class="kr-ad"><b></b><em>${'★'.repeat(n)}</em><small></small></div></div>
      <div class="kr-sag"><div class="kr-sek" role="tablist"><button type="button" role="tab" data-s="bilgi">${T('Bilgi')}</button><button type="button" role="tab" data-s="tk">${T('Takımyıldız')}</button><button type="button" role="tab" data-s="hk">${T('Hikâye')}</button></div><div class="kr-ic"></div></div>`;
    ana.querySelector('.kr-kart').appendChild(L().cardEl(k, { adet, yok: !adet }));
    ana.querySelector('.kr-ad b').textContent = k.ad;
    ana.querySelector('.kr-ad small').textContent = [k.rol, k.donem].filter(Boolean).join(' · ');
    ana.querySelector('.kr-sek').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b && b.dataset.s !== sekme) { sekme = b.dataset.s; ses('sekme'); icerik(k); } });
    icerik(k);
    ana.scrollTop = 0;
  }

  function icerik(k) {
    ana.querySelectorAll('.kr-sek [data-s]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.s === sekme)));
    const ic = ana.querySelector('.kr-ic'), o = own[k.id], adet = o ? o.adet : 0, n = Number(k.nadirlik), K = L();
    const lv = o ? o.seviye || 1 : 1, yk = o ? o.yukselis || 0 : 0, c = kristal(adet);
    if (sekme === 'bilgi') {
      const v = K.deger(n, lv, yk, c), yol = K.yolOf(k), Y = K.YETENEK[yol] || K.YETENEK.savas;
      ic.innerHTML = `<dl class="kr-st">${[['Can', v[0]], ['Saldırı', v[1]], ['Savunma', v[2]]].map(x => `<div><dt>${T(x[0])}</dt><dd>${x[1]}</dd></div>`).join('')}</dl>
        <div class="kr-sat"><span>${T('Seviye')}</span><b>${adet ? lv + ' / ' + K.sinir(yk) : '—'}</b></div>
        <div class="kr-sat"><span>${T('Yükseliş')}</span><span class="kr-dia">${Array.from({ length: 6 }, (_, i) => `<i class="${i < yk ? 'on' : ''}"></i>`).join('')}</span></div>
        <div class="kr-sat"><span>${T('Kristal bonusu')}</span><b>${en() ? '+' + c * 5 + '%' : '+%' + c * 5}</b></div>
        <h4>${T('Kart yeteneği')}</h4><p><b style="color:var(--yazi-1)">${Y[0]}</b> — ${Y[1]}</p>
        <div class="kr-btn"><button type="button" class="ana kr-gb">${T('Güçlendir')}</button></div>`;
      const gb = ic.querySelector('.kr-gb');
      if (!adet) { gb.disabled = true; gb.textContent = T('Sahip değilsin'); }
      gb.addEventListener('click', () => {
        const map = { __lv: {}, __yk: {} }; Object.keys(own).forEach(id => { map[id] = own[id].adet; map.__lv[id] = own[id].seviye || 1; map.__yk[id] = own[id].yukselis || 0; });
        document.body.appendChild(K.kartEkran(k, map, true, () => { const x = own[k.id]; if (x) { x.seviye = map.__lv[k.id]; x.yukselis = map.__yk[k.id]; } K.temizle && K.temizle(); icerik(k); }));
      });
    } else if (sekme === 'tk') {
      const kalici = n >= 4 && !/^ltf--/.test(k.id);
      ic.innerHTML = `<p>${T('Aynı kart tekrar çıktıkça bir kristal açılır. Her kristal kartın değerlerini %5 artırır.')}</p><div class="kr-kl"></div>
        <div class="kr-btn"><button type="button" class="kr-kb">${T('Kristal ekranı')}</button>${kalici ? `<button type="button" class="ana kr-tz">${T('Yıldız Tozu')}</button>` : ''}</div>`;
      const kl = ic.querySelector('.kr-kl');
      K.KRISTAL.forEach((ad, i) => {
        const d = document.createElement('div'); d.className = 'kr-kr' + (i < c ? ' on' : '');
        d.innerHTML = `<em>${i + 1}</em><b></b><small></small>`; d.querySelector('b').textContent = T(ad);
        d.querySelector('small').textContent = i < c ? T('Kilidi açık') : Tn('#. kopya', i + 2);
        kl.appendChild(d);
      });
      ic.querySelector('.kr-kb').addEventListener('click', () => document.body.appendChild(K.detay(k, adet)));
      const tz = ic.querySelector('.kr-tz'); if (tz) tz.addEventListener('click', () => import('./toz-magaza.js').then(m => m.ac()).catch(() => {}));
    } else {
      const m = (window.MANGALAR || []).find(x => x.t === k.hikaye), yol = L().yolOf(k);
      ic.innerHTML = `<div class="kr-sat"><span>${T('Dönem')}</span><b></b></div><div class="kr-sat"><span>${T('Yol')}</span><b>${T(K.YOL[yol] || 'Hikâye')}</b></div>
        <div class="kr-sat"><span>${T('Sende')}</span><b>${adet ? Tn('# kopya', adet) : T('Yok')}</b></div>
        ${o && o.ilk ? `<div class="kr-sat"><span>${T('İlk kazanıldığı gün')}</span><b>${tarih(o.ilk)}</b></div>` : ''}
        ${m ? `<h4>${T('İlk görünüş')}</h4><p class="kr-ilk"></p><div class="kr-btn"><button type="button" class="kr-oku">${T('Hikâyeyi aç')}</button></div>` : ''}`;
      ic.querySelector('.kr-sat b').textContent = k.donem || '—';
      if (m) { ic.querySelector('.kr-ilk').textContent = m.t; ic.querySelector('.kr-oku').addEventListener('click', () => hikayeAc(m.t)); }
    }
  }

  kap.querySelector('.kr-ust').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b && b.dataset.f !== filtre) { filtre = b.dataset.f; ses('sekme'); liste(); } });
  liste();
}
window.__lefKarakter = { ac };

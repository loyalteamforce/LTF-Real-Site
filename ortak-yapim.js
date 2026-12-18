/* ============================================================
   ORTAK YAPIM merkezi (hayran yapımı saygı içerikleri)
   - Date A Live: afiş · Randevu · "Uzay Sarsıntısı Alarmı" etkinliği · etkinlik dükkânı
   - Lord of the Mysteries: afiş · Sekans ilerletme · haftalık Tarot toplantısı (görev + ortak hedef) · Tingen Soruşturması · Tingen Pazarı
   - Görev ilerlemesi ve ödüller sunucuda (etk_durum / etk_gorev_al / etk_ortak_al / tingen_bitir).
   ac(seri?) · etkinlik(id) · tingen()
   ============================================================ */
import { ac as ekranAc } from './alt-ekran.js';
import { T, Tn, L, fmt, esc, ses, tribute, rpc, uid, katalog, kartEl, kaynakCubugu, envanter, esyalar, esyaAd, hataMetni } from './kart-veri.js';

const css = document.createElement('style');
css.textContent = `
.oy{ display:flex; flex-direction:column; gap:14px; }
.oy-sek{ display:grid; grid-template-columns:1fr 1fr; gap:8px; }
.oy-sek button{ min-height:44px; border-radius:6px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); background:none; color:var(--yazi-2,#B9C0D4); font:600 14px/1 var(--sans,inherit); cursor:pointer; }
.oy-sek button[aria-selected="true"]{ color:var(--yazi-1,#fff); border-color:#C9A43A; background:rgba(201,164,58,.08); }
.oy-hero{ border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); border-radius:10px; padding:16px; background:#10162c center/cover; position:relative; overflow:hidden; }
.oy-hero.has-r::before{ content:""; position:absolute; inset:0; background:linear-gradient(90deg, rgba(10,15,34,.95) 35%, rgba(10,15,34,.4)); }
.oy-hero > *{ position:relative; }
.oy-hero em{ font-style:normal; font:600 11px/1 var(--sans,inherit); letter-spacing:.14em; text-transform:uppercase; color:#C9A43A; }
.oy-hero h3{ margin:6px 0 4px; font:700 22px/1.2 var(--serif,inherit); }
.oy-hero p{ margin:0; font-size:13px; color:var(--yazi-2,#B9C0D4); }
.oy-git{ display:grid; grid-template-columns:1fr 1fr; gap:8px; }
.oy-git button{ display:flex; flex-direction:column; align-items:flex-start; gap:4px; min-height:72px; padding:12px 14px; border-radius:8px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); background:rgba(255,255,255,.015); color:var(--yazi-1,#fff); text-align:left; font:inherit; cursor:pointer; position:relative; transition:border-color 150ms, transform 100ms; }
.oy-git button:hover{ border-color:#C9A43A; } .oy-git button:active{ transform:scale(.98); }
.oy-git b{ font-size:14px; font-weight:700; }
.oy-git small{ font-size:11.5px; color:var(--yazi-2,#B9C0D4); }
.oy-git i.nokta, .oy-gv i.nokta{ position:absolute; top:10px; right:10px; width:7px; height:7px; border-radius:50%; background:#E5484D; }
/* etkinlik */
.oy-gv{ list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:8px; }
.oy-gv li{ position:relative; display:grid; grid-template-columns:1fr auto; gap:6px 12px; align-items:center; padding:12px 14px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.08)); border-radius:8px; }
.oy-gv b{ font-size:14px; font-weight:600; }
.oy-gv small{ grid-column:1; font-size:12px; color:var(--yazi-2,#B9C0D4); }
.oy-gv .oy-bar{ grid-column:1; height:3px; background:rgba(255,255,255,.08); border-radius:2px; overflow:hidden; }
.oy-gv .oy-bar i{ display:block; height:100%; background:#C9A43A; }
.oy-gv button{ grid-column:2; grid-row:1/4; min-height:40px; min-width:78px; padding:0 12px; border-radius:6px; border:1px solid #C9A43A; background:#C9A43A; color:#141006; font:700 13px/1 var(--sans,inherit); cursor:pointer; }
.oy-gv button:disabled{ background:none; color:var(--yazi-2,#B9C0D4); border-color:var(--cizgi-koyu,rgba(255,255,255,.12)); cursor:default; }
.oy-bl{ margin:6px 0 0; font:600 12px/1 var(--sans,inherit); letter-spacing:.1em; text-transform:uppercase; color:var(--yazi-2,#B9C0D4); }
.oy-msg{ min-height:18px; margin:0; font-size:13px; color:#F0B4A8; }
.oy-sure{ font-size:12px; color:var(--yazi-2,#B9C0D4); font-variant-numeric:tabular-nums; }
/* Tingen */
.tg{ display:flex; flex-direction:column; gap:14px; }
.tg-me{ padding:18px 18px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); border-radius:10px; background:#0f1219; font-size:15.5px; line-height:1.65; min-height:120px; }
.tg-yol{ font-size:11.5px; color:var(--yazi-2,#9AA3BA); letter-spacing:.04em; }
.tg-sc{ display:flex; flex-direction:column; gap:8px; }
.tg-sc button{ min-height:50px; padding:10px 14px; border-radius:8px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.14)); background:none; color:var(--yazi-1,#fff); text-align:left; font:inherit; font-size:14px; cursor:pointer; }
.tg-sc button:hover{ border-color:#AEB6C4; }
.tg-sc button.ana{ background:#C9A43A; border-color:#C9A43A; color:#141006; font-weight:700; text-align:center; }
.tg-son{ padding:16px; border:1px solid #C9A43A; border-radius:8px; }
.tg-son em{ font-style:normal; font:600 11px/1 var(--sans,inherit); letter-spacing:.14em; text-transform:uppercase; color:#C9A43A; }
.tg-son h4{ margin:6px 0 6px; font:700 19px/1.2 var(--serif,inherit); }
.tg-son p{ margin:0; font-size:13px; color:var(--yazi-2,#B9C0D4); }
.tg-sl{ display:flex; gap:6px; flex-wrap:wrap; }
.tg-sl span{ font-size:11.5px; padding:4px 8px; border-radius:4px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.12)); color:var(--yazi-2,#B9C0D4); }
.tg-sl span.on{ border-color:#C9A43A; color:#E6CF86; }
`;
document.head.appendChild(css);

const ETK = { dal: 'dal-deprem', lotm: 'lotm-tarot' };
const AFIS = { dal: 'dal', lotm: 'lotm' };

export async function odulMetin(o) {
  const E = await esyalar().catch(() => ({})), K = await katalog();
  const tek = x => {
    if (!x) return '';
    if (x.t === 'puan') return Tn('# puan', fmt(x.n));
    if (x.t === 'toz') return Tn('# Yıldız Tozu', fmt(x.n));
    if (x.t === 'esya') return (x.n > 1 ? x.n + ' × ' : '') + esyaAd(x.id, E);
    if (x.t === 'kart') { const k = K.find(c => c.id === x.id); return T('Kart') + ': ' + (k ? k.ad : x.id); }
    if (x.t === 'kaplama') return T('Kaplama');
    return '';
  };
  return (Array.isArray(o) ? o : [o]).map(tek).filter(Boolean).join(' · ');
}

/* ---------- nokta (kırmızı) : alınabilir görev var mı ---------- */
const NOKTA = {};
export async function noktaVar(seri) {
  try {
    const d = await rpc('etk_durum', { p_etk: ETK[seri] });
    if (!d.acik) return false;
    const kat = d.ortak.katilimci;
    return d.gorevler.some(g => !g.alindi && g.ilerleme >= g.hedef) || d.ortak.kademeler.some(k => !k.alindi && kat >= k.hedef);
  } catch (_) { return false; }
}
export async function herhangiNokta() {
  if (!(await uid())) return false;
  const [a, b] = await Promise.all([noktaVar('dal'), noktaVar('lotm')]);
  NOKTA.dal = a; NOKTA.lotm = b;
  return a || b;
}

/* ---------- etkinlik ekranı ---------- */
export async function etkinlik(id) {
  const kok = document.createElement('div'); kok.className = 'oy';
  const e = ekranAc({ baslik: 'Etkinlik', icerik: kok });
  const ciz = async () => {
    let d;
    try { d = await rpc('etk_durum', { p_etk: id }); } catch (er) { kok.innerHTML = `<p class="oy-msg">${esc(hataMetni(er))}</p>`; return; }
    const et = d.etk, gir = !!(await uid());
    const kal = Math.max(0, new Date(et.bitis) - Date.now());
    kok.innerHTML = `<div class="oy-hero"><em>${T('Ortak yapım etkinliği')}</em><h3></h3><p></p><p class="oy-sure" style="margin-top:8px"></p></div>
      <p class="tri"></p><div class="kc2-yer"></div><p class="oy-msg" role="status"></p>
      <p class="oy-bl">${T('Görevler')}</p><ul class="oy-gv oy-g"></ul>
      ${d.ortak.kademeler.length ? `<p class="oy-bl">${T('Ortak hedef')}</p><p style="margin:0;font-size:13px;color:var(--yazi-2,#B9C0D4)">${Tn('Bu hafta # kişi katıldı. Katılmak için bu haftanın bir görevini al.', fmt(d.ortak.katilimci))}</p><ul class="oy-gv oy-o"></ul>` : ''}
      <div class="oy-git"><button type="button" class="oy-dk"><b>${T('Etkinlik dükkânı')}</b><small>${T('Jetonlarını harca')}</small></button>
        <button type="button" class="oy-af"><b>${T('Ortak yapım afişi')}</b><small>${T('Kartları çek')}</small></button></div>`;
    kok.querySelector('h3').textContent = L(et, 'ad');
    kok.querySelector('.oy-hero p').textContent = L(et, 'alt');
    kok.querySelector('.oy-sure').textContent = d.acik ? Tn('Bitiş: # gün # saat', Math.floor(kal / 864e5), Math.floor(kal / 36e5) % 24) : T('Etkinlik sona erdi.');
    kok.querySelector('.tri').textContent = tribute();
    kok.querySelector('.kc2-yer').replaceWith(kaynakCubugu([et.para, 'puan']));
    const msg = t => { kok.querySelector('.oy-msg').textContent = t || ''; };
    const DON = { gun: T('Günlük'), hafta: T('Haftalık'), tek: T('Etkinlik boyu') };
    const ul = kok.querySelector('.oy-g');
    for (const g of d.gorevler) {
      const li = document.createElement('li'), hazir = g.ilerleme >= g.hedef;
      li.innerHTML = `<b></b><small></small><span class="oy-bar"><i style="width:${Math.round(100 * g.ilerleme / g.hedef)}%"></i></span><button type="button"></button>`;
      li.querySelector('b').textContent = L(g, 'ad');
      li.querySelector('small').textContent = `${DON[g.donem] || ''} · ${g.ilerleme}/${g.hedef} · ${await odulMetin(g.odul)}`;
      const b = li.querySelector('button');
      b.textContent = g.alindi ? T('Alındı') : hazir ? T('Al') : T('Devam');
      b.disabled = g.alindi || !hazir || !d.acik || !gir;
      if (!g.alindi && hazir && d.acik) li.insertAdjacentHTML('beforeend', '<i class="nokta" aria-hidden="true"></i>');
      b.addEventListener('click', async () => {
        b.disabled = true;
        try { await rpc('etk_gorev_al', { p_etk: id, p_gorev: g.id }); ses('odul.al'); envanter(true); ciz(); }
        catch (er) { msg(hataMetni(er)); b.disabled = false; }
      });
      ul.appendChild(li);
    }
    const uo = kok.querySelector('.oy-o');
    if (uo) for (const k of d.ortak.kademeler) {
      const li = document.createElement('li'), hazir = d.ortak.katilimci >= k.hedef;
      li.innerHTML = `<b></b><small></small><span class="oy-bar"><i style="width:${Math.min(100, Math.round(100 * d.ortak.katilimci / k.hedef))}%"></i></span><button type="button"></button>`;
      li.querySelector('b').textContent = Tn('Kademe #', k.kademe);
      li.querySelector('small').textContent = Tn('# katılımcı', k.hedef) + ' · ' + await odulMetin(k.odul);
      const b = li.querySelector('button');
      b.textContent = k.alindi ? T('Alındı') : T('Al'); b.disabled = k.alindi || !hazir || !d.acik || !gir;
      b.addEventListener('click', async () => {
        b.disabled = true;
        try { await rpc('etk_ortak_al', { p_etk: id, p_kademe: k.kademe }); ses('odul.al'); envanter(true); ciz(); }
        catch (er) { msg(hataMetni(er)); b.disabled = false; }
      });
      uo.appendChild(li);
    }
    kok.querySelector('.oy-dk').addEventListener('click', () => import('./dukkan.js').then(m => m.ac(et.seri === 'lotm' ? 'tingen' : 'dal')).catch(() => {}));
    kok.querySelector('.oy-af').addEventListener('click', () => import('./afis.js').then(m => m.ac(AFIS[et.seri])).catch(() => {}));
  };
  ciz();
  return e;
}

/* ---------- Tingen Soruşturması ---------- */
let TG = null;
export async function tingen() {
  const kok = document.createElement('div'); kok.className = 'tg';
  const e = ekranAc({ baslik: 'Tingen Soruşturması', icerik: kok });
  try { TG = TG || await (await fetch(new URL('./data/collabs/lotm-tingen.json', import.meta.url))).json(); }
  catch (_) { kok.innerHTML = `<p class="oy-msg">${T('Bir sorun oldu. Tekrar dene.')}</p>`; return e; }
  let bitenler = [];
  try { bitenler = (await rpc('lotm_durum')).tingen || []; } catch (_) {}
  const en = () => window.__lefDil === 'en';
  let yol = [], d = TG.bas;
  const ciz = () => {
    const n = TG.dugum[d];
    kok.innerHTML = `<p class="tri"></p><div class="tg-sl"></div><div class="tg-me" aria-live="polite"></div><p class="tg-yol"></p><div class="tg-sc"></div>`;
    kok.querySelector('.tri').textContent = tribute();
    const sl = kok.querySelector('.tg-sl');
    Object.entries(TG.sonlar).forEach(([id, s]) => { const x = document.createElement('span'); x.className = bitenler.includes(id) ? 'on' : ''; x.textContent = bitenler.includes(id) ? (en() ? s.en : s.tr) : T('Gizli son'); sl.appendChild(x); });
    kok.querySelector('.tg-me').textContent = en() ? n.en : n.tr;
    kok.querySelector('.tg-yol').textContent = yol.length ? Tn('Adım #', yol.length + 1) : T('Başlangıç');
    const sc = kok.querySelector('.tg-sc');
    if (n.son) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ana'; b.textContent = T('Soruşturmayı kapat');
      b.addEventListener('click', () => bitir(n.son, b)); sc.appendChild(b);
    } else (n.secim || []).forEach(([h, tr, enn]) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = en() ? enn : tr;
      b.addEventListener('click', () => { yol.push(h); d = h; ses('sekme'); ciz(); kok.querySelector('.tg-me').focus && kok.querySelector('.tg-sc button') && kok.querySelector('.tg-sc button').focus({ preventScroll: true }); });
      sc.appendChild(b);
    });
  };
  const bitir = async (sonId, b) => {
    b.disabled = true;
    let r;
    try { r = await rpc('tingen_bitir', { p_yol: yol }); }
    catch (er) { b.disabled = false; kok.querySelector('.tg-yol').textContent = hataMetni(er); return; }
    bitenler = r.bitenler || bitenler;
    const s = TG.sonlar[r.son] || {};
    kok.querySelector('.tg-sc').innerHTML = `<div class="tg-son"><em>${T('Son')}</em><h4></h4><p></p></div><button type="button" class="ana">${T('Baştan oyna')}</button>`;
    kok.querySelector('.tg-son h4').textContent = en() ? s.en : s.tr;
    kok.querySelector('.tg-son p').textContent = r.yeni ? T('Ödül') + ': ' + (en() ? s.odul_en : s.odul_tr) : T('Bu sonun ödülünü daha önce aldın. Diğer sonları dene.');
    if (r.yeni) { ses('odul.al'); envanter(true); }
    kok.querySelector('.tg-sc .ana').addEventListener('click', () => { yol = []; d = TG.bas; ciz(); });
  };
  ciz();
  return e;
}

/* ---------- merkez ---------- */
export async function ac(seri) {
  const kok = document.createElement('div'); kok.className = 'oy';
  const e = ekranAc({ baslik: 'Ortak yapım', icerik: kok });
  let aktif = seri === 'lotm' ? 'lotm' : 'dal';
  const K = await katalog();
  const ciz = async () => {
    const dal = aktif === 'dal';
    kok.innerHTML = `<div class="oy-sek" role="tablist"><button type="button" role="tab" data-s="dal" aria-selected="${dal}">Date A Live</button><button type="button" role="tab" data-s="lotm" aria-selected="${!dal}">Lord of the Mysteries</button></div>
      <div class="oy-hero"><em>${T('Hayran yapımı saygı')}</em><h3>${dal ? 'Date A Live' : 'Lord of the Mysteries'}</h3><p>${dal ? T('11 ruh kartı · Randevular · Uzay Sarsıntısı Alarmı') : T('9 Beyonder kartı · Sekans ilerletme · Tarot toplantısı · Tingen')}</p></div>
      <p class="tri"></p>
      <div class="oy-git">
        <button type="button" data-g="afis"><b>${T('Afiş')}</b><small>${T('Öne çıkan 5★ seç ve çek')}</small></button>
        <button type="button" data-g="etk"><b>${dal ? T('Uzay Sarsıntısı Alarmı') : T('Tarot toplantısı')}</b><small>${T('Görevler ve ödüller')}</small>${NOKTA[aktif] ? '<i class="nokta" aria-hidden="true"></i>' : ''}</button>
        ${dal ? `<button type="button" data-g="randevu"><b>${T('Randevu')}</b><small>${T('Ruhlarla 3 randevu · Mühür')}</small></button>`
              : `<button type="button" data-g="tingen"><b>${T('Tingen Soruşturması')}</b><small>${T('Kısa metin macerası · 3 son')}</small></button>`}
        <button type="button" data-g="dukkan"><b>${dal ? T('Etkinlik dükkânı') : T('Tingen Pazarı')}</b><small>${dal ? T('Sarsıntı Kristali harca') : T('Öz, formül ve yardımcı malzeme')}</small></button>
        <button type="button" data-g="kol" style="grid-column:1/-1"><b>${T('Koleksiyon')}</b><small>${Tn('# kart', K.filter(k => k.seri === aktif).length)}</small></button>
      </div>`;
    kok.querySelector('.tri').textContent = tribute();
    if (window.__varlik) window.__varlik('afis/' + aktif).then(u => { const h = kok.querySelector('.oy-hero'); if (u && h) { h.style.backgroundImage = `url("${u}")`; h.classList.add('has-r'); } }).catch(() => {});
  };
  kok.addEventListener('click', ev => {
    const s = ev.target.closest('[data-s]'); if (s) { if (s.dataset.s !== aktif) { aktif = s.dataset.s; ses('sekme'); ciz(); } return; }
    const g = ev.target.closest('[data-g]'); if (!g) return;
    const x = g.dataset.g;
    if (x === 'afis') import('./afis.js').then(m => m.ac(AFIS[aktif]));
    else if (x === 'etk') etkinlik(ETK[aktif]);
    else if (x === 'randevu') import('./randevu.js').then(m => m.ac());
    else if (x === 'tingen') tingen();
    else if (x === 'dukkan') import('./dukkan.js').then(m => m.ac(aktif === 'lotm' ? 'tingen' : 'dal'));
    else if (x === 'kol') uid().then(u => import('./koleksiyon.js').then(m => m.ac(u, null, { seri: aktif })));
  });
  ciz();
  herhangiNokta().then(v => { if (v) ciz(); });
  return e;
}
window.__lefOrtakYapim = { ac, etkinlik, tingen, herhangiNokta };

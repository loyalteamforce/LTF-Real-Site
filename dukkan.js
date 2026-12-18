/* ============================================================
   MAĞAZA (yeni): sekmeli dükkân — tek satın alma kapısı sunucuda: shop_buy
   - Sekmeler: Öne çıkan · Çekiliş · Günlük · Paketler · Malzeme · Yıldız Tozu · Kaplamalar ·
     Date A Live (etkinlik) · Tingen Pazarı · Kış etkinliği (açıkken) · İstek listesi · Geçmiş
   - Ürün: deneme önizlemesi, adet seçici, onay, başarı ekranı, istek listesi, arkadaşa hediye.
   - Fiyat, sınır, sahiplik, rotasyon ve hediye kuralları sunucuda; tarayıcı yalnız gösterir.
   - Alt menüdeki "Mağaza" sekmesi (#magaza) ve ayrı ekran olarak: ac(sekme)
   ============================================================ */
import { supabase } from './config-temel.js';
import { ac as ekranAc } from './alt-ekran.js';
import { T, Tn, L, fmt, esc, ses, azalt, tribute, rpc, uid, istekId, katalog, kartEl, kaynakCubugu, envanterGuncelle, esyalar, esyaAd, hataMetni } from './kart-veri.js';
import './rozet.js';

const css = document.createElement('style');
css.textContent = `
.dk{ display:flex; flex-direction:column; gap:12px; }
.dk-sek{ display:flex; gap:6px; overflow-x:auto; scrollbar-width:none; margin:0 -16px; padding:0 16px 2px; position:sticky; top:-16px; z-index:2; background:var(--gece-0,#0A0F22); padding-top:6px; padding-bottom:8px; }
.dk-sek::-webkit-scrollbar{ display:none; }
.dk-sek button{ flex:none; position:relative; min-height:38px; padding:0 13px; border-radius:6px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); background:none; color:var(--yazi-2,#B9C0D4); font:600 13px/1 var(--sans,inherit); cursor:pointer; white-space:nowrap; }
.dk-sek button[aria-selected="true"]{ color:var(--yazi-1,#fff); border-color:#C9A43A; background:rgba(201,164,58,.08); }
.dk-ust{ display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; font-size:12px; color:var(--yazi-2,#B9C0D4); font-variant-numeric:tabular-nums; }
.dk-iz{ display:grid; grid-template-columns:repeat(auto-fill,minmax(150px,1fr)); gap:10px; }
.dk-u{ position:relative; display:flex; flex-direction:column; text-align:left; padding:0; border-radius:8px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); background:#0f1428; color:var(--yazi-1,#fff); font:inherit; cursor:pointer; overflow:hidden; transition:border-color 150ms, transform 100ms; }
.dk-u:hover{ border-color:rgba(201,164,58,.6); } .dk-u:active{ transform:scale(.98); }
.dk-g{ position:relative; aspect-ratio:4/3; background:#141a33 center/cover no-repeat; display:grid; place-items:center; }
.dk-g .dk-ph{ padding:8px; text-align:center; font:600 12px/1.3 var(--sans,inherit); color:rgba(255,255,255,.32); letter-spacing:.04em; }
.dk-g.has-r .dk-ph{ display:none; }
.dk-g .kv{ width:42%; }
.dk-g .mg-tk{ width:34%; } .dk-g .mg-tk svg{ width:100%; height:auto; display:block; }
.dk-et{ position:absolute; top:8px; left:8px; padding:3px 7px; border-radius:3px; font:700 10px/1.2 var(--sans,inherit); letter-spacing:.06em; text-transform:uppercase; background:#C9A43A; color:#141006; }
.dk-et[data-e="sinirli"]{ background:#d9d3c4; } .dk-et[data-e="indirim"]{ background:#E5484D; color:#fff; } .dk-et[data-e="yeni"]{ background:#8FD3B6; }
.dk-is{ position:absolute; top:8px; right:8px; width:20px; height:20px; color:#C9A43A; }
.dk-is svg{ width:100%; height:100%; fill:currentColor; }
.dk-b{ padding:10px 12px 12px; display:flex; flex-direction:column; gap:4px; flex:1; }
.dk-b b{ font-size:13.5px; font-weight:600; line-height:1.3; }
.dk-f{ margin-top:auto; display:flex; align-items:baseline; gap:6px; font-variant-numeric:tabular-nums; font-size:13px; font-weight:700; color:#E6CF86; }
.dk-f s{ color:var(--yazi-2,#8f97ad); font-weight:500; font-size:11.5px; }
.dk-f small{ font-weight:500; font-size:11px; color:var(--yazi-2,#B9C0D4); }
.dk-sn{ font-size:11px; color:var(--yazi-2,#B9C0D4); }
.dk-u.bitti, .dk-u.var{ opacity:.55; }
.dk-u.bitti .dk-f, .dk-u.var .dk-f{ color:var(--yazi-2,#B9C0D4); }
.dk-bos{ padding:28px 12px; text-align:center; color:var(--yazi-2,#B9C0D4); font-size:13px; border:1px dashed var(--cizgi-koyu,rgba(255,255,255,.14)); border-radius:10px; }
.dk-gl{ list-style:none; margin:0; padding:0; }
.dk-gl li{ display:grid; grid-template-columns:1fr auto; gap:2px 10px; padding:11px 2px; border-bottom:1px solid var(--cizgi-koyu,rgba(255,255,255,.07)); font-size:13px; }
.dk-gl small{ color:var(--yazi-2,#9AA3BA); font-size:11.5px; } .dk-gl span{ text-align:right; font-variant-numeric:tabular-nums; color:#E6CF86; }
/* ayrıntı sayfası */
.dks{ position:fixed; inset:0; z-index:80; display:flex; align-items:flex-end; justify-content:center; background:rgba(4,6,14,.72); animation:dksA 180ms ease-out both; }
.dks > div{ width:100%; max-width:520px; max-height:92dvh; overflow-y:auto; background:#0d1226; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); border-bottom:0; border-radius:14px 14px 0 0; padding:18px 16px calc(18px + env(safe-area-inset-bottom)); animation:dksY 220ms cubic-bezier(.2,.8,.2,1) both; }
@keyframes dksA{ from{ opacity:0; } } @keyframes dksY{ from{ transform:translateY(24px); opacity:.4; } }
html.ltf-azalt .dks, html.ltf-azalt .dks > div{ animation:none; }
@media (min-width:700px){ .dks{ align-items:center; } .dks > div{ border-radius:12px; border-bottom:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); } }
.dks-h{ display:flex; align-items:flex-start; gap:10px; }
.dks-h h3{ flex:1; margin:0; font:700 19px/1.25 var(--serif,inherit); }
.dks-x{ flex:none; width:40px; height:40px; border-radius:50%; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.12)); background:none; color:var(--yazi-1,#fff); cursor:pointer; font-size:18px; line-height:1; }
.dks-on{ margin:14px 0; border-radius:8px; background:#141a33 center/cover no-repeat; min-height:180px; display:grid; place-items:center; position:relative; }
.dks-on .kv{ width:120px; } .dks-on .mg-tk{ width:72px; } .dks-on .mg-tk svg{ width:100%; display:block; }
.dks-on .dk-ph{ font:600 14px/1.3 var(--sans,inherit); color:rgba(255,255,255,.3); }
.dks-on.has-r .dk-ph{ display:none; }
.dks p{ margin:0 0 8px; font-size:13px; line-height:1.55; color:var(--yazi-2,#C9CFDF); }
.dks-ic{ list-style:none; margin:0 0 12px; padding:0; display:flex; flex-direction:column; gap:4px; font-size:13px; }
.dks-ic li{ padding:8px 10px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.08)); border-radius:6px; }
.dks-st{ display:flex; align-items:center; justify-content:space-between; gap:10px; margin:10px 0; }
.dks-st > span{ font-size:13px; color:var(--yazi-2,#B9C0D4); }
.dks-stp{ display:flex; align-items:center; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.14)); border-radius:6px; }
.dks-stp button{ width:44px; height:42px; border:0; background:none; color:var(--yazi-1,#fff); font-size:18px; cursor:pointer; }
.dks-stp button:disabled{ opacity:.3; }
.dks-stp output{ min-width:40px; text-align:center; font-weight:700; font-variant-numeric:tabular-nums; }
.dks-top{ display:flex; justify-content:space-between; align-items:baseline; margin:4px 0 12px; font-size:13px; color:var(--yazi-2,#B9C0D4); }
.dks-top b{ font-size:18px; color:#E6CF86; font-variant-numeric:tabular-nums; }
.dks-ab{ display:grid; grid-template-columns:1fr 1fr; gap:8px; }
.dks-ab button{ min-height:48px; border-radius:6px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.14)); background:none; color:var(--yazi-1,#fff); font:600 14px/1.1 var(--sans,inherit); cursor:pointer; }
.dks-ab button.ana{ grid-column:1/-1; background:#C9A43A; border-color:#C9A43A; color:#141006; font-weight:700; }
.dks-ab button:disabled{ opacity:.45; cursor:default; }
.dks-msg{ min-height:18px; margin:8px 0 0 !important; color:#F0B4A8 !important; }
.dks-sec{ display:grid; grid-template-columns:repeat(auto-fill,minmax(84px,1fr)); gap:8px; max-height:300px; overflow-y:auto; margin-bottom:10px; }
.dks-sec .kv[aria-pressed="true"]{ outline:2px solid #C9A43A; outline-offset:2px; }
.dks-ar{ list-style:none; margin:0 0 12px; padding:0; max-height:300px; overflow-y:auto; }
.dks-ar li button{ width:100%; min-height:48px; text-align:left; padding:0 12px; border:0; border-bottom:1px solid var(--cizgi-koyu,rgba(255,255,255,.08)); background:none; color:var(--yazi-1,#fff); font:inherit; font-size:14px; cursor:pointer; }
.dks-ar li button[aria-pressed="true"]{ color:#E6CF86; }
.dks-ok{ text-align:center; padding:12px 0 4px; }
.dks-ok em{ display:block; font-style:normal; font:600 11px/1 var(--sans,inherit); letter-spacing:.16em; text-transform:uppercase; color:#C9A43A; }
.dks-ok h4{ margin:10px 0 12px; font:700 22px/1.2 var(--serif,inherit); animation:dksOk 360ms cubic-bezier(.2,.9,.2,1) both; }
.dks-ok .dks-ic{ text-align:left; }
@keyframes dksOk{ from{ opacity:0; transform:translateY(8px); } }
html.ltf-azalt .dks-ok h4{ animation:none; }
`;
document.head.appendChild(css);

const SEKMELER = [
  ['one', 'Öne çıkan'], ['cekilis', 'Çekiliş'], ['gunluk', 'Günlük'], ['paket', 'Paketler'], ['malzeme', 'Malzeme'],
  ['toz', 'Yıldız Tozu'], ['kaplama', 'Kaplamalar'], ['dal', 'Date A Live'], ['tingen', 'Tingen Pazarı'],
  ['etkinlik', 'Kış etkinliği'], ['istek', 'İstek listesi'], ['gecmis', 'Geçmiş']
];
const ETIKET = { yeni: 'Yeni', sinirli: 'Sınırlı', indirim: 'İndirim', populer: 'Popüler' };
const DONEM = { gun: 'bugün', hafta: 'bu hafta', ay: 'bu ay', tek: 'hesap başına' };
const ISARET = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>';
const kozmetik = u => (u.odul || []).some(o => o.t === 'magaza' || o.t === 'kaplama');
const kartSec = u => (u.odul || []).find(o => o.t === 'kart_sec');
const kalan = u => (u.sinir == null || u.donem === 'yok' ? Infinity : Math.max(0, u.sinir - (u.alinan || 0)));

let D = null, E = {}, K = [];
async function yukle() {
  [D, E, K] = await Promise.all([rpc('shop_durum'), esyalar().catch(() => ({})), katalog()]);
  if (D.bakiye && D.bakiye.puan != null) envanterGuncelle(D.bakiye);
  return D;
}
const paraAd = p => (p === 'puan' ? T('puan') : esyaAd(p, E));
const bakiye = p => { const b = (D && D.bakiye) || {}; return p === 'puan' ? Number(b.puan) || 0 : p === 'toz' ? Number(b.toz) || 0 : Number((b.esya || {})[p]) || 0; };

function odulSatir(o) {
  if (o.t === 'puan') return Tn('# puan', fmt(o.n));
  if (o.t === 'toz') return Tn('# Yıldız Tozu', fmt(o.n));
  if (o.t === 'esya') return (o.n > 1 ? fmt(o.n) + ' × ' : '') + esyaAd(o.id, E);
  if (o.t === 'kart_sec') return Tn('Seçtiğin bir #★ Kronik kartı', o.nad);
  if (o.t === 'kart') { const k = K.find(x => x.id === o.id); return T('Kart') + ': ' + (k ? k.ad : o.id); }
  if (o.t === 'kaplama') return T('Kart kaplaması');
  if (o.t === 'magaza') return /^rozet-/.test(o.id) ? T('Profil rozeti') : /^pcer-/.test(o.id) ? T('Profil çerçevesi') : /^tema-/.test(o.id) ? T('Profil teması') : T('Profil süsü');
  return '';
}

// önizleme: kaplama → kart üstünde; rozet → simge; diğerleri → görsel ya da adıyla yer tutucu
function onizleme(u, kutu) {
  const o = (u.odul || [])[0] || {};
  kutu.innerHTML = '<span class="dk-ph"></span>';
  kutu.querySelector('.dk-ph').textContent = L(u, 'ad');
  if (o.t === 'kaplama') {
    const kid = o.id.split('--').slice(0, -1).join('--'), k = K.find(x => x.id === kid);
    if (k) { kutu.innerHTML = ''; kutu.appendChild(kartEl(k, { kaplama: o.id, boyut: 'k', hemen: true })); return; }
  }
  if (o.t === 'magaza' && /^rozet-/.test(o.id) && window.__lefRozet && window.__lefRozet.ROZET[o.id.slice(6)]) {
    kutu.innerHTML = `<span class="mg-tk">${window.__lefRozet.ROZET[o.id.slice(6)].svg}</span>`; return;
  }
  if (window.__varlik) {
    const ids = [u.gorsel, 'dukkan/' + u.id, o.t === 'esya' ? 'esya/' + o.id : null].filter(Boolean);
    (async () => { for (const id of ids) { const r = await window.__varlik(id).catch(() => null); if (r) { kutu.style.backgroundImage = `url("${r}")`; kutu.classList.add('has-r'); return; } } })();
  }
}

/* ---------- ayrıntı / satın alma sayfası ---------- */
function ayrinti(u, yenile) {
  const sh = document.createElement('div'); sh.className = 'dks'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-label', L(u, 'ad'));
  sh.innerHTML = '<div></div>';
  const ic = sh.firstChild, once = document.activeElement;
  let n = 1, secim = null, alici = null, istek = null, mesgul = false;
  const kapat = () => { removeEventListener('keydown', tus, true); sh.remove(); if (once && once.focus) once.focus({ preventScroll: true }); };
  const tus = e => { if (e.key === 'Escape') { e.stopPropagation(); kapat(); } };
  addEventListener('keydown', tus, true);
  sh.addEventListener('click', e => { if (e.target === sh) kapat(); });
  const ks = kartSec(u), koz = kozmetik(u), kl = kalan(u);
  const azami = () => Math.max(1, Math.min(99, kl, koz || ks ? 1 : 99, u.fiyat > 0 ? Math.floor(bakiye(u.para) / u.fiyat) || 1 : 99));
  const listede = () => (D.istek || []).includes(u.id);

  function ana() {
    istek = null;
    const tukendi = kl <= 0, sahip = !!u.sahip;
    ic.innerHTML = `<div class="dks-h"><h3></h3><button type="button" class="dks-x" aria-label="${T('Kapat')}">×</button></div>
      <div class="dks-on"></div><p class="dks-ac"></p>
      <ul class="dks-ic">${(u.odul || []).map(o => `<li>${esc(odulSatir(o))}</li>`).join('')}</ul>
      ${u.sinir != null && u.donem !== 'yok' ? `<p>${Tn('Sınır: # (#)', `${u.alinan || 0}/${u.sinir}`, T(DONEM[u.donem] || ''))}</p>` : ''}
      ${u.bitis ? `<p>${Tn('Satış bitişi: #', new Date(u.bitis).toLocaleDateString(window.__lefDil === 'en' ? 'en-GB' : 'tr-TR'))}</p>` : ''}
      ${ks ? `<p style="margin-top:4px">${T('Kartını seç')}</p><div class="dks-sec" role="group"></div>` : ''}
      ${!koz && !ks && kl > 1 ? `<div class="dks-st"><span>${T('Adet')}</span><div class="dks-stp"><button type="button" data-d="-1" aria-label="${T('Azalt')}">−</button><output aria-live="polite">1</output><button type="button" data-d="1" aria-label="${T('Arttır')}">+</button></div></div>` : ''}
      <div class="dks-top"><span>${T('Toplam')}</span><b></b></div>
      <div class="dks-ab">
        <button type="button" class="ana" data-a="al"></button>
        <button type="button" data-a="istek"></button>
        ${u.hediye ? `<button type="button" data-a="hediye">${T('Hediye et')}</button>` : `<button type="button" data-a="kapat">${T('Kapat')}</button>`}
      </div><p class="dks-msg" role="status"></p>`;
    ic.querySelector('h3').textContent = L(u, 'ad');
    ic.querySelector('.dks-ac').textContent = L(u, 'acik');
    onizleme(u, ic.querySelector('.dks-on'));
    const top = () => { ic.querySelector('.dks-top b').textContent = u.fiyat ? `${fmt(u.fiyat * n)} ${paraAd(u.para)}` : T('Ücretsiz'); };
    top();
    const al = ic.querySelector('[data-a="al"]');
    al.textContent = sahip ? T('Sahipsin') : tukendi ? T('Tükendi') : T('Satın al');
    al.disabled = sahip || tukendi || (ks && !secim);
    if (ks) {
      const g = ic.querySelector('.dks-sec');
      K.filter(k => k.seri === 'kronik' && k.nadirlik === ks.nad).forEach(k => {
        const c = kartEl(k, { boyut: 'k', dugme: true }); c.setAttribute('aria-pressed', String(k.id === secim));
        c.addEventListener('click', () => { secim = k.id; g.querySelectorAll('.kv').forEach(x => x.setAttribute('aria-pressed', String(x === c))); al.disabled = sahip || tukendi; });
        g.appendChild(c);
      });
    }
    const stp = ic.querySelector('.dks-stp');
    if (stp) {
      const [eksi, arti] = stp.querySelectorAll('button'), out = stp.querySelector('output');
      const guncel = () => { out.textContent = n; eksi.disabled = n <= 1; arti.disabled = n >= azami(); top(); };
      stp.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b || b.disabled) return; n = Math.max(1, Math.min(azami(), n + Number(b.dataset.d))); guncel(); });
      guncel();
    }
    const ib = ic.querySelector('[data-a="istek"]');
    ib.textContent = listede() ? T('Listeden çıkar') : T('İstek listesine ekle');
    ib.addEventListener('click', async () => {
      try { D.istek = await rpc('shop_istek', { p_item: u.id, p_on: !listede() }); ib.textContent = listede() ? T('Listeden çıkar') : T('İstek listesine ekle'); yenile(); }
      catch (er) { msg(hataMetni(er)); }
    });
    al.addEventListener('click', () => onay(null));
    const hb = ic.querySelector('[data-a="hediye"]'); if (hb) hb.addEventListener('click', hediye);
    const kb = ic.querySelector('[data-a="kapat"]'); if (kb) kb.addEventListener('click', kapat);
    ic.querySelector('.dks-x').addEventListener('click', kapat);
    (ic.querySelector('.ana:not(:disabled)') || ic.querySelector('.dks-x')).focus({ preventScroll: true });
  }
  const msg = t => { const m = ic.querySelector('.dks-msg'); if (m) m.textContent = t || ''; };

  async function hediye() {
    ic.innerHTML = `<div class="dks-h"><h3>${T('Kime hediye?')}</h3><button type="button" class="dks-x" aria-label="${T('Kapat')}">×</button></div>
      <p>${T('Yalnız arkadaşlarına, günde en çok 3 hediye. Hediye postayla gider.')}</p><ul class="dks-ar"><li><p>${T('Yükleniyor…')}</p></li></ul>
      <div class="dks-ab"><button type="button" class="ana" data-a="ileri" disabled>${T('Devam')}</button><button type="button" data-a="geri" style="grid-column:1/-1">${T('Geri')}</button></div><p class="dks-msg" role="status"></p>`;
    ic.querySelector('.dks-x').addEventListener('click', kapat);
    ic.querySelector('[data-a="geri"]').addEventListener('click', ana);
    const ul = ic.querySelector('.dks-ar'), ileri = ic.querySelector('[data-a="ileri"]');
    try {
      const ben = await uid();
      const r = await supabase.from('friendships').select('requester_id,addressee_id').eq('status', 'accepted').or(`requester_id.eq.${ben},addressee_id.eq.${ben}`).limit(200);
      const ids = (r.data || []).map(f => (f.requester_id === ben ? f.addressee_id : f.requester_id));
      const p = ids.length ? await supabase.from('profiles').select('id,display_name,username').in('id', ids) : { data: [] };
      const ls = (p.data || []).sort((a, b) => String(a.display_name || a.username).localeCompare(String(b.display_name || b.username), 'tr'));
      ul.innerHTML = ls.length ? '' : `<li><p>${T('Henüz arkadaşın yok.')}</p></li>`;
      ls.forEach(f => {
        const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = f.display_name || f.username || '—';
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => { alici = { id: f.id, ad: b.textContent }; ul.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); ileri.disabled = false; });
        li.appendChild(b); ul.appendChild(li);
      });
    } catch (_) { ul.innerHTML = `<li><p>${T('Arkadaş listesi yüklenemedi.')}</p></li>`; }
    ileri.addEventListener('click', () => { if (alici) onay(alici); });
  }

  function onay(kime) {
    istek = istek || istekId();   // aynı onay ekranında tekrar basılırsa aynı kimlik: sunucu iki kez almaz
    const toplam = u.fiyat * n;
    ic.innerHTML = `<div class="dks-h"><h3>${T('Onayla')}</h3><button type="button" class="dks-x" aria-label="${T('Kapat')}">×</button></div>
      <p class="dks-sor"></p>
      <div class="dks-top"><span>${T('Bakiye sonrası')}</span><b></b></div>
      <div class="dks-ab"><button type="button" class="ana" data-a="evet">${kime ? T('Hediye gönder') : T('Satın al')}</button><button type="button" data-a="geri" style="grid-column:1/-1">${T('Vazgeç')}</button></div><p class="dks-msg" role="status"></p>`;
    ic.querySelector('.dks-sor').textContent = (kime ? Tn('#, # için hediye edilecek.', L(u, 'ad') + (n > 1 ? ' ×' + n : ''), kime.ad) : Tn('# alınacak.', L(u, 'ad') + (n > 1 ? ' ×' + n : '')))
      + ' ' + (toplam ? Tn('Bedel: # #.', fmt(toplam), paraAd(u.para)) : T('Ücretsiz.'));
    const kalanB = bakiye(u.para) - toplam;
    ic.querySelector('.dks-top b').textContent = toplam ? `${fmt(Math.max(0, kalanB))} ${paraAd(u.para)}` : '—';
    const ev = ic.querySelector('[data-a="evet"]');
    if (toplam && kalanB < 0) { ev.disabled = true; msg(T('Yetersiz bakiye.')); }
    ic.querySelector('.dks-x').addEventListener('click', kapat);
    ic.querySelector('[data-a="geri"]').addEventListener('click', ana);
    ev.addEventListener('click', async () => {
      if (mesgul) return; mesgul = true; ev.disabled = true;
      let r = null;
      try { r = await rpc('shop_buy', { p_item: u.id, p_adet: n, p_istek: istek, p_secim: secim, p_alici: kime ? kime.id : null }); }
      catch (er) { msg(hataMetni(er)); ses('hata'); ev.disabled = false; mesgul = false; return; }
      mesgul = false;
      if (r.bakiye) { D.bakiye = r.bakiye; envanterGuncelle(r.bakiye); }
      u.alinan = (u.alinan || 0) + (kime ? 0 : n);
      if (kozmetik(u) && !kime) u.sahip = true;
      ses('satin');
      try { dispatchEvent(new CustomEvent('lef-kart-degisti')); } catch (_) {}
      basari(kime);
      yenile();
    });
    ev.focus({ preventScroll: true });
  }

  function basari(kime) {
    const o = (u.odul || [])[0] || {};
    ic.innerHTML = `<div class="dks-ok"><em>${kime ? T('Hediye gönderildi') : T('Satın alındı')}</em><h4></h4>
      <ul class="dks-ic">${(u.odul || []).map(x => `<li>${esc(odulSatir(x.t === 'kart_sec' ? { t: 'kart', id: secim } : Object.assign({}, x, { n: (x.n || 1) * n })))}</li>`).join('')}</ul>
      <div class="dks-ab">${!kime && o.t === 'magaza' ? `<button type="button" data-a="tak">${T('Profilde tak')}</button>` : ''}${!kime && o.t === 'kaplama' ? `<button type="button" data-a="kart">${T('Karta git')}</button>` : ''}<button type="button" class="ana" data-a="tamam">${T('Tamam')}</button></div></div>`;
    ic.querySelector('h4').textContent = L(u, 'ad') + (n > 1 ? ' ×' + n : '');
    if (kime) ic.querySelector('h4').textContent += ' → ' + kime.ad;
    ic.querySelector('[data-a="tamam"]').addEventListener('click', kapat);
    const tk = ic.querySelector('[data-a="tak"]'); if (tk) tk.addEventListener('click', () => { kapat(); location.hash = 'profil'; setTimeout(() => { const b = [...document.querySelectorAll('button')].find(x => /Profil tasarımı|Profile design/.test(x.textContent)); if (b) b.click(); }, 400); });
    const kb = ic.querySelector('[data-a="kart"]'); if (kb) kb.addEventListener('click', () => { kapat(); import('./koleksiyon.js').then(m => m.ayrinti(o.id.split('--').slice(0, -1).join('--'), { sekme: 'kp' })).catch(() => {}); });
    ic.querySelector('[data-a="tamam"]').focus({ preventScroll: true });
  }

  document.body.appendChild(sh); ses('ac');
  ana();
}

/* ---------- dükkân gövdesi (sayfa ya da ekran) ---------- */
function kur(kok, ilk) {
  kok.classList.add('dk');
  kok.innerHTML = `<div class="dk-sek" role="tablist" aria-label="${T('Mağaza bölümleri')}"></div><div class="dk-kc"></div><div class="dk-ic"><p class="dk-bos">${T('Yükleniyor…')}</p></div>`;
  const sek = kok.querySelector('.dk-sek'), ic = kok.querySelector('.dk-ic');
  let aktif = ilk || 'one', saat = null, etkBen = false;
  kok.querySelector('.dk-kc').appendChild(kaynakCubugu(['puan', 'toz', 'bilet-isik', 'bilet-seyir']));
  const etkAcik = () => !!(window.__lefEtkinlik && window.__lefEtkinlik.bitti && !window.__lefEtkinlik.bitti());
  const gorunen = () => SEKMELER.filter(([id]) => (id === 'etkinlik' ? etkAcik() : id === 'istek' || id === 'gecmis' ? true : (D.urunler || []).some(u => u.sekme === id)));
  const sekCiz = () => {
    const ls = gorunen(); if (!ls.some(([id]) => id === aktif)) aktif = ls[0] ? ls[0][0] : 'one';
    sek.innerHTML = ls.map(([id, ad]) => `<button type="button" role="tab" data-s="${id}" aria-selected="${id === aktif}">${esc(T(ad))}</button>`).join('');
  };
  sek.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b || b.dataset.s === aktif) return; aktif = b.dataset.s; sek.querySelectorAll('[data-s]').forEach(x => x.setAttribute('aria-selected', String(x === b))); ses('sekme'); ciz(); });
  sek.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const bs = [...sek.querySelectorAll('[data-s]')], i = bs.findIndex(x => x.dataset.s === aktif), j = (i + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length;
    bs[j].click(); bs[j].focus();
  });
  const birak = () => { if (etkBen && window.__lefEtkinlik) window.__lefEtkinlik.birak(); etkBen = false; };
  const kutu = u => {
    const b = document.createElement('button'); b.type = 'button';
    const kl = kalan(u);
    b.className = 'dk-u' + (u.sahip ? ' var' : kl <= 0 ? ' bitti' : '');
    b.innerHTML = `<div class="dk-g"><span class="dk-ph"></span></div>${u.etiket ? `<span class="dk-et" data-e="${u.etiket}">${esc(T(ETIKET[u.etiket]))}</span>` : ''}${(D.istek || []).includes(u.id) ? `<span class="dk-is" title="${T('İstek listesinde')}">${ISARET}</span>` : ''}
      <div class="dk-b"><b></b><span class="dk-sn"></span><span class="dk-f"></span></div>`;
    b.querySelector('b').textContent = L(u, 'ad');
    onizleme(u, b.querySelector('.dk-g'));
    b.querySelector('.dk-sn').textContent = u.sahip ? T('Sahipsin') : kl <= 0 ? T('Tükendi') : u.sinir != null && u.donem !== 'yok' ? Tn('# kaldı', kl) : '';
    b.querySelector('.dk-f').innerHTML = u.fiyat ? `${fmt(u.fiyat)} <small>${esc(paraAd(u.para))}</small>${u.eski_fiyat ? ` <s>${fmt(u.eski_fiyat)}</s>` : ''}` : esc(T('Ücretsiz'));
    b.setAttribute('aria-label', `${L(u, 'ad')}, ${u.fiyat ? fmt(u.fiyat) + ' ' + paraAd(u.para) : T('Ücretsiz')}${u.sahip ? ', ' + T('Sahipsin') : kl <= 0 ? ', ' + T('Tükendi') : ''}`);
    b.addEventListener('click', () => ayrinti(u, ciz));
    return b;
  };
  async function ciz() {
    birak(); clearInterval(saat);
    ic.innerHTML = '';
    if (aktif === 'dal' || aktif === 'tingen') { const p = document.createElement('p'); p.className = 'tri'; p.textContent = tribute(); ic.appendChild(p); }
    if (aktif === 'etkinlik') { const h = document.createElement('div'); ic.appendChild(h); etkBen = true; window.__lefEtkinlik.dukkan(h); return; }
    if (aktif === 'gecmis') {
      const ul = document.createElement('ul'); ul.className = 'dk-gl'; ul.innerHTML = `<li>${T('Yükleniyor…')}</li>`; ic.appendChild(ul);
      try {
        const g = await rpc('shop_gecmis');
        ul.innerHTML = g.length ? '' : `<li>${T('Henüz satın alma yok.')}</li>`;
        g.forEach(x => {
          const li = document.createElement('li');
          li.innerHTML = '<b></b><span></span><small></small>';
          li.querySelector('b').textContent = (L(x, 'ad') || x.item) + (x.adet > 1 ? ' ×' + x.adet : '') + (x.hediye ? ' · ' + T('hediye') : '');
          li.querySelector('span').textContent = x.toplam ? fmt(x.toplam) + ' ' + paraAd(x.para) : T('Ücretsiz');
          li.querySelector('small').textContent = new Date(x.tarih).toLocaleString(window.__lefDil === 'en' ? 'en-GB' : 'tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
          ul.appendChild(li);
        });
      } catch (er) { ul.innerHTML = `<li>${esc(hataMetni(er))}</li>`; }
      return;
    }
    const ls = aktif === 'istek' ? (D.urunler || []).filter(u => (D.istek || []).includes(u.id)) : (D.urunler || []).filter(u => u.sekme === aktif);
    if (aktif === 'gunluk' && D.yenilenme) {
      const p = document.createElement('div'); p.className = 'dk-ust'; p.innerHTML = `<span>${T('Günlük ürünler her gün yenilenir.')}</span><span class="dk-sy"></span>`; ic.appendChild(p);
      const sy = p.querySelector('.dk-sy'), t = () => { const k = Math.max(0, new Date(D.yenilenme) - Date.now()); sy.textContent = Tn('Yenilenme: #', `${String(Math.floor(k / 36e5)).padStart(2, '0')}:${String(Math.floor(k / 6e4) % 60).padStart(2, '0')}`); if (!k) { clearInterval(saat); yenile(); } };
      t(); saat = setInterval(() => { if (!kok.isConnected) { clearInterval(saat); return; } t(); }, 30000);
    }
    if (!ls.length) { const p = document.createElement('p'); p.className = 'dk-bos'; p.textContent = aktif === 'istek' ? T('İstek listen boş. Bir ürünü açıp “İstek listesine ekle”ye dokun.') : T('Bu bölümde şu an ürün yok.'); ic.appendChild(p); return; }
    const g = document.createElement('div'); g.className = 'dk-iz'; ls.forEach(u => g.appendChild(kutu(u))); ic.appendChild(g);
  }
  async function yenile() {
    try { await yukle(); } catch (er) { ic.innerHTML = `<p class="dk-bos">${esc(hataMetni(er))}</p>`; return; }
    sekCiz(); ciz();
  }
  yenile();
  return { sec: s => { aktif = s; if (D) { sekCiz(); ciz(); } }, yenile, birak };
}

export function ac(sekme) {
  const kok = document.createElement('div');
  let k = null;
  ekranAc({ baslik: 'Mağaza', icerik: kok, kapaninca: () => { if (k) k.birak(); } });
  k = kur(kok, sekme);
}

/* ---------- alt menü sekmesi (#magaza) ---------- */
(function sayfa() {
  const app = document.getElementById('app'), bar = document.getElementById('dockBar');
  if (!app || !bar || document.getElementById('v-magaza')) return;
  const sec = document.createElement('section'); sec.className = 'view'; sec.id = 'v-magaza'; sec.setAttribute('aria-label', T('Mağaza'));
  sec.innerHTML = `<h2>${T('Mağaza')}</h2><div class="dk-sayfa"></div>`;
  app.appendChild(sec);
  const btn = document.createElement('button'); btn.className = 'dock-btn'; btn.type = 'button';
  btn.dataset.view = 'magaza'; btn.dataset.label = 'Mağaza'; btn.title = T('Mağaza'); btn.setAttribute('aria-label', T('Mağaza'));
  btn.innerHTML = '<svg viewBox="0 0 18 18"><path d="M3.5 6h11l-.9 9h-9.2L3.5 6Z"/><path d="M6.5 6a2.5 2.5 0 0 1 5 0"/></svg>';
  bar.insertBefore(btn, bar.querySelector('.dock-btn[data-view="profil"]'));
  btn.addEventListener('click', () => { if (location.hash.slice(1) === 'magaza') sync(); else location.hash = 'magaza'; });
  let k = null;
  function sync() {
    const on = location.hash.slice(1) === 'magaza';
    if (on) {
      document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v === sec));
      document.querySelectorAll('.dock-btn').forEach(b => { if (b === btn) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
      scrollTo(0, 0);
      if (!k) k = kur(sec.querySelector('.dk-sayfa')); else k.yenile();
    } else { sec.classList.remove('on'); btn.removeAttribute('aria-current'); if (k) k.birak(); }
    if (window.__dockShow) window.__dockShow();
    if (window.__dockInd) window.__dockInd(false);
  }
  addEventListener('hashchange', sync);
  if (window.__dockInd) window.__dockInd(true);
  sync();
})();

window.__lefDukkan = { ac };

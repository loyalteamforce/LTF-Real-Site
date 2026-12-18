/* ============================================================
   ÇEKİLİŞ (afişler): Kalıcı · Sınırlı Seri · ortak yapım afişleri
   - Afiş listesi, sayaçlar ve şanslar sunucudan (afis_durum). Çekiliş sunucuda (afis_cek):
     her basış tek istek kimliği taşır; çift dokunuş / tekrar aynı sonucu döndürür.
   - Açılış sineması kart-warp.js (tek sinema). Ortak yapım afişlerinde önce kısa giriş:
     DAL: uzay sarsıntısı (sarsıntı + ışık yarığı) · LotM: gri sis + tarot kartı çevrilir.
   - Ayrıntılar: oranlar, sayaçlar, 50/50 ve havuzlar açıkça yazılır.
   ac(afisId?) · gecmisGetir(sayfa, {afis, nad}) · zamanYaz(t)
   ============================================================ */
import { supabase } from './config-temel.js';
import { ac as ekranAc } from './alt-ekran.js';
import { T, Tn, L, fmt, esc, ses, azalt, tribute, rpc, uid, istekId, katalog, kartEl, arkaEl, cardEl, kaynakCubugu, envanter, envanterGuncelle, hataMetni } from './kart-veri.js';
import './kart-warp.js';

const FIYAT = 160, SAY = 10;
const yz = v => (window.__lefDil === 'en' ? v + '%' : '%' + String(v).replace('.', ','));

const css = document.createElement('style');
css.textContent = `
.af{ display:flex; flex-direction:column; gap:14px; }
.af-sek{ display:flex; gap:8px; overflow-x:auto; scrollbar-width:none; margin:0 -16px; padding:0 16px 2px; }
.af-sek::-webkit-scrollbar{ display:none; }
.af-sek button{ flex:none; min-height:40px; padding:0 14px; border-radius:6px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); background:none; color:var(--yazi-2,#B9C0D4); font:600 13px/1 var(--sans,inherit); cursor:pointer; }
.af-sek button[aria-selected="true"]{ color:var(--yazi-1,#fff); border-color:#C9A43A; background:rgba(201,164,58,.08); }
.af-sek .sr-only{ position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; }
.af-sek button small{ display:block; font-weight:500; font-size:10px; opacity:.7; margin-top:3px; }
.af-hero{ position:relative; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); border-radius:10px; overflow:hidden; background:#10162c; min-height:210px; display:flex; flex-direction:column; justify-content:flex-end; }
.af-hero .af-img{ position:absolute; inset:0; background:center/cover no-repeat; opacity:0; transition:opacity .3s; }
.af-hero.has-r .af-img{ opacity:1; }
.af-hero .af-img::after{ content:""; position:absolute; inset:0; background:linear-gradient(180deg, rgba(10,15,34,0) 30%, rgba(10,15,34,.92)); }
.af-hero .af-yer{ position:absolute; top:14px; right:14px; font:600 11px/1 var(--sans,inherit); letter-spacing:.12em; color:rgba(255,255,255,.35); text-transform:uppercase; }
.af-hero.has-r .af-yer{ display:none; }
.af-ht{ position:relative; padding:16px; }
.af-ht em{ font-style:normal; font:600 11px/1 var(--sans,inherit); letter-spacing:.14em; text-transform:uppercase; color:#C9A43A; }
.af-ht h3{ margin:6px 0 4px; font:700 22px/1.15 var(--serif,inherit); }
.af-ht p{ margin:0; color:var(--yazi-2,#B9C0D4); font-size:13px; }
.af-ht time{ display:block; margin-top:8px; font-size:12px; color:var(--yazi-2,#B9C0D4); font-variant-numeric:tabular-nums; }
.af-bl{ font:600 12px/1 var(--sans,inherit); letter-spacing:.1em; text-transform:uppercase; color:var(--yazi-2,#B9C0D4); margin:2px 0 0; }
.af-one{ display:grid; grid-template-columns:repeat(auto-fill,minmax(96px,1fr)); gap:10px; }
.af-one .kv{ cursor:pointer; }
.af-one .kv[aria-pressed="true"]{ outline:2px solid #C9A43A; outline-offset:2px; }
.af-say{ display:grid; grid-template-columns:1fr 1fr; gap:8px; }
.af-say div{ border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); border-radius:8px; padding:10px 12px; }
.af-say b{ display:block; font:700 18px/1.1 var(--sans,inherit); font-variant-numeric:tabular-nums; }
.af-say span{ font-size:12px; color:var(--yazi-2,#B9C0D4); }
.af-say .af-gar{ grid-column:1/-1; border-color:rgba(201,164,58,.5); color:#E6CF86; font-size:13px; }
.af-cek{ display:grid; grid-template-columns:1fr 1fr; gap:10px; }
.af-cek button{ min-height:54px; border-radius:8px; border:1px solid #C9A43A; background:rgba(201,164,58,.1); color:var(--yazi-1,#fff); font:700 15px/1.1 var(--sans,inherit); cursor:pointer; transition:transform 100ms ease-out, background 150ms; }
.af-cek button:last-child{ background:#C9A43A; color:#141006; }
.af-cek button small{ display:block; margin-top:4px; font-weight:600; font-size:12px; opacity:.85; font-variant-numeric:tabular-nums; }
.af-cek button:active{ transform:scale(.97); }
.af-cek button:disabled{ opacity:.5; cursor:default; }
.af-alt{ display:flex; gap:8px; flex-wrap:wrap; }
.af-alt button{ flex:1; min-height:44px; border-radius:6px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.12)); background:none; color:var(--yazi-1,#fff); font:600 13px/1 var(--sans,inherit); cursor:pointer; }
.af-msg{ min-height:18px; margin:0; font-size:13px; color:#F0B4A8; }
.af-yok{ padding:24px; text-align:center; color:var(--yazi-2,#B9C0D4); border:1px dashed var(--cizgi-koyu,rgba(255,255,255,.14)); border-radius:10px; }
.tri{ margin:0; font-size:11.5px; line-height:1.45; color:var(--yazi-2,#9AA3BA); border-left:2px solid rgba(201,164,58,.6); padding:2px 0 2px 10px; }
/* ayrıntı + geçmiş */
.af-d h4{ margin:18px 0 8px; font:700 15px/1.2 var(--sans,inherit); }
.af-d h4:first-child{ margin-top:0; }
.af-d table{ width:100%; border-collapse:collapse; font-size:13px; font-variant-numeric:tabular-nums; }
.af-d th, .af-d td{ text-align:left; padding:8px 6px; border-bottom:1px solid var(--cizgi-koyu,rgba(255,255,255,.08)); }
.af-d th{ color:var(--yazi-2,#B9C0D4); font-weight:600; font-size:12px; }
.af-d ul{ margin:0; padding-left:18px; font-size:13px; line-height:1.55; color:var(--yazi-2,#C9CFDF); }
.af-d p{ font-size:13px; line-height:1.55; color:var(--yazi-2,#C9CFDF); }
.af-d .af-hv{ display:flex; flex-wrap:wrap; gap:6px; padding:0; list-style:none; }
.af-d .af-hv li{ font-size:12px; padding:4px 8px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); border-radius:4px; }
.af-fl{ display:flex; gap:8px; margin-bottom:10px; flex-wrap:wrap; }
.af-fl select{ flex:1; min-width:130px; min-height:40px; border-radius:6px; background:#10162c; color:var(--yazi-1,#fff); border:1px solid var(--cizgi-koyu,rgba(255,255,255,.12)); padding:0 10px; font:inherit; font-size:13px; }
.af-gl{ list-style:none; margin:0; padding:0; }
.af-gl li{ display:grid; grid-template-columns:34px 1fr auto; gap:8px; align-items:center; padding:10px 2px; border-bottom:1px solid var(--cizgi-koyu,rgba(255,255,255,.07)); font-size:13px; }
.af-gl li em{ font-style:normal; font-weight:700; }
.af-gl li[data-n="5"] em, .af-gl li[data-n="5"] b{ color:#E6CF86; }
.af-gl li[data-n="4"] em, .af-gl li[data-n="4"] b{ color:#C7A6F0; }
.af-gl li small{ display:block; color:var(--yazi-2,#9AA3BA); font-size:11px; margin-top:2px; }
.af-gl time{ color:var(--yazi-2,#9AA3BA); font-size:11.5px; font-variant-numeric:tabular-nums; }
.af-sf{ display:flex; align-items:center; justify-content:space-between; gap:8px; margin-top:12px; }
.af-sf button{ min-height:40px; padding:0 14px; border-radius:6px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.12)); background:none; color:var(--yazi-1,#fff); font:inherit; font-size:13px; cursor:pointer; }
.af-sf button:disabled{ opacity:.4; }
/* ortak yapım girişleri */
.afg{ position:fixed; inset:0; z-index:90; background:#05070f; display:grid; place-items:center; overflow:hidden; }
.afg.dal{ animation:afgSars 620ms steps(1) both; }
.afg.dal::before{ content:""; position:absolute; left:50%; top:-10%; width:2px; height:120%; background:#E9E2FF; transform:translateX(-50%) rotate(14deg) scaleY(0); transform-origin:top; animation:afgYarik 480ms 120ms cubic-bezier(.2,.8,.2,1) forwards; }
.afg.dal::after{ content:""; position:absolute; inset:0; background:#E9E2FF; opacity:0; animation:afgFlas 260ms 560ms ease-out both; }
@keyframes afgYarik{ to{ transform:translateX(-50%) rotate(14deg) scaleY(1); } }
@keyframes afgFlas{ 0%{ opacity:0; } 30%{ opacity:.85; } 100%{ opacity:0; } }
@keyframes afgSars{ 0%{ transform:none; } 15%{ transform:translate(-6px,3px); } 30%{ transform:translate(5px,-4px); } 45%{ transform:translate(-4px,-2px); } 60%{ transform:translate(3px,4px); } 75%{ transform:translate(-2px,1px); } 90%,100%{ transform:none; } }
.afg.lotm{ background:#0b0c10; }
.afg.lotm .afg-sis{ position:absolute; inset:-20%; background:radial-gradient(60% 40% at 30% 60%, rgba(170,176,190,.22), transparent 70%), radial-gradient(50% 35% at 70% 40%, rgba(150,156,170,.18), transparent 70%); animation:afgSis 1400ms ease-out both; }
@keyframes afgSis{ from{ opacity:0; transform:translateX(-4%); } to{ opacity:1; transform:none; } }
.afg .afg-k{ position:relative; width:132px; aspect-ratio:2/3; perspective:800px; }
.afg .afg-k > div{ position:absolute; inset:0; transform-style:preserve-3d; animation:afgCevir 700ms 520ms cubic-bezier(.3,.7,.2,1) both; }
.afg .afg-k .kva, .afg .afg-k .afg-on{ position:absolute; inset:0; backface-visibility:hidden; border-radius:8px; }
.afg .afg-k .afg-on{ transform:rotateY(180deg); background:#141821; border:1px solid #C9A43A; display:grid; place-items:center; font:700 13px/1.3 var(--serif,inherit); color:#E6CF86; text-align:center; padding:10px; }
@keyframes afgCevir{ from{ transform:rotateY(0); } to{ transform:rotateY(180deg); } }
html.ltf-azalt .afg, html.ltf-azalt .afg *, html.ltf-azalt .afg::before, html.ltf-azalt .afg::after{ animation-duration:.01s !important; animation-delay:0s !important; }
`;
document.head.appendChild(css);

/* ---------- geçmiş (kart-warp da kullanır) ---------- */
export async function gecmisGetir(sayfa = 0, f = {}) {
  let q = supabase.from('kart_cek_gecmis').select('kart_id,nadirlik,afis,one,created_at', { count: 'exact' }).order('id', { ascending: false });
  if (f.afis) q = q.eq('afis', f.afis);
  if (f.nad) q = q.eq('nadirlik', Number(f.nad));
  const [r, all] = await Promise.all([q.range(sayfa * SAY, sayfa * SAY + SAY - 1), katalog()]);
  if (r.error) throw r.error;
  const ad = {}; all.forEach(k => { ad[k.id] = k.ad; });
  const satir = (r.data || []).slice(0, SAY).map(x => ({ id: x.kart_id, ad: ad[x.kart_id] || x.kart_id, nadirlik: Number(x.nadirlik) || 3, afis: x.afis || 'standart', one: x.one, zaman: x.created_at }));
  return { satir, toplam: r.count != null ? r.count : satir.length };
}
export const zamanYaz = t => { try { return new Date(t).toLocaleString(window.__lefDil === 'en' ? 'en-GB' : 'tr-TR', { timeZone: 'Europe/Istanbul', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (_) { return ''; } };

/* ---------- ortak yapım girişi ---------- */
function giris(seri) {
  if (seri !== 'dal' && seri !== 'lotm') return Promise.resolve();
  return new Promise(r => {
    const g = document.createElement('div'); g.className = 'afg ' + seri; g.setAttribute('aria-hidden', 'true');
    if (seri === 'lotm') {
      g.innerHTML = '<i class="afg-sis"></i><div class="afg-k"><div><span class="afg-on"></span></div></div>';
      const d = g.querySelector('.afg-k > div'); d.prepend(arkaEl('lotm', 'LotM'));
      g.querySelector('.afg-on').textContent = T('Sis aralanıyor');
      ses('cekilis.kapi');
    } else ses('cekilis.patlama');
    document.body.appendChild(g);
    let bitti = false;
    const son = () => { if (bitti) return; bitti = true; g.remove(); r(); };
    g.addEventListener('click', son);
    setTimeout(son, azalt() ? 60 : seri === 'lotm' ? 1450 : 900);
  });
}

/* ---------- ayrıntılar ---------- */
async function ayrinti(a, D) {
  const lim = a.tur !== 'standart', K = await katalog();
  const say = lim ? D.sayac.sinirli : D.sayac.standart;
  const ad = id => { const k = K.find(x => x.id === id); return k ? k.ad : id; };
  const h3 = K.filter(k => k.seri === 'kronik' && k.nadirlik === 3).length, h4 = K.filter(k => k.seri === 'kronik' && k.nadirlik === 4).length, h5 = K.filter(k => k.seri === 'kronik' && k.nadirlik === 5);
  const el = document.createElement('div'); el.className = 'af-d';
  el.innerHTML = `
    <h4>${T('Oranlar')}</h4>
    <table><thead><tr><th>${T('Nadirlik')}</th><th>${T('Temel')}</th><th>${T('Garantiler dahil')}</th></tr></thead><tbody>
      <tr><td>5★</td><td>${yz(0.6)}</td><td>≈ ${yz(1.6)}</td></tr>
      <tr><td>4★</td><td>${yz(5.1)}</td><td>≈ ${yz(13)}</td></tr>
      <tr><td>3★</td><td>${yz(94.3)}</td><td>≈ ${yz(85.4)}</td></tr></tbody></table>
    <p>${T('Garantiler dahil oran, sayaçlar hesaba katıldığında uzun vadede beklenen ortalamadır.')}</p>
    <h4>${T('Sayaçlar')}</h4>
    <ul>
      <li>${T('74. çekilişten sonra her çekilişte 5★ şansı %6 artar; 90. çekilişte 5★ kesindir.')}</li>
      <li>${T('Her 10 çekilişte en az bir 4★ ya da üstü kesindir.')}</li>
      <li>${lim ? T('Sınırlı ve ortak yapım afişlerinin sayacı ortaktır: birinde biriken sayaç ötekine taşınır. Kalıcı afişin sayacı ayrıdır.') : T('Kalıcı afişin sayacı ayrıdır; sınırlı afişlere taşınmaz.')}</li>
      <li>${Tn('Şu an: 5★ sayacı #/90 · 4★ sayacı #/10', say.pity5, say.pity4)}</li>
    </ul>
    ${lim ? `<h4>${T('50/50 ve garanti')}</h4><ul>
      <li>${T('5★ geldiğinde %50 ihtimalle seçtiğin öne çıkan karttır.')}</li>
      <li>${T('Öne çıkan gelmezse kalıcı havuzdan bir 5★ gelir ve sonraki 5★ öne çıkan kesin olur.')}</li>
      <li>${T('4★ geldiğinde %50 ihtimalle öne çıkan 4★ kartlardan biridir.')}</li>
      <li>${D.sayac.sinirli.garanti ? T('Durum: sonraki 5★ öne çıkan kesin.') : T('Durum: 50/50.')}</li></ul>` : ''}
    <h4>${T('Bedel')}</h4>
    <ul><li>${Tn('Bir çekiliş # puan ya da 1 bilet.', FIYAT)}</li><li>${T('Kopya kartlar puan iadesi ve Yıldız Tozu verir; kart rütbesi artar.')}</li><li>${T('Gerçek para yoktur; her şey oyun içi puanla.')}</li></ul>
    <h4>${T('Havuz')}</h4>
    ${lim && a.one5.length ? `<p>${T('Öne çıkan 5★')}</p><ul class="af-hv">${a.one5.map(id => `<li>${esc(ad(id))}</li>`).join('')}</ul>` : ''}
    ${lim && a.one4.length ? `<p>${T('Öne çıkan 4★')}</p><ul class="af-hv">${a.one4.map(id => `<li>${esc(ad(id))}</li>`).join('')}</ul>` : ''}
    <p>${Tn('Kalıcı havuz: # adet 5★, # adet 4★, # adet 3★ Kronik kartı.', h5.length, h4, h3)}</p>
    <ul class="af-hv">${h5.map(k => `<li>${esc(k.ad)}</li>`).join('')}</ul>`;
  if (a.seri === 'dal' || a.seri === 'lotm') { const p = document.createElement('p'); p.className = 'tri'; p.textContent = tribute(); el.appendChild(p); }
  ekranAc({ baslik: 'Ayrıntılar', icerik: el });
}

async function gecmis(A, ilk) {
  const el = document.createElement('div'); el.className = 'af-d';
  el.innerHTML = `<div class="af-fl"><select aria-label="${T('Afiş')}"><option value="">${T('Tüm afişler')}</option>${A.map(a => `<option value="${esc(a.id)}">${esc(L(a, 'ad'))}</option>`).join('')}<option value="standart">${T('Kalıcı (eski)')}</option></select>
    <select aria-label="${T('Nadirlik')}"><option value="">${T('Tüm nadirlikler')}</option><option value="5">5★</option><option value="4">4★</option><option value="3">3★</option></select></div>
    <p style="margin:0 0 6px">${T('Son 6 ayın çekilişleri')}</p><ul class="af-gl"></ul>
    <div class="af-sf"><button type="button" data-y="-1">${T('Önceki')}</button><span></span><button type="button" data-y="1">${T('Sonraki')}</button></div>`;
  const [sa, sn] = el.querySelectorAll('select'), ul = el.querySelector('ul'), sy = el.querySelector('.af-sf span'), [ge, il] = el.querySelectorAll('.af-sf button');
  // "Kalıcı (eski)" seçeneği yalnız kalıcı afiş listede yoksa gerekir
  if (A.some(a => a.id === 'standart')) sa.lastElementChild.remove();
  if (ilk) sa.value = ilk;
  const adA = id => { const a = A.find(x => x.id === id); return a ? L(a, 'ad') : (id === 'standart' ? T('Kalıcı') : id); };
  let s = 0;
  const ciz = async () => {
    ge.disabled = il.disabled = true;
    try {
      const { satir, toplam } = await gecmisGetir(s, { afis: sa.value, nad: sn.value }), top = Math.max(1, Math.ceil(toplam / SAY));
      ul.innerHTML = satir.length ? '' : `<li><span></span><span>${T('Henüz çekiliş yok.')}</span></li>`;
      satir.forEach(k => {
        const li = document.createElement('li'); li.dataset.n = k.nadirlik;
        li.innerHTML = `<em>${k.nadirlik}★</em><span><b></b><small></small></span><time></time>`;
        li.querySelector('b').textContent = k.ad;
        li.querySelector('small').textContent = adA(k.afis) + (k.nadirlik === 5 && k.one === true ? ' · ' + T('öne çıkan') : k.nadirlik === 5 && k.one === false ? ' · ' + T('50/50 kaybı') : '');
        li.querySelector('time').textContent = zamanYaz(k.zaman); ul.appendChild(li);
      });
      sy.textContent = (s + 1) + ' / ' + top; ge.disabled = s === 0; il.disabled = s >= top - 1;
    } catch (_) { ul.innerHTML = `<li><span></span><span>${T('Geçmiş şu an yüklenemedi.')}</span></li>`; }
  };
  el.querySelector('.af-sf').addEventListener('click', e => { const b = e.target.closest('[data-y]'); if (!b || b.disabled) return; s += Number(b.dataset.y); ses('sekme'); ciz(); });
  [sa, sn].forEach(x => x.addEventListener('change', () => { s = 0; ciz(); }));
  ciz();
  ekranAc({ baslik: 'Çekiliş geçmişi', icerik: el });
}

/* ---------- ana ekran ---------- */
let ACIK = null;
export async function ac(hedef) {
  if (ACIK) { ACIK.sec(hedef); return; }
  const kok = document.createElement('div'); kok.className = 'af';
  kok.innerHTML = `<div class="af-sek" role="tablist" aria-label="${T('Afişler')}"></div><div class="af-ic"><div class="af-yok">${T('Yükleniyor…')}</div></div>`;
  const e = ekranAc({ baslik: 'Çekiliş', icerik: kok, kapaninca: () => { ACIK = null; } });
  const sek = kok.querySelector('.af-sek'), ic = kok.querySelector('.af-ic');
  let D = null, aktif = hedef || null, mesgul = false, girdi = null;
  const yukle = async () => {
    try { D = await rpc('afis_durum'); } catch (_) { D = null; }
    if (!D || !D.afisler || !D.afisler.length) { ic.innerHTML = `<div class="af-yok">${T('Şu an açık afiş yok.')}</div>`; return; }
    girdi = await uid();
    if (!D.afisler.some(a => a.id === aktif)) aktif = D.afisler[0].id;
    sek.innerHTML = D.afisler.map(a => `<button type="button" role="tab" data-id="${esc(a.id)}" aria-selected="${a.id === aktif}"><span>${esc(L(a, 'ad'))}</span><span class="sr-only"> · </span><small>${a.tur === 'standart' ? T('Kalıcı') : a.tur === 'collab' ? T('Ortak yapım') : T('Sınırlı')}</small></button>`).join('');
    ciz();
  };
  sek.addEventListener('click', ev => { const b = ev.target.closest('[data-id]'); if (!b || b.dataset.id === aktif) return; aktif = b.dataset.id; sek.querySelectorAll('[data-id]').forEach(x => x.setAttribute('aria-selected', x === b)); ses('sekme'); ciz(); });
  sek.addEventListener('keydown', ev => {
    if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
    const bs = [...sek.querySelectorAll('[data-id]')], i = bs.findIndex(x => x.dataset.id === aktif), j = (i + (ev.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length;
    bs[j].click(); bs[j].focus();
  });

  async function ciz() {
    const a = D.afisler.find(x => x.id === aktif), lim = a.tur !== 'standart', K = await katalog();
    const say = lim ? D.sayac.sinirli : D.sayac.standart, secili = (D.secim || {})[a.id] || a.one5[0];
    const bilet = (D.bilet || {})[a.bilet] || 0, puan = Number(D.puan) || 0;
    ic.innerHTML = `<div class="af">
      <div class="af-hero"><div class="af-img"></div><span class="af-yer">${esc(L(a, 'ad'))}</span><div class="af-ht"><em>${a.tur === 'standart' ? T('Kalıcı afiş') : a.tur === 'collab' ? T('Ortak yapım afişi') : T('Sınırlı afiş')}</em><h3></h3><p></p>${a.bitis ? `<time></time>` : ''}</div></div>
      ${a.tur === 'collab' ? `<p class="tri">${esc(tribute())}</p>` : ''}
      <div class="kc2-yer"></div>
      ${lim && a.one5.length ? `<p class="af-bl">${a.one5.length > 1 ? T('Öne çıkan 5★ — birini seç') : T('Öne çıkan 5★')}</p><div class="af-one" role="group"></div>` : ''}
      <div class="af-say"><div><b>${say.pity5}<small style="font-size:12px;opacity:.6"> / 90</small></b><span>${T('5★ sayacı')}</span></div><div><b>${say.pity4}<small style="font-size:12px;opacity:.6"> / 10</small></b><span>${T('4★ sayacı')}</span></div>
        ${lim && D.sayac.sinirli.garanti ? `<div class="af-gar">${T('Sonraki 5★ öne çıkan kart kesin.')}</div>` : ''}</div>
      <div class="af-cek"><button type="button" data-n="1">${T('1 çekiliş')}<small></small></button><button type="button" data-n="10">${T('10 çekiliş')}<small></small></button></div>
      <p class="af-msg" role="status" aria-live="polite"></p>
      <div class="af-alt"><button type="button" class="af-ay">${T('Ayrıntılar')}</button><button type="button" class="af-gc">${T('Geçmiş')}</button></div></div>`;
    ic.querySelector('h3').textContent = L(a, 'ad');
    ic.querySelector('.af-ht p').textContent = L(a, 'alt');
    if (a.bitis) { const kal = Math.max(0, new Date(a.bitis) - Date.now()), g = Math.floor(kal / 864e5), s = Math.floor(kal / 36e5) % 24; ic.querySelector('time').textContent = Tn('Bitiş: # gün # saat', g, s); }
    const hero = ic.querySelector('.af-hero');
    if (window.__varlik) window.__varlik(a.gorsel || 'afis/' + a.id).then(u => { if (u) { hero.querySelector('.af-img').style.backgroundImage = `url("${u}")`; hero.classList.add('has-r'); } }).catch(() => {});
    ic.querySelector('.kc2-yer').replaceWith(kaynakCubugu([a.bilet, 'puan']));
    const one = ic.querySelector('.af-one');
    if (one) a.one5.forEach(id => {
      const k = K.find(x => x.id === id); if (!k) return;
      const c = kartEl(k, { boyut: 'k', dugme: a.one5.length > 1 });
      if (a.one5.length > 1) {
        c.setAttribute('aria-pressed', id === secili);
        c.addEventListener('click', async () => {
          if (!girdi) { msg(T('Önce giriş yapmalısın.')); return; }
          try { await rpc('afis_sec', { p_afis: a.id, p_kart: id }); D.secim = Object.assign({}, D.secim, { [a.id]: id }); one.querySelectorAll('.kv').forEach(x => x.setAttribute('aria-pressed', x === c)); ses('tik'); msg(''); }
          catch (er) { msg(hataMetni(er)); }
        });
      }
      one.appendChild(c);
    });
    const bs = ic.querySelectorAll('.af-cek button');
    bs.forEach(b => { const n = Number(b.dataset.n); b.querySelector('small').textContent = bilet >= n ? Tn('# bilet', n) : Tn('# puan', fmt(FIYAT * n)); });
    bs.forEach(b => b.addEventListener('click', () => cek(a, Number(b.dataset.n))));
    ic.querySelector('.af-ay').addEventListener('click', () => ayrinti(a, D));
    ic.querySelector('.af-gc').addEventListener('click', () => gecmis(D.afisler, a.id));
    function msg(t) { const m = ic.querySelector('.af-msg'); if (m) m.textContent = t; }
    ic.__msg = msg;
  }

  async function cek(a, n, istek) {
    const msg = ic.__msg || (() => {});
    if (mesgul) return;
    if (!girdi) { msg(T('Önce giriş yapmalısın.')); return; }
    const bilet = (D.bilet || {})[a.bilet] || 0, odeme = bilet >= n ? 'bilet' : 'puan';
    if (odeme === 'puan' && (Number(D.puan) || 0) < FIYAT * n) { msg(T('Yetersiz bakiye.') + ' ' + Tn('Gerekli: # puan.', fmt(FIYAT * n))); ses('hata'); return; }
    mesgul = true; ic.querySelectorAll('.af-cek button').forEach(b => { b.disabled = true; });
    istek = istek || istekId();
    let r = null;
    for (let deneme = 0; deneme < 2 && !r; deneme++) {
      try { r = await rpc('afis_cek', { p_afis: a.id, p_adet: n, p_odeme: odeme, p_istek: istek }); }
      catch (er) {
        // ağ kopması: aynı istek kimliğiyle bir kez daha sor (sunucu ilk sonucu döndürür, iki kez ücret almaz)
        const ag = !er || !er.code && /fetch|network|Failed/i.test(String(er.message || er));
        if (!ag || deneme) { msg(hataMetni(er)); ses('hata'); break; }
      }
    }
    if (!r) { mesgul = false; ic.querySelectorAll('.af-cek button').forEach(b => { b.disabled = false; }); return; }
    msg('');
    D.puan = r.bakiye; D.bilet = Object.assign({}, D.bilet, { [a.bilet]: r.bilet });
    if (a.tur === 'standart') D.sayac.standart = { pity5: r.pity5, pity4: r.pity4 };
    else D.sayac.sinirli = { pity5: r.pity5, pity4: r.pity4, garanti: r.garanti };
    D.sayac.sinirli.garanti = r.garanti;
    envanterGuncelle({ puan: r.bakiye, esya: Object.assign({}, (await envanter()).esya, { [a.bilet]: r.bilet }) });
    envanter(true);
    try { dispatchEvent(new CustomEvent('lef-kart-degisti')); } catch (_) {}
    await giris(a.seri);
    const list = (r.kartlar || []).map(k => Object.assign({}, k, { donem: k.donem || (k.seri === 'dal' ? 'DAL' : k.seri === 'lotm' ? 'LotM' : k.seri === 'ltf' ? 'LTF' : '') }));
    mesgul = false;
    ciz();
    if (window.__lefWarp && list.length) window.__lefWarp({ list, cardEl, again: n === 10 ? m => cek(a, m) : null });
  }

  ACIK = { sec: id => { if (!D) { aktif = id; return; } const b = sek.querySelector(`[data-id="${CSS.escape(id || '')}"]`); if (b) b.click(); } };
  yukle();
  return e;
}

window.__lefAfis = { ac, gecmisGetir, zamanYaz };

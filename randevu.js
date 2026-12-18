/* ============================================================
   RANDEVU (Date A Live ortak yapımı · hayran yapımı)
   - Sahip olunan her DAL kartıyla 3 kısa randevu. Her randevu 1 Randevu Bileti (günde 3'e tamamlanır, birikmez).
   - Metinler data/collabs/dal-dates.json (özgün yazıldı). Puan ve ödül sunucuda: randevu_sec.
   - 3 randevu tamam ve en iyi puanlar toplamı ≥ 70 → Mühür: rütbe +1, Randevu Kıyafeti, ad kartı, unvan.
   ac(kartId?)
   ============================================================ */
import { ac as ekranAc } from './alt-ekran.js';
import { T, Tn, L, fmt, esc, ses, azalt, tribute, rpc, katalog, kartEl, kaynakCubugu, envanter, hataMetni } from './kart-veri.js';

const css = document.createElement('style');
css.textContent = `
.rv{ display:flex; flex-direction:column; gap:14px; }
.rv-ust{ display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; }
.rv-ust p{ margin:0; font-size:12.5px; color:var(--yazi-2,#B9C0D4); }
.rv-iz{ display:grid; grid-template-columns:repeat(auto-fill,minmax(100px,1fr)); gap:10px; }
.rv-iz > button{ position:relative; padding:0; border:0; background:none; cursor:pointer; text-align:left; color:inherit; }
.rv-iz small{ display:block; margin-top:6px; font-size:11.5px; color:var(--yazi-2,#B9C0D4); font-variant-numeric:tabular-nums; }
.rv-iz small.on{ color:#E6CF86; }
.rv-k{ display:grid; grid-template-columns:120px 1fr; gap:14px; align-items:start; }
.rv-k h3{ margin:0 0 4px; font:700 20px/1.2 var(--serif,inherit); }
.rv-k p{ margin:0; font-size:13px; color:var(--yazi-2,#B9C0D4); line-height:1.5; }
.rv-bag{ margin-top:10px; }
.rv-bag span{ display:flex; justify-content:space-between; font-size:12px; color:var(--yazi-2,#B9C0D4); font-variant-numeric:tabular-nums; }
.rv-bar{ height:4px; border-radius:2px; background:rgba(255,255,255,.08); margin-top:6px; position:relative; overflow:hidden; }
.rv-bar i{ position:absolute; inset:0 auto 0 0; background:#C9A43A; transition:width .5s cubic-bezier(.2,.8,.2,1); }
.rv-bar b{ position:absolute; top:-2px; bottom:-2px; width:1px; background:rgba(255,255,255,.5); }
.rv-ls{ display:flex; flex-direction:column; gap:8px; }
.rv-ls button{ display:grid; grid-template-columns:28px 1fr auto; gap:10px; align-items:center; min-height:56px; padding:8px 14px; border-radius:8px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); background:none; color:var(--yazi-1,#fff); text-align:left; font:inherit; cursor:pointer; }
.rv-ls button:disabled{ opacity:.45; cursor:default; }
.rv-ls em{ font-style:normal; font:700 15px/1 var(--sans,inherit); color:#C9A43A; }
.rv-ls b{ font-weight:600; font-size:14px; }
.rv-ls small{ display:block; font-size:11.5px; color:var(--yazi-2,#B9C0D4); margin-top:3px; }
.rv-ls span.p{ font-size:12px; color:var(--yazi-2,#B9C0D4); font-variant-numeric:tabular-nums; }
.rv-mh{ padding:10px 12px; border:1px solid rgba(201,164,58,.5); border-radius:8px; font-size:13px; color:#E6CF86; }
/* sahne */
.rvs{ position:relative; display:flex; flex-direction:column; min-height:calc(100dvh - 140px); margin:-16px; }
.rvs-art{ position:relative; flex:1; min-height:300px; background:#0f1428 center top/cover no-repeat; }
.rvs-art::after{ content:""; position:absolute; inset:0; background:linear-gradient(180deg, rgba(10,15,34,0) 45%, rgba(10,15,34,.96)); }
.rvs-yer{ position:absolute; top:14px; left:16px; z-index:1; font:600 11px/1 var(--sans,inherit); letter-spacing:.14em; text-transform:uppercase; color:rgba(255,255,255,.7); }
.rvs-art .rvs-ph{ position:absolute; inset:0; display:grid; place-items:center; font:700 28px/1 var(--serif,inherit); color:rgba(255,255,255,.12); }
.rvs-art.has-r .rvs-ph{ display:none; }
.rvs-dl{ position:relative; z-index:1; margin:-90px 16px 0; padding:14px 16px; border-radius:10px; background:rgba(12,17,36,.92); border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); min-height:96px; }
.rvs-dl b{ display:block; font:700 13px/1 var(--sans,inherit); color:#C9A43A; margin-bottom:8px; }
.rvs-dl p{ margin:0; font-size:15px; line-height:1.55; }
.rvs-sc{ display:flex; flex-direction:column; gap:8px; padding:14px 16px calc(18px + env(safe-area-inset-bottom)); }
.rvs-sc button{ min-height:50px; padding:10px 14px; border-radius:8px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.14)); background:rgba(255,255,255,.02); color:var(--yazi-1,#fff); text-align:left; font:inherit; font-size:14px; line-height:1.4; cursor:pointer; transition:border-color 150ms, transform 100ms; }
.rvs-sc button:hover{ border-color:#C9A43A; } .rvs-sc button:active{ transform:scale(.985); }
.rvs-sc button:disabled{ opacity:.5; }
.rvs-son{ display:flex; align-items:center; justify-content:space-between; gap:10px; font-size:13px; color:var(--yazi-2,#B9C0D4); }
.rvs-son strong{ color:var(--yazi-1,#fff); font-size:15px; }
.rvs-ok{ min-height:46px !important; text-align:center !important; background:#C9A43A !important; color:#141006 !important; border-color:#C9A43A !important; font-weight:700 !important; }
.rvs-muhur{ position:fixed; inset:0; z-index:95; display:grid; place-items:center; background:rgba(5,7,15,.86); }
.rvs-muhur div{ padding:26px 30px; border:1px solid #C9A43A; border-radius:6px; background:#0d1124; text-align:center; animation:rvMuhur 520ms cubic-bezier(.2,.9,.2,1) both; max-width:300px; }
.rvs-muhur em{ display:block; font-style:normal; font:600 11px/1 var(--sans,inherit); letter-spacing:.16em; text-transform:uppercase; color:#C9A43A; }
.rvs-muhur h4{ margin:10px 0 8px; font:700 24px/1.2 var(--serif,inherit); }
.rvs-muhur p{ margin:0 0 16px; font-size:13px; color:var(--yazi-2,#B9C0D4); line-height:1.5; }
.rvs-muhur button{ min-height:44px; padding:0 22px; border-radius:6px; border:0; background:#C9A43A; color:#141006; font:700 14px/1 var(--sans,inherit); cursor:pointer; }
@keyframes rvMuhur{ from{ opacity:0; transform:scale(1.08); } to{ opacity:1; transform:none; } }
html.ltf-azalt .rvs-muhur div{ animation:none; }
@media (min-width:900px){ .rvs{ margin:0; min-height:0; } .rvs-art{ min-height:420px; border-radius:10px; } }
`;
document.head.appendChild(css);

let METIN = null;
async function metin() {
  if (METIN) return METIN;
  const r = await fetch(new URL('./data/collabs/dal-dates.json', import.meta.url));
  METIN = await r.json();
  return METIN;
}
const tr2 = a => (window.__lefDil === 'en' ? a[1] || a[0] : a[0]);
const karistir = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export async function ac(kartId) {
  const kok = document.createElement('div'); kok.className = 'rv';
  const e = ekranAc({ baslik: 'Randevu', icerik: kok });
  let D = null, M = null, K = [];
  try { [D, M, K] = await Promise.all([rpc('randevu_durum'), metin(), katalog()]); envanter(true); }
  catch (er) { kok.innerHTML = `<div class="af-yok">${esc(hataMetni(er))}</div>`; return e; }
  const dal = K.filter(k => k.seri === 'dal');
  const toplam = id => Object.values((D.kayit || {})[id] || {}).reduce((t, x) => t + (Number(x.en_iyi) || 0), 0);
  const tamam = id => Object.keys((D.kayit || {})[id] || {}).length;
  const muhurlu = id => (D.muhur || []).includes(id);

  function liste() {
    kok.innerHTML = `<p class="tri"></p><div class="rv-ust"><p>${T('Bir ruh seç. Her randevu 1 Randevu Bileti; bilet her gün 3’e tamamlanır.')}</p><span class="kc2-yer"></span></div><div class="rv-iz"></div>`;
    kok.querySelector('.tri').textContent = tribute();
    kok.querySelector('.kc2-yer').replaceWith(kaynakCubugu(['randevu']));
    const iz = kok.querySelector('.rv-iz');
    dal.forEach(k => {
      const sahip = !!(D.sahip || {})[k.id], b = document.createElement('button'); b.type = 'button';
      b.appendChild(kartEl(k, { boyut: 'k', yok: !sahip }));
      const s = document.createElement('small');
      s.textContent = !sahip ? T('Çekilişte kazan') : muhurlu(k.id) ? T('Mühürlendi') : Tn('# / 3 randevu', tamam(k.id));
      if (muhurlu(k.id)) s.className = 'on';
      b.appendChild(s);
      b.setAttribute('aria-label', k.ad + ', ' + s.textContent);
      b.addEventListener('click', () => { if (sahip) karakter(k); else import('./afis.js').then(m => m.ac('dal')).catch(() => {}); });
      iz.appendChild(b);
    });
  }

  function karakter(k) {
    const R = (M.randevular || {})[k.id] || [], top = toplam(k.id), mh = muhurlu(k.id), esik = D.esik || 70;
    const bilet = Number(D.bilet) || 0;
    kok.innerHTML = `<div class="rv-k"><div class="rv-kk"></div><div><h3></h3><p class="rv-un"></p>
        <div class="rv-bag"><span><b>${T('Yakınlık')}</b><b>${top} / 100</b></span><div class="rv-bar"><i style="width:${Math.min(100, top)}%"></i><b style="left:${esik}%" title="${T('Mühür eşiği')}"></b></div>
        <span style="margin-top:6px"><small>${Tn('Mühür için 3 randevu ve en az # yakınlık', esik)}</small></span></div></div></div>
      ${mh ? `<div class="rv-mh">${T('Mühürlendi. Randevular yine oynanabilir; en iyi puan saklanır.')}</div>` : ''}
      <div class="rv-ls"></div><button type="button" class="ae-b rv-geri" style="width:auto;padding:0 16px;border-radius:6px;font:inherit;font-size:13px">${T('Tüm ruhlar')}</button>`;
    kok.querySelector('.rv-kk').appendChild(kartEl(k, { boyut: 'o', hemen: true, sahip: (D.sahip || {})[k.id] }));
    kok.querySelector('h3').textContent = k.ad;
    kok.querySelector('.rv-un').textContent = L(k, 'unvan');
    const ls = kok.querySelector('.rv-ls');
    R.forEach((r, i) => {
      const no = i + 1, kay = ((D.kayit || {})[k.id] || {})[no], acik = no === 1 || !!((D.kayit || {})[k.id] || {})[no - 1];
      const b = document.createElement('button'); b.type = 'button'; b.disabled = !acik || bilet < 1;
      b.innerHTML = `<em>${no}</em><span><b></b><small></small></span><span class="p"></span>`;
      b.querySelector('b').textContent = tr2(r.yer);
      b.querySelector('small').textContent = !acik ? T('Önceki randevuyu tamamla') : bilet < 1 ? T('Bilet yok · yarın yenilenir') : T('1 Randevu Bileti');
      b.querySelector('.p').textContent = kay ? Tn('En iyi: #', kay.en_iyi) : '';
      b.addEventListener('click', () => sahne(k, no, r));
      ls.appendChild(b);
    });
    kok.querySelector('.rv-geri').addEventListener('click', liste);
  }

  function sahne(k, no, r) {
    kok.innerHTML = `<div class="rvs"><div class="rvs-art"><span class="rvs-yer"></span><span class="rvs-ph"></span></div>
      <div class="rvs-dl" aria-live="polite"><b></b><p></p></div><div class="rvs-sc"></div></div>`;
    const art = kok.querySelector('.rvs-art'), dl = kok.querySelector('.rvs-dl p'), sc = kok.querySelector('.rvs-sc');
    kok.querySelector('.rvs-yer').textContent = tr2(r.yer);
    kok.querySelector('.rvs-ph').textContent = k.ad;
    kok.querySelector('.rvs-dl b').textContent = k.ad;
    (async () => { if (!window.__varlik) return; for (const id of ['randevu/' + k.id + '-' + no, 'kaplama/' + k.id + '--randevu', 'kart/' + k.id]) { const u = await window.__varlik(id).catch(() => null); if (u) { art.style.backgroundImage = `url("${u}")`; art.classList.add('has-r'); return; } } })();
    dl.textContent = tr2(r.giris);
    karistir(r.secim.map((c, i) => [c, i + 1])).forEach(([c, si]) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = window.__lefDil === 'en' ? c[1] : c[0];
      b.addEventListener('click', async () => {
        sc.querySelectorAll('button').forEach(x => { x.disabled = true; });
        let s;
        try { s = await rpc('randevu_sec', { p_kart: k.id, p_no: no, p_secim: si }); }
        catch (er) { dl.textContent = hataMetni(er); ses('hata'); sc.querySelectorAll('button').forEach(x => { x.disabled = false; }); return; }
        dl.textContent = window.__lefDil === 'en' ? c[3] : c[2];
        ses(s.puan >= 30 ? 'basari' : 'tik');
        const yeni = s.yeni_muhur;
        D = await rpc('randevu_durum').catch(() => D);
        envanter(true);
        try { dispatchEvent(new CustomEvent('lef-kart-degisti')); } catch (_) {}
        const his = s.puan >= 30 ? T('Çok iyi gitti') : s.puan >= 15 ? T('İyi gitti') : T('Biraz soğuk geçti');
        sc.innerHTML = `<div class="rvs-son"><span>${his}</span><strong>+${s.puan} ${T('yakınlık')}</strong></div><button type="button" class="rvs-ok">${T('Devam')}</button>`;
        sc.querySelector('.rvs-ok').addEventListener('click', () => karakter(k));
        sc.querySelector('.rvs-ok').focus({ preventScroll: true });
        if (yeni) muhur(k);
      });
      sc.appendChild(b);
    });
  }

  function muhur(k) {
    const m = document.createElement('div'); m.className = 'rvs-muhur'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = `<div><em>${T('Mühür')}</em><h4></h4><p>${T('Rütbe +1 · Randevu Kıyafeti · Ad kartı · “Ruh Mühürcüsü” unvanı')}</p><button type="button">${T('Tamam')}</button></div>`;
    m.querySelector('h4').textContent = k.ad;
    document.body.appendChild(m); ses(azalt() ? 'basari' : 'odul.al');
    const b = m.querySelector('button'); b.focus(); b.addEventListener('click', () => m.remove());
  }

  if (kartId && dal.some(k => k.id === kartId) && (D.sahip || {})[kartId]) karakter(dal.find(k => k.id === kartId)); else liste();
  return e;
}
window.__lefRandevu = { ac };

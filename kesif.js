/* ============================================================
   KEŞİF
   - Sunucu: kesif-kurulum.sql — kesif_durum / kesif_basla / kesif_topla / kesif_iptal.
     Bitiş zamanını sunucu yazar, erken toplama reddedilir, puanı yalnız sunucu verir.
   - Ekran: üstte günlük hak, (harita resmi varsa) haritada yer iğneleri, yuvalar (kalan süre + Topla),
     yerler listesi. "Keşfe gönder": yer → süre (4 / 8 / 20 saat) → kart.
   - Harita resmi yalnız dosyadan gelir: manifestte 'harita/kesif' kayıtlı değilse harita bölümü gösterilmez.
   - Menü > Keşif seferi; window.__lefKesif.open().  Toplanacak keşif varsa window.__lefKesifBekliyor (menü noktası).
   ============================================================ */
import { supabase } from './config-temel.js';

const T = s => (window.__lefT ? window.__lefT(s) : s);
const ses = n => { try { window.__lefSes && window.__lefSes.play(n); } catch (_) {} };
const sayi = n => Number(n).toLocaleString(document.documentElement.lang === 'en' ? 'en-US' : 'tr-TR');
const SURE = [{ s: 4, p: 20 }, { s: 8, p: 35 }, { s: 20, p: 60 }];
const RENK = { 3: 'var(--nadir-3,#79B8FF)', 4: 'var(--nadir-4,#B48CE0)', 5: 'var(--nadir-5,#C9A43A)' };

const css = document.createElement('style');
css.textContent = `
.kf{ display:flex; flex-direction:column; gap:18px; padding-bottom:28px; }
.kf h4{ margin:0; font-size:11px; letter-spacing:.18em; text-transform:uppercase; color:var(--yazi-2); font-weight:600; }
.kf-ust{ display:flex; align-items:center; justify-content:space-between; gap:10px; font-size:13px; color:var(--yazi-2); font-variant-numeric:tabular-nums; }
.kf-ust b{ color:var(--yazi-1); font-weight:600; }
.kf-msg{ margin:-8px 0 -6px; font-size:13px; color:var(--yazi-2); }
.kf-msg:empty{ display:none; }
.kf-hr{ position:relative; overflow:hidden; aspect-ratio:16/10; border-radius:14px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); background:var(--gece-1,#0e1324); }
.kf-hr[hidden]{ display:none; }
.kf-hr img{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
.kf-pin{ position:absolute; transform:translate(-50%,-100%); display:flex; flex-direction:column; align-items:center; gap:3px; padding:0; border:0; background:none; color:#fff; font:inherit; font-size:11px; font-weight:600; cursor:pointer; text-shadow:0 1px 3px rgba(0,0,0,.8); }
.kf-pin i{ width:12px; height:12px; border-radius:50%; border:2px solid #fff; background:var(--altin-1,#C9A43A); }
.kf-pin.yol i{ background:#fff; }
.kf-yv{ display:flex; flex-direction:column; gap:10px; }
.kf-s{ display:grid; grid-template-columns:56px minmax(0,1fr) auto; gap:12px; align-items:center; padding:10px; border-radius:14px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); background:color-mix(in srgb,var(--fildisi-1,#fff) 3%,transparent); }
.kf-s.bitti{ border-color:color-mix(in srgb,var(--altin-1,#C9A43A) 50%,transparent); }
.kf-k{ position:relative; width:56px; aspect-ratio:2/3; border-radius:8px; overflow:hidden; background:var(--gece-2,#141a2e) center 12%/cover no-repeat; border-bottom:2px solid var(--r,transparent); }
.kf-k span{ position:absolute; inset:auto 0 0; padding:3px; font-size:9px; line-height:1.15; text-align:center; color:var(--yazi-2); }
.kf-tx{ min-width:0; display:flex; flex-direction:column; gap:3px; }
.kf-tx b{ font-size:14px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.kf-tx small{ font-size:12px; color:var(--yazi-2); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.kf-tx em{ font-style:normal; font-size:12px; color:var(--altin-1,#C9A43A); font-variant-numeric:tabular-nums; }
.kf-bar{ display:block; height:3px; margin-top:4px; border-radius:2px; background:rgba(255,255,255,.08); overflow:hidden; }
.kf-bar i{ display:block; height:100%; width:var(--o,0%); background:var(--yazi-2); }
.kf-s.bitti .kf-bar i{ background:var(--altin-1,#C9A43A); }
.kf-b{ min-width:64px; height:34px; padding:0 14px; border-radius:999px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.14)); background:transparent; color:var(--yazi-1); font:inherit; font-size:13px; font-weight:700; cursor:pointer; }
.kf-b.al{ border-color:transparent; background:var(--altin-1,#C9A43A); color:#16130a; }
.kf-b.ik{ min-width:0; padding:0 10px; color:var(--yazi-2); font-weight:600; }
.kf-b:disabled{ opacity:.5; cursor:default; }
.kf-bos{ display:flex; align-items:center; justify-content:space-between; gap:10px; padding:14px; border-radius:14px; border:1px dashed var(--cizgi-koyu,rgba(255,255,255,.16)); font-size:13px; color:var(--yazi-2); }
.kf-yr{ border-top:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); }
.kf-yr button{ display:flex; flex-direction:column; gap:3px; width:100%; padding:12px 2px; border:0; border-bottom:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); background:none; color:var(--yazi-1); font:inherit; text-align:left; cursor:pointer; }
.kf-yr button b{ font-size:14px; font-weight:600; }
.kf-yr button small{ font-size:12px; line-height:1.45; color:var(--yazi-2); }
.kf-yr button em{ font-style:normal; font-size:11px; color:var(--altin-1,#C9A43A); }
/* gönderme ekranı */
.kg{ display:flex; flex-direction:column; gap:16px; padding-bottom:96px; }
.kg-cp{ display:flex; flex-wrap:wrap; gap:8px; }
.kg-cp button{ height:38px; padding:0 14px; border-radius:999px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.14)); background:transparent; color:var(--yazi-2); font:inherit; font-size:13px; font-weight:600; cursor:pointer; }
.kg-cp button.on{ border-color:var(--altin-1,#C9A43A); color:var(--yazi-1); background:color-mix(in srgb,var(--altin-1,#C9A43A) 10%,transparent); }
.kg-cp button em{ margin-left:6px; font-style:normal; color:var(--altin-1,#C9A43A); }
.kg-ac{ margin:-6px 0 0; font-size:12.5px; line-height:1.5; color:var(--yazi-2); }
.kg-g{ display:grid; grid-template-columns:repeat(auto-fill,minmax(84px,1fr)); gap:10px; }
.kg-k{ position:relative; aspect-ratio:2/3; border-radius:10px; overflow:hidden; padding:0; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); background:var(--gece-2,#141a2e) center 12%/cover no-repeat; color:inherit; font:inherit; cursor:pointer; }
.kg-k::after{ content:""; position:absolute; left:0; right:0; bottom:0; height:2px; background:var(--r,transparent); }
.kg-k span{ position:absolute; left:0; right:0; bottom:0; padding:14px 5px 6px; background:linear-gradient(transparent,rgba(6,9,20,.9) 55%); font-size:11px; font-weight:600; color:#fff; text-align:left; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.kg-k.on{ border-color:var(--altin-1,#C9A43A); box-shadow:inset 0 0 0 1px var(--altin-1,#C9A43A); }
.kg-k:disabled{ opacity:.4; cursor:default; }
.kg-k small{ position:absolute; top:6px; left:6px; padding:2px 6px; border-radius:6px; font-size:10px; background:rgba(6,9,20,.8); color:var(--yazi-2); }
.kg-alt{ position:sticky; bottom:0; display:flex; align-items:center; gap:12px; padding:12px 0 calc(12px + env(safe-area-inset-bottom)); background:linear-gradient(transparent,var(--gece-0,#0a0f1e) 30%); }
.kg-alt span{ flex:1; min-width:0; font-size:12.5px; line-height:1.4; color:var(--yazi-2); }
.kg-alt span.hata{ color:#ff9aae; }
.kg-alt button{ height:44px; padding:0 22px; border-radius:999px; border:0; background:var(--altin-1,#C9A43A); color:#16130a; font:inherit; font-size:15px; font-weight:700; cursor:pointer; }
.kg-alt button:disabled{ opacity:.45; cursor:default; }
`;
document.head.appendChild(css);

let D = null, YER = null, KART = null, acik = null, fark = 0, saat = null, harita;
const resimler = {};
const resim = k => resimler[k] || (resimler[k] = window.__kartResim ? Promise.resolve(window.__kartResim({ id: k })).catch(() => null) : Promise.resolve(null));
const simdi = () => Date.now() + fark;

function kalan(ms) {
  if (ms <= 0) return T('Tamamlandı');
  const dk = Math.ceil(ms / 60000), s = Math.floor(dk / 60), d = dk % 60;
  return s ? T('# sa # dk').replace('#', s).replace('#', d) : T('# dk').replace('#', d);
}

async function yerler() {
  if (YER) return YER;
  const r = await supabase.from('kesif_yer').select('id,ad,aciklama,x,y,sira').order('sira');
  YER = (r.data || []).slice().sort((a, b) => a.sira - b.sira);
  return YER;
}
async function kartlar() {
  if (KART) return KART;
  let u = null; try { const s = await supabase.auth.getSession(); u = s.data.session && s.data.session.user.id; } catch (_) {}
  const [s, k] = await Promise.all([
    supabase.from('kart_sahip').select('kart_id,seviye,user_id').eq('user_id', u),
    supabase.from('kartlar').select('id,ad,nadirlik')
  ]);
  const m = {}; (k.data || []).forEach(x => { m[x.id] = x; });
  KART = (s.data || []).filter(x => !x.user_id || x.user_id === u).map(x => ({ id: x.kart_id, seviye: x.seviye, ad: (m[x.kart_id] || {}).ad || x.kart_id, n: (m[x.kart_id] || {}).nadirlik || 3 }));
  KART.sort((a, b) => b.n - a.n || (b.seviye || 0) - (a.seviye || 0));
  return KART;
}
const kartAd = id => { const k = (KART || []).find(x => x.id === id); return k ? k.ad : id; };
const yerAd = id => { const y = (YER || []).find(x => x.id === id); return y ? T(y.ad) : id; };

let noktaZaman = null;
async function getir() {
  const r = await supabase.rpc('kesif_durum');
  if (r.error || !r.data) throw r.error || new Error('veri');
  D = r.data; D.aktif = D.aktif || [];
  if (D.simdi) fark = Date.parse(D.simdi) - Date.now();
  nokta();
  return D;
}
function nokta() {
  if (!D) return;
  window.__lefKesifBekliyor = D.aktif.some(a => Date.parse(a.bitis) <= simdi());
  clearTimeout(noktaZaman);
  const sonraki = D.aktif.map(a => Date.parse(a.bitis) - simdi()).filter(x => x > 0).sort((a, b) => a - b)[0];
  if (sonraki && sonraki < 2 ** 31 - 1) noktaZaman = setTimeout(nokta, sonraki + 500);
}

/* ---------- ana ekran ---------- */
function kartKutu(id, cls) {
  const d = document.createElement('i'); d.className = cls || 'kf-k';
  const k = (KART || []).find(x => x.id === id);
  d.style.setProperty('--r', RENK[k && k.n] || 'transparent');
  resim(id).then(u => { if (u) d.style.backgroundImage = 'url("' + u + '")'; else { const s = document.createElement('span'); s.textContent = kartAd(id); d.appendChild(s); } });
  return d;
}

function ciz() {
  if (!acik || !D) return;
  const g = acik.govde;
  g.querySelector('.kf-ust').innerHTML = `<span>${T('Bugün')} <b>${sayi(D.bugun)}/${sayi(D.yuva)}</b> ${T('keşif başlatıldı')}</span><span>${sayi(D.aktif.length)}/${sayi(D.yuva)} ${T('yuva')}</span>`;
  const yv = g.querySelector('.kf-yv'); yv.replaceChildren();
  D.aktif.forEach(a => {
    const s = document.createElement('div'); s.className = 'kf-s'; s.dataset.id = a.id;
    const tx = document.createElement('div'); tx.className = 'kf-tx';
    tx.innerHTML = '<b></b><small></small><em></em><span class="kf-bar"><i></i></span>';
    tx.querySelector('b').textContent = yerAd(a.yer);
    tx.querySelector('small').textContent = kartAd(a.kart_id) + ' · ' + T('# saat').replace('#', a.saat) + ' · +' + sayi(a.puan);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'kf-b';
    s.append(kartKutu(a.kart_id), tx, b);
    yv.appendChild(s);
  });
  for (let i = D.aktif.length; i < D.yuva; i++) {
    const s = document.createElement('div'); s.className = 'kf-bos';
    const t = document.createElement('span'); t.textContent = T('Boş yuva');
    const b = document.createElement('button'); b.type = 'button'; b.className = 'kf-b al'; b.dataset.gonder = ''; b.textContent = T('Keşfe gönder');
    if (D.bugun >= D.yuva) { t.textContent = T('Bugünkü keşif hakkın doldu. 04:00\'te yenilenir.'); s.append(t); }
    else s.append(t, b);
    yv.appendChild(s);
  }
  tik();
  const yr = g.querySelector('.kf-yr'); yr.replaceChildren();
  (YER || []).forEach(y => {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.yer = y.id;
    b.innerHTML = '<b></b><small></small>';
    b.querySelector('b').textContent = T(y.ad); b.querySelector('small').textContent = T(y.aciklama);
    const yolda = D.aktif.filter(a => a.yer === y.id).length;
    if (yolda) { const e = document.createElement('em'); e.textContent = T('# kart keşifte').replace('#', yolda); b.appendChild(e); }
    yr.appendChild(b);
  });
  // harita (yalnız resim dosyası varsa)
  const hr = g.querySelector('.kf-hr');
  if (harita) {
    hr.hidden = false;
    hr.querySelectorAll('.kf-pin').forEach(p => p.remove());
    (YER || []).forEach(y => {
      const p = document.createElement('button'); p.type = 'button'; p.className = 'kf-pin' + (D.aktif.some(a => a.yer === y.id) ? ' yol' : '');
      p.dataset.yer = y.id; p.style.left = y.x + '%'; p.style.top = y.y + '%';
      p.innerHTML = '<span></span><i></i>'; p.querySelector('span').textContent = T(y.ad);
      hr.appendChild(p);
    });
  }
}

function tik() {
  if (!acik || !D) return;
  let degisti = false;
  acik.govde.querySelectorAll('.kf-s').forEach(s => {
    const a = D.aktif.find(x => String(x.id) === s.dataset.id); if (!a) return;
    const bas = Date.parse(a.bas), bit = Date.parse(a.bitis), ms = bit - simdi(), bitti = ms <= 0;
    s.classList.toggle('bitti', bitti);
    s.querySelector('em').textContent = bitti ? T('Tamamlandı') : T('Kalan: #').replace('#', kalan(ms));
    s.querySelector('.kf-bar').style.setProperty('--o', Math.min(100, Math.max(0, Math.round((simdi() - bas) / (bit - bas) * 100))) + '%');
    const b = s.querySelector('.kf-b');
    if (bitti && !b.classList.contains('al')) { degisti = true; b.className = 'kf-b al'; b.textContent = T('Topla'); b.dataset.topla = a.id; delete b.dataset.iptal; b.removeAttribute('aria-label'); }
    if (!bitti && !b.dataset.iptal) { b.className = 'kf-b ik'; b.textContent = T('İptal'); b.dataset.iptal = a.id; b.setAttribute('aria-label', T('Keşfi iptal et')); }
  });
  if (degisti) nokta();
}

function mesaj(s) { if (acik) acik.govde.querySelector('.kf-msg').textContent = s || ''; }
const cuzdan = b => { if (b != null && !isNaN(b)) window.dispatchEvent(new CustomEvent('lef-wallet', { detail: { balance: Number(b) } })); };

async function topla(id, b) {
  b.disabled = true;
  const r = await supabase.rpc('kesif_topla', { p_id: Number(id) }).catch(e => ({ error: e }));
  if (r.error || !r.data) { mesaj(T('Toplanamadı. Tekrar dene.')); b.disabled = false; return; }
  if (r.data.ok) { ses('odul'); mesaj(T('Keşif tamamlandı: +# puan.').replace('#', sayi(r.data.puan))); cuzdan(r.data.bakiye); }
  else mesaj(T(r.data.hata === 'erken' ? 'Keşif henüz bitmedi.' : 'Toplanamadı. Tekrar dene.'));
  try { await getir(); } catch (_) {}
  ciz();
}
async function iptal(id, b) {
  if (!confirm(T('Keşif iptal edilsin mi? Puan verilmez ve bugünkü hak geri gelmez.'))) return;
  b.disabled = true;
  await supabase.rpc('kesif_iptal', { p_id: Number(id) }).catch(() => {});
  try { await getir(); } catch (_) {}
  mesaj(T('Keşif iptal edildi.')); ciz();
}

/* ---------- keşfe gönder ---------- */
async function gonder(yerId) {
  const { ac } = await import('./alt-ekran.js');
  await Promise.all([yerler(), kartlar()]);
  const sec = { yer: yerId || (YER[0] && YER[0].id), saat: 8, kart: null };
  const kap = document.createElement('div'); kap.className = 'kg';
  kap.innerHTML = `<h4>${T('Yer')}</h4><div class="kg-cp" data-t="yer"></div><p class="kg-ac"></p>
    <h4>${T('Süre')}</h4><div class="kg-cp" data-t="saat"></div>
    <h4>${T('Kart')}</h4><div class="kg-g"></div>
    <div class="kg-alt"><span></span><button type="button">${T('Gönder')}</button></div>`;
  const yolda = new Set(D.aktif.map(a => a.kart_id));
  const yc = kap.querySelector('[data-t="yer"]');
  YER.forEach(y => { const b = document.createElement('button'); b.type = 'button'; b.dataset.v = y.id; b.textContent = T(y.ad); yc.appendChild(b); });
  const sc = kap.querySelector('[data-t="saat"]');
  SURE.forEach(x => { const b = document.createElement('button'); b.type = 'button'; b.dataset.v = x.s; b.innerHTML = `${T('# saat').replace('#', x.s)}<em>+${x.p}</em>`; sc.appendChild(b); });
  const kg = kap.querySelector('.kg-g');
  if (!KART.length) kg.innerHTML = `<p class="kg-ac">${T('Keşfe göndermek için kartın yok. Çekilişten kart kazanabilirsin.')}</p>`;
  KART.forEach(k => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'kg-k'; b.dataset.v = k.id;
    b.style.setProperty('--r', RENK[k.n] || 'transparent');
    b.innerHTML = '<span></span>'; b.querySelector('span').textContent = k.ad;
    b.setAttribute('aria-label', k.ad);
    if (yolda.has(k.id)) { b.disabled = true; const s = document.createElement('small'); s.textContent = T('Keşifte'); b.appendChild(s); }
    resim(k.id).then(u => { if (u) b.style.backgroundImage = 'url("' + u + '")'; });
    kg.appendChild(b);
  });
  const alt = kap.querySelector('.kg-alt span'), btn = kap.querySelector('.kg-alt button');
  function boya() {
    yc.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === sec.yer));
    sc.querySelectorAll('button').forEach(b => b.classList.toggle('on', Number(b.dataset.v) === sec.saat));
    kg.querySelectorAll('.kg-k').forEach(b => { const on = b.dataset.v === sec.kart; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    const y = YER.find(x => x.id === sec.yer); kap.querySelector('.kg-ac').textContent = y ? T(y.aciklama) : '';
    const p = (SURE.find(x => x.s === sec.saat) || {}).p;
    alt.classList.remove('hata');
    alt.textContent = sec.kart ? kartAd(sec.kart) + ' · ' + T('# saat').replace('#', sec.saat) + ' · +' + p + ' ' + T('puan') : T('Bir kart seç.');
    btn.disabled = !sec.kart;
  }
  kap.addEventListener('click', e => {
    const c = e.target.closest('.kg-cp button');
    if (c) { if (c.parentElement.dataset.t === 'yer') sec.yer = c.dataset.v; else sec.saat = Number(c.dataset.v); boya(); return; }
    const k = e.target.closest('.kg-k'); if (k && !k.disabled) { sec.kart = k.dataset.v; boya(); }
  });
  const ekran = ac({ baslik: 'Keşfe gönder', icerik: kap });
  btn.addEventListener('click', async () => {
    btn.disabled = true; alt.textContent = T('Gönderiliyor…');
    const r = await supabase.rpc('kesif_basla', { p_yer: sec.yer, p_kart: sec.kart, p_saat: sec.saat }).catch(e => ({ error: e }));
    if (r.error || !r.data || !r.data.ok) {
      const h = r.data && r.data.hata;
      const M = { kart: 'Bu karta sahip değilsin.', kart_yolda: 'Bu kart zaten keşifte.', yuva: 'Boş yuvan yok.', gunluk: 'Bugünkü keşif hakkın doldu. 04:00\'te yenilenir.' };
      alt.classList.add('hata'); alt.textContent = T(M[h] || 'Gönderilemedi. Tekrar dene.'); btn.disabled = false; return;
    }
    ses('gonder');
    ekran.kapat();
    try { await getir(); } catch (_) {}
    mesaj(T('# keşfe çıktı.').replace('#', kartAd(sec.kart))); ciz();
  });
  boya();
}

export async function open() {
  if (acik) return;
  const { ac } = await import('./alt-ekran.js');
  const kap = document.createElement('div'); kap.className = 'kf';
  kap.innerHTML = `<div class="kf-ust"></div><p class="kf-msg" role="status"></p>
    <div class="kf-hr" hidden><img alt=""></div>
    <h4>${T('Yuvalar')}</h4><div class="kf-yv"><p class="kf-msg">${T('Yükleniyor…')}</p></div>
    <h4>${T('Yerler')}</h4><div class="kf-yr"></div>`;
  const e = ac({ baslik: 'Keşif', icerik: kap, kapaninca: () => { acik = null; clearInterval(saat); } });
  acik = e;
  kap.addEventListener('click', ev => {
    const t = ev.target.closest('[data-topla]'); if (t) { topla(t.dataset.topla, t); return; }
    const i = ev.target.closest('[data-iptal]'); if (i) { iptal(i.dataset.iptal, i); return; }
    const g = ev.target.closest('[data-gonder]'); if (g) { gonder(); return; }
    const y = ev.target.closest('[data-yer]');
    if (y && D) { if (D.aktif.length < D.yuva && D.bugun < D.yuva) gonder(y.dataset.yer); else mesaj(T(D.bugun >= D.yuva ? 'Bugünkü keşif hakkın doldu. 04:00\'te yenilenir.' : 'Boş yuvan yok.')); }
  });
  try {
    const [h] = await Promise.all([window.__varlik ? window.__varlik('harita/kesif') : null, yerler(), kartlar(), getir()]);
    harita = h;
    if (h) kap.querySelector('.kf-hr img').src = h;
  } catch (_) { if (acik === e) kap.querySelector('.kf-yv').innerHTML = `<p class="kf-msg">${T('Keşif yüklenemedi.')}</p>`; return; }
  ciz();
  saat = setInterval(tik, 1000);
}

window.__lefKesif = { open, durum: () => D };
// menü noktası için açılıştan sonra bir kez bak (oturum yoksa sessizce geç)
setTimeout(() => {
  const f = async () => { try { const s = await supabase.auth.getSession(); if (s.data.session) await getir(); } catch (_) {} };
  window.requestIdleCallback ? requestIdleCallback(f, { timeout: 5000 }) : f();
}, 5000);

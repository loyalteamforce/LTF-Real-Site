/* ============================================================
   BAŞARIMLAR
   - Sunucu: basarim-kurulum.sql — basarim_durum / basarim_al / basarim_hepsini_al.
     İlerleme sunucudaki kayıtlardan sayılır; tarayıcı yalnız "şunu al" der, puanı sunucu verir.
   - Ekran: üstte seçili kategorinin kart görselli başlığı, altta solda kategoriler, sağda başarımlar.
   - Açılma bildirimi: yeni tamamlanan başarım için üstte kısa bir şerit (dokununca ekran açılır).
     Görülenler localStorage 'lefBasGor' (yalnız bildirimi tekrarlamamak için; ödülle ilgisi yok).
   - Menü > Başarımlar, profildeki Başarımlar satırı; window.__lefBasarim.open(kategori).
   ============================================================ */
import { supabase } from './config-temel.js';

const T = s => (window.__lefT ? window.__lefT(s) : s);
const ses = n => { try { window.__lefSes && window.__lefSes.play(n); } catch (_) {} };
const sayi = n => Number(n).toLocaleString(document.documentElement.lang === 'en' ? 'en-US' : 'tr-TR');
const TIK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.2 4.2L19 7"/></svg>';
const KILIT = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

const KAT = [
  { id: 'yolculuk', ad: 'Yolculuk', alt: 'Giriş, seri, görev ve rütbe', kart: 'ltf--asahi' },
  { id: 'koleksiyon', ad: 'Koleksiyon', alt: 'Çekiliş, kartlar ve seviye', kart: 'ltf--tsukiyo' },
  { id: 'topluluk', ad: 'Topluluk', alt: 'Arkadaşlar, hediye ve sohbet', kart: 'ltf--konoha' },
  { id: 'okuma', ad: 'Okuma ve sınav', alt: 'Hikâye bölümleri ve sınavlar', kart: 'ltf--hoshina' },
  { id: 'profil', ad: 'Profil', alt: 'Profilini tamamla', kart: 'ltf--mamori' }
];

const css = document.createElement('style');
css.textContent = `
.bs{ display:flex; flex-direction:column; gap:16px; padding-bottom:24px; }
.bs svg{ width:14px; height:14px; fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round; }
.bs-ban{ position:relative; overflow:hidden; aspect-ratio:2.3/1; border-radius:14px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); background:var(--gece-1,#0e1324); }
.bs-ban img{ position:absolute; top:-8%; right:-6%; width:62%; height:116%; object-fit:cover; object-position:center 14%; opacity:0; transition:opacity .3s ease; }
.bs-ban img.on{ opacity:1; }
.bs-ban::after{ content:""; position:absolute; inset:0; background:linear-gradient(90deg,var(--gece-1,#0e1324) 44%,color-mix(in srgb,var(--gece-1,#0e1324) 55%,transparent) 62%,transparent 84%); }
.bs-ban > div{ position:absolute; z-index:1; left:18px; top:16px; bottom:14px; width:60%; display:flex; flex-direction:column; }
.bs-ban small{ font-size:10px; letter-spacing:.2em; text-transform:uppercase; color:var(--altin-1,#C9A43A); }
.bs-ban h3{ margin:6px 0 0; font-family:var(--serif,'Cormorant Garamond',serif); font-size:24px; line-height:1.05; font-weight:600; }
.bs-ban p{ margin:4px 0 0; font-size:12px; color:var(--yazi-2); }
.bs-ban .bar{ display:block; margin-top:auto; height:3px; border-radius:2px; background:rgba(255,255,255,.1); overflow:hidden; }
.bs-ban .bar i{ display:block; height:100%; width:var(--o,0%); background:var(--altin-1,#C9A43A); transition:width .4s ease; }
.bs-ban em{ margin-top:6px; font-style:normal; font-size:12px; color:var(--yazi-2); font-variant-numeric:tabular-nums; }
.bs-ust{ display:flex; align-items:center; gap:10px; }
.bs-ust span{ flex:1; font-size:13px; color:var(--yazi-2); font-variant-numeric:tabular-nums; }
.bs-ust span b{ color:var(--yazi-1); font-weight:600; }
.bs-hep{ height:36px; padding:0 16px; border-radius:999px; border:0; background:var(--altin-1,#C9A43A); color:#16130a; font:inherit; font-size:13px; font-weight:700; cursor:pointer; }
.bs-hep[hidden]{ display:none; }
.bs-gv{ display:grid; grid-template-columns:96px minmax(0,1fr); gap:14px; align-items:start; }
.bs-kat{ position:sticky; top:0; display:flex; flex-direction:column; gap:4px; }
.bs-kat button{ position:relative; display:flex; flex-direction:column; align-items:flex-start; gap:2px; width:100%; padding:10px 10px 10px 12px; border:0; border-left:2px solid transparent; border-radius:0 10px 10px 0; background:transparent; color:var(--yazi-2); font:inherit; text-align:left; cursor:pointer; transition:background .15s,color .15s,border-color .15s; }
.bs-kat button b{ font-size:13px; font-weight:600; line-height:1.2; }
.bs-kat button small{ font-size:11px; font-variant-numeric:tabular-nums; color:var(--yazi-3,rgba(255,255,255,.45)); }
.bs-kat button.on{ border-left-color:var(--altin-1,#C9A43A); background:color-mix(in srgb,var(--fildisi-1,#fff) 5%,transparent); color:var(--yazi-1); }
.bs-kat button u{ position:absolute; top:10px; right:8px; width:7px; height:7px; border-radius:50%; background:var(--altin-1,#C9A43A); text-decoration:none; }
.bs-ls{ border-top:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); min-width:0; }
.bs-s{ display:grid; grid-template-columns:minmax(0,1fr) auto; gap:6px 10px; align-items:center; padding:12px 0; border-bottom:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); }
.bs-s p{ margin:0; min-width:0; font-size:14px; font-weight:600; line-height:1.25; }
.bs-s p span{ display:block; margin-top:3px; font-size:12px; font-weight:400; color:var(--yazi-2); }
.bs-s p small{ display:block; margin-top:4px; font-size:11.5px; font-weight:600; color:var(--altin-1,#C9A43A); font-variant-numeric:tabular-nums; }
.bs-s p small em{ margin-left:6px; font-style:normal; font-weight:400; color:var(--yazi-2); }
.bs-s .bar{ grid-column:1 / -1; height:3px; border-radius:2px; background:rgba(255,255,255,.08); overflow:hidden; }
.bs-s .bar::after{ content:""; display:block; height:100%; width:var(--o,0%); background:var(--yazi-2); transition:width .4s ease; }
.bs-s.hazir .bar::after{ background:var(--altin-1,#C9A43A); }
.bs-s.alindi p{ color:var(--yazi-2); }
.bs-s.alindi .bar{ display:none; }
.bs-b{ min-width:58px; height:32px; padding:0 12px; border-radius:999px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.14)); background:transparent; color:var(--yazi-2); font:inherit; font-size:13px; font-weight:700; display:inline-flex; align-items:center; justify-content:center; gap:4px; cursor:default; }
.bs-b.al{ border-color:transparent; background:var(--altin-1,#C9A43A); color:#16130a; cursor:pointer; }
.bs-b.tk{ border-color:transparent; color:var(--altin-1,#C9A43A); }
.bs-msg{ min-height:0; margin:-8px 0 -4px; font-size:13px; color:var(--yazi-2); }
.bs-msg:empty{ display:none; }
.bs-bos{ font-size:14px; color:var(--yazi-2); }
.bs-bil{ position:fixed; left:50%; top:calc(12px + env(safe-area-inset-top)); z-index:9998; transform:translateX(-50%); display:flex; align-items:center; gap:12px; width:min(380px,calc(100vw - 32px)); padding:10px 14px 10px 10px; border-radius:14px; border:1px solid color-mix(in srgb,var(--altin-1,#C9A43A) 45%,transparent); background:var(--gece-1,#0e1324); color:var(--yazi-1); font:inherit; text-align:left; cursor:pointer; animation:bsGel .28s cubic-bezier(.2,.8,.2,1); }
.bs-bil i{ flex:none; width:40px; height:40px; border-radius:10px; background:var(--gece-2,#141a2e) center 16%/cover no-repeat; }
.bs-bil span{ flex:1; min-width:0; display:flex; flex-direction:column; gap:2px; }
.bs-bil small{ font-size:10px; letter-spacing:.18em; text-transform:uppercase; color:var(--altin-1,#C9A43A); }
.bs-bil b{ font-size:14px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.bs-bil em{ flex:none; font-style:normal; font-size:13px; font-weight:700; color:var(--altin-1,#C9A43A); }
.bs-bil.git{ opacity:0; transform:translate(-50%,-8px); transition:opacity .2s,transform .2s; }
@keyframes bsGel{ from{ opacity:0; transform:translate(-50%,-10px); } }
@media (max-width:370px){ .bs-gv{ grid-template-columns:84px minmax(0,1fr); gap:10px; } .bs-kat button{ padding:9px 6px 9px 9px; } }
@media (prefers-reduced-motion:reduce){ .bs-ban img,.bs-s .bar::after,.bs-ban .bar i,.bs-bil{ transition:none; animation:none; } }
`;
document.head.appendChild(css);

let L = null, acik = null, secili = 'yolculuk', yukleniyor = null;
const resimler = {};
const resim = k => resimler[k] || (resimler[k] = window.__kartResim ? Promise.resolve(window.__kartResim({ id: k })).catch(() => null) : Promise.resolve(null));
const hazir = b => !b.alindi && b.deger >= b.hedef;

async function oturum() { try { const s = await supabase.auth.getSession(); return s.data.session && s.data.session.user.id; } catch (_) { return null; } }

function getir() {
  if (yukleniyor) return yukleniyor;
  yukleniyor = supabase.rpc('basarim_durum').then(r => {
    yukleniyor = null;
    if (r.error || !Array.isArray(r.data)) throw r.error || new Error('veri');
    L = r.data; durumYay(); return L;
  }, e => { yukleniyor = null; throw e; });
  return yukleniyor;
}

function durumYay() {
  window.__lefBasBekliyor = !!(L && L.some(hazir));
  const ozet = L ? { tamam: L.filter(b => b.alindi).length, toplam: L.length, hazir: L.filter(hazir).length } : null;
  window.__lefBasOzet = ozet;
  window.dispatchEvent(new CustomEvent('lef-basarim', { detail: ozet }));
}

/* ---------- ekran ---------- */
function ciz() {
  if (!acik) return;
  const g = acik.govde, kat = KAT.find(k => k.id === secili) || KAT[0];
  const ls = (L || []).filter(b => b.kategori === kat.id);
  const tamam = ls.filter(b => b.alindi).length;
  const topHazir = (L || []).filter(hazir), artPuan = topHazir.reduce((t, b) => t + b.puan, 0);
  const tumTamam = (L || []).filter(b => b.alindi).length;

  g.querySelector('.bs-ust span').innerHTML = `<b>${sayi(tumTamam)}</b> / ${sayi((L || []).length)} ${T('tamamlandı')}`;
  const hep = g.querySelector('.bs-hep');
  hep.hidden = topHazir.length < 2;
  hep.textContent = T('Hepsini al') + ' · +' + sayi(artPuan);

  const ban = g.querySelector('.bs-ban');
  if (ban.dataset.k !== kat.id) {
    ban.dataset.k = kat.id;
    const im = ban.querySelector('img'); im.classList.remove('on');
    resim(kat.kart).then(u => { if (!u || ban.dataset.k !== kat.id) return; im.onload = () => im.classList.add('on'); im.src = u; if (im.complete && im.naturalWidth) im.classList.add('on'); });
  }
  ban.querySelector('h3').textContent = T(kat.ad);
  ban.querySelector('p').textContent = T(kat.alt);
  ban.querySelector('.bar').style.setProperty('--o', (ls.length ? Math.round(tamam / ls.length * 100) : 0) + '%');
  ban.querySelector('em').textContent = T('# / # tamamlandı').replace('#', sayi(tamam)).replace('#', sayi(ls.length));

  const kc = g.querySelector('.bs-kat'); kc.replaceChildren();
  KAT.forEach(k => {
    const l = (L || []).filter(b => b.kategori === k.id);
    const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k.id;
    b.className = k.id === secili ? 'on' : ''; b.setAttribute('aria-pressed', String(k.id === secili));
    b.innerHTML = `<b></b><small>${sayi(l.filter(x => x.alindi).length)}/${sayi(l.length)}</small>${l.some(hazir) ? '<u aria-hidden="true"></u>' : ''}`;
    b.querySelector('b').textContent = T(k.ad);
    kc.appendChild(b);
  });

  const lc = g.querySelector('.bs-ls'); lc.replaceChildren();
  const sira = ls.slice().sort((a, b) => (hazir(b) - hazir(a)) || (a.alindi - b.alindi));
  sira.forEach(b => {
    const d = document.createElement('div');
    const durum = b.alindi ? 'alindi' : hazir(b) ? 'hazir' : 'kilit';
    d.className = 'bs-s ' + durum;
    const tek = b.hedef === 1;
    d.innerHTML = `<p><b></b><span></span><small>+${sayi(b.puan)} ${T('puan')}${tek || b.alindi ? '' : `<em>${sayi(b.deger)} / ${sayi(b.hedef)}</em>`}</small></p>`;
    d.querySelector('b').textContent = T(b.ad);
    d.querySelector('span').textContent = T(b.aciklama);
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'bs-b';
    if (durum === 'alindi') { btn.classList.add('tk'); btn.innerHTML = TIK; btn.disabled = true; btn.setAttribute('aria-label', T('Alındı')); }
    else if (durum === 'hazir') { btn.classList.add('al'); btn.textContent = T('Al'); btn.dataset.al = b.anahtar; }
    else { btn.innerHTML = KILIT; btn.disabled = true; btn.setAttribute('aria-label', T('Kilitli')); }
    d.appendChild(btn);
    if (!tek && !b.alindi) { const bar = document.createElement('i'); bar.className = 'bar'; bar.style.setProperty('--o', Math.round(b.deger / b.hedef * 100) + '%'); d.appendChild(bar); }
    lc.appendChild(d);
  });
}

const cuzdan = b => { if (b != null && !isNaN(b)) window.dispatchEvent(new CustomEvent('lef-wallet', { detail: { balance: Number(b) } })); };
function mesaj(s) { if (acik) acik.govde.querySelector('.bs-msg').textContent = s || ''; }

async function al(k, btn) {
  btn.disabled = true;
  const r = await supabase.rpc('basarim_al', { p_anahtar: k }).catch(e => ({ error: e }));
  if (r.error || !r.data) { mesaj(T('Alınamadı. Tekrar dene.')); btn.disabled = false; return; }
  if (!r.data.ok) {
    mesaj(T(r.data.hata === 'zaten' ? 'Bu ödülü zaten aldın.' : r.data.hata === 'kosul' ? 'Koşul henüz tamamlanmadı.' : 'Alınamadı. Tekrar dene.'));
  } else {
    ses('odul'); mesaj(T('+# puan hesabına eklendi.').replace('#', sayi(r.data.puan)));
    cuzdan(r.data.bakiye);
  }
  try { await getir(); } catch (_) {}
  gorulduIsaretle(); ciz();
}

async function hepsi(btn) {
  btn.disabled = true;
  const r = await supabase.rpc('basarim_hepsini_al').catch(e => ({ error: e }));
  btn.disabled = false;
  if (r.error || !r.data) { mesaj(T('Alınamadı. Tekrar dene.')); return; }
  if (r.data.adet > 0) { ses('odul'); mesaj(T('# başarım ödülü alındı: +# puan.').replace('#', sayi(r.data.adet)).replace('#', sayi(r.data.puan))); cuzdan(r.data.bakiye); }
  try { await getir(); } catch (_) {}
  gorulduIsaretle(); ciz();
}

export async function open(kat) {
  if (acik) return;
  if (kat && KAT.some(k => k.id === kat)) secili = kat;
  const { ac } = await import('./alt-ekran.js');
  const kap = document.createElement('div'); kap.className = 'bs';
  kap.innerHTML = `<div class="bs-ban"><img alt="" decoding="async"><div><small>${T('Başarımlar')}</small><h3></h3><p></p><span class="bar"><i></i></span><em></em></div></div>
    <div class="bs-ust"><span></span><button type="button" class="bs-hep" hidden></button></div>
    <p class="bs-msg" role="status"></p>
    <div class="bs-gv"><nav class="bs-kat" aria-label="${T('Kategoriler')}"></nav><div class="bs-ls"></div></div>`;
  const e = ac({ baslik: 'Başarımlar', icerik: kap, kapaninca: () => { acik = null; } });
  acik = e;
  kap.addEventListener('click', ev => {
    const k = ev.target.closest('.bs-kat button');
    if (k) { secili = k.dataset.k; mesaj(''); ciz(); return; }
    const a = ev.target.closest('[data-al]'); if (a) { al(a.dataset.al, a); return; }
    const h = ev.target.closest('.bs-hep'); if (h) hepsi(h);
  });
  if (!L) {
    kap.querySelector('.bs-ls').innerHTML = `<p class="bs-bos">${T('Yükleniyor…')}</p>`;
    try { await getir(); } catch (_) { if (acik === e) kap.querySelector('.bs-ls').innerHTML = `<p class="bs-bos">${T('Başarımlar yüklenemedi.')}</p>`; return; }
  } else getir().then(() => { gorulduIsaretle(); ciz(); }).catch(() => {});
  gorulduIsaretle();
  ciz();
}

/* ---------- açılma bildirimi ---------- */
const GOR = 'lefBasGor';
function gorulen() { try { const v = localStorage.getItem(GOR); return v === null ? null : JSON.parse(v); } catch (_) { return []; } }
function gorulduIsaretle() {
  if (!L) return;
  try { localStorage.setItem(GOR, JSON.stringify(L.filter(b => b.alindi || hazir(b)).map(b => b.anahtar))); } catch (_) {}
}
let bilZaman = 0;
function bildir(yeni, ilk) {
  if (!yeni.length || acik) return;
  document.querySelectorAll('.bs-bil').forEach(x => x.remove());
  const b = yeni[0];
  const kat = KAT.find(k => k.id === b.kategori) || KAT[0];
  const d = document.createElement('button'); d.type = 'button'; d.className = 'bs-bil';
  d.innerHTML = '<i aria-hidden="true"></i><span><small></small><b></b></span><em></em>';
  d.querySelector('small').textContent = T(ilk ? 'Başarımlar' : 'Başarım açıldı');
  d.querySelector('b').textContent = ilk || yeni.length > 1 ? T('# ödül seni bekliyor').replace('#', sayi(yeni.length)) : T(b.ad);
  d.querySelector('em').textContent = '+' + sayi(yeni.reduce((t, x) => t + x.puan, 0));
  resim(kat.kart).then(u => { if (u) d.querySelector('i').style.backgroundImage = 'url("' + u + '")'; });
  d.addEventListener('click', () => { d.remove(); open(b.kategori); });
  document.body.appendChild(d);
  ses('esya');
  setTimeout(() => { d.classList.add('git'); setTimeout(() => d.remove(), 250); }, 4200);
}
async function denetle() {
  const now = Date.now(); if (now - bilZaman < 45000) return; bilZaman = now;
  if (!(await oturum())) return;
  try { await getir(); } catch (_) { return; }
  const g = gorulen(), yeni = L.filter(b => hazir(b) && !(g || []).includes(b.anahtar));
  if (yeni.length) bildir(yeni, g === null);
  gorulduIsaretle();
  if (acik) ciz();
}

window.__lefBasarim = { open, denetle, durum: () => L };
const bos = f => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 1500));
setTimeout(() => bos(denetle), 3500);
window.addEventListener('lef-wallet', () => setTimeout(denetle, 800));
window.addEventListener('lef-equip', () => { bilZaman = 0; setTimeout(denetle, 800); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') denetle(); });

/* ============================================================
   ETKİNLİK MERKEZİ
   - Üstte etkinlik sekmeleri (yatay, kaydırılır; alınacak ödül varsa nokta), altta seçili etkinlik:
     kart görselli başlık, kalan süre, kısa açıklama, ödül satırları (ilerleme + Al).
   - Ödüller sunucuda: etkinlik-merkezi-kurulum.sql — etkm_durum / etkm_al. Tarayıcı puan vermez,
     sadece "şu anahtarı al" der; koşulu sunucu gerçek kayıtlardan sayar (giriş, çekiliş, günlük görev, kazanılan puan).
   - Kış Masalları (etkinlik.js) ve Mühür Kartı (muhur.js) da listede; kendi ekranlarını açar.
   - Eski sürümün tarayıcıda tuttuğu alınmış ödüller (localStorage 'lefEtkM') bir kez sunucuya
     "alındı" diye bildirilir (etkm_eski); bu sadece tekrar almayı engeller, puan vermez.
   - Şans / kura yok. Görseller dosyadan (kart resimleri), kodla çizim yok.
   - Menü > Etkinlikler ve Keşfet'teki kutu; window.__lefEtkMerkez.open(sayfa).
   ============================================================ */
import { supabase } from './config-temel.js';
import { ac as ekranAc } from './alt-ekran.js';
import { ikon } from './ikonlar.js';

const T = s => (window.__lefT ? window.__lefT(s) : s);
const ses = n => { try { window.__lefSes && window.__lefSes.play(n); } catch (_) {} };
const sayi = n => Number(n).toLocaleString(document.documentElement.lang === 'en' ? 'en-US' : 'tr-TR');
const TIK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.2 4.2L19 7"/></svg>';
const KILIT = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

/* ---------- etkinlikler: koşul ve ödül sunucuda; burada yalnız gösterim ---------- */
const G7 = [10, 15, 20, 25, 30, 40, 80], G8 = [5, 10, 10, 15, 15, 20, 25, 60];
const KE = [300, 800, 1500, 2500, 4000], KO = [10, 30, 60, 120, 250];
const TE = [250, 500, 1000], TO = [10, 20, 50];
const SAYFA = [
  { id: 'kis', ad: 'Kış Masalları', alt: 'Görevleri bitir, Kar Kristali topla', kart: 'ltf--tsukiyo', dis: () => window.__lefEtkinlik && window.__lefEtkinlik.open(), nokta: () => false },
  { id: 'muhur', ad: 'Mühür Kartı', alt: 'Ücretsiz sezon kartı', kart: 'ltf--kikyou', dis: () => import('./muhur.js').then(m => m.ac()), nokta: () => !!window.__lefMuhurBekliyor },
  { id: 'uzunyol', ad: 'Uzun Yol', alt: 'Etkinlik süresince giriş yaptığın her gün bir ödül açılır.', kart: 'ltf--yuzuki',
    satir: D => G7.map((p, i) => ({ k: 'g7-' + i, ad: T('# gün giriş').replace('#', i + 1), p, ilerle: [Math.min(D.giris, i + 1), i + 1] })) },
  { id: 'sekizgun', ad: 'Sekiz Gün', alt: 'Sekiz giriş gününe yayılan hediyeler.', kart: 'ltf--hanami',
    satir: D => G8.map((p, i) => ({ k: 'g8-' + i, ad: T('#. gün hediyesi').replace('#', i + 1), p, ilerle: [Math.min(D.giris, i + 1), i + 1] })) },
  { id: 'isik', ad: 'Işık Şöleni', alt: 'Her gün yenilenen şölen görevleri. Yarın yeniden başlar.', kart: 'ltf--kagari', gunluk: true,
    satir: D => {
      const g = D.gun, al = k => D.alinan.includes(k);
      const uc = ['giris', 'cekilis', 'gorev'].filter(x => al('isik-' + x + '-' + g)).length;
      return [
        { k: 'isik-giris-' + g, ad: T('Bugün siteye giriş yap'), p: 10, ilerle: [Math.min(1, D.b_giris), 1] },
        { k: 'isik-cekilis-' + g, ad: T('Bugün 1 çekiliş yap'), p: 10, ilerle: [Math.min(1, D.b_cekilis), 1], git: () => { location.hash = 'magaza'; } },
        { k: 'isik-gorev-' + g, ad: T('Bugün 3 günlük görev bitir'), p: 30, ilerle: [Math.min(3, D.b_gorev), 3], git: () => window.__lefGorevler && window.__lefGorevler.open() },
        { k: 'isik-hepsi-' + g, ad: T('Şölenin üç ödülünü de al'), p: 60, ilerle: [uc, 3] }
      ];
    } },
  { id: 'takim', ad: 'Takım Haftası', alt: 'Her giriş günü 150, her günlük görev 40 takım puanı. Pazartesi sıfırlanır.', kart: 'ltf--konoha',
    satir: D => TE.map((e, i) => ({ k: 'takim-' + e + '-' + D.hafta, ad: T('# takım puanı').replace('#', sayi(e)), p: TO[i], ilerle: [Math.min(D.takim, e), e] })) },
  { id: 'kademe', ad: 'Puan Kademeleri', alt: 'Etkinlik süresince kazandığın puan sayılır; harcadıkların düşmez.', kart: 'ltf--hoshina',
    satir: D => KE.map((e, i) => ({ k: 'kademe-' + i, ad: T('# puan kazan').replace('#', sayi(e)), p: KO[i], ilerle: [Math.min(D.kazanc, e), e] })) },
  { id: 'vitrin', ad: 'Kart Vitrini', alt: 'Koleksiyonuna ilk adımlar.', kart: 'ltf--ruri',
    satir: D => [
      { k: 'vitrin-0', ad: T('Etkinlikte 1 çekiliş yap'), p: 15, ilerle: [Math.min(1, D.cekilis), 1], git: () => { location.hash = 'magaza'; } },
      { k: 'vitrin-1', ad: T('3 gün giriş yap'), p: 25, ilerle: [Math.min(3, D.giris), 3] }
    ] }
];
const durumu = (D, r) => D.alinan.includes(r.k) ? 'alindi' : r.ilerle[0] >= r.ilerle[1] ? 'hazir' : 'kilit';
const hazirVar = (D, s) => !!(D && D.aktif && s.satir && s.satir(D).some(r => durumu(D, r) === 'hazir'));

const css = document.createElement('style');
css.textContent = `
.ek{ display:flex; flex-direction:column; gap:18px; }
.ek svg{ width:14px; height:14px; fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round; }
.ek-sek{ display:flex; gap:8px; margin:0 -16px; padding:0 16px 2px; overflow-x:auto; scrollbar-width:none; scroll-snap-type:x proximity; }
.ek-sek::-webkit-scrollbar{ display:none; }
.ek-sek button{ position:relative; flex:none; display:flex; align-items:center; gap:8px; height:40px; padding:0 14px 0 4px; border-radius:999px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.12)); background:transparent; color:var(--yazi-2); font:inherit; font-size:13px; font-weight:600; cursor:pointer; scroll-snap-align:start; transition:border-color .15s, color .15s; }
.ek-sek button i{ width:30px; height:30px; border-radius:50%; background:var(--gece-2,#141a2e) center 18%/cover no-repeat; flex:none; }
.ek-sek button.on{ border-color:var(--altin-1,#C9A43A); color:var(--yazi-1); }
.ek-sek button u{ position:absolute; top:5px; right:6px; width:7px; height:7px; border-radius:50%; background:var(--altin-1,#C9A43A); text-decoration:none; }
.ek-ban{ position:relative; overflow:hidden; aspect-ratio:2.1/1; border-radius:14px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); background:var(--gece-1,#0e1324); }
.ek-ic{ display:flex; flex-direction:column; gap:14px; }
.ek-ban img{ position:absolute; top:-8%; right:-6%; width:64%; height:116%; object-fit:cover; object-position:center 14%; opacity:0; transition:opacity .3s ease; }
.ek-ban img.on{ opacity:1; }
.ek-ban::after{ content:""; position:absolute; inset:0; background:linear-gradient(90deg,var(--gece-1,#0e1324) 42%,color-mix(in srgb,var(--gece-1,#0e1324) 55%,transparent) 60%,transparent 82%); }
.ek-ban div{ position:absolute; z-index:1; left:18px; top:16px; bottom:16px; width:58%; display:flex; flex-direction:column; }
.ek-ban small{ font-size:10px; letter-spacing:.2em; text-transform:uppercase; color:var(--altin-1,#C9A43A); }
.ek-ban h3{ margin:6px 0 0; font-family:var(--serif,'Cormorant Garamond',serif); font-size:26px; line-height:1.05; font-weight:600; }
.ek-ban p{ margin:auto 0 0; font-size:12px; color:var(--yazi-2); font-variant-numeric:tabular-nums; }
.ek-alt{ margin:0; font-size:13px; line-height:1.5; color:var(--yazi-2); }
.ek-ls{ border-top:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); }
.ek-s{ display:grid; grid-template-columns:1fr auto; gap:8px 12px; align-items:center; padding:13px 2px; border-bottom:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); }
.ek-s p{ margin:0; font-size:14px; line-height:1.3; }
.ek-s p small{ display:flex; align-items:center; gap:4px; margin-top:4px; font-size:12px; color:var(--altin-1,#C9A43A); font-variant-numeric:tabular-nums; }
.ek-s p small svg{ width:13px; height:13px; }
.ek-s p small em{ margin-left:6px; font-style:normal; color:var(--yazi-2); }
.ek-s .bar{ grid-column:1 / -1; height:3px; border-radius:2px; background:rgba(255,255,255,.08); overflow:hidden; }
.ek-s .bar::after{ content:""; display:block; height:100%; width:var(--o,0%); background:var(--yazi-2); transition:width .4s ease; }
.ek-s.hazir .bar::after{ background:var(--altin-1,#C9A43A); }
.ek-s.alindi{ opacity:.55; }
.ek-s.alindi .bar{ display:none; }
.ek-b{ min-width:72px; height:34px; padding:0 14px; border-radius:999px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.14)); background:transparent; color:var(--yazi-1); font:inherit; font-size:13px; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; gap:5px; }
.ek-b.al{ border-color:transparent; background:var(--altin-1,#C9A43A); color:#16130a; }
.ek-b[disabled]{ cursor:default; color:var(--yazi-2); }
.ek-b.tk{ border-color:transparent; color:var(--altin-1,#C9A43A); }
.ek-msg{ min-height:18px; margin:-10px 0 -4px; font-size:13px; color:var(--yazi-2); }
.ek-msg:empty{ display:none; }
.ek-bos{ font-size:14px; color:var(--yazi-2); }
.ek-dis{ height:44px; border-radius:10px; border:0; background:var(--altin-1,#C9A43A); color:#16130a; font:inherit; font-size:15px; font-weight:700; cursor:pointer; }
@media (prefers-reduced-motion:reduce){ .ek-ban img,.ek-s .bar::after{ transition:none; } }
`;
document.head.appendChild(css);

let D = null, acik = null, secili = 'uzunyol';
const resimler = {};
const resim = k => resimler[k] || (resimler[k] = window.__kartResim ? Promise.resolve(window.__kartResim({ id: k })).catch(() => null) : Promise.resolve(null));

async function getir() {
  const { data, error } = await supabase.rpc('etkm_durum');
  if (error) throw error;
  D = data; D.alinan = D.alinan || [];
  rozet(); return D;
}
function kalan() {
  const ms = Math.max(0, new Date(D.bitis) - Date.now()), g = Math.floor(ms / 864e5), s = Math.floor(ms / 36e5) % 24;
  return T('# gün # saat kaldı').replace('#', g).replace('#', s);
}
function rozet() { window.__lefEtkBekliyor = !!D && SAYFA.some(s => hazirVar(D, s)); }

function sekmeler() {
  const k = acik.kap.querySelector('.ek-sek');
  if (!k.childElementCount) {
    SAYFA.forEach(s => {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.s = s.id; b.setAttribute('role', 'tab');
      b.innerHTML = '<i aria-hidden="true"></i><span></span>'; b.querySelector('span').textContent = T(s.ad);
      resim(s.kart).then(u => { if (u) b.querySelector('i').style.backgroundImage = 'url("' + u + '")'; });
      b.addEventListener('click', () => {
        if (s.dis) { ses('tik'); acik.ekran.kapat(); setTimeout(() => { try { s.dis(); } catch (_) {} }, 80); return; }
        if (secili === s.id) return; secili = s.id; ses('sekme'); ciz();
      });
      k.appendChild(b);
    });
  }
  k.querySelectorAll('button').forEach(b => {
    const s = SAYFA.find(x => x.id === b.dataset.s), on = s.id === secili;
    b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on));
    const n = s.dis ? s.nokta() : hazirVar(D, s), u = b.querySelector('u');
    if (n && !u) b.insertAdjacentHTML('beforeend', '<u aria-hidden="true"></u>'); else if (!n && u) u.remove();
  });
}

function ciz() {
  if (!acik || !D) return;
  sekmeler();
  const s = SAYFA.find(x => x.id === secili), ic = acik.kap.querySelector('.ek-ic');
  ic.innerHTML = `<div class="ek-ban"><img alt=""><div><small>${T('Etkinlik')}</small><h3></h3><p></p></div></div><p class="ek-alt"></p><p class="ek-msg" role="status"></p><div class="ek-ls"></div>`;
  ic.querySelector('h3').textContent = T(s.ad);
  ic.querySelector('.ek-ban p').textContent = s.gunluk ? T('Bugün') + ' · ' + kalan() : kalan();
  ic.querySelector('.ek-alt').textContent = T(s.alt);
  const im = ic.querySelector('.ek-ban img');
  resim(s.kart).then(u => { if (u && im.isConnected) { im.onload = () => im.classList.add('on'); im.src = u; } });
  const ls = ic.querySelector('.ek-ls');
  if (!D.aktif) { ls.innerHTML = `<p class="ek-bos" style="padding-top:14px">${T('Etkinlik sona erdi.')}</p>`; return; }
  s.satir(D).forEach(r => {
    const d = durumu(D, r), el = document.createElement('div');
    el.className = 'ek-s ' + d; el.style.setProperty('--o', Math.round(r.ilerle[0] / r.ilerle[1] * 100) + '%');
    el.innerHTML = `<p></p><span class="sag"></span><i class="bar" aria-hidden="true"></i>`;
    const p = el.querySelector('p'); p.textContent = r.ad;
    p.insertAdjacentHTML('beforeend', `<small>${ikon('para')}+${r.p} ${T('puan')}<em>${sayi(r.ilerle[0])}/${sayi(r.ilerle[1])}</em></small>`);
    const sag = el.querySelector('.sag'), b = document.createElement('button'); b.type = 'button'; b.className = 'ek-b';
    if (d === 'alindi') { b.className += ' tk'; b.disabled = true; b.innerHTML = TIK + T('Alındı'); }
    else if (d === 'hazir') { b.className += ' al'; b.textContent = T('Al'); b.addEventListener('click', () => al(r, b)); }
    else if (r.git) { b.textContent = T('Git'); b.addEventListener('click', () => { ses('tik'); acik.ekran.kapat(); setTimeout(() => { try { r.git(); } catch (_) {} }, 80); }); }
    else { b.disabled = true; b.innerHTML = KILIT; b.setAttribute('aria-label', T('Kilitli')); }
    sag.appendChild(b); ls.appendChild(el);
  });
}

const HATA = { zaten: 'Bu ödülü zaten aldın.', kosul: 'Koşul henüz tamamlanmadı.', bitti: 'Etkinlik sona erdi.' };
async function al(r, b) {
  b.disabled = true; b.textContent = '…';
  const msg = () => acik && acik.kap.querySelector('.ek-msg');
  const { data, error } = await supabase.rpc('etkm_al', { p_anahtar: r.k });
  if (error || !data || !data.ok) {
    ses('hata');
    try { await getir(); } catch (_) {}
    ciz(); const m = msg(); if (m) m.textContent = T(HATA[data && data.hata] || 'Bir sorun oldu. Tekrar dene.');
    return;
  }
  D.alinan.push(r.k); ses('odul'); rozet(); ciz();
  const m = msg(); if (m) m.textContent = '+' + sayi(data.puan) + ' ' + T('puan');
  try { window.__lefWallet && window.__lefWallet.refresh(); } catch (_) {}
}

// eski sürümde tarayıcıda alınmış ödüller: bir kez sunucuya "alındı" diye bildir (puan vermez)
async function esle() {
  let S = null; try { S = JSON.parse(localStorage.getItem('lefEtkM')); } catch (_) {}
  if (!S || localStorage.getItem('lefEtkM_tasindi')) return;
  const L = [].concat((S.g7 || []).map(i => 'g7-' + i), (S.g8 || []).map(i => 'g8-' + i), (S.donus || []).map(i => 'kademe-' + i), (S.vitrin || []).map(i => 'vitrin-' + i))
    .filter(k => /^(g7-[0-6]|g8-[0-7]|kademe-[0-4]|vitrin-[01])$/.test(k));
  if (L.length) { const { error } = await supabase.rpc('etkm_eski', { p_anahtarlar: L.slice(0, 30) }); if (error) return; }
  try { localStorage.setItem('lefEtkM_tasindi', '1'); } catch (_) {}
}

export async function open(s) {
  if (acik) return;
  if (s && SAYFA.some(x => x.id === s && !x.dis)) secili = s;
  else if (s === 'donusum') secili = 'kademe';
  const kap = document.createElement('div'); kap.className = 'ek';
  kap.innerHTML = `<div class="ek-sek" role="tablist" aria-label="${T('Etkinlikler')}"></div><div class="ek-ic"><p class="ek-bos">${T('Yükleniyor…')}</p></div>`;
  const ekran = ekranAc({ baslik: 'Etkinlikler', icerik: kap, kapaninca: () => { acik = null; } });
  acik = { kap, ekran }; ses('ac');
  const ss = await supabase.auth.getSession().catch(() => null);
  if (!(ss && ss.data && ss.data.session)) { kap.querySelector('.ek-ic').innerHTML = `<p class="ek-bos">${T('Etkinlikler için giriş yapmalısın.')}</p>`; return; }
  try { await esle(); await getir(); } catch (_) { kap.querySelector('.ek-ic').innerHTML = `<p class="ek-bos">${T('Şu an yüklenemedi.')}</p>`; return; }
  ciz();
  const on = kap.querySelector('.ek-sek .on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
}
function close() { if (acik) acik.ekran.kapat(); }
window.__lefEtkMerkez = { open, close, durum: () => D };

// menü noktası
supabase.auth.getSession().then(r => { if (r && r.data && r.data.session) esle().then(getir).catch(() => {}); }).catch(() => {});
window.addEventListener('lef-gunluk', () => { getir().catch(() => {}); });
window.addEventListener('lef-gorev', () => { setTimeout(() => getir().catch(() => {}), 1500); });

// Keşfet kutusu
const BITIS = new Date('2027-01-15T04:00:00+03:00');
function kutu() {
  const g = document.querySelector('#v-kesfet .x-grid'); if (!g || g.querySelector('[data-f="etk-merkez"]')) return;
  const b = document.createElement('button'); b.className = 'x-tile-hub'; b.dataset.f = 'etk-merkez';
  b.innerHTML = '<b>✧</b><span></span><small></small>';
  b.querySelector('span').textContent = T('Etkinlik Merkezi');
  b.querySelector('small').textContent = T('Giriş ödülleri, şölen görevleri, takım ödülleri ve daha fazlası');
  b.addEventListener('click', ev => { ev.stopPropagation(); open(); }, true);
  g.prepend(b);
}
const ex = document.getElementById('v-kesfet');
if (ex && Date.now() < BITIS) { kutu(); new MutationObserver(kutu).observe(ex, { childList: true, subtree: true }); }

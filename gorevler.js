/* ============================================================
   GÖREVLER: günlük / haftalık / meydan okuma / sınırlı görevler ekranı
   - Solda görev türleri, ortada görev satırları (Git / Al / Devam ediyor / Alındı),
     altta günlük aktiflik çubuğu ve 5 sandık (20-40-60-80-100).
   - Görev ilerlemesi extras.js'teki window.__lefGorev'den okunur; ödüller "Al" ile verilir.
   - Keşfet'teki "Görevler" kutusundan, Ana Sayfa'daki görev kartından ve
     Eğitim Salonu'ndan açılır. window.__lefGorevler.open() ile de açılır.
   - config.js bu dosyayı kendisi yükler.
   ============================================================ */
const ses = n => { try { if (window.__lefSes) window.__lefSes.play(n); } catch (_) {} };
const G = () => window.__lefGorev;
const bekle = (sec, fn, n = 40) => { const e = document.querySelector(sec); if (e) return fn(e); if (n) setTimeout(() => bekle(sec, fn, n - 1), 120); };
const kesfet = f => () => { location.hash = 'kesfet'; setTimeout(() => bekle('#v-kesfet [data-f="' + f + '"]', b => b.click()), 250); };

// Durum alanları (extras.js'teki S içinde): d.k tamamlanan günlükler, d.a alınan günlük ödüller, d.c açılan sandıklar,
// w.n haftalık sayaçlar, w.a alınan haftalık ödüller, ch alınan tek seferlik ödüller, ev etkinlik işaretleri
function durum() {
  const g = G(), S = g.S();
  if (S.d.t !== g.day()) S.d = { t: g.day(), k: {}, a: {}, c: {} };
  S.d.a = S.d.a || {}; S.d.c = S.d.c || {};
  if (!S.w || S.w.t !== g.hafta()) S.w = { t: g.hafta(), n: {}, a: {} };
  S.w.a = S.w.a || {}; S.ch = S.ch || {}; S.ev = S.ev || {};
  return S;
}

const TUR = [
  { k: 'gun', ad: 'Günlük görevler', alt: 'her gün yenilenir' },
  { k: 'hafta', ad: 'Haftalık görevler', alt: 'her pazartesi yenilenir' },
  { k: 'meydan', ad: 'Meydan okuma', alt: 'tek seferlik' },
  { k: 'sinirli', ad: 'Sınırlı görevler', alt: 'Aralık etkinliği' }
];
// her görev: ad, açıklama, hedef, ilerleme(S), ödül, git(), alındı mı / al anahtarı
const GOREV = {
  gun: [
    { id: 'checkin', ad: 'Sadık nöbetçi', ac: 'Siteye 1 kez giriş yap', h: 1, n: S => S.d.k.checkin ? 1 : 0, p: 10 },
    { id: 'spin', ad: 'Şansını dene', ac: 'Günlük çarkı 1 kez çevir', h: 1, n: S => S.d.k.spin ? 1 : 0, p: 10, git: kesfet('wheel') },
    { id: 'quiz', ad: 'Bilgi yarışı', ac: 'Sınava 1 kez gir', h: 1, n: S => S.d.k.quiz ? 1 : 0, p: 10, git: kesfet('quiz') },
    { id: 'game', ad: 'Mola zamanı', ac: 'Bir mini oyun oyna', h: 1, n: S => S.d.k.game ? 1 : 0, p: 10, git: kesfet('xo') },
    { id: 'mesaj', ad: 'Sohbet zamanı', ac: 'Bir arkadaşına mesaj gönder', h: 1, n: S => S.d.k.mesaj ? 1 : 0, p: 10, git: () => window.__lefChat && window.__lefChat.open() }
  ],
  hafta: [
    { id: 'giris5', ad: 'Düzenli öğrenci', ac: 'Bu hafta 5 farklı gün giriş yap', h: 5, n: S => S.w.n.checkin || 0, p: 40 },
    { id: 'quiz3', ad: 'Sınav haftası', ac: 'Bu hafta 3 sınava gir', h: 3, n: S => S.w.n.quiz || 0, p: 40, git: kesfet('quiz') },
    { id: 'game5', ad: 'Oyun ustası', ac: 'Bu hafta 5 mini oyun bitir', h: 5, n: S => S.w.n.game || 0, p: 40, git: kesfet('xo') },
    { id: 'spin5', ad: 'Çark tutkunu', ac: 'Bu hafta çarkı 5 kez çevir', h: 5, n: S => S.w.n.spin || 0, p: 40, git: kesfet('wheel') }
  ],
  meydan: [
    { id: 'seri7', ad: 'Bir hafta durmadan', ac: '7 günlük giriş serisine ulaş', h: 7, n: S => S.streak || 0, p: 60 },
    { id: 'refleks', ad: 'Yıldırım refleksi', ac: 'Refleks oyununda 300 ms altı yap', h: 1, n: S => S.best && S.best < 300 ? 1 : 0, p: 60, git: kesfet('rx') },
    { id: 'mesaj50', ad: 'Sohbet ustası', ac: 'Toplam 50 mesaj gönder', h: 50, n: S => S.mesajTop || 0, p: 60, git: () => window.__lefChat && window.__lefChat.open() },
    { id: 'seri30', ad: 'Sarsılmaz sadakat', ac: '30 günlük giriş serisine ulaş', h: 30, n: S => S.streak || 0, p: 200 }
  ],
  sinirli: [
    { id: 'ev-egitim', ad: 'Salona ilk adım', ac: 'Eğitim Salonu\'nu ziyaret et', h: 1, n: S => S.ev.egitim ? 1 : 0, p: 40, git: () => window.__lefEgitim && window.__lefEgitim.open() },
    { id: 'ev-hikaye', ad: 'Kış masalları', ac: 'Hikâyeler bölümünü aç', h: 1, n: S => S.ev.hikaye ? 1 : 0, p: 40, git: () => { location.hash = 'manga'; } },
    { id: 'ev-magaza', ad: 'Vitrin turu', ac: 'Mağazaya göz at', h: 1, n: S => S.ev.magaza ? 1 : 0, p: 40, git: () => { location.hash = 'magaza'; } }
  ]
};
const SANDIK = [[20, 10], [40, 10], [60, 20], [80, 20], [100, 40]];
const alindi = (S, tur, g) => tur === 'gun' ? !!S.d.a[g.id] : tur === 'hafta' ? !!S.w.a[g.id] : !!S.ch[g.id];
const isaretle = (S, tur, g) => { if (tur === 'gun') S.d.a[g.id] = 1; else if (tur === 'hafta') S.w.a[g.id] = 1; else S.ch[g.id] = 1; };
const aktiflik = S => Object.keys(S.d.k || {}).filter(k => G().TASKS[k]).length * 20;

// etkinlik işaretleri
function ev(k) { const g = G(); if (!g) return; const S = durum(); if (S.ev[k]) return; S.ev[k] = 1; g.save(); if (acik) ciz(); }
window.addEventListener('lef-egitim', () => ev('egitim'));
const hashBak = () => { const h = location.hash.slice(1); if (h === 'manga') ev('hikaye'); if (h === 'magaza') ev('magaza'); };
window.addEventListener('hashchange', hashBak); setTimeout(hashBak, 1500);

const AMB = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3 29 19 45 24 29 29 24 45 19 29 3 24 19 19Z" fill="currentColor"/><path d="M24 12 26.5 21.5 36 24 26.5 26.5 24 36 21.5 26.5 12 24 21.5 21.5Z" fill="#e8e5de"/><circle cx="24" cy="24" r="3" fill="currentColor"/></svg>';
// aktiflik simgesi (alev içinde elmas), hediye, saat, ok, indir
const AKT = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3c2 6 9 9 9 18a9 9 0 0 1-18 0c0-5 3-7 4-11 1 3 2 4 3 4 0-4 0-7 2-11z" fill="#C59A4C"/><path d="M20 17l4.5 5-4.5 5-4.5-5z" fill="#F4E7C6"/><path d="M20 19.6l2.2 2.4-2.2 2.4-2.2-2.4z" fill="#C59A4C"/></svg>';
const HED = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="10" rx="1" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M3 7h18v3H3zM12 7v13" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 7c-1.5-3.5-5-3.5-5-1.5S10 7 12 7c2 0 5 0 5-1.5S13.5 3.5 12 7z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
const SAAT = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 5.8V10l2.8 1.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
const OK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h11M10 5.5 14.5 10 10 14.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 6l3 4-3 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const IN = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v8M6.5 9 10 12.5 13.5 9M5.5 15.5h9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const KAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
const TIK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 10.5 3.2 3 6.8-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const TIC = { gun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 3.5v4M12 16.5v4M3.5 12h4M16.5 12h4" stroke="currentColor" stroke-width="1.6"/><path d="M12 9l3 3-3 3-3-3z" fill="currentColor"/></svg>',
  hafta: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4 10h16M9 3v4M15 3v4" stroke="currentColor" stroke-width="1.6"/></svg>',
  meydan: '<svg viewBox="0 0 24 24"><path d="M5 4l7 4 7-4v9c0 4-3.5 6.5-7 7.5C8.5 19.5 5 17 5 13z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 8v12" stroke="currentColor" stroke-width="1.4"/></svg>',
  sinirli: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.6"/><ellipse cx="12" cy="12" rx="12" ry="3.2" fill="none" stroke="currentColor" stroke-width="1.4" transform="rotate(-20 12 12)"/></svg>' };

const css = document.createElement('style');
css.textContent = `
.gv{ position:fixed; inset:0; z-index:73; display:flex; flex-direction:column; color:var(--yazi-1); overflow:hidden; font-family:Inter,system-ui,sans-serif; animation:gvIn .22s ease both;
  background:rgba(38,40,48,.82); -webkit-backdrop-filter:blur(18px) saturate(.8); backdrop-filter:blur(18px) saturate(.8); }
@keyframes gvIn{ from{ opacity:0; } }
.gv [hidden]{ display:none !important; }
.gv-hd{ display:flex; align-items:center; justify-content:space-between; padding:calc(12px + env(safe-area-inset-top,0px)) 16px 10px; }
.gv-tl{ display:flex; align-items:center; gap:10px; }
.gv-tl > span:first-child{ width:34px; height:34px; color:var(--altin-1); } .gv-tl > span:first-child svg{ width:100%; height:100%; }
.gv-tl small{ display:block; font-size:12px; color:var(--yazi-1); line-height:1.15; } .gv-tl b{ display:block; font-size:17px; font-weight:600; line-height:1.25; }
.gv-x{ width:34px; height:34px; display:grid; place-items:center; border:0; background:transparent; color:var(--yazi-1); cursor:pointer; padding:0; }
.gv-x svg{ width:100%; height:100%; }
.gv-pn{ position:relative; flex:1; min-height:0; display:flex; flex-direction:column; width:min(1100px,calc(100% - 20px)); margin:0 auto calc(12px + env(safe-area-inset-bottom,0px));
  background:var(--gece-2); border:1.5px solid color-mix(in srgb,var(--fildisi-1) 22%,transparent); border-radius:6px 22px 6px 6px; padding:0 8px 8px; }
.gv-tabs{ display:flex; gap:4px; padding:8px 0 0; }
.gv-t{ position:relative; flex:none; width:68px; height:44px; display:grid; place-items:center; border:0; border-radius:4px 4px 0 0; background:var(--gece-3); color:var(--yazi-2); cursor:pointer; padding:0; }
.gv-t svg{ width:26px; height:26px; }
.gv-t[aria-selected="true"]{ background:#e8e5de; color:var(--murekkep-1); }
.gv-t .rd{ position:absolute; right:8px; top:5px; width:14px; height:14px; border-radius:50%; background:#E5483C; color:var(--yazi-1); font-size:10px; font-weight:800; line-height:14px; text-align:center; }
.gv-in{ position:relative; flex:1; min-height:0; display:flex; flex-direction:column; background:#e8e5de; color:var(--murekkep-1); border-radius:0 14px 4px 4px; padding:12px 12px 10px; overflow:hidden; }
.gv-ttl2{ font-size:13px; font-weight:700; color:var(--murekkep-1); letter-spacing:.04em; margin:0 0 8px 2px; }
/* kilometre taşları */
.gv-mil{ display:flex; align-items:center; gap:10px; margin-bottom:12px; }
.gv-med{ flex:none; position:relative; width:64px; height:64px; border-radius:50%; background:var(--fildisi-1); box-shadow:0 0 0 2px var(--fildisi-1),0 0 0 4px #c9bf9f; display:grid; place-items:center; }
.gv-med svg{ width:34px; height:34px; margin-top:-8px; }
.gv-med b{ position:absolute; bottom:5px; left:0; right:0; text-align:center; font-size:14px; font-weight:800; color:var(--murekkep-1); font-variant-numeric:tabular-nums; }
.gv-yol{ position:relative; flex:1; height:56px; }
.gv-ray{ position:absolute; left:0; right:14px; top:20px; height:3px; background:#cfcabd; border-radius:2px; }
.gv-ray i{ display:block; height:100%; width:0; background:var(--altin-2); border-radius:2px; transition:width .35s; }
.gv-s{ position:absolute; top:4px; transform:translateX(-50%); display:flex; flex-direction:column; align-items:center; gap:3px; padding:0; border:0; background:none; font:inherit; color:var(--murekkep-1); cursor:default; }
.gv-s i{ width:34px; height:34px; border-radius:50%; display:grid; place-items:center; background:#d8d3c6; color:var(--murekkep-2); box-shadow:0 0 0 2px var(--fildisi-1); }
.gv-s i svg{ width:19px; height:19px; }
.gv-s span{ font-size:12px; font-weight:700; font-variant-numeric:tabular-nums; }
.gv-s.hazir{ cursor:pointer; } .gv-s.hazir i{ background:var(--altin-1); color:var(--murekkep-1); box-shadow:0 0 0 2px var(--fildisi-1),0 0 12px color-mix(in srgb,var(--altin-1) 90%,transparent); animation:gvSn 1.2s ease-in-out infinite; }
@keyframes gvSn{ 50%{ transform:translateY(-2px); } }
.gv-s.acik i{ background:#b9b2a1; color:var(--yazi-1); }
/* kartlar */
.gv-list{ flex:1; min-height:0; display:flex; gap:10px; overflow-x:auto; overflow-y:hidden; padding:2px 2px 6px; scroll-snap-type:x proximity; scrollbar-width:none; }
.gv-list::-webkit-scrollbar{ display:none; }
.gv-c{ position:relative; flex:none; width:168px; display:flex; flex-direction:column; scroll-snap-align:start; animation:gvR .35s cubic-bezier(.2,.9,.25,1) var(--d) both; }
@keyframes gvR{ from{ opacity:0; transform:translateY(10px); } }
.gv-pr{ align-self:flex-start; padding:3px 9px; background:var(--altin-1); color:#4a3f28; font-size:12px; font-weight:700; letter-spacing:.02em; font-variant-numeric:tabular-nums; }
.gv-bd{ position:relative; flex:1; display:flex; flex-direction:column; background:var(--fildisi-1); padding:12px 12px 10px; overflow:hidden; }
.gv-bd::before{ content:""; position:absolute; inset:5px; border:1px dashed #d9cfb8; pointer-events:none; }
.gv-bd::after{ content:""; position:absolute; left:50%; top:46%; width:92px; height:92px; transform:translate(-50%,-50%); opacity:.06; pointer-events:none;
  background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Cpath d='M24 3 29 19 45 24 29 29 24 45 19 29 3 24 19 19Z' fill='black'/%3E%3C/svg%3E") center/contain no-repeat; }
.gv-bd b{ position:relative; font-size:15px; font-weight:600; line-height:1.35; color:var(--murekkep-1); }
.gv-bd p{ position:relative; margin:4px 0 0; font-size:12.5px; line-height:1.35; color:var(--murekkep-2); }
.gv-od{ position:relative; margin-top:auto; padding-top:10px; display:flex; align-items:center; justify-content:center; gap:6px; }
.gv-od svg{ width:28px; height:28px; }
.gv-od b{ font-size:18px; font-weight:700; } .gv-od small{ display:block; font-size:11px; color:var(--murekkep-2); line-height:1; }
.gv-od .pt{ width:16px; height:16px; transform:rotate(45deg); background:linear-gradient(135deg,var(--altin-1),var(--altin-2)); margin-right:4px; }
.gv-ft{ background:var(--gece-3); padding:10px 10px; display:grid; place-items:center; }
.gv-b{ display:inline-flex; align-items:center; justify-content:center; gap:7px; width:100%; height:34px; border-radius:17px; border:0; font:inherit; font-size:15px; font-weight:700; cursor:pointer; padding:0 12px 0 4px; }
.gv-b .c{ width:26px; height:26px; border-radius:50%; display:grid; place-items:center; } .gv-b .c svg{ width:16px; height:16px; }
.gv-b.al{ background:var(--altin-1); color:var(--murekkep-1); } .gv-b.al .c{ background:var(--gece-3); color:var(--altin-1); }
.gv-b.git{ background:var(--fildisi-1); color:var(--murekkep-1); } .gv-b.git .c{ background:var(--gece-3); color:var(--yazi-1); }
.gv-b.dv{ background:transparent; color:#bdb6a6; box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--fildisi-1) 18%,transparent); cursor:default; padding:0 12px; }
.gv-b.ok{ background:transparent; color:#bdb6a6; cursor:default; padding:0 12px; } .gv-b.ok .c{ background:transparent; color:var(--altin-2); }
.gv-c.bitti .gv-bd,.gv-c.bitti .gv-pr{ opacity:.6; }
.gv-etk .gv-bd{ background:var(--fildisi-1); } .gv-etk .gv-od svg{ color:#5c7fb4; }
.gv-yen{ display:flex; align-items:center; justify-content:flex-end; gap:6px; margin-top:6px; font-size:13px; color:var(--murekkep-1); font-variant-numeric:tabular-nums; }
.gv-yen svg{ width:16px; height:16px; }
.gv-b:focus-visible,.gv-s:focus-visible,.gv-x:focus-visible,.gv-t:focus-visible{ outline:2px solid var(--altin-2); outline-offset:2px; }
.gv-tost{ position:absolute; z-index:4; left:50%; top:30%; transform:translateX(-50%); padding:10px 22px; background:var(--gece-3); color:var(--yazi-1); font-weight:600; border-radius:999px; animation:gvTo 1.6s ease both; pointer-events:none; }
@keyframes gvTo{ 0%{ opacity:0; } 15%,80%{ opacity:1; } 100%{ opacity:0; } }
@media (max-width:760px){
  .gv-list{ display:grid; grid-template-columns:1fr 1fr; overflow-x:hidden; overflow-y:auto; align-content:start; gap:10px; }
  .gv-c{ width:auto; min-height:236px; }
  .gv-t{ width:62px; }
}
@media (prefers-reduced-motion:reduce){ .gv,.gv-c,.gv-s.hazir i,.gv-tost{ animation:none; } }
`;
document.head.appendChild(css);

let acik = null, sekme = 'gun', saatT = 0;
// ödül alma animasyonu (odul.js); yüklenmemişse kısa bildirim
function odul(o) { o.yildiz = o.puan >= 20 ? 5 : o.puan >= 10 ? 4 : 3; if (window.__lefOdul && window.__lefOdul.show) window.__lefOdul.show(o); else { ses('yildiz4'); tost(o.alt); } }
function tost(t) { if (!acik) return; const e = document.createElement('div'); e.className = 'gv-tost'; e.textContent = t; acik.appendChild(e); setTimeout(() => e.remove(), 1700); }
const AD = { gun: 'Günlük eğitim', hafta: 'Haftalık görevler', meydan: 'Meydan okuma', sinirli: 'Sınırlı görevler' };
function kalanSaat() {
  const now = new Date(); let hedef;
  if (sekme === 'gun') { hedef = new Date(now); hedef.setUTCHours(24, 0, 0, 0); }
  else if (sekme === 'hafta') { hedef = new Date(now); hedef.setHours(0, 0, 0, 0); hedef.setDate(hedef.getDate() + (7 - (hedef.getDay() + 6) % 7)); }
  else return '';
  const m = Math.max(0, Math.round((hedef - now) / 6e4)), g = Math.floor(m / 1440), sa = Math.floor(m % 1440 / 60), dk = m % 60;
  return 'Yenilenme: ' + (g ? g + 'g ' : '') + sa + 'sa ' + dk + 'dk';
}
function hazirVar(S, tur) { return GOREV[tur].some(g => Math.min(g.n(S), g.h) >= g.h && !alindi(S, tur, g)); }

function ciz() {
  if (!acik || !G()) return;
  const S = durum(), list = acik.querySelector('.gv-list');
  acik.querySelectorAll('.gv-t').forEach(t => {
    t.setAttribute('aria-selected', String(t.dataset.k === sekme));
    let rd = t.querySelector('.rd'); const v = hazirVar(S, t.dataset.k);
    if (v && !rd) { rd = document.createElement('span'); rd.className = 'rd'; rd.textContent = '!'; t.appendChild(rd); } else if (!v && rd) rd.remove();
  });
  acik.querySelector('.gv-tl b').textContent = AD[sekme];
  const rows = GOREV[sekme].map(g => { const n = Math.min(g.n(S), g.h), bitti = n >= g.h, al = alindi(S, sekme, g); return { g, n, bitti, al, s: al ? 2 : bitti ? 0 : 1 }; })
    .sort((a, b) => a.s - b.s);
  list.replaceChildren();
  if (sekme === 'sinirli' && window.__lefEtkinlik) {
    const c = document.createElement('div'); c.className = 'gv-c gv-etk'; c.style.setProperty('--d', '0s');
    c.innerHTML = '<span class="gv-pr">Etkinlik</span><div class="gv-bd"><b>Kış Masalları</b><p>3 görevi bitir, Nefertari kartını al</p><div class="gv-od">' + KAR + '</div></div><div class="gv-ft"><button type="button" class="gv-b git"><span class="c">' + OK + '</span>Aç</button></div>';
    c.querySelector('.gv-b').addEventListener('click', () => { kapat(); window.__lefEtkinlik.open(); });
    list.appendChild(c);
  }
  rows.forEach(({ g, n, bitti, al }, i) => {
    const c = document.createElement('div'); c.className = 'gv-c' + (al ? ' bitti' : ''); c.style.setProperty('--d', (i * .04) + 's');
    const btn = al ? '<button type="button" class="gv-b ok" disabled><span class="c">' + TIK + '</span>Alındı</button>'
      : bitti ? '<button type="button" class="gv-b al"><span class="c">' + IN + '</span>Al</button>'
      : g.git ? '<button type="button" class="gv-b git"><span class="c">' + OK + '</span>Git</button>' : '<button type="button" class="gv-b dv" disabled>Devam ediyor</button>';
    const od = sekme === 'gun' ? AKT + '<span><b>+20</b><small>Aktivite</small></span>' : '<span class="pt"></span><span><b>+' + g.p + '</b><small>Puan</small></span>';
    c.innerHTML = `<span class="gv-pr">İlerleme&nbsp;&nbsp;${n}/${g.h}</span><div class="gv-bd"><b></b><p></p><div class="gv-od">${od}</div></div><div class="gv-ft">${btn}</div>`;
    c.querySelector('b').textContent = g.ac; c.querySelector('p').textContent = g.ad;
    const b = c.querySelector('.gv-b');
    if (b.classList.contains('al')) b.addEventListener('click', () => { const S2 = durum(); if (alindi(S2, sekme, g)) return; isaretle(S2, sekme, g); G().save(); G().give(g.p, g.ad); ciz(); odul({ ad: g.ad, alt: '+' + g.p + ' puan', puan: g.p }); });
    if (b.classList.contains('git')) b.addEventListener('click', () => { ses('tik'); kapat(); setTimeout(g.git, 60); });
    list.appendChild(c);
  });
  // aktiflik (sadece günlükte)
  const mil = acik.querySelector('.gv-mil'); mil.hidden = sekme !== 'gun';
  const ak = aktiflik(S); acik.querySelector('.gv-med b').textContent = ak;
  const yol = acik.querySelector('.gv-yol'); yol.querySelectorAll('.gv-s').forEach(x => x.remove());
  const max = SANDIK[SANDIK.length - 1][0];
  yol.querySelector('.gv-ray i').style.width = Math.min(100, ak / max * 100) + '%';
  SANDIK.forEach(([esik, od]) => {
    const s = document.createElement('button'); s.type = 'button'; const acildi = !!S.d.c[esik], hazir = ak >= esik && !acildi;
    s.className = 'gv-s' + (acildi ? ' acik' : hazir ? ' hazir' : ''); s.style.left = 'calc((100% - 14px) * ' + (esik / max) + ')';
    s.setAttribute('aria-label', esik + ' aktivite hediyesi, ' + od + ' puan' + (acildi ? ', alındı' : hazir ? ', alınabilir' : ''));
    s.innerHTML = `<i>${acildi ? TIK : HED}</i><span>${esik}</span>`;
    if (hazir) s.addEventListener('click', () => { const S2 = durum(); if (S2.d.c[esik]) return; S2.d.c[esik] = 1; G().save(); G().give(od, esik + ' aktivite hediyesi'); ciz(); odul({ ad: esik + ' aktivite hediyesi', alt: '+' + od + ' puan', puan: od }); });
    yol.appendChild(s);
  });
  const yen = acik.querySelector('.gv-yen'), k = kalanSaat(); yen.hidden = !k; yen.querySelector('span').textContent = k;
}

function open(tur) {
  if (acik) return;
  if (!G()) { setTimeout(() => open(tur), 300); return; }
  if (tur) sekme = tur;
  const e = document.createElement('div'); e.className = 'gv'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', 'Görevler');
  e.innerHTML = `<div class="gv-hd"><div class="gv-tl"><span>${AMB.replace('fill="#e8e5de"', 'fill="#2b2b30"')}</span><span><small>Görev rehberi</small><b></b></span></div>
    <button type="button" class="gv-x" aria-label="Kapat"><svg viewBox="0 0 32 32"><path d="M5 5 27 27M27 5 5 27" stroke="currentColor" stroke-width="1.6"/><path d="M16 12.5 19.5 16 16 19.5 12.5 16z" fill="none" stroke="currentColor" stroke-width="1.2"/></svg></button></div>
    <div class="gv-pn"><nav class="gv-tabs" role="tablist" aria-label="Görev türleri">${TUR.map(t => `<button type="button" class="gv-t" role="tab" data-k="${t.k}" aria-label="${t.ad}" title="${t.ad}">${TIC[t.k]}</button>`).join('')}</nav>
    <div class="gv-in"><div class="gv-mil"><div class="gv-med">${AKT}<b>0</b></div><div class="gv-yol"><div class="gv-ray"><i></i></div></div></div>
    <div class="gv-list" role="tabpanel"></div><div class="gv-yen">${SAAT}<span></span></div></div></div>`;
  document.body.appendChild(e); document.body.style.overflow = 'hidden'; acik = e;
  e.querySelector('.gv-tabs').addEventListener('click', ev2 => { const t = ev2.target.closest('.gv-t'); if (!t || t.dataset.k === sekme) return; sekme = t.dataset.k; ses('sekme'); ciz(); });
  e.querySelector('.gv-x').addEventListener('click', kapat);
  addEventListener('keydown', tus); ses('ac'); ciz();
  clearInterval(saatT); saatT = setInterval(() => { if (!acik) return; const y = acik.querySelector('.gv-yen span'); if (y) y.textContent = kalanSaat(); }, 30000);
}
const tus = ev2 => { if (ev2.key === 'Escape') kapat(); };
function kapat() { if (!acik) return; acik.remove(); acik = null; clearInterval(saatT); document.body.style.overflow = ''; removeEventListener('keydown', tus); }
window.addEventListener('lef-gorev', () => { if (acik) ciz(); });
window.__lefGorevler = { open, durum, GOREV, alindi, isaretle, ciz: () => ciz() };

// girişler: Ana Sayfa'daki görev kartı düğmesi ve Keşfet kutusu
document.addEventListener('click', e2 => { if (e2.target.closest('[data-gorev]')) { e2.preventDefault(); open('gun'); } });
function kutu() {
  const g = document.querySelector('#v-kesfet .x-grid'); if (!g || g.querySelector('[data-f="gorevler"]')) return;
  const b = document.createElement('button'); b.className = 'x-tile-hub'; b.dataset.f = 'gorevler';
  b.innerHTML = '<b>✦</b><span>Görevler</span><small>Günlük, haftalık ve etkinlik görevleri</small>';
  b.addEventListener('click', ev2 => { ev2.stopPropagation(); open(); }, true);
  g.prepend(b);
}
const ex = document.getElementById('v-kesfet');
if (ex) { kutu(); new MutationObserver(kutu).observe(ex, { childList: true, subtree: true }); }

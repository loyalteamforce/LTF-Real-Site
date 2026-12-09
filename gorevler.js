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
    { id: 'checkin', ad: 'Sadık nöbetçi', ac: 'Siteye 1 kez giriş yap', h: 1, n: S => S.d.k.checkin ? 1 : 0, p: 5 },
    { id: 'spin', ad: 'Şansını dene', ac: 'Günlük çarkı 1 kez çevir', h: 1, n: S => S.d.k.spin ? 1 : 0, p: 5, git: kesfet('wheel') },
    { id: 'quiz', ad: 'Bilgi yarışı', ac: 'Sınava 1 kez gir', h: 1, n: S => S.d.k.quiz ? 1 : 0, p: 5, git: kesfet('quiz') },
    { id: 'game', ad: 'Mola zamanı', ac: 'Bir mini oyun oyna', h: 1, n: S => S.d.k.game ? 1 : 0, p: 5, git: kesfet('xo') },
    { id: 'mesaj', ad: 'Sohbet zamanı', ac: 'Bir arkadaşına mesaj gönder', h: 1, n: S => S.d.k.mesaj ? 1 : 0, p: 5, git: () => window.__lefChat && window.__lefChat.open() }
  ],
  hafta: [
    { id: 'giris5', ad: 'Düzenli öğrenci', ac: 'Bu hafta 5 farklı gün giriş yap', h: 5, n: S => S.w.n.checkin || 0, p: 15 },
    { id: 'quiz3', ad: 'Sınav haftası', ac: 'Bu hafta 3 sınava gir', h: 3, n: S => S.w.n.quiz || 0, p: 15, git: kesfet('quiz') },
    { id: 'game5', ad: 'Oyun ustası', ac: 'Bu hafta 5 mini oyun bitir', h: 5, n: S => S.w.n.game || 0, p: 15, git: kesfet('xo') },
    { id: 'spin5', ad: 'Çark tutkunu', ac: 'Bu hafta çarkı 5 kez çevir', h: 5, n: S => S.w.n.spin || 0, p: 15, git: kesfet('wheel') }
  ],
  meydan: [
    { id: 'seri7', ad: 'Bir hafta durmadan', ac: '7 günlük giriş serisine ulaş', h: 7, n: S => S.streak || 0, p: 30 },
    { id: 'refleks', ad: 'Yıldırım refleksi', ac: 'Refleks oyununda 300 ms altı yap', h: 1, n: S => S.best && S.best < 300 ? 1 : 0, p: 30, git: kesfet('rx') },
    { id: 'mesaj50', ad: 'Sohbet ustası', ac: 'Toplam 50 mesaj gönder', h: 50, n: S => S.mesajTop || 0, p: 30, git: () => window.__lefChat && window.__lefChat.open() },
    { id: 'seri30', ad: 'Sarsılmaz sadakat', ac: '30 günlük giriş serisine ulaş', h: 30, n: S => S.streak || 0, p: 100 }
  ],
  sinirli: [
    { id: 'ev-egitim', ad: 'Salona ilk adım', ac: 'Eğitim Salonu\'nu ziyaret et', h: 1, n: S => S.ev.egitim ? 1 : 0, p: 20, git: () => window.__lefEgitim && window.__lefEgitim.open() },
    { id: 'ev-hikaye', ad: 'Kış masalları', ac: 'Hikâyeler bölümünü aç', h: 1, n: S => S.ev.hikaye ? 1 : 0, p: 20, git: () => { location.hash = 'manga'; } },
    { id: 'ev-magaza', ad: 'Vitrin turu', ac: 'Mağazaya göz at', h: 1, n: S => S.ev.magaza ? 1 : 0, p: 20, git: () => { location.hash = 'magaza'; } }
  ]
};
const SANDIK = [[20, 5], [40, 5], [60, 10], [80, 10], [100, 20]];
const alindi = (S, tur, g) => tur === 'gun' ? !!S.d.a[g.id] : tur === 'hafta' ? !!S.w.a[g.id] : !!S.ch[g.id];
const isaretle = (S, tur, g) => { if (tur === 'gun') S.d.a[g.id] = 1; else if (tur === 'hafta') S.w.a[g.id] = 1; else S.ch[g.id] = 1; };
const aktiflik = S => Object.keys(S.d.k || {}).filter(k => G().TASKS[k]).length * 20;

// etkinlik işaretleri
function ev(k) { const g = G(); if (!g) return; const S = durum(); if (S.ev[k]) return; S.ev[k] = 1; g.save(); if (acik) ciz(); }
window.addEventListener('lef-egitim', () => ev('egitim'));
const hashBak = () => { const h = location.hash.slice(1); if (h === 'manga') ev('hikaye'); if (h === 'magaza') ev('magaza'); };
window.addEventListener('hashchange', hashBak); setTimeout(hashBak, 1500);

const AMB = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3 29 19 45 24 29 29 24 45 19 29 3 24 19 19Z" fill="currentColor"/><path d="M24 12 26.5 21.5 36 24 26.5 26.5 24 36 21.5 26.5 12 24 21.5 21.5Z" fill="#1b1330"/><circle cx="24" cy="24" r="3" fill="currentColor"/><path d="M11 11l6 6M37 11l-6 6M11 37l6-6M37 37l-6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const SAN = '<svg viewBox="0 0 40 32" aria-hidden="true"><path d="M5 12h30v16H5Z" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M3 6h34v6H3Z" fill="currentColor"/><path d="M17 15h6v5h-6Z" fill="currentColor"/></svg>';

const css = document.createElement('style');
css.textContent = `
.gv{ position:fixed; inset:0; z-index:73; display:flex; flex-direction:column; color:#f2ecff; overflow:hidden; font-family:inherit; animation:gvIn .3s ease both;
  background:radial-gradient(120% 80% at 70% 0%,#3a2a5e 0%,#1a1430 45%,#0c0a16 100%); }
.gv::before{ content:""; position:absolute; inset:0; pointer-events:none; opacity:.5;
  background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.05) 31%,transparent 40%),linear-gradient(115deg,transparent 60%,rgba(255,255,255,.04) 61%,transparent 72%),
  repeating-linear-gradient(0deg,rgba(255,255,255,.015) 0 1px,transparent 1px 3px); }
.gv::after{ content:""; position:absolute; left:0; right:0; bottom:0; height:30%; pointer-events:none; background:linear-gradient(transparent,rgba(220,210,240,.12)); }
@keyframes gvIn{ from{ opacity:0; transform:scale(1.02); } }
.gv-x{ position:absolute; z-index:3; top:calc(14px + env(safe-area-inset-top,0px)); right:18px; width:40px; height:40px; display:grid; place-items:center; border:0; background:transparent; color:#fff; cursor:pointer; }
.gv-x svg{ width:30px; height:30px; }
.gv-in{ position:relative; z-index:2; flex:1; min-height:0; display:grid; grid-template-columns:200px 1fr; grid-template-rows:1fr auto; gap:14px 28px;
  width:min(1060px,100%); margin:0 auto; padding:calc(64px + env(safe-area-inset-top,0px)) 24px calc(18px + env(safe-area-inset-bottom,0px)); }
.gv-sol{ position:relative; display:flex; flex-direction:column; gap:22px; padding-top:4px; }
.gv-t{ position:relative; display:flex; align-items:center; gap:12px; padding:8px 12px 8px 30px; border:0; background:transparent; color:#e8e0f8; font:inherit; text-align:left; cursor:pointer; }
.gv-t::before{ content:""; position:absolute; left:8px; top:50%; width:10px; height:10px; margin-top:-5px; border-radius:50%; border:2px solid rgba(255,255,255,.45); box-shadow:0 0 0 3px rgba(255,255,255,.08); }
.gv-t b{ display:block; font-size:18px; font-weight:600; } .gv-t small{ display:block; font-size:10px; color:rgba(232,224,248,.55); margin-top:1px; }
.gv-t[aria-selected="true"]{ padding-left:52px; border-radius:3px; background:linear-gradient(90deg,#7a3fd0,#a467f0); box-shadow:0 0 0 1px rgba(255,255,255,.35) inset,0 6px 18px -6px rgba(140,70,230,.7); }
.gv-t[aria-selected="true"]::before{ left:12px; width:26px; height:26px; margin-top:-13px; border:2px solid #fff; background:#5a2aa8 center/16px no-repeat; box-shadow:none;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Cpath d='M24 3 29 19 45 24 29 29 24 45 19 29 3 24 19 19Z' fill='white'/%3E%3C/svg%3E"); }
.gv-t:focus-visible,.gv-b:focus-visible,.gv-s:focus-visible,.gv-x:focus-visible{ outline:2px solid #e0c8ff; outline-offset:2px; }
.gv-sol::after{ content:"LTF · GÖREV KAYDI"; position:absolute; left:8px; bottom:0; font-size:9px; letter-spacing:.2em; color:rgba(255,255,255,.25); }
.gv-lw{ position:relative; min-height:0; }
.gv-list{ height:100%; overflow:auto; display:flex; flex-direction:column; gap:12px; padding:2px 10px 40px 2px; scrollbar-width:thin; scrollbar-color:#fff transparent;
  -webkit-mask-image:linear-gradient(#000 85%,transparent); mask-image:linear-gradient(#000 85%,transparent); }
.gv-r{ position:relative; flex:none; display:flex; align-items:center; gap:16px; padding:8px 18px 8px 8px; border-radius:3px; color:#2a2338;
  background:linear-gradient(90deg,#f1eef6 0%,#ebe7f2 60%,#e3dfeb 100%); box-shadow:0 0 0 2px rgba(255,255,255,.75),0 8px 20px -10px rgba(0,0,0,.6);
  animation:gvR .4s cubic-bezier(.2,.9,.25,1) var(--d) both; overflow:hidden; }
.gv-r::before{ content:""; position:absolute; right:150px; top:0; bottom:0; width:120px; opacity:.55; pointer-events:none;
  background:radial-gradient(circle,#b8aed0 1px,transparent 1.4px) 0 0/7px 7px; -webkit-mask-image:linear-gradient(90deg,transparent,#000 60%,transparent); mask-image:linear-gradient(90deg,transparent,#000 60%,transparent); }
.gv-r::after{ content:""; position:absolute; right:30px; top:50%; width:110px; height:110px; margin-top:-55px; border-radius:50%; pointer-events:none;
  border:10px solid rgba(170,155,200,.18); border-right-color:transparent; transform:rotate(-30deg); }
@keyframes gvR{ from{ opacity:0; transform:translateX(24px); } }
.gv-ik{ flex:none; width:68px; height:68px; display:grid; place-items:center; background:#2b2436; color:#f4efff; box-shadow:inset 0 0 0 1px rgba(255,255,255,.12); }
.gv-ik svg{ width:46px; height:46px; }
.gv-tx{ flex:1; min-width:0; }
.gv-tx b{ display:inline-block; padding:1px 6px; background:#8b4fd8; color:#fff; font-size:15px; font-weight:600; }
.gv-tx p{ margin:5px 0 0; font-size:13px; color:#4c445c; } .gv-tx small{ display:block; margin-top:2px; font-size:13px; color:#4c445c; }
.gv-od{ position:relative; z-index:1; flex:none; font-size:26px; font-weight:700; color:#4a4258; font-variant-numeric:tabular-nums; }
.gv-od::after{ content:""; display:inline-block; width:12px; height:12px; margin-left:6px; transform:rotate(45deg) translateY(-3px); background:linear-gradient(135deg,#d7b2ff,#7d3fd0); }
.gv-b{ position:relative; z-index:1; flex:none; width:124px; height:38px; border:0; border-radius:2px; font:inherit; font-size:14px; font-weight:600; cursor:pointer; }
.gv-b.git{ background:#6e3cc0; color:#fff; box-shadow:inset 0 0 0 1px rgba(255,255,255,.35); }
.gv-b.al{ background:linear-gradient(90deg,#8b4fd8,#b07af5); color:#fff; box-shadow:inset 0 0 0 1px rgba(255,255,255,.5),0 0 14px rgba(160,90,240,.6); animation:gvAl 1.6s ease-in-out infinite; }
@keyframes gvAl{ 50%{ box-shadow:inset 0 0 0 1px rgba(255,255,255,.5),0 0 24px rgba(180,110,255,.9); } }
.gv-b.dv{ background:transparent; color:#3d3550; cursor:default; }
.gv-b.ok{ background:transparent; color:#8a8199; cursor:default; }
.gv-etk{ width:100%; border:0; font:inherit; text-align:left; cursor:pointer; background:linear-gradient(90deg,#dfe9f7,#c9d8ef); }
.gv-r.bitti{ filter:saturate(.4); opacity:.72; }
.gv-alt{ grid-column:2; display:flex; align-items:center; gap:18px; padding:10px 22px 10px 10px; border-radius:2px; background:linear-gradient(90deg,#241c38,#2e2448); box-shadow:inset 0 0 0 1px rgba(255,255,255,.1); }
.gv-alt .gv-ik{ width:76px; height:76px; background:#3a3050; }
.gv-akt{ flex:none; text-align:center; } .gv-akt b{ display:block; font-size:20px; } .gv-akt small{ font-size:12px; color:#d9cff0; }
.gv-yol{ flex:1; display:flex; align-items:center; }
.gv-ok{ flex:1; height:2px; margin:0 4px 18px; background:rgba(255,255,255,.3); position:relative; }
.gv-ok::before,.gv-ok::after{ content:""; position:absolute; top:-4px; border:5px solid transparent; }
.gv-ok::before{ left:-4px; border-right-color:inherit; } .gv-ok::after{ right:-4px; border-left-color:inherit; }
.gv-ok{ border-color:rgba(255,255,255,.3); } .gv-ok.on{ background:#f3df9a; border-color:#f3df9a; box-shadow:0 0 6px rgba(243,223,154,.6); }
.gv-s{ flex:none; display:flex; flex-direction:column; align-items:center; gap:4px; padding:0; border:0; background:transparent; color:#cfc6e0; font:inherit; font-size:13px; cursor:default; }
.gv-s i{ position:relative; display:grid; place-items:center; width:44px; height:36px; color:#cfc6e0; }
.gv-s i svg{ width:40px; height:32px; }
.gv-s.hazir{ cursor:pointer; color:#fff; } .gv-s.hazir i{ color:#f3df9a; filter:drop-shadow(0 0 8px rgba(243,223,154,.8)); animation:gvSn 1.2s ease-in-out infinite; }
@keyframes gvSn{ 50%{ transform:translateY(-3px); } }
.gv-s.acik i{ color:#bfb3d6; } .gv-s.acik i::after{ content:"✓"; position:absolute; top:10px; font-size:15px; font-weight:700; color:#f3df9a; }
.gv-tost{ position:absolute; z-index:4; left:50%; top:22%; transform:translateX(-50%); padding:10px 22px; background:linear-gradient(90deg,#6e3cc0,#a467f0); color:#fff; font-weight:600; border-radius:2px;
  box-shadow:0 10px 30px -10px rgba(0,0,0,.7); animation:gvTo 1.6s ease both; pointer-events:none; }
@keyframes gvTo{ 0%{ opacity:0; transform:translate(-50%,10px); } 15%,80%{ opacity:1; transform:translate(-50%,0); } 100%{ opacity:0; transform:translate(-50%,-10px); } }
@media (max-width:760px){
  .gv-in{ grid-template-columns:1fr; grid-template-rows:auto 1fr auto; gap:12px; padding:calc(60px + env(safe-area-inset-top,0px)) 12px calc(12px + env(safe-area-inset-bottom,0px)); }
  .gv-sol{ flex-direction:row; gap:6px; overflow-x:auto; scrollbar-width:none; padding:0; } .gv-sol::after{ display:none; }
  .gv-t{ flex:none; padding:7px 12px; } .gv-t::before{ display:none; } .gv-t b{ font-size:14px; } .gv-t small{ display:none; }
  .gv-t[aria-selected="true"]{ padding-left:12px; }
  .gv-list{ padding-right:2px; }
  .gv-r{ display:grid; grid-template-columns:52px 1fr auto; grid-template-areas:'ik tx od' 'ik tx b'; gap:4px 10px; padding:8px 10px 8px 6px; }
  .gv-r .gv-ik{ grid-area:ik; align-self:center; } .gv-tx{ grid-area:tx; align-self:center; } .gv-od{ grid-area:od; justify-self:end; } .gv-b{ grid-area:b; } .gv-r::before,.gv-r::after{ display:none; }
  .gv-ik{ width:52px; height:52px; } .gv-ik svg{ width:34px; height:34px; }
  .gv-tx b{ font-size:14px; } .gv-tx p,.gv-tx small{ font-size:12px; }
  .gv-od{ font-size:20px; } .gv-b{ width:92px; height:32px; font-size:13px; } .gv-b.dv{ font-size:11px; }
  .gv-alt{ grid-column:1; gap:8px; padding:8px 10px 8px 6px; } .gv-alt .gv-ik{ width:48px; height:48px; } .gv-akt b{ font-size:16px; } .gv-akt small{ font-size:10px; }
  .gv-s i{ width:32px; height:28px; } .gv-s i svg{ width:30px; height:24px; } .gv-s{ font-size:11px; } .gv-ok{ margin:0 2px 16px; } .gv-s.acik i::after{ top:7px; font-size:12px; }
}
@media (prefers-reduced-motion:reduce){ .gv,.gv-r,.gv-b.al,.gv-s.hazir i,.gv-tost{ animation:none; } }
`;
document.head.appendChild(css);

let acik = null, sekme = 'gun';
// ödül alma animasyonu (odul.js); yüklenmemişse kısa bildirim
function odul(o) { o.yildiz = o.puan >= 20 ? 5 : o.puan >= 10 ? 4 : 3; if (window.__lefOdul) window.__lefOdul.show(o); else { ses('yildiz4'); tost(o.alt); } }
function tost(t) { if (!acik) return; const e = document.createElement('div'); e.className = 'gv-tost'; e.textContent = t; acik.appendChild(e); setTimeout(() => e.remove(), 1700); }

function ciz() {
  if (!acik || !G()) return;
  const S = durum(), list = acik.querySelector('.gv-list');
  acik.querySelectorAll('.gv-t').forEach(t => t.setAttribute('aria-selected', String(t.dataset.k === sekme)));
  // sıralama: alınabilir > devam > alındı
  const rows = GOREV[sekme].map(g => { const n = Math.min(g.n(S), g.h), bitti = n >= g.h, al = alindi(S, sekme, g); return { g, n, bitti, al, s: al ? 2 : bitti ? 0 : 1 }; })
    .sort((a, b) => a.s - b.s);
  list.replaceChildren();
  if (sekme === 'sinirli' && window.__lefEtkinlik) {
    const eb = document.createElement('button'); eb.type = 'button'; eb.className = 'gv-r gv-etk'; eb.style.setProperty('--d', '0s');
    eb.innerHTML = '<div class="gv-ik" style="font-size:28px">❄</div><div class="gv-tx"><b>Kış Masalları etkinliği</b><p>3 görevi bitir, Nefertari kartını al</p></div><span class="gv-b git" style="display:grid;place-items:center">Aç</span>';
    eb.addEventListener('click', () => { kapat(); window.__lefEtkinlik.open(); });
    list.appendChild(eb);
  }
  rows.forEach(({ g, n, bitti, al }, i) => {
    const r = document.createElement('div'); r.className = 'gv-r' + (al ? ' bitti' : ''); r.style.setProperty('--d', (i * .05) + 's');
    const btn = al ? '<button type="button" class="gv-b ok" disabled>Alındı ✓</button>' : bitti ? '<button type="button" class="gv-b al">Al</button>'
      : g.git ? '<button type="button" class="gv-b git">Git</button>' : '<button type="button" class="gv-b dv" disabled>Devam ediyor</button>';
    r.innerHTML = `<div class="gv-ik">${AMB}</div><div class="gv-tx"><b></b><p></p><small>(${n}/${g.h})</small></div><span class="gv-od">+${g.p}</span>${btn}`;
    r.querySelector('b').textContent = g.ad; r.querySelector('p').textContent = g.ac;
    const b = r.querySelector('.gv-b');
    if (b.classList.contains('al')) b.addEventListener('click', () => { const S2 = durum(); if (alindi(S2, sekme, g)) return; isaretle(S2, sekme, g); G().save(); G().give(g.p, g.ad); ciz(); odul({ ad: g.ad, alt: '+' + g.p + ' puan', puan: g.p }); });
    if (b.classList.contains('git')) b.addEventListener('click', () => { ses('tik'); kapat(); setTimeout(g.git, 60); });
    list.appendChild(r);
  });
  // aktiflik çubuğu
  const ak = aktiflik(S); acik.querySelector('.gv-akt b').textContent = ak;
  const yol = acik.querySelector('.gv-yol'); yol.replaceChildren();
  SANDIK.forEach(([esik, od], i) => {
    const ok = document.createElement('span'); ok.className = 'gv-ok' + (ak >= esik ? ' on' : ''); yol.appendChild(ok);
    const s = document.createElement('button'); s.type = 'button'; const acildi = !!S.d.c[esik], hazir = ak >= esik && !acildi;
    s.className = 'gv-s' + (acildi ? ' acik' : hazir ? ' hazir' : ''); s.setAttribute('aria-label', esik + ' aktiflik sandığı, ' + od + ' puan' + (acildi ? ', açıldı' : hazir ? ', açılabilir' : ''));
    s.innerHTML = `<i>${SAN}</i><span>${esik}</span>`;
    if (hazir) s.addEventListener('click', () => { const S2 = durum(); if (S2.d.c[esik]) return; S2.d.c[esik] = 1; G().save(); G().give(od, esik + ' aktiflik sandığı'); ciz(); odul({ ad: esik + ' aktiflik sandığı', alt: '+' + od + ' puan', puan: od }); });
    yol.appendChild(s);
  });
}

function open(tur) {
  if (acik) return;
  if (!G()) { setTimeout(() => open(tur), 300); return; }
  if (tur) sekme = tur;
  const e = document.createElement('div'); e.className = 'gv'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', 'Görevler');
  e.innerHTML = `<button type="button" class="gv-x" aria-label="Kapat"><svg viewBox="0 0 32 32"><path d="M5 5 16 13 27 5 19 16 27 27 16 19 5 27 13 16Z" fill="currentColor"/></svg></button>
    <div class="gv-in"><nav class="gv-sol" role="tablist" aria-label="Görev türleri">${TUR.map(t => `<button type="button" class="gv-t" role="tab" data-k="${t.k}"><span><b>${t.ad}</b><small>${t.alt}</small></span></button>`).join('')}</nav>
    <div class="gv-lw"><div class="gv-list" role="tabpanel"></div></div>
    <div class="gv-alt"><div class="gv-ik">${AMB}</div><div class="gv-akt"><b>0</b><small>Aktiflik</small></div><div class="gv-yol"></div></div></div>`;
  document.body.appendChild(e); document.body.style.overflow = 'hidden'; acik = e;
  e.querySelector('.gv-sol').addEventListener('click', ev2 => { const t = ev2.target.closest('.gv-t'); if (!t || t.dataset.k === sekme) return; sekme = t.dataset.k; ses('sekme'); ciz(); });
  e.querySelector('.gv-x').addEventListener('click', kapat);
  addEventListener('keydown', tus); ses('ac'); ciz();
}
const tus = ev2 => { if (ev2.key === 'Escape') kapat(); };
function kapat() { if (!acik) return; acik.remove(); acik = null; document.body.style.overflow = ''; removeEventListener('keydown', tus); }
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

/* ============================================================
   EĞİTİM SALONU: oyun menüsü tarzı merkez ekran (özgün tasarım)
   - Solda bölümler (Gelişim, Kartlar, Hikâyeler, Sınıf, Meydan Okuma), ortada dönen ışık portalı ve
     yansımalı zemin, sağda seçilen bölümün panelleri; üstte puan bakiyesi.
   - Paneller sitedeki özelliklere götürür (kart çekilişi, Kartlarım, liderlik, mağaza, hikâyeler...).
   - Keşfet'te "Eğitim Salonu" kutusundan açılır. window.__lefEgitim.open() ile de açılır.
   - config.js bu dosyayı kendisi yükler.
   ============================================================ */
import { supabase } from './config.js';

const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const fmt = n => Number(n || 0).toLocaleString('tr-TR');
const ses = n => { try { if (window.__lefSes) window.__lefSes.play(n); } catch (_) {} };
const git = h => { location.hash = h; };
const uid = async () => { try { const s = await supabase.auth.getSession(); return s.data.session ? s.data.session.user.id : null; } catch (_) { return null; } };
const bekle = (sec, fn, n = 40) => { const e = document.querySelector(sec); if (e) return fn(e); if (n) setTimeout(() => bekle(sec, fn, n - 1), 120); };
const lider = tab => { git('kesfet'); setTimeout(() => bekle('#v-kesfet [data-f="rank"]', b => { b.click(); if (tab) setTimeout(() => bekle('.lb-tab[data-t="' + tab + '"]', t => t.click()), 400); }), 250); };

const IK = {
  kilit: '<rect x="9" y="14" width="14" height="11" rx="2"/><path d="M12 14v-3a4 4 0 0 1 8 0v3"/>',
  gelisim: '<path d="M16 4 26 10v12l-10 6-10-6V10Z"/><path d="M16 10v12M11 13l5-3 5 3"/>',
  kart: '<rect x="7" y="5" width="13" height="19" rx="2"/><path d="M23 9v15a2 2 0 0 1-2 2H11"/>',
  hikaye: '<path d="M6 7c4-2 7-2 10 1 3-3 6-3 10-1v17c-4-2-7-2-10 1-3-3-6-3-10-1Z"/><path d="M16 8v17"/>',
  sinif: '<circle cx="11" cy="11" r="4"/><circle cx="22" cy="12" r="3"/><path d="M4 25c1-5 4-7 7-7s6 2 7 7M18 24c1-3 2-5 4-5s4 2 5 5"/>',
  meydan: '<path d="M7 25 25 7M20 7h5v5M7 7l6 6M19 19l6 6M25 20v5h-5"/>'
};
const KILIT = ['Uzman Sınavı', 'Turnuva'];
// Lucide ikonları (ISC lisansı) — yalnız kullanılanlar
const IKON = {"sparkles": "<path d=\"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z\" /> <path d=\"M20 3v4\" /> <path d=\"M22 5h-4\" /> <path d=\"M4 17v2\" /> <path d=\"M5 18H3\" />", "trending-up": "<polyline points=\"22 7 13.5 15.5 8.5 10.5 2 17\" /> <polyline points=\"16 7 22 7 22 13\" />", "shopping-bag": "<path d=\"M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z\" /> <path d=\"M3 6h18\" /> <path d=\"M16 10a4 4 0 0 1-8 0\" />", "layers": "<path d=\"m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z\" /> <path d=\"m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65\" /> <path d=\"m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65\" />", "gem": "<path d=\"M6 3h12l4 6-10 13L2 9Z\" /> <path d=\"M11 3 8 9l4 13 4-13-3-6\" /> <path d=\"M2 9h20\" />", "heart": "<path d=\"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z\" />", "flame": "<path d=\"M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z\" />", "swords": "<polyline points=\"14.5 17.5 3 6 3 3 6 3 17.5 14.5\" /> <line x1=\"13\" x2=\"19\" y1=\"19\" y2=\"13\" /> <line x1=\"16\" x2=\"20\" y1=\"16\" y2=\"20\" /> <line x1=\"19\" x2=\"21\" y1=\"21\" y2=\"19\" /> <polyline points=\"14.5 6.5 18 3 21 3 21 6 17.5 9.5\" /> <line x1=\"5\" x2=\"9\" y1=\"14\" y2=\"18\" /> <line x1=\"7\" x2=\"4\" y1=\"17\" y2=\"20\" /> <line x1=\"3\" x2=\"5\" y1=\"19\" y2=\"21\" />", "users": "<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /> <circle cx=\"9\" cy=\"7\" r=\"4\" /> <path d=\"M22 21v-2a4 4 0 0 0-3-3.87\" /> <path d=\"M16 3.13a4 4 0 0 1 0 7.75\" />", "crown": "<path d=\"M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z\" /> <path d=\"M5 21h14\" />", "calendar-days": "<path d=\"M8 2v4\" /> <path d=\"M16 2v4\" /> <rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\" /> <path d=\"M3 10h18\" /> <path d=\"M8 14h.01\" /> <path d=\"M12 14h.01\" /> <path d=\"M16 14h.01\" /> <path d=\"M8 18h.01\" /> <path d=\"M12 18h.01\" /> <path d=\"M16 18h.01\" />", "compass": "<path d=\"m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z\" /> <circle cx=\"12\" cy=\"12\" r=\"10\" />", "mail": "<rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\" /> <path d=\"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7\" />", "palette": "<circle cx=\"13.5\" cy=\"6.5\" r=\".5\" fill=\"currentColor\" /> <circle cx=\"17.5\" cy=\"10.5\" r=\".5\" fill=\"currentColor\" /> <circle cx=\"8.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" /> <circle cx=\"6.5\" cy=\"12.5\" r=\".5\" fill=\"currentColor\" /> <path d=\"M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z\" />"};
const ikon = n => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IKON[n] || '') + '</svg>';
const BOL = [
  { k: 'gelisim', ad: 'Gelişim', p: [
    { ad: 'Yıldız Çekilişi', alt: 'Yeni kartlar topla', ik: 'sparkles', ucret: '160', go: () => { git('magaza'); setTimeout(() => bekle('.kw', h => h.scrollIntoView({ behavior: 'smooth', block: 'center' })), 300); } },
    { ad: 'Kart Güçlendirme', alt: 'Kartlarını seviye atlat', ik: 'trending-up', ucret: '20+', go: async () => { const u = await uid(); if (u && window.__lefKart) window.__lefKart.koleksiyon(u); } },
    { ad: 'Mağaza', alt: 'Çerçeve, tema, rozet', ik: 'shopping-bag', ucret: '300+', go: () => git('magaza') } ] },
  { k: 'kart', ad: 'Kartlar', p: [
    { ad: 'Kartlarım', alt: '120 kartlık koleksiyon', ik: 'layers', go: async () => { const u = await uid(); if (u && window.__lefKart) window.__lefKart.koleksiyon(u); } },
    { ad: 'Takımyıldız', alt: 'Kopyalarla kristal aç', ik: 'gem', go: async () => { const u = await uid(); if (u && window.__lefKart) window.__lefKart.koleksiyon(u); } },
    { ad: '10\'lu Çekiliş', alt: '4★ ya da üstü kesin', ik: 'sparkles', ucret: '1.600', go: () => { git('magaza'); setTimeout(() => bekle('.kw', h => h.scrollIntoView({ behavior: 'smooth', block: 'center' })), 300); } } ] },
  { k: 'hikaye', ad: 'Hikâyeler', p: [
    { ad: 'Aşk', alt: '10 hikâye', ik: 'heart', go: () => git('manga') },
    { ad: 'İntikam', alt: '10 hikâye', ik: 'flame', go: () => git('manga') },
    { ad: 'Savaş', alt: '10 hikâye', ik: 'swords', go: () => git('manga') } ] },
  { k: 'sinif', ad: 'Sınıf', p: [
    { ad: 'Sınıf Sıralaması', alt: 'A, B, C, D sınıfları', ik: 'users', go: () => lider('classes') },
    { ad: 'Genel Liderlik', alt: 'Tüm zamanlar', ik: 'crown', go: () => lider('overall') },
    { ad: 'Haftalık', alt: 'Bu haftanın en iyileri', ik: 'calendar-days', go: () => lider('weekly') } ] },
  { k: 'meydan', ad: 'Meydan Okuma', p: [
    { ad: 'Görevler', alt: 'Günlük, haftalık, etkinlik', ik: 'sparkles', go: () => window.__lefGorevler && window.__lefGorevler.open() },
    { ad: 'Keşfet Oyunları', alt: 'Çark, sınav ve daha fazlası', ik: 'compass', go: () => { git('kesfet'); setTimeout(() => bekle('#v-kesfet .x-grid', g => g.scrollIntoView({ behavior: 'smooth' })), 300); } },
    { ad: 'Arkadaşlarla Sohbet', alt: 'Mesajlar', ik: 'mail', go: () => window.dispatchEvent(new Event('lef-open-inbox')) },
    { ad: 'Profil Tasarımı', alt: 'Profilini süsle', ik: 'palette', go: () => { git('profil'); setTimeout(() => bekle('#v-profil .dl-open', b => b.click()), 400); } } ] }
];

const css = document.createElement('style');
css.textContent = `
.eg{ position:fixed; inset:0; z-index:72; display:flex; flex-direction:column; color:var(--yazi-1); background:var(--gece-1); overflow:hidden; animation:egIn .35s ease both; font-family:inherit; }
@keyframes egIn{ from{ opacity:0; transform:scale(1.03); } }
.eg canvas{ position:absolute; inset:0; width:100%; height:100%; }
.eg-top{ position:relative; z-index:2; display:flex; align-items:center; gap:12px; padding:calc(12px + env(safe-area-inset-top,0px)) 18px 8px; }
.eg-geri{ display:grid; place-items:center; width:46px; height:32px; border-radius:4px; border:1px solid color-mix(in srgb,var(--fildisi-1) 70%,transparent); background:color-mix(in srgb,var(--fildisi-1) 92%,transparent); color:#141824; cursor:pointer; }
.eg-geri svg{ width:16px; height:16px; fill:none; stroke:currentColor; stroke-width:2.4; }
.eg-top h3{ margin:0; font-size:17px; font-weight:600; letter-spacing:.04em; }
.eg-not{ flex:1; display:flex; align-items:center; justify-content:center; gap:10px; font-size:12px; color:color-mix(in srgb,var(--fildisi-1) 75%,transparent); }
.eg-not::before,.eg-not::after{ content:""; width:60px; height:1px; background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--fildisi-1) 60%,transparent)); } .eg-not::after{ transform:scaleX(-1); }
.eg-bal{ display:flex; align-items:center; gap:6px; padding:5px 12px; border-radius:999px; background:color-mix(in srgb,var(--gece-0) 45%,transparent); border:1px solid color-mix(in srgb,var(--fildisi-1) 18%,transparent); font-size:13px; font-variant-numeric:tabular-nums; }
.eg-bal i{ width:16px; height:16px; border-radius:4px; transform:rotate(45deg) scale(.75); background:linear-gradient(135deg,#ffb8f0,#a03cc8); box-shadow:0 0 8px #ff9ce8; }
.eg-body{ position:relative; z-index:2; flex:1; display:flex; gap:16px; padding:6px 18px calc(18px + env(safe-area-inset-bottom,0px)); min-height:0; }
.eg-sol{ position:relative; flex:0 0 190px; display:flex; flex-direction:column; gap:6px; padding-left:16px; }
.eg-sol::before{ content:""; position:absolute; left:5px; top:6px; bottom:6px; width:1px; background:linear-gradient(180deg,color-mix(in srgb,var(--fildisi-1) 70%,transparent),color-mix(in srgb,var(--fildisi-1) 10%,transparent)); }
.eg-m{ position:relative; display:flex; align-items:center; gap:10px; padding:8px 12px 8px 10px; border:0; border-radius:3px; background:transparent; color:rgba(245,230,255,.8); font:inherit; font-size:15px; text-align:left; cursor:pointer; }
.eg-m::before{ content:""; position:absolute; left:-15px; top:50%; width:9px; height:9px; margin-top:-5px; border-radius:50%; border:1px solid color-mix(in srgb,var(--fildisi-1) 60%,transparent); background:var(--gece-1); }
.eg-m svg{ flex:none; width:30px; height:30px; fill:none; stroke:currentColor; stroke-width:1.5; stroke-linecap:round; stroke-linejoin:round; opacity:.8; }
.eg-m[aria-selected="true"]{ background:linear-gradient(90deg,rgba(245,215,255,.95),rgba(215,170,240,.75)); color:#22102c; clip-path:polygon(0 0,100% 0,96% 100%,0 100%); }
.eg-m[aria-selected="true"]::before{ background:var(--fildisi-1); box-shadow:0 0 8px #f0c8ff; }
.eg-m:focus-visible,.eg-p:focus-visible,.eg-geri:focus-visible{ outline:2px solid #f0c8ff; outline-offset:2px; }
.eg-orta{ flex:1; }
.eg-sag{ flex:0 0 min(360px,38%); display:flex; flex-direction:column; gap:10px; justify-content:flex-start; }
.eg-p{ position:relative; display:flex; align-items:flex-end; justify-content:space-between; gap:10px; min-height:82px; padding:12px 14px; border-radius:8px; border:1px solid rgba(240,195,255,.55);
  background:linear-gradient(135deg,rgba(170,80,200,.38),rgba(70,25,100,.28)); -webkit-backdrop-filter:blur(8px); backdrop-filter:blur(8px); color:var(--yazi-1); font:inherit; text-align:left; cursor:pointer;
  box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--fildisi-1) 8%,transparent),0 10px 24px -12px color-mix(in srgb,var(--gece-0) 60%,transparent); animation:egP .45s cubic-bezier(.2,.9,.25,1) var(--d) both; transition:transform .15s,background .15s; }
.eg-p:hover{ transform:translateX(-4px); background:linear-gradient(135deg,rgba(190,100,220,.5),rgba(85,30,120,.38)); }
@keyframes egP{ from{ opacity:0; transform:translateX(30px); } }
.eg-p b{ display:block; font-size:16px; font-weight:600; } .eg-p small{ display:block; margin-top:2px; font-size:12px; color:rgba(245,225,255,.75); }
.eg-p::before{ content:""; position:absolute; left:14px; top:12px; width:40px; height:12px; background:repeating-linear-gradient(90deg,color-mix(in srgb,var(--fildisi-1) 50%,transparent) 0 1px,transparent 1px 4px); opacity:.5; }
.eg-ik{ display:grid; place-items:center; flex:none; width:44px; height:44px; border-radius:var(--r-ikon,50%); color:var(--altin-1);
  background:var(--gece-2); box-shadow:inset 0 0 0 1px var(--cizgi-acik); align-self:center; margin-bottom:12px; }
.eg-ik svg{ width:22px; height:22px; }
.eg-p:nth-child(2) .eg-ik{ color:var(--nadir-3); } .eg-p:nth-child(3) .eg-ik{ color:var(--nadir-4); }
.eg-uc{ position:absolute; right:12px; bottom:8px; display:flex; align-items:center; gap:4px; font-size:12px; color:var(--yazi-1); }
.eg-uc::before{ content:""; width:10px; height:10px; transform:rotate(45deg); background:linear-gradient(135deg,#ffb8f0,#a03cc8); }
.eg-p .eg-tx{ flex:1; min-width:0; padding-top:14px; }
@media (max-width:760px){
  .eg-body{ flex-direction:column; gap:10px; overflow:auto; }
  .eg-sol{ flex:none; flex-direction:row; gap:6px; padding:0; overflow-x:auto; scrollbar-width:none; } .eg-sol::before{ display:none; }
  .eg-m{ flex:none; flex-direction:column; gap:4px; padding:8px 10px; font-size:12px; } .eg-m::before{ display:none; } .eg-m svg{ width:24px; height:24px; }
  .eg-m[aria-selected="true"]{ clip-path:none; border-radius:8px; }
  .eg-orta{ flex:none; height:34vh; } .eg-sag{ flex:none; } .eg-not{ display:none; }
}
.eg-kl{ opacity:.45; cursor:not-allowed; } .eg-kl span{ display:flex; flex-direction:column; } .eg-kl em{ font-style:normal; font-size:10px; letter-spacing:.08em; opacity:.8; }
.eg-art{ display:grid; place-items:center; width:20px; height:20px; margin-left:4px; padding:0; border-radius:50%; border:1px solid color-mix(in srgb,var(--fildisi-1) 60%,transparent); background:color-mix(in srgb,var(--fildisi-1) 12%,transparent); color:var(--yazi-1); font:inherit; font-size:14px; line-height:1; cursor:pointer; }
@media (prefers-reduced-motion:reduce){ .eg,.eg-p{ animation:none; } }
`;
document.head.appendChild(css);

/* ---------- portal (canvas) ---------- */
function portal(cv) {
  // Değişmeyen katmanlar (zemin, bulutsu, ışık sütunları, yıldızlar, yansıma) boyut değişince bir kez çizilir;
  // her karede yalnız hareket eden kısımlar (halkalar, girdap, çekirdek, çizgiler, toz) çizilir.
  const x = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 1.5); let W = 0, H = 0, raf = 0, sonK = 0;   // yumuşak arka plan: 1,5x çözünürlük yeterli
  const yild = Array.from({ length: 220 }, () => ({ x: Math.random(), y: Math.random() * .7, r: Math.random() * 1.2 + .2, p: Math.random() * 6 }));
  const toz = Array.from({ length: 70 }, () => ({ a: Math.random() * 6.283, r: Math.random(), v: .002 + Math.random() * .004 }));
  const yeni = () => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(W * dpr)); c.height = Math.max(1, Math.round(H * dpr)); const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); return [c, g]; };
  let arka = null, on = null, grup = [], G = {};
  const geo = () => { const mob = W < 760; return { mob, cx: mob ? W / 2 : W * .52, cy: mob ? H * .3 : H * .46, R: Math.min(W, H) * (mob ? .16 : .2), ufuk: mob ? H * .44 : H * .74 }; };
  function sabit() {
    G = geo(); const { cx, cy, R, ufuk } = G;
    // arka: zemin rengi, bulutsu, ışık sütunları
    const [ac, a] = yeni(); arka = ac;
    const bg = a.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1c0b2e'); bg.addColorStop(.6, '#3a1550'); bg.addColorStop(1, '#0a0512'); a.fillStyle = bg; a.fillRect(0, 0, W, H);
    for (let i = 0; i < 4; i++) { const g = a.createRadialGradient(W * (.2 + i * .22), H * (.25 + (i % 2) * .2), 0, W * (.2 + i * .22), H * (.25 + (i % 2) * .2), W * .35); g.addColorStop(0, `rgba(${200 + i * 12},${70 + i * 15},${220 - i * 10},.2)`); g.addColorStop(1, 'rgba(0,0,0,0)'); a.fillStyle = g; a.fillRect(0, 0, W, H); }
    a.save(); a.globalCompositeOperation = 'lighter';
    for (const s of [-1, 1]) { a.beginPath(); a.moveTo(cx + s * R * 2.6, 0); a.lineTo(cx + s * R * 1.9, 0); a.lineTo(cx + s * R * 1.3, ufuk); a.lineTo(cx + s * R * 2.2, ufuk); a.closePath();
      const g = a.createLinearGradient(0, 0, 0, ufuk); g.addColorStop(0, 'rgba(230,150,255,.0)'); g.addColorStop(1, 'rgba(230,150,255,.18)'); a.fillStyle = g; a.fill(); }
    a.restore();
    // yıldızlar: üç grup, her grup kendi evresinde parlayıp söner
    grup = [0, 1, 2].map(k => { const [c, g] = yeni(); g.fillStyle = '#f6e6ff'; yild.forEach((s, i) => { if (i % 3 !== k) return; g.beginPath(); g.arc(s.x * W, s.y * H, s.r, 0, 6.283); g.fill(); }); return c; });
    // ön: yansımalı zemin
    const [oc, o] = yeni(); on = oc;
    const z = o.createLinearGradient(0, ufuk, 0, H); z.addColorStop(0, 'rgba(210,120,230,.35)'); z.addColorStop(.25, 'rgba(70,25,90,.65)'); z.addColorStop(1, '#03050c');
    o.fillStyle = z; o.fillRect(0, ufuk, W, H - ufuk);
    { const ry = Math.min(2 * ufuk - cy, H) - ufuk, gy = ufuk + Math.max(ry, 0) * .35; o.save(); o.translate(cx, gy); o.scale(1, .28); const rg = o.createRadialGradient(0, 0, 0, 0, 0, R * 1.6); rg.addColorStop(0, 'rgba(255,215,250,.35)'); rg.addColorStop(.6, 'rgba(235,150,255,.12)'); rg.addColorStop(1, 'rgba(235,150,255,0)'); o.fillStyle = rg; o.beginPath(); o.arc(0, 0, R * 1.6, 0, 6.283); o.fill(); o.restore(); }
    o.fillStyle = 'rgba(255,225,250,.6)'; o.fillRect(0, ufuk, W, 1);
  }
  const boyut = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.max(1, Math.round(W * dpr)); cv.height = Math.max(1, Math.round(H * dpr)); x.setTransform(dpr, 0, 0, dpr, 0, 0); if (W && H) sabit(); };
  boyut(); addEventListener('resize', boyut);
  function kare(ts) {
    raf = requestAnimationFrame(kare); if (ts - sonK < 30) return; sonK = ts; const t = ts / 1000;   // ~30 kare
    if (!W || !H) { boyut(); if (!W || !H) return; }
    const { cx, cy, R } = G;
    x.drawImage(arka, 0, 0, W, H);
    grup.forEach((c, k) => { x.globalAlpha = .35 + .5 * Math.sin(t * 1.5 + k * 2.1); x.drawImage(c, 0, 0, W, H); });
    x.globalAlpha = 1;
    // tünel halkaları (içe doğru akan)
    for (let i = 0; i < 14; i++) { const k = ((i / 14) + t * .08) % 1, rr = R * (2.6 - k * 2.2);
      x.beginPath(); x.arc(cx, cy, rr, 0, 6.283); x.strokeStyle = `rgba(235,170,255,${.06 + k * .12})`; x.lineWidth = 1 + (1 - k) * 2; x.stroke(); }
    // girdap: dönen ışık kolları (ışıma: altta geniş soluk çizgi; shadowBlur çok pahalıydı)
    x.save(); x.translate(cx, cy); x.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 3; j++) { x.rotate(t * (.6 + j * .25)); for (let i = 0; i < 6; i++) { x.rotate(6.283 / 6); x.beginPath(); x.arc(0, 0, R * (.9 + j * .12), 0, .9);
      x.strokeStyle = 'rgba(240,200,255,.16)'; x.lineWidth = 10 - j * 2; x.stroke();
      x.strokeStyle = `rgba(255,${210 - j * 30},${250 - j * 10},${.6 - j * .12})`; x.lineWidth = 3 - j * .6; x.stroke(); } }
    x.restore();
    const g = x.createRadialGradient(cx, cy, R * .2, cx, cy, R * 1.05); g.addColorStop(0, '#ffffff'); g.addColorStop(.25, 'rgba(255,240,252,.95)'); g.addColorStop(.6, 'rgba(240,170,255,.55)'); g.addColorStop(.92, 'rgba(255,215,250,.85)'); g.addColorStop(1, 'rgba(255,215,250,0)');
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R * 1.05, 0, 6.283); x.fill();
    // tünelin derinliği: merkeze koşan ışık çizgileri
    x.save(); x.globalCompositeOperation = 'lighter'; x.lineWidth = 1.2;
    for (let i = 0; i < 48; i++) { const an = i / 48 * 6.283 + t * .15, k = (t * .5 + i * .137) % 1, r1 = R * (.25 + k * .7), r2 = r1 + R * .18;
      x.beginPath(); x.moveTo(cx + Math.cos(an) * r1, cy + Math.sin(an) * r1); x.lineTo(cx + Math.cos(an) * r2, cy + Math.sin(an) * r2);
      x.strokeStyle = `rgba(255,230,255,${(1 - k) * .5})`; x.stroke(); }
    const pl = .85 + .15 * Math.sin(t * 2), ig = x.createRadialGradient(cx, cy, 0, cx, cy, R * .5 * pl); ig.addColorStop(0, 'rgba(255,255,255,1)'); ig.addColorStop(1, 'rgba(255,220,255,0)');
    x.fillStyle = ig; x.beginPath(); x.arc(cx, cy, R * .5 * pl, 0, 6.283); x.fill(); x.restore();
    // içe çekilen toz
    x.fillStyle = '#ffe9fb';
    for (const p of toz) { p.r -= p.v * 2; p.a += .02; /* 30 karede aynı hız */ if (p.r < .05) { p.r = 1; p.a = Math.random() * 6.283; } const rr = R * (.95 + p.r * 1.6);
      x.globalAlpha = Math.min(1, p.r * 1.5); x.beginPath(); x.arc(cx + Math.cos(p.a) * rr, cy + Math.sin(p.a) * rr, 1.2, 0, 6.283); x.fill(); }
    x.globalAlpha = 1;
    x.drawImage(on, 0, 0, W, H);
    if (reduce) cancelAnimationFrame(raf);
  }
  raf = requestAnimationFrame(kare);
  return () => { cancelAnimationFrame(raf); removeEventListener('resize', boyut); };
}

/* ---------- ekran ---------- */
let acik = null;
function open(bolum) {
  if (acik) return;
  const e = document.createElement('div'); e.className = 'eg'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', 'Eğitim Salonu');
  e.innerHTML = `<canvas aria-hidden="true"></canvas>
    <div class="eg-top"><button type="button" class="eg-geri" aria-label="Geri"><svg viewBox="0 0 16 16"><path d="M10 3 5 8l5 5"/></svg></button><h3>Eğitim Salonu</h3>
      <div class="eg-not">Kendini geliştir, puan topla</div><span class="eg-bal"><i></i><b>…</b><button type="button" class="eg-art" aria-label="Puan al">+</button></span></div>
    <div class="eg-body"><nav class="eg-sol" role="tablist" aria-label="Bölümler">${BOL.map(b => `<button type="button" class="eg-m" role="tab" data-k="${b.k}" aria-selected="false"><svg viewBox="0 0 32 32">${IK[b.k]}</svg><span>${b.ad}</span></button>`).join('')}${KILIT.map(n => `<button type="button" class="eg-m eg-kl" aria-disabled="true"><svg viewBox="0 0 32 32">${IK.kilit}</svg><span>${n}<em>Kilitli</em></span></button>`).join('')}</nav>
      <div class="eg-orta" aria-hidden="true"></div><div class="eg-sag" role="tabpanel"></div></div>`;
  document.body.appendChild(e); document.body.style.overflow = 'hidden';
  const dur = portal(e.querySelector('canvas'));
  const sag = e.querySelector('.eg-sag');
  function sec(k) {
    const b = BOL.find(x => x.k === k) || BOL[0];
    e.querySelectorAll('.eg-m').forEach(m => m.setAttribute('aria-selected', String(m.dataset.k === b.k)));
    sag.replaceChildren();
    b.p.forEach((p, i) => {
      const el = document.createElement('button'); el.type = 'button'; el.className = 'eg-p'; el.style.setProperty('--d', (i * .07) + 's');
      el.innerHTML = `<div class="eg-tx"><b></b><small></small></div><i class="eg-ik" aria-hidden="true"></i>${p.ucret ? `<span class="eg-uc">${p.ucret}</span>` : ''}`;
      el.querySelector('b').textContent = p.ad; el.querySelector('small').textContent = p.alt; el.querySelector('.eg-ik').innerHTML = ikon(p.ik);
      el.addEventListener('click', () => { ses('tik'); kapat(); setTimeout(p.go, 60); });
      sag.appendChild(el);
    });
    ses('sekme');
  }
  e.querySelector('.eg-sol').addEventListener('click', ev => { const m = ev.target.closest('.eg-m'); if (!m) return; if (m.classList.contains('eg-kl')) { ses('hata'); m.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }], 260); return; } sec(m.dataset.k); });
  function kapat() { if (!acik) return; acik = null; dur(); document.body.style.overflow = ''; e.remove(); removeEventListener('keydown', tus); }
  const tus = ev => { if (ev.key === 'Escape') kapat(); };
  e.querySelector('.eg-geri').addEventListener('click', kapat); e.querySelector('.eg-art').addEventListener('click', () => { kapat(); git('magaza'); }); addEventListener('keydown', tus);
  acik = e; sec(bolum || 'gelisim'); ses('ac'); window.dispatchEvent(new Event('lef-egitim'));
  (async () => { try { const r = await supabase.rpc('wallet_get'); if (!r.error) e.querySelector('.eg-bal b').textContent = fmt(r.data) + ' puan'; } catch (_) {} })();
}
window.addEventListener('lef-wallet', ev => { if (acik && ev.detail) acik.querySelector('.eg-bal b').textContent = fmt(ev.detail.balance) + ' puan'; });
window.__lefEgitim = { open };

/* ---------- Keşfet'e "Eğitim Salonu" kutusu ---------- */
function kutu() {
  const g = document.querySelector('#v-kesfet .x-grid'); if (!g || g.querySelector('[data-f="egitim"]')) return;
  const b = document.createElement('button'); b.className = 'x-tile-hub'; b.dataset.f = 'egitim';
  b.innerHTML = '<b>◎</b><span>Eğitim Salonu</span><small>Kartlar, hikâyeler, sınıf ve daha fazlası</small>';
  b.addEventListener('click', ev => { ev.stopPropagation(); open(); }, true);
  g.prepend(b);
}
const ex = document.getElementById('v-kesfet');
if (ex) { kutu(); new MutationObserver(kutu).observe(ex, { childList: true, subtree: true }); }

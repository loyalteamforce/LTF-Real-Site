/* ============================================================
   KART ÇEKİLİŞİ: hikâye karakterlerinden toplanabilir kartlar (oyun tarzı çekiliş)
   - Mağaza'nın en üstünde "Yıldız Çekilişi": 1 çekiliş 160 puan, 10 çekiliş 1.600 puan.
   - Çekiliş sunucuda yapılır (kart-kurulum.sql -> kart_cek). Tarayıcı sonucu değiştiremez.
     5★ %0,6 (74'ten sonra artar, en geç 90. çekilişte kesin), 4★ %5,1 (en geç her 10 çekilişte bir).
   - Açılış: kart-warp.js (dilek sinematiği) -> kartlar tek tek
     -> 10'lu çekilişte kapsüller yan yana özet. "Atla" ile doğrudan özete geçilir.
   - Kartlarım: 120 kartlık koleksiyon; sahip olunmayanlar gri. Herkesin profilinde "Kartlar" düğmesi var,
     başkasının koleksiyonu da görülebilir.
   - Kart adları Eski Mısır ve diğer tarihî dönemlerden gerçek kişiler (kartlar.ad / rol / donem).
   - Kart resmi assets/manifest.json'daki dosyadan gelir (varlik.js); dosyası yoksa düz yer tutucu kalır.
   - config.js bu dosyayı kendisi yükler.
   ============================================================ */
import { supabase } from './config.js';

const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const FIYAT = 160;
const TIER = { 3: { c: '#79b8ff', ad: 'Nadir' }, 4: { c: '#c28bff', ad: 'Destansı' }, 5: { c: '#ffd36b', ad: 'Efsanevi' } };
const fmt = n => Number(n || 0).toLocaleString('tr-TR');
const T = s => (window.__lefT ? window.__lefT(s) : s);
const Tn = (s, ...n) => { let i = 0; return T(s).replace(/#/g, () => n[i++]); };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const css = document.createElement('style');
css.textContent = `
/* ---------- kart ---------- */
.kc-card{ --c:#79b8ff; position:relative; display:block; border-radius:6px; overflow:hidden; background:#151a2a; color:var(--yazi-1); isolation:isolate; font-family:inherit; clip-path:polygon(0 0,calc(100% - 14px) 0,100% 14px,100% 100%,14px 100%,0 calc(100% - 14px)); }
.kc-card .kc-sp{ display:block; padding-top:150%; }
.kc-card[data-n="4"],.kc-gw[data-n="4"]{ --c:#c28bff } .kc-card[data-n="5"],.kc-gw[data-n="5"]{ --c:var(--altin-1) }
.kc-card .kc-art{ position:absolute; inset:0; background:linear-gradient(160deg,#2b3557,#10131f) center/cover no-repeat; transform:scale(1.04); }
.kc-card::before{ content:""; position:absolute; inset:0; z-index:1; background:linear-gradient(180deg,rgba(0,0,0,.25) 0%,transparent 28%,transparent 48%,rgba(5,7,14,.92) 82%); }
.kc-card::after{ content:""; position:absolute; inset:0; z-index:3; pointer-events:none;   /* açık renk ince çerçeve + nadirlik rengi iç çizgi */
  box-shadow:inset 0 0 0 3px rgba(238,243,250,.92),inset 0 0 0 4px color-mix(in srgb,var(--c) 70%,transparent); }
/* büyük kart: cam kasa (çekilişteki ile aynı) — öndeki cam + arkada kaydırılmış ikinci levha */
.kc-gw{ position:relative; display:block; transform:rotate(-4deg); padding:4.5%; border-radius:5px; border:1px solid rgba(255,255,255,.6);
  background:linear-gradient(135deg,rgba(255,255,255,.24),rgba(255,255,255,.05) 38%,rgba(255,255,255,.04) 62%,rgba(255,255,255,.16));
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.12),0 24px 50px rgba(0,0,0,.5); }
.kc-gw::before{ content:""; position:absolute; inset:0; z-index:-1; transform:translate(5%,3.5%); border-radius:5px; pointer-events:none;
  border:1px solid color-mix(in srgb,var(--altin-0) 38%,transparent); background:linear-gradient(135deg,color-mix(in srgb,var(--altin-0) 16%,transparent),rgba(150,130,110,.08)); }
.kc-gw::after{ content:""; position:absolute; inset:0; z-index:2; border-radius:5px; pointer-events:none; background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.18) 42%,transparent 50%); }
.kc-gw > .kc-card{ z-index:1; box-shadow:none; filter:drop-shadow(0 18px 30px rgba(0,0,0,.55)); }
.kc-card[data-n="5"] .kc-holo{ position:absolute; inset:0; z-index:2; mix-blend-mode:color-dodge; opacity:.55; pointer-events:none;
  background:linear-gradient(115deg,transparent 30%,color-mix(in srgb,var(--altin-1) 55%,transparent) 45%,rgba(255,255,255,.7) 50%,rgba(255,200,120,.5) 55%,transparent 70%) 0 0/250% 100%; animation:kcHolo 3.2s linear infinite; }
.kc-card[data-n="4"] .kc-holo{ position:absolute; inset:0; z-index:2; mix-blend-mode:screen; opacity:.35; pointer-events:none;
  background:linear-gradient(115deg,transparent 35%,rgba(210,170,255,.45) 50%,transparent 65%) 0 0/250% 100%; animation:kcHolo 4.4s linear infinite; }
@keyframes kcHolo{ from{ background-position:120% 0 } to{ background-position:-120% 0 } }
.kc-card .kc-tg{ position:absolute; z-index:4; top:9px; left:9px; display:flex; align-items:center; gap:5px; font-size:9px; font-weight:700; letter-spacing:.2em; text-transform:uppercase; color:var(--c); }
.kc-card .kc-tg::before{ content:""; width:7px; height:7px; border:1px solid var(--c); transform:rotate(45deg); background:color-mix(in srgb,var(--c) 40%,transparent); }
.kc-card .kc-tx{ position:absolute; z-index:4; left:10px; right:10px; bottom:10px; }
.kc-card .kc-st{ color:var(--c); font-size:11px; letter-spacing:1px; text-shadow:0 0 8px var(--c); }
.kc-card b{ display:block; margin-top:3px; font-size:14px; font-weight:700; line-height:1.15; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.kc-card small{ display:block; margin-top:2px; font-size:10px; color:rgba(255,255,255,.7); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.kc-card em{ display:block; margin-top:5px; font-style:normal; font-size:9px; letter-spacing:.12em; text-transform:uppercase; color:rgba(255,255,255,.45); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.kc-card .kc-new{ position:absolute; z-index:5; top:8px; right:8px; padding:2px 7px; border-radius:999px; font-size:9px; font-weight:800; letter-spacing:.08em; color:var(--murekkep-1); background:linear-gradient(90deg,var(--altin-1),var(--altin-1)); box-shadow:0 0 10px color-mix(in srgb,var(--altin-1) 80%,transparent); }
.kc-card .kc-ad{ position:absolute; z-index:5; top:8px; right:8px; padding:2px 7px; border-radius:999px; font-size:10px; font-weight:700; background:rgba(0,0,0,.55); border:1px solid rgba(255,255,255,.2); }
.kc-card.kc-yok{ filter:grayscale(1) brightness(.45); }
.kc-card.kc-yok b{ color:var(--yazi-2); }

/* ---------- mağazadaki çekiliş alanı ---------- */
.kc-hub{ position:relative; margin:8px 0 22px; padding:16px; border-radius:20px; overflow:hidden; color:var(--yazi-1);
  background:radial-gradient(ellipse at 75% 30%,#3b2d6e 0%,transparent 55%),radial-gradient(ellipse at 15% 90%,#14325e 0%,transparent 60%),linear-gradient(160deg,#0f1328,var(--gece-1));
  border:1px solid color-mix(in srgb,var(--altin-1) 35%,transparent); box-shadow:0 20px 50px -25px rgba(120,90,255,.6); }
.kc-hub::before{ content:""; position:absolute; inset:0; pointer-events:none; opacity:.55;
  background-image:radial-gradient(1px 1px at 12% 20%,var(--fildisi-1),transparent),radial-gradient(1px 1px at 32% 70%,#cfe0ff,transparent),radial-gradient(1.5px 1.5px at 58% 18%,var(--fildisi-1),transparent),radial-gradient(1px 1px at 82% 62%,var(--fildisi-1),transparent),radial-gradient(1px 1px at 92% 12%,var(--altin-0),transparent),radial-gradient(1px 1px at 46% 46%,var(--fildisi-1),transparent); }
.kc-hub .kc-ttl{ position:relative; font-size:11px; font-weight:700; letter-spacing:.32em; text-transform:uppercase; color:var(--altin-1); }
.kc-hub h3{ position:relative; margin:6px 0 2px; font-size:22px; font-weight:800; letter-spacing:.02em; }
.kc-hub p{ position:relative; margin:0; font-size:12px; color:rgba(255,255,255,.65); max-width:52%; }
.kc-hub .kc-msg,.kc-hub .kc-row{ max-width:none; }
.kc-fan{ position:absolute; right:6px; top:12px; width:40%; height:140px; perspective:700px; pointer-events:none; }
.kc-fan .kc-card{ position:absolute; width:64px; top:0; right:0; transform-origin:50% 120%; animation:kcFloat 4s ease-in-out infinite alternate; }
.kc-fan .kc-card:nth-child(1){ right:52px; transform:rotate(-14deg) translateY(10px); animation-delay:-1s }
.kc-fan .kc-card:nth-child(2){ right:26px; transform:rotate(-3deg); z-index:2; animation-delay:-2s }
.kc-fan .kc-card:nth-child(3){ right:0; transform:rotate(10deg) translateY(8px); animation-delay:-3s }
@keyframes kcFloat{ to{ translate:0 -6px } }
.kc-fan .kc-card small,.kc-fan .kc-card em,.kc-fan .kc-card .kc-tg{ display:none; } .kc-fan .kc-card b{ font-size:11px; } .kc-fan .kc-card .kc-st{ font-size:8px; }
.kc-btns{ position:relative; display:flex; gap:8px; margin-top:62px; }
.kc-b{ flex:1; min-height:48px; padding:6px 10px; border-radius:14px; border:1px solid rgba(255,255,255,.22); color:var(--yazi-1); font:inherit; cursor:pointer; text-align:center;
  background:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,.04)); position:relative; overflow:hidden; }
.kc-b.gold{ border-color:color-mix(in srgb,var(--altin-1) 70%,transparent); background:linear-gradient(180deg,var(--altin-1),var(--altin-2)); color:var(--murekkep-1); }
.kc-b span{ display:block; font-size:14px; font-weight:800; } .kc-b small{ display:block; font-size:11px; opacity:.8; }
.kc-b::after{ content:""; position:absolute; top:0; bottom:0; width:40%; left:-60%; transform:skewX(-20deg); background:linear-gradient(90deg,transparent,rgba(255,255,255,.45),transparent); }
.kc-b:hover::after,.kc-b:focus-visible::after{ animation:kcShine .7s ease-out; }
@keyframes kcShine{ to{ left:130%; } }
.kc-b:active{ transform:scale(.97); } .kc-b:disabled{ opacity:.5; cursor:not-allowed; }
.kc-b:focus-visible,.kc-link:focus-visible{ outline:2px solid var(--fildisi-1); outline-offset:2px; }
.kc-row{ position:relative; display:flex; justify-content:space-between; align-items:center; gap:8px; margin-top:10px; font-size:12px; color:rgba(255,255,255,.7); }
.kc-link{ padding:6px 10px; border-radius:999px; border:1px solid rgba(255,255,255,.2); background:rgba(0,0,0,.25); color:var(--yazi-1); font:inherit; font-size:12px; cursor:pointer; }
.kc-msg{ position:relative; min-height:16px; margin-top:6px; font-size:12px; color:#ff9a9a; }

/* ---------- açılış sahnesi (dilek ekranının içinde) ---------- */
.kc-stage{ position:absolute; inset:0; z-index:5; display:grid; place-items:center; }
.kc-one{ width:min(64vw,300px); perspective:1000px; text-align:center; }
.kc-one .kc-gw{ width:100%; animation:kcIn .9s cubic-bezier(.2,1.2,.3,1) both; filter:drop-shadow(0 0 40px color-mix(in srgb,var(--c) 70%,transparent)); }
@keyframes kcIn{ 0%{ opacity:0; transform:rotateY(180deg) scale(.55); filter:brightness(4); } 55%{ opacity:1; filter:brightness(1.6); } 100%{ transform:rotate(-2.5deg); filter:none; } }
.kc-one .kc-card b{ font-size:26px; } .kc-one .kc-card small{ font-size:13px; } .kc-one .kc-card em{ font-size:11px; } .kc-one .kc-card .kc-st{ font-size:18px; } .kc-one .kc-card .kc-tg{ font-size:11px; top:14px; left:14px; }
.kc-one .kc-card .kc-tx{ left:16px; right:16px; bottom:16px; } .kc-one .kc-card .kc-new{ font-size:11px; top:14px; right:14px; }
.kc-zoom .kc-card b{ font-size:26px; } .kc-zoom .kc-card small{ font-size:13px; } .kc-zoom .kc-card .kc-st{ font-size:18px; }
.kc-one .kc-rl{ margin-top:16px; font-size:12px; color:rgba(255,255,255,.6); animation:kcFade .5s .7s both; }
.kc-burst{ position:absolute; left:50%; top:50%; width:10px; height:10px; margin:-5px; border-radius:50%; border:2px solid var(--c); box-shadow:0 0 30px var(--c); pointer-events:none; animation:kcBurst .9s ease-out both; }
@keyframes kcBurst{ to{ transform:scale(60); opacity:0; } }
@keyframes kcFade{ from{ opacity:0; } }
.kc-skip{ position:absolute; z-index:7; top:calc(14px + env(safe-area-inset-top,0px)); right:14px; padding:8px 14px; border-radius:999px; border:1px solid rgba(255,255,255,.3); background:rgba(0,0,0,.35); color:var(--yazi-1); font:inherit; font-size:13px; cursor:pointer; }
.kc-cnt{ position:absolute; z-index:7; top:calc(20px + env(safe-area-inset-top,0px)); left:16px; font-size:12px; letter-spacing:.2em; color:rgba(255,255,255,.6); }
.kc-sum{ width:min(94vw,760px); text-align:center; }
.kc-sum h4{ margin:0 0 14px; font-size:13px; letter-spacing:.32em; text-transform:uppercase; color:var(--altin-1); animation:kcFade .5s both; }
.kc-grid{ display:grid; grid-template-columns:repeat(5,1fr); gap:8px; }
.kc-grid .kc-card{ animation:kcFlip .7s cubic-bezier(.2,1.1,.3,1) both; }
.kc-grid .kc-card b{ font-size:12px; } .kc-grid .kc-card small,.kc-grid .kc-card em{ display:none; } .kc-grid .kc-card .kc-tg{ display:none; }
@keyframes kcFlip{ from{ opacity:0; transform:perspective(700px) rotateY(-110deg) translateY(20px); } }
.kc-sum .kc-acts{ display:flex; gap:10px; justify-content:center; margin-top:18px; }
.kc-sum .kc-acts .kc-b{ flex:0 1 180px; }
@media (max-width:600px){ .kc-grid .kc-card b{ font-size:10px; } .kc-grid .kc-card .kc-st{ font-size:8px; } .kc-grid{ gap:5px; } }

/* ---------- koleksiyon ---------- */
.kc-col{ position:fixed; inset:0; z-index:80; display:flex; flex-direction:column; background:rgba(10,8,14,.97); color:var(--yazi-1); animation:kcFade .25s both; }
.kc-col header{ display:flex; align-items:center; gap:10px; padding:calc(14px + env(safe-area-inset-top,0px)) 16px 10px; }
.kc-col header h3{ flex:1; margin:0; font-size:18px; } .kc-col header span{ font-size:12px; color:rgba(255,255,255,.6); }
.kc-x{ width:38px; height:38px; border-radius:50%; border:1px solid rgba(255,255,255,.2); background:rgba(255,255,255,.06); color:var(--yazi-1); font-size:18px; cursor:pointer; }
.kc-chips{ display:flex; gap:6px; padding:0 16px 10px; }
.kc-chips button{ padding:6px 12px; border-radius:999px; border:1px solid rgba(255,255,255,.18); background:transparent; color:var(--yazi-1); font:inherit; font-size:12px; cursor:pointer; }
.kc-chips button[aria-pressed="true"]{ background:var(--fildisi-1); color:var(--murekkep-1); }
.kc-cg{ flex:1; overflow:auto; padding:4px 16px calc(24px + env(safe-area-inset-bottom,0px)); display:grid; grid-template-columns:repeat(auto-fill,minmax(104px,1fr)); grid-auto-rows:max-content; gap:10px; align-content:start; }
.kc-cg .kc-card{ cursor:pointer; } .kc-cg .kc-card em{ display:none; }
.kc-zoom{ position:fixed; inset:0; z-index:85; display:grid; place-items:center; background:rgba(0,0,0,.8); animation:kcFade .2s both; }
/* telefonda kart ekranı sabit: yana kaymaz, arkadaki sayfa kaymaz */
.kc-col,.kc-cg,.kc-zoom,.kc-lu{ overscroll-behavior:contain; }
.kc-zoom{ overflow-x:hidden; touch-action:pan-y; }
html.kc-kilit,html.kc-kilit body{ overflow:hidden !important; }
.kc-gi,.kc-zoom .kc-card{ -webkit-tap-highlight-color:transparent; -webkit-user-select:none; user-select:none; -webkit-touch-callout:none; }
.kc-gri canvas{ filter:grayscale(1) contrast(1.3) brightness(.8); transition:filter .2s; }
.kc-ks{ position:absolute; inset:0; z-index:6; overflow:hidden; pointer-events:none; background:rgba(0,0,0,.35); }
.kc-ring{ position:absolute; left:50%; top:46%; width:120vmin; height:120vmin; margin:-60vmin; border-radius:50%; border:3vmin solid var(--fildisi-1);
  box-shadow:0 0 40px var(--fildisi-1),inset 0 0 40px var(--fildisi-1); transform:scale(.1); opacity:0; animation:kcRing 1.5s cubic-bezier(.2,.8,.2,1) .15s both; }
@keyframes kcRing{ 0%{ opacity:0; transform:scale(.1) rotateX(65deg); } 25%{ opacity:1; } 100%{ opacity:.9; transform:scale(1) rotateX(65deg); } }
.kc-sl{ position:absolute; left:-20%; right:-20%; top:calc(36% + var(--j) * 9%); height:calc(10px + var(--j) * 6px); background:linear-gradient(90deg,transparent,#ff1f3d 15%,#ff6b7d 50%,#ff1f3d 85%,transparent);
  box-shadow:0 0 18px #ff1f3d,0 0 50px rgba(255,31,61,.6); transform:rotate(-14deg) scaleX(0); transform-origin:100% 50%; animation:kcSl .35s cubic-bezier(.7,0,.2,1) calc(.4s + var(--j) * .14s) both; }
@keyframes kcSl{ to{ transform:rotate(-14deg) scaleX(1); } }
.kc-ks em{ position:absolute; left:50%; top:46%; width:18px; height:30px; background:linear-gradient(135deg,rgba(255,255,255,.9),rgba(255,80,100,.6)); clip-path:polygon(50% 0,100% 40%,60% 100%,0 70%);
  opacity:0; animation:kcCam .9s cubic-bezier(.1,.8,.3,1) var(--d) both; }
@keyframes kcCam{ 0%{ opacity:1; transform:translate(0,0) rotate(0); } 100%{ opacity:0; transform:translate(calc(var(--x) * 45vw),calc(var(--y) * 40vh)) rotate(var(--r)); } }
.kc-dmg{ position:absolute; right:6%; top:calc(14% + env(safe-area-inset-top,0px)); text-align:right; color:var(--yazi-1); opacity:0; animation:kcFade .3s .5s both reverse; animation-direction:normal; }
.kc-dmg{ animation:kcDm .3s .5s both; } @keyframes kcDm{ from{ opacity:0; transform:translateX(20px); } to{ opacity:1; } }
.kc-dmg small{ display:block; padding:2px 10px; font-size:11px; letter-spacing:.14em; background:linear-gradient(90deg,transparent,rgba(0,0,0,.7)); }
.kc-dmg b{ font-size:44px; font-weight:800; font-style:italic; color:var(--altin-0); text-shadow:0 0 14px color-mix(in srgb,var(--altin-1) 90%,transparent),2px 2px 0 #b8620e; }
.kc-dt{ display:flex; align-items:center; justify-content:center; gap:4%; padding:calc(20px + env(safe-area-inset-top,0px)) 24px 24px; overflow:hidden;
  background:radial-gradient(ellipse at 62% 40%,#3a3170 0%,#141530 38%,var(--gece-0) 75%); }
.kc-dt::before{ content:""; position:absolute; inset:0; pointer-events:none; opacity:.7;
  background-image:radial-gradient(1px 1px at 20% 30%,var(--fildisi-1),transparent),radial-gradient(1px 1px at 70% 20%,#cfe0ff,transparent),radial-gradient(1.5px 1.5px at 85% 70%,var(--fildisi-1),transparent),radial-gradient(1px 1px at 40% 80%,var(--fildisi-1),transparent),radial-gradient(1px 1px at 55% 55%,var(--fildisi-1),transparent),radial-gradient(1px 1px at 10% 65%,var(--fildisi-1),transparent); }
.kc-dt::after{ content:""; position:absolute; left:40%; top:-10%; width:14%; height:70%; pointer-events:none; background:linear-gradient(180deg,rgba(255,255,255,.55),transparent); filter:blur(18px); transform:rotate(12deg); opacity:.6; }
.kc-dl{ position:relative; z-index:1; flex:0 0 min(30%,260px); }
.kc-dr{ position:relative; z-index:1; flex:1; max-width:640px; }
.kc-dh small{ display:block; font-size:11px; letter-spacing:.3em; text-transform:uppercase; color:var(--c); }
.kc-dh b{ display:block; margin:4px 0 2px; font-size:24px; } .kc-dh span{ font-size:13px; color:rgba(255,255,255,.6); }
.kc-cr{ display:block; width:100%; margin-top:10px; overflow:visible; }
.kc-p{ stroke:rgba(255,255,255,.7); stroke-width:.25; opacity:.28; filter:grayscale(1); transform-box:fill-box; transform-origin:center; animation:kcShard .8s cubic-bezier(.2,1,.3,1) calc(var(--i) * 80ms) backwards; }
.kc-p.on{ opacity:.95; filter:drop-shadow(0 0 1.6px #fff) drop-shadow(0 0 3px var(--c)); }
@keyframes kcShard{ from{ opacity:0; transform:scale(.6) rotate(-8deg); } }
.kc-crw{ position:relative; margin-top:10px; } .kc-crw .kc-cr{ margin:0; }
.kc-nodes{ position:absolute; inset:0; pointer-events:none; }
.kc-nd{ position:absolute; transform:translate(-50%,-50%); display:flex; align-items:center; gap:6px; padding:0; border:0; background:none; color:var(--yazi-1); font:inherit; cursor:pointer; pointer-events:auto; text-align:left; }
.kc-nd i{ flex:none; display:grid; place-items:center; width:30px; height:30px; border-radius:50%; background:rgba(10,10,20,.75); border:1.5px solid rgba(255,255,255,.55); font-style:normal; color:var(--c); font-size:15px;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect x='6' y='11' width='12' height='9' rx='2' fill='%23ddd'/%3E%3Cpath d='M8.5 11V8a3.5 3.5 0 0 1 7 0v3' fill='none' stroke='%23ddd' stroke-width='2'/%3E%3C/svg%3E"); background-size:15px; background-position:center; background-repeat:no-repeat; }
.kc-nd.on i{ background-image:none; border-color:var(--c); box-shadow:0 0 12px var(--c); }
.kc-nd span{ font-size:11px; line-height:1.15; text-shadow:0 1px 3px var(--gece-0); max-width:90px; } .kc-nd em{ display:block; font-style:normal; font-size:14px; font-weight:700; }
.kc-nd:focus-visible i{ outline:2px solid var(--fildisi-1); outline-offset:2px; }
.kc-dm{ margin:14px 0 0; min-height:18px; font-size:13px; color:rgba(255,255,255,.75); }
.kc-dt .kc-dl .kc-card{ width:100%; animation:none; }
.kc-nd.on span{ text-shadow:0 0 4px var(--gece-0),0 1px 3px var(--gece-0); }
/* koleksiyon: kartın altında seviye şeridi */
.kc-gi{ content-visibility:auto; contain-intrinsic-size:auto 104px auto 220px; display:block; cursor:pointer; border-radius:6px; transition:transform .15s; }
@media (hover:hover){ .kc-gi:hover{ transform:translateY(-3px); } } .kc-gi:focus-visible{ outline:2px solid var(--fildisi-1); outline-offset:3px; }
.kc-gi .kc-cs{ position:relative; display:block; isolation:isolate; padding:5%; border-radius:4px; border:1px solid rgba(255,255,255,.55); background:linear-gradient(135deg,rgba(255,255,255,.2),rgba(255,255,255,.04) 45%,rgba(255,255,255,.12)); }
.kc-gi .kc-cs::before{ content:""; position:absolute; inset:0; z-index:-1; transform:translate(5%,3%); border-radius:4px; border:1px solid rgba(255,255,255,.28); background:rgba(255,255,255,.05); }
.kc-gi .kc-cs .kc-card{ border-radius:2px; }
.kc-gi.yok .kc-cs{ border-color:rgba(255,255,255,.2); background:rgba(255,255,255,.03); }
.kc-gi .kc-lv{ margin-top:7px; border-radius:3px; }
.kc-lv{ display:block; margin-top:-1px; padding:3px 0; text-align:center; font-size:12px; font-weight:700; color:var(--yazi-1); background:#1c1822; border-radius:0 0 6px 6px; box-shadow:inset 0 2px 0 rgba(255,255,255,.08); }
.kc-gi.yok .kc-lv{ color:var(--murekkep-2); }
/* kart ekranı */
.kc-ke{ display:flex; align-items:center; justify-content:center; gap:4%; padding:calc(20px + env(safe-area-inset-top,0px)) 28px 24px; overflow:hidden;
  background:radial-gradient(ellipse at 30% 20%,#2c2232 0%,transparent 55%),radial-gradient(ellipse at 80% 70%,#2a2030 0%,transparent 55%),linear-gradient(180deg,var(--gece-1),var(--gece-1)); }
.kc-ke::before{ content:""; position:absolute; inset:0; pointer-events:none; opacity:.8;
  background-image:radial-gradient(1px 1px at 12% 18%,var(--fildisi-1),transparent),radial-gradient(1px 1px at 33% 72%,#cfe0ff,transparent),radial-gradient(1.4px 1.4px at 58% 12%,var(--fildisi-1),transparent),radial-gradient(1px 1px at 76% 44%,var(--fildisi-1),transparent),radial-gradient(1px 1px at 91% 82%,var(--fildisi-1),transparent),radial-gradient(1px 1px at 47% 38%,var(--fildisi-1),transparent),radial-gradient(1px 1px at 22% 50%,var(--fildisi-1),transparent),radial-gradient(1.2px 1.2px at 68% 90%,var(--fildisi-1),transparent); }
.kc-uf{ position:absolute; left:-20%; right:20%; bottom:-62%; height:90%; border-radius:50%; pointer-events:none;
  background:radial-gradient(ellipse at 50% 0%,color-mix(in srgb,var(--altin-0) 45%,transparent),rgba(140,110,90,.2) 30%,transparent 62%);
  box-shadow:0 -2px 30px color-mix(in srgb,var(--altin-0) 35%,transparent); border-top:1px solid color-mix(in srgb,var(--altin-0) 55%,transparent); }
.kc-uf::after{ content:""; position:absolute; left:22%; right:22%; top:-6px; height:22px; border-radius:50%; filter:blur(8px);
  background:linear-gradient(90deg,transparent,#ff7ab6,var(--altin-1),#7cf0c8,#7ab8ff,#c28bff,transparent); opacity:.7; }
.kc-kl{ position:relative; z-index:1; flex:0 0 min(26%,250px); animation:kcFloat3 5s ease-in-out infinite alternate; }
@keyframes kcFloat3{ to{ transform:translateY(-8px); } }
.kc-kl .kc-card{ width:100%; animation:none; }
.kc-kr{ position:relative; z-index:1; flex:0 1 330px; max-height:100%; overflow:auto; color:var(--yazi-1); }
.kc-kt{ display:flex; align-items:center; gap:8px; } .kc-kt b{ flex:1; font-size:24px; font-weight:700; }
.kc-kk{ width:22px; height:22px; border-radius:50%; background:rgba(255,255,255,.14) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect x='6' y='11' width='12' height='9' rx='2' fill='%23eee'/%3E%3Cpath d='M8.5 11V8a3.5 3.5 0 0 1 7 0v3' fill='none' stroke='%23eee' stroke-width='2'/%3E%3C/svg%3E") center/13px no-repeat; }
.kc-yol{ margin-top:6px; padding:4px 10px; font-size:13px; background:linear-gradient(90deg,rgba(255,255,255,.12),transparent); }
.kc-yol span{ margin-right:6px; color:var(--c); }
.kc-dia{ display:flex; gap:5px; margin:10px 0 6px 2px; }
.kc-dia i{ width:9px; height:9px; transform:rotate(45deg); border:1px solid rgba(255,255,255,.45); }
.kc-dia i.on{ background:var(--c); border-color:var(--c); box-shadow:0 0 6px var(--c); }
.kc-lvr{ display:flex; align-items:center; justify-content:space-between; font-size:17px; } .kc-lvr small{ color:#7f88b0; }
.kc-mini{ width:26px; height:26px; border-radius:50%; border:1px solid rgba(255,255,255,.4); background:rgba(255,255,255,.08); color:var(--yazi-1); cursor:pointer; }
.kc-bar{ height:3px; margin:6px 0 14px; background:rgba(255,255,255,.18); } .kc-bar i{ display:block; height:100%; background:var(--fildisi-1); transition:width .5s cubic-bezier(.2,.9,.25,1); }
.kc-st3{ margin:0; } .kc-st3 div{ display:flex; justify-content:space-between; padding:6px 4px; border-bottom:1px solid rgba(255,255,255,.08); }
.kc-st3 dt{ display:flex; align-items:center; gap:8px; } .kc-st3 svg{ width:15px; height:15px; fill:none; stroke:var(--fildisi-1); stroke-width:1.6; stroke-linecap:round; stroke-linejoin:round; }
.kc-st3 dd{ margin:0; font-weight:700; font-variant-numeric:tabular-nums; }
.kc-kr h4{ display:flex; align-items:center; gap:10px; margin:16px 0 8px; font-size:14px; font-weight:600; color:#c9cde0; }
.kc-kr h4::after{ content:""; flex:1; height:1px; background:rgba(255,255,255,.3); }
.kc-yt{ margin:0; font-size:14px; line-height:1.5; color:#aab1cc; } .kc-yt b{ display:block; color:var(--yazi-1); margin-bottom:2px; }
.kc-km{ min-height:16px; margin:8px 0 0; font-size:13px; color:#ff9a9a; }
.kc-kb{ display:flex; gap:10px; margin-top:12px; }
.kc-btn{ flex:1; min-height:42px; border-radius:21px; border:0; background:var(--fildisi-1); color:#15161c; font:inherit; font-size:15px; font-weight:600; cursor:pointer; box-shadow:0 4px 14px -6px rgba(0,0,0,.6); }
.kc-btn small{ display:block; font-size:11px; font-weight:500; color:var(--murekkep-1); } .kc-btn:disabled{ opacity:.55; cursor:default; }
.kc-btn:hover:not(:disabled){ background:var(--fildisi-1); } .kc-btn:focus-visible,.kc-mini:focus-visible{ outline:2px solid var(--fildisi-1); outline-offset:2px; }
@media (max-width:700px){ .kc-ke{ flex-direction:column; justify-content:flex-start; overflow-x:hidden; overflow-y:auto; gap:22px; padding-top:calc(56px + env(safe-area-inset-top,0px)); }
  .kc-kl{ flex:none; width:48%; max-width:220px; } .kc-kr{ flex:none; width:100%; max-height:none; overflow:visible; } .kc-uf{ bottom:auto; top:46%; height:60%; left:-40%; right:-40%; } }
/* seviye atlama */
.kc-lu{ position:fixed; inset:0; z-index:90; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:22px; background:rgba(8,9,20,.55);
  -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px); animation:kcFade .25s both; cursor:pointer; }
.kc-lub{ position:relative; width:100%; display:flex; align-items:center; gap:6%; padding:22px 8%; background:rgba(0,0,0,.88);
  border-top:1px solid color-mix(in srgb,var(--altin-2) 60%,transparent); border-bottom:1px solid color-mix(in srgb,var(--altin-2) 60%,transparent); box-shadow:0 0 0 6px rgba(0,0,0,.35); animation:kcBand .45s cubic-bezier(.2,.9,.25,1) both; }
@keyframes kcBand{ from{ transform:scaleY(0); } }
.kc-lua{ position:relative; flex:none; width:min(30vw,170px); aspect-ratio:1; }
.kc-beam{ position:absolute; left:50%; top:-60vh; bottom:-60vh; width:72%; transform:translateX(-50%); background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--altin-2) 35%,transparent),color-mix(in srgb,var(--altin-0) 55%,transparent),color-mix(in srgb,var(--altin-2) 35%,transparent),transparent); animation:kcBeam .7s ease both; }
@keyframes kcBeam{ from{ opacity:0; transform:translateX(-50%) scaleX(0); } }
.kc-lua svg{ position:relative; width:100%; height:100%; overflow:visible; filter:drop-shadow(0 0 10px var(--altin-1)) drop-shadow(0 0 24px color-mix(in srgb,var(--altin-1) 60%,transparent)); animation:kcEm .7s cubic-bezier(.2,1.3,.3,1) .1s both; }
@keyframes kcEm{ from{ opacity:0; transform:scale(.4) rotate(-30deg); } }
.kc-lua .r1{ fill:color-mix(in srgb,var(--altin-2) 25%,transparent); stroke:var(--altin-1); stroke-width:1.5; } .kc-lua .r2{ fill:none; stroke:color-mix(in srgb,var(--altin-0) 50%,transparent); stroke-width:.6; stroke-dasharray:2 3; animation:spin 12s linear infinite; transform-origin:50% 50%; }
.kc-lua .em{ fill:#fff4d6; } .kc-lua .em2{ fill:var(--altin-2); }
.kc-lut{ color:var(--yazi-1); cursor:default; } .kc-lut h3{ margin:0 0 12px; font-size:24px; font-weight:600; }
.kc-luv{ font-size:20px; margin-bottom:12px; } .kc-luv span{ color:var(--altin-1); margin:0 8px; } .kc-luv b{ color:var(--altin-1); font-weight:600; }
.kc-lut dl{ margin:0; } .kc-lut dl div{ display:grid; grid-template-columns:90px 50px 70px; gap:10px; padding:3px 0; font-size:14px; }
.kc-lut dd{ margin:0; text-align:right; font-variant-numeric:tabular-nums; } .kc-lut dd.up{ color:var(--yazi-1); } .kc-lut dd.up::first-letter{ }
.kc-lut dd.up{ color:var(--yazi-1); } .kc-lut dd.up{ text-shadow:0 0 6px color-mix(in srgb,var(--altin-1) 60%,transparent); }
.kc-lu > p{ margin:0; font-size:14px; color:rgba(255,255,255,.75); }
@media (max-width:600px){ .kc-lub{ flex-direction:column; gap:14px; padding:22px 20px; text-align:center; } .kc-lut dl div{ grid-template-columns:80px 50px 70px; } .kc-lua{ width:120px; } }
.kc-yi{ display:inline-block; width:1.35em; height:1.35em; margin-right:4px; vertical-align:-.3em; }
.kc-yi svg,.kc-yb svg{ width:100%; height:100%; fill:none; stroke:var(--fildisi-1); stroke-width:1.6; stroke-linecap:round; stroke-linejoin:round; }
.kc-yi svg circle:first-child{ fill:rgba(0,0,0,.45); stroke:rgba(255,255,255,.7); }
.kc-yb{ display:inline-block; flex:none; width:44px; height:44px; filter:drop-shadow(0 0 6px rgba(255,255,255,.35)); }
.kc-yb svg circle:first-child{ fill:rgba(255,255,255,.06); stroke:rgba(255,255,255,.55); }
/* tek kart açılışı: alttan beyaz, üstte koyu lacivert; solda etiket, sağ altta ek kutu */
.hy-w.kc-ac::after{ content:""; position:absolute; inset:0; z-index:4; pointer-events:none;
  background:linear-gradient(0deg,rgba(235,240,255,.9) 0%,rgba(160,180,235,.45) 18%,transparent 45%),linear-gradient(90deg,transparent 46%,rgba(255,255,255,.12) 49%,rgba(255,255,255,.12) 51%,transparent 54%); animation:kcFade .5s both; }
.kc-ac .kc-one{ width:min(52vw,280px); }
.kc-ac .kc-one .kc-gw{ transform:rotate(-3deg); }
.kc-lab{ position:absolute; z-index:6; left:max(4%,16px); top:46%; display:flex; flex-direction:column; align-items:flex-start; gap:6px; animation:kcLab .5s .35s cubic-bezier(.2,.9,.25,1) both; }
@keyframes kcLab{ from{ opacity:0; transform:translateX(-30px); } }
.kc-tag{ padding:2px 10px; background:var(--fildisi-1); color:#14151c; font-size:13px; font-weight:700; } .kc-tag small{ margin-left:6px; font-size:9px; font-weight:500; color:var(--murekkep-2); }
.kc-lbn{ display:flex; align-items:center; gap:10px; padding:6px 40px 6px 8px; background:linear-gradient(90deg,rgba(0,0,0,.75),transparent); }
.kc-lbn b{ display:block; font-size:22px; color:var(--yazi-1); } .kc-lbn em{ display:block; font-style:normal; font-size:12px; letter-spacing:2px; color:var(--c); }
.kc-bon{ position:absolute; z-index:6; right:0; bottom:16%; display:flex; align-items:center; gap:10px; padding:10px 18px 10px 10px; background:var(--fildisi-1); color:#14151c; font-size:13px; line-height:1.3;
  animation:kcBon .5s .6s cubic-bezier(.2,.9,.25,1) both; } .kc-bon b{ font-size:14px; }
.kc-bon i{ display:grid; place-items:center; width:40px; height:40px; background:linear-gradient(135deg,#6c4cc9,#3a2a80); color:#e0d4ff; font-style:normal; font-size:20px; }
@keyframes kcBon{ from{ opacity:0; transform:translateX(40px); } }
.kc-skip{ display:grid; place-items:center; width:42px; height:32px; padding:0; border-radius:4px; }
.kc-skip svg{ width:18px; height:18px; fill:var(--fildisi-1); stroke:var(--fildisi-1); stroke-width:2; }
@media (max-width:600px){ .kc-lab{ top:auto; bottom:8%; } .kc-ac .kc-one{ margin-top:-18vh; } .kc-bon{ bottom:auto; top:calc(64px + env(safe-area-inset-top,0px)); } }
/* çekiliş sonucu: çapraz, basamaklı paneller */
.kc-sum{ max-height:100%; overflow:auto; padding:calc(56px + env(safe-area-inset-top,0px)) 8px 0; scrollbar-width:none; }
.kc-sum .kc-acts{ position:sticky; bottom:0; padding:14px 0 calc(16px + env(safe-area-inset-bottom,0px)); background:linear-gradient(0deg,rgba(5,7,13,.95) 60%,transparent); }
.kc-wr{ padding:20px 10px 30px; }
.kc-sum h4{ display:flex; align-items:center; gap:8px; justify-content:flex-start; color:#e8e4d8; letter-spacing:.1em; text-transform:none; font-size:16px; }
.kc-sum h4 i{ font-style:normal; color:var(--altin-1); }
.kc-wr{ display:grid; grid-template-columns:repeat(3,1fr); gap:14px 16px; transform:rotate(-8deg) skewX(-4deg); margin:24px 0; }
.kc-wr .kc-pn:nth-child(3n+2){ margin-top:22px; } .kc-wr .kc-pn:nth-child(3n){ margin-top:44px; }
.kc-pn{ --c:#79b8ff; position:relative; display:flex; align-items:center; justify-content:space-between; gap:6px; height:104px; padding:0 10px 0 14px;
  background:linear-gradient(135deg,#1a1d2c,var(--gece-1)); border-bottom:3px solid #3f6fe0; box-shadow:0 10px 24px -10px rgba(0,0,0,.8); animation:kcPn .5s cubic-bezier(.2,.9,.25,1) var(--d) both; }
.kc-pn[data-n="4"]{ --c:#c28bff; background:linear-gradient(135deg,#7b49d6,#3d2192); border-bottom-color:#b88bff; box-shadow:0 0 22px rgba(170,110,255,.6); }
.kc-pn[data-n="5"]{ --c:var(--altin-1); background:linear-gradient(135deg,var(--altin-2),#6b4310); border-bottom-color:var(--altin-1); box-shadow:0 0 26px color-mix(in srgb,var(--altin-1) 70%,transparent); }
@keyframes kcPn{ from{ opacity:0; transform:translateX(60px); } }
.kc-pl{ display:flex; flex-direction:column; align-items:center; gap:3px; min-width:0; } .kc-pl .kc-yb{ width:34px; height:34px; }
.kc-pl em{ font-style:normal; font-size:10px; letter-spacing:1px; color:var(--c); } .kc-pl small{ max-width:70px; font-size:9px; color:rgba(255,255,255,.6); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.kc-pst{ position:relative; flex:none; width:56px; margin-top:-34px; transform:rotate(8deg) skewX(4deg); }
.kc-pst::before{ content:""; position:absolute; inset:0; transform:translate(5px,-5px); border:1px solid rgba(255,255,255,.4); background:rgba(255,255,255,.08); }
.kc-pst .kc-card{ width:100%; } .kc-pst .kc-card .kc-tx,.kc-pst .kc-card .kc-tg{ display:none; }
.kc-nw{ position:absolute; z-index:3; right:6px; top:-10px; padding:1px 9px; border-radius:8px 8px 8px 0; background:linear-gradient(90deg,#ffb347,#ff8a1f); color:#2b1600; font-size:10px; font-weight:800; transform:rotate(8deg); }
.kc-cv{ position:absolute; left:0; right:0; bottom:-18px; text-align:center; font-size:9px; color:rgba(255,255,255,.7); transform:rotate(8deg) skewX(4deg); }
@media (max-width:600px){ .kc-wr{ grid-template-columns:repeat(2,1fr); gap:12px; transform:rotate(-6deg); } .kc-wr .kc-pn:nth-child(3n+2),.kc-wr .kc-pn:nth-child(3n){ margin-top:0; } .kc-wr .kc-pn:nth-child(2n){ margin-top:22px; }
  .kc-pn{ height:86px; } .kc-pst{ width:46px; } }
/* yükseliş (altın) */
.kc-asc .kc-lub{ border-color:rgba(220,226,240,.7); }
.kc-asc .kc-beam{ background:linear-gradient(90deg,transparent,rgba(210,218,235,.3),rgba(245,247,252,.55),rgba(210,218,235,.3),transparent); }
.kc-asc .kc-lua svg{ filter:drop-shadow(0 0 10px #e6ebf5) drop-shadow(0 0 24px rgba(220,228,245,.55)); }
.kc-asc .kc-lua .r1{ fill:rgba(200,210,230,.2); stroke:var(--fildisi-1); } .kc-asc .kc-lua .r2{ stroke:rgba(235,240,250,.5); }
.kc-asc .kc-lua .em{ fill:var(--fildisi-1); } .kc-asc .kc-lua .em2{ fill:#8c95ab; }
.kc-asc .kc-luv span,.kc-asc .kc-luv b{ color:var(--yazi-1); }
.kc-ad2{ display:flex; align-items:center; gap:10px; margin-bottom:8px; } .kc-ad2 .kc-dia{ margin:0; } .kc-ad2 .kc-dia i.on{ background:var(--fildisi-1); border-color:var(--fildisi-1); box-shadow:0 0 6px var(--fildisi-1); }
.kc-ar{ color:var(--altin-1); } .kc-cap2{ margin:-6px 0 10px; font-size:13px; color:rgba(255,255,255,.65); }
.kc-dx{ position:absolute; z-index:2; top:calc(14px + env(safe-area-inset-top,0px)); right:14px; }
@media (max-width:700px){ .kc-dt{ flex-direction:column; justify-content:flex-start; gap:18px; overflow-x:hidden; overflow-y:auto; } .kc-dl{ flex:none; width:42%; max-width:200px; margin-top:44px; } .kc-dr{ width:100%; } .kc-nd span{ max-width:70px; font-size:10px; } }
.kc-zoom .kc-card{ width:min(70vw,320px); animation:kcIn .6s cubic-bezier(.2,1.2,.3,1) both; }
/* kart ekranı / takımyıldız: kart cam çerçevesine oturur, büyüyüp dönmez (telefonda ekran kaymasın) */
.kc-zoom .kc-kl .kc-card,.kc-zoom .kc-dl .kc-card{ width:100%; animation:none; }
.kc-zoom .kc-kl .kc-gw,.kc-zoom .kc-dl .kc-gw{ animation:kcGir .45s cubic-bezier(.2,.9,.25,1) both; }
@keyframes kcGir{ from{ opacity:0; transform:translateY(14px) rotate(-2.5deg) scale(.96); } to{ opacity:1; transform:rotate(-2.5deg); } }
@media (max-width:700px){ .kc-uf{ left:0; right:0; } }
.pf-kc{ display:inline-flex; align-items:center; gap:6px; }
@media (prefers-reduced-motion:reduce){ .kc-kl,.kc-lub,.kc-beam,.kc-lua svg,.kc-lua .r2,.kc-card .kc-holo,.kc-fan .kc-card,.kc-one .kc-card,.kc-grid .kc-card,.kc-zoom .kc-card,.kc-burst{ animation:none !important; } }
/* === örnek düzene göre: kart ekranı temiz kart + ışık zemini; seviye atlama şeridi === */
.kc-ke .kc-kl{ animation:none; }
.kc-ke .kc-kl .kc-gw{ animation:kcGir .45s cubic-bezier(.2,.9,.25,1) both, kcFloat4 5s ease-in-out .5s infinite alternate; }
@keyframes kcFloat4{ from{ transform:rotate(-2.5deg) translateY(0); } to{ transform:rotate(-2.5deg) translateY(-8px); } }
.kc-ke .kc-card .kc-tg,.kc-ke .kc-card .kc-tx b,.kc-ke .kc-card .kc-tx small,.kc-ke .kc-card .kc-tx em,.kc-ke .kc-card .kc-ad{ display:none; }
.kc-ke .kc-card .kc-tx{ background:none; }
.kc-ke .kc-uf{ position:absolute; z-index:-1; left:-55%; right:-55%; top:auto; bottom:-40px; height:80px; border:0; border-radius:50%; box-shadow:none;
  background:radial-gradient(ellipse at 50% 45%,rgba(246,236,218,.5),rgba(200,170,140,.2) 38%,rgba(140,110,90,.08) 58%,transparent 72%); }
.kc-ke .kc-uf::after{ left:20%; right:20%; top:34px; height:10px; filter:blur(5px); opacity:.55;
  background:linear-gradient(90deg,transparent,#ff9ac6 20%,var(--altin-1) 36%,#9ff0d0 52%,#9cc6ff 68%,#d6a8ff 82%,transparent); }
@media (max-width:700px){ .kc-ke .kc-kl{ margin-bottom:34px; } .kc-ke .kc-uf{ left:-80%; right:-80%; } }
.kc-lu{ gap:18px; background:rgba(8,9,20,.45); }
.kc-lub{ align-items:center; gap:26px; padding:26px max(18px,9%) 30px; background:rgba(4,5,9,.9); border:0; box-shadow:none; overflow:visible; }
.kc-lub::before,.kc-lub::after{ content:""; position:absolute; left:0; right:0; height:1px; background:color-mix(in srgb,var(--altin-2) 55%,transparent); }
.kc-lub::before{ top:-7px; } .kc-lub::after{ bottom:-7px; }
.kc-lut{ position:relative; }
.kc-lua{ width:min(28vw,150px); }
.kc-beam{ width:90%; background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--altin-2) 16%,transparent) 20%,color-mix(in srgb,var(--altin-1) 32%,transparent) 42%,color-mix(in srgb,var(--altin-0) 50%,transparent) 50%,color-mix(in srgb,var(--altin-1) 32%,transparent) 58%,color-mix(in srgb,var(--altin-2) 16%,transparent) 80%,transparent); }
.kc-lut h3{ font-size:22px; font-weight:600; margin:0 0 10px; }
.kc-luv{ font-size:19px; font-weight:600; margin-bottom:10px; } .kc-luv span{ font-size:15px; }
.kc-lut dl div{ grid-template-columns:minmax(74px,auto) 38px 16px 52px; gap:8px; align-items:center; padding:2px 0; font-size:14px; }
.kc-lut dt{ display:flex; align-items:center; gap:6px; font-size:13.5px; color:var(--yazi-1); }
.kc-lut dt svg{ width:12px; height:12px; fill:none; stroke:var(--fildisi-1); stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round; }
.kc-lut dd.ok{ text-align:center; color:var(--murekkep-2); font-size:15px; }
.kc-lut dd.up{ display:flex; align-items:center; justify-content:flex-end; gap:3px; color:var(--yazi-1); text-shadow:none; font-weight:600; }
.kc-lut dd.up i{ width:0; height:0; border-left:4px solid transparent; border-right:4px solid transparent; border-bottom:6px solid var(--altin-1); }
.kc-asc .kc-lut dd.up i{ border-bottom-color:var(--fildisi-1); } .kc-asc .kc-lub::before,.kc-asc .kc-lub::after{ background:rgba(220,226,240,.6); }
.kc-lu > p{ font-size:13px; color:rgba(255,255,255,.7); }
.kc-lub{ background-image:radial-gradient(circle,rgba(255,255,255,.09) 1px,transparent 1.3px); background-size:5px 5px; background-position:0 100%; background-repeat:repeat-x; }
@media (max-width:600px){ .kc-lub{ flex-direction:row; text-align:left; gap:16px; padding:22px 16px 28px; } .kc-lua{ width:96px; } .kc-lut h3{ font-size:19px; } .kc-luv{ font-size:16px; }
  .kc-lut dl div{ grid-template-columns:minmax(66px,auto) 30px 12px 44px; gap:6px; font-size:13px; } .kc-ad2{ justify-content:flex-start; } }

`;
document.head.appendChild(css);

/* ---------- veri ---------- */
let KARTLAR = null;
async function kartlar() {
  if (KARTLAR) return KARTLAR;
  const r = await supabase.from('kartlar').select('id,ad,rol,hikaye,donem,nadirlik,sira').eq('aktif', true).order('sira');
  KARTLAR = r.error ? [] : (r.data || []);
  return KARTLAR;
}
async function uid() { try { const s = await supabase.auth.getSession(); return s.data.session ? s.data.session.user.id : null; } catch (_) { return null; } }

/* ---------- yol simgeleri: Aşk / İntikam / Savaş ---------- */
const YOLSVG = {
  ask: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14.5"/><path d="M16 25s-8-5-8-11a4.4 4.4 0 0 1 8-2.6A4.4 4.4 0 0 1 24 14c0 6-8 11-8 11Z"/><path d="M4 16h4M24 16h4" /></svg>',
  intikam: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14.5"/><path d="M16 4 19 16 16 28 13 16Z"/><path d="M9 11 16 16 23 11M9 21 16 16 23 21"/></svg>',
  savas: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14.5"/><path d="M8 8 24 24M24 8 8 24"/><path d="M6 10 10 6M22 6 26 10M6 22 10 26M26 22 22 26"/><circle cx="16" cy="16" r="3"/></svg>'
};
const yolIkon = k => YOLSVG[yolOf(k)] || YOLSVG.savas;

/* ---------- kart görseli ---------- */
const resimIste = (art, k) => { try { if (window.__kartResim) window.__kartResim(k).then(u => { if (u) art.style.backgroundImage = `url("${u}")`; }); } catch (_) {} };
const resimIO = window.IntersectionObserver ? new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; resimIO.unobserve(e.target); const k = e.target.__kart; delete e.target.__kart; if (k) resimIste(e.target, k); }), { rootMargin: '300px' }) : null;
function resimBekle(art, k) { if (!resimIO) return resimIste(art, k); art.__kart = k; resimIO.observe(art); }
function cardEl(k, o) {
  o = o || {};
  const n = Number(k.nadirlik) || 3, T = TIER[n];
  const el = document.createElement('div'); el.className = 'kc-card'; el.dataset.n = n;
  el.setAttribute('role', 'img'); el.setAttribute('aria-label', `${k.ad}, ${n} yıldız, ${k.donem || k.hikaye}`);
  el.insertAdjacentHTML('beforeend', '<i class="kc-sp" aria-hidden="true"></i>');   // 2:3 yüksekliği bu verir (içerik mutlak konumlu)
  const art = document.createElement('div'); art.className = 'kc-art';
  try { const u = window.__kapak && window.__kapak(k.hikaye); if (u) art.style.backgroundImage = `url("${u}")`; } catch (_) {}
  // kart resmi dosyası (varlik.js) varsa konur
  // ekrana yaklaşınca istenir: koleksiyonda 130 kartın resmi birden sıraya girmez, görünenler önce gelir
  resimBekle(art, k);
  el.appendChild(art);
  el.insertAdjacentHTML('beforeend', `<div class="kc-holo"></div><span class="kc-tg">${T.ad}</span><div class="kc-tx"><div class="kc-st"><i class="kc-yi">${yolIkon(k)}</i>${'★'.repeat(n)}</div><b>${esc(k.ad)}</b><small>${esc(k.rol)}</small><em>${esc(k.donem || k.hikaye)}</em></div>`);
  if (o.yeni) el.insertAdjacentHTML('beforeend', '<span class="kc-new">YENİ</span>');
  else if (o.adet > 1) el.insertAdjacentHTML('beforeend', `<span class="kc-ad">×${o.adet}</span>`);
  if (o.yok) el.classList.add('kc-yok');
  if (!o.cam) return el;
  const gw = document.createElement('div'); gw.className = 'kc-gw'; gw.dataset.n = n; gw.appendChild(el);
  return gw;
}

/* ---------- açılış: kartlar tek tek, sonra özet ---------- */
function reveal(host, list, close, again) {
  const stage = document.createElement('div'); stage.className = 'kc-stage'; host.appendChild(stage);
  const cnt = document.createElement('div'); cnt.className = 'kc-cnt';
  const skip = document.createElement('button'); skip.type = 'button'; skip.className = 'kc-skip'; skip.setAttribute('aria-label', 'Atla'); skip.innerHTML = '<svg viewBox="0 0 20 20"><path d="M4 4l9 6-9 6Z"/><path d="M15 4v12"/></svg>';
  let i = -1, ended = false;
  if (list.length > 1) host.append(cnt, skip);
  function one() {
    i++;
    if (i >= list.length) return summary();
    const k = list[i]; stage.replaceChildren();
    if (k.nadirlik === 5 && !reduce && !k._kesik) { k._kesik = 1; i--; kesik(host, one); return; }   // 5★: önce kesik sahnesi
    if (window.__lefSes) { window.__lefSes.play('kart'); if (k.nadirlik >= 4 || i === 0) window.__lefSes.play('yildiz' + k.nadirlik, .12); }
    host.style.setProperty('--c', TIER[k.nadirlik].c);
    const wrap = document.createElement('div'); wrap.className = 'kc-one';
    const b = document.createElement('div'); b.className = 'kc-burst'; b.style.setProperty('--c', TIER[k.nadirlik].c);
    host.classList.add('kc-ac');
    wrap.appendChild(cardEl(k, { yeni: k.yeni, cam: true }));
    const lab = document.createElement('div'); lab.className = 'kc-lab';
    lab.innerHTML = `<span class="kc-tag">Kart <small>${esc(k.donem || k.hikaye)}</small></span><div class="kc-lbn"><i class="kc-yb">${yolIkon(k)}</i><div><b>${esc(k.ad)}</b><em>${'★'.repeat(k.nadirlik)}</em></div></div>`;
    const ex = document.createElement('div'); ex.className = 'kc-bon';
    ex.innerHTML = k.yeni ? '<i>✦</i><span>Yeni kart<br><b>Koleksiyona eklendi</b></span>' : '<i>◆</i><span>Kopya kart<br><b>Takımyıldız kristali ×1</b></span>';
    wrap.insertAdjacentHTML('beforeend', `<div class="kc-rl">${list.length > 1 ? 'Devam etmek için dokun' : 'Kapatmak için dokun'}</div>`);
    stage.append(b, lab, wrap, ex);
    cnt.textContent = (i + 1) + ' / ' + list.length;
    if (navigator.vibrate && k.nadirlik >= 4) { try { navigator.vibrate(k.nadirlik === 5 ? [30, 40, 60] : 25); } catch (_) {} }
  }
  let kesikte = false;
  function kesik(h, sonra) {   // siyah-beyaz dünya, beyaz ışık halkası, kırmızı çapraz kesikler, saçılan cam
    kesikte = true;
    const o = document.createElement('div'); o.className = 'kc-ks'; o.setAttribute('aria-hidden', 'true');
    o.innerHTML = '<i class="kc-ring"></i>' + [0, 1, 2].map(j => `<b class="kc-sl" style="--j:${j}"></b>`).join('') +
      Array.from({ length: 14 }, (_, j) => `<em style="--x:${(Math.random() * 2 - 1).toFixed(2)};--y:${(Math.random() * 2 - 1).toFixed(2)};--r:${Math.round(Math.random() * 360)}deg;--d:${(.45 + j * .02).toFixed(2)}s"></em>`).join('') +
      '<span class="kc-dmg"><small>EFSANEVİ</small><b>0</b></span>';
    h.classList.add('kc-gri'); h.appendChild(o);
    if (window.__lefSes) { window.__lefSes.play('kart'); window.__lefSes.play('patlama', .45); window.__lefSes.play('patlama', .75); }
    const sayi = o.querySelector('.kc-dmg b'), hedef = 5000 + Math.floor(Math.random() * 5000), t0 = performance.now();
    (function say(t) { const k = Math.min(1, (t - t0 - 500) / 700); if (k > 0) sayi.textContent = Math.round(hedef * (1 - Math.pow(1 - k, 3))).toLocaleString('tr-TR'); if (k < 1) requestAnimationFrame(say); })(t0);
    setTimeout(() => { h.classList.remove('kc-gri'); o.remove(); kesikte = false; sonra(); }, 1600);
  }
  function summary() {
    if (window.__lefSes) window.__lefSes.play('ac');
    ended = true; skip.remove(); cnt.remove(); host.classList.remove('kc-ac');
    if (list.length === 1) { finish(); return; }
    stage.replaceChildren();
    const s = document.createElement('div'); s.className = 'kc-sum';
    s.innerHTML = '<h4><i>✦</i>Çekiliş sonucu</h4><div class="kc-wr"></div><div class="kc-acts"></div>';
    const g = s.querySelector('.kc-wr');
    [...list].sort((a, b) => b.nadirlik - a.nadirlik).forEach((k, j) => {
      const pn = document.createElement('div'); pn.className = 'kc-pn'; pn.dataset.n = k.nadirlik; pn.style.setProperty('--d', (j * 0.06) + 's');
      pn.innerHTML = `<div class="kc-pl"><i class="kc-yb">${yolIkon(k)}</i><em>${'★'.repeat(k.nadirlik)}</em><small>${esc(k.ad)}</small></div>` + (k.yeni ? '<span class="kc-nw">Yeni</span>' : '<span class="kc-cv">Dönüştürüldü: kristal</span>');
      const st = document.createElement('div'); st.className = 'kc-pst'; st.appendChild(cardEl(k)); pn.appendChild(st); g.appendChild(pn);
    });
    const acts = s.querySelector('.kc-acts');
    const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'kc-b'; ok.innerHTML = '<span>Tamam</span>';
    ok.addEventListener('click', e => { e.stopPropagation(); finish(); });
    acts.appendChild(ok);
    if (again) { const ag = document.createElement('button'); ag.type = 'button'; ag.className = 'kc-b gold'; ag.innerHTML = `<span>Tekrar 10 çek</span><small>${fmt(FIYAT * 10)} puan</small>`; ag.addEventListener('click', e => { e.stopPropagation(); finish(); setTimeout(() => again(10), 420); }); acts.appendChild(ag); }
    stage.appendChild(s);
  }
  function finish() { host.removeEventListener('click', tap); removeEventListener('keydown', key); close(); }
  const tap = e => { if (kesikte || e.target.closest('.kc-skip,.kc-acts')) return; if (!ended) one(); else if (list.length === 1) finish(); };
  const key = e => { if (e.key === 'Escape') finish(); else if ((e.key === 'Enter' || e.key === ' ') && !ended) { e.preventDefault(); one(); } };
  skip.addEventListener('click', e => { e.stopPropagation(); summary(); });
  host.addEventListener('click', tap); addEventListener('keydown', key);
  one();
}
// 3D sahne yoksa (hareketi azalt vb.) kendi sade ekranında göster
function plainHost() {
  const w = document.createElement('div'); w.className = 'hy-w on show'; w.style.cssText = 'position:fixed;inset:0;z-index:90;background:#05070d;opacity:1';
  document.body.appendChild(w);
  return { w, close: () => w.remove() };
}

/* ---------- çekiliş ---------- */
let busy = false;
async function cek(adet, ui) {
  if (busy) return; busy = true;
  if (ui) { ui.msg.textContent = ''; ui.b1.disabled = ui.b10.disabled = true; }
  try {
    const r = await supabase.rpc('kart_cek', { p_adet: adet });
    if (r.error) throw r.error;
    const d = r.data || {};
    window.dispatchEvent(new CustomEvent('lef-wallet', { detail: { balance: Number(d.bakiye) } }));
    const list = (d.kartlar || []).map(k => Object.assign({}, k, { nadirlik: Number(k.nadirlik) }));
    if (ui) ui.pity(d.pity5, d.pity_ss);
    if (Number(d.toz) > 0) import('./toz-magaza.js').then(m => m.yenile()).catch(() => {});
    koleksiyonCache = {};
    const top = Math.max(...list.map(k => k.nadirlik));
    const again = n => cek(n, ui);
    const azH = document.documentElement.classList.contains('lef-az');
    if (adet === 10) again.fiyat = fmt(FIYAT * 10) + ' puan';
    if (!window.__lefWarp) await import('./kart-warp.js').catch(() => {});
    if (window.__lefWarp) window.__lefWarp({ list, cardEl, again: adet === 10 ? again : null });
    else { const p = plainHost(); reveal(p.w, list, p.close, adet === 10 ? again : null); }
  } catch (e) {
    const m = (e && e.message) || '';
    if (window.__lefSes) window.__lefSes.play('hata');
    if (ui) ui.msg.textContent = /insufficient/.test(m) ? 'Yeterli puanın yok.' : /auth/.test(m) ? 'Çekiliş için giriş yapmalısın.' : 'Çekiliş yapılamadı. Biraz sonra tekrar dene.';
  } finally {
    busy = false; if (ui) { ui.b1.disabled = ui.b10.disabled = false; }
  }
}

/* ---------- koleksiyon ---------- */
let koleksiyonCache = {};
async function koleksiyon(userId, ad) {
  const all = await kartlar();
  let own = koleksiyonCache[userId];
  if (!own) {
    const r = await supabase.from('kart_sahip').select('kart_id,adet,seviye,yukselis').eq('user_id', userId);
    own = {}; own.__lv = {}; own.__yk = {}; (r.data || []).forEach(x => { own[x.kart_id] = x.adet; own.__lv[x.kart_id] = x.seviye || 1; own.__yk[x.kart_id] = x.yukselis || 0; }); koleksiyonCache[userId] = own;
  }
  const have = all.filter(k => own[k.id]).length;
  const col = document.createElement('div'); col.className = 'kc-col'; col.setAttribute('role', 'dialog'); col.setAttribute('aria-modal', 'true'); col.setAttribute('aria-label', 'Kart koleksiyonu');
  col.innerHTML = `<header><h3>${esc(ad ? ad + ' · Kartlar' : 'Kartlarım')}</h3><span>${have} / ${all.length}</span><button type="button" class="kc-x" aria-label="Kapat">✕</button></header>
    <div class="kc-chips" role="group" aria-label="Süz"><button type="button" data-f="0" aria-pressed="true">Tümü</button><button type="button" data-f="5" aria-pressed="false">5★</button><button type="button" data-f="4" aria-pressed="false">4★</button><button type="button" data-f="3" aria-pressed="false">3★</button><button type="button" data-f="own" aria-pressed="false">Sahip olunan</button></div>
    <div class="kc-cg"></div>`;
  const grid = col.querySelector('.kc-cg');
  function draw(f) {
    grid.replaceChildren();
    all.filter(k => f === '0' || (f === 'own' ? own[k.id] : String(k.nadirlik) === f))
      .sort((a, b) => (own[b.id] ? 1 : 0) - (own[a.id] ? 1 : 0) || b.nadirlik - a.nadirlik || a.sira - b.sira)
      .forEach(k => { const w = document.createElement('div'); w.className = 'kc-gi' + (own[k.id] ? '' : ' yok'); w.tabIndex = 0; w.dataset.id = k.id; w.setAttribute('role', 'button');
        w.setAttribute('aria-label', k.ad + (own[k.id] ? ', seviye ' + ((own.__lv || {})[k.id] || 1) : ', sahip değilsin'));
        const cs = document.createElement('span'); cs.className = 'kc-cs'; cs.appendChild(cardEl(k, { adet: own[k.id], yok: !own[k.id] })); w.append(cs, Object.assign(document.createElement('span'), { className: 'kc-lv', textContent: own[k.id] ? 'Sv. ' + ((own.__lv || {})[k.id] || 1) : '—' }));
        grid.appendChild(w); });
  }
  draw('0');
  col.querySelector('.kc-chips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; col.querySelectorAll('.kc-chips button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); curF = b.dataset.f; draw(curF); });
  const mine = !ad;
  const zoom = id => { const k = all.find(x => x.id === id); if (k) col.appendChild(kartEkran(k, own, mine, () => draw(curF))); };
  let curF = '0';
  grid.addEventListener('click', e => { const c = e.target.closest('.kc-gi'); if (c) zoom(c.dataset.id); });
  grid.addEventListener('keydown', e => { if (e.key === 'Enter') { const c = e.target.closest('.kc-gi'); if (c) zoom(c.dataset.id); } });
  const close = () => { col.remove(); removeEventListener('keydown', key); if (!document.querySelector('.kc-col')) document.documentElement.classList.remove('kc-kilit'); };
  const key = e => { if (e.key === 'Escape') { const z = [...col.querySelectorAll('.kc-zoom,.kc-lu')].pop(); if (z) z.remove(); else close(); } };
  col.querySelector('.kc-x').addEventListener('click', close); addEventListener('keydown', key);
  document.documentElement.classList.add('kc-kilit');
  document.body.appendChild(col); col.querySelector('.kc-x').focus({ preventScroll: true });
}

/* ---------- Kart ekranı: gezegen ufku üstünde eğik cam kart, sağda bilgi paneli, Güçlendir ---------- */
const YOL = { ask: 'Aşk', intikam: 'İntikam', savas: 'Savaş' };
const TABAN = { 3: [38, 14, 12], 4: [43, 19, 15], 5: [48, 24, 21] };
// her takımyıldız kristali (kopya) değerlere +%5 ekler
const deger = (n, lv, yk, c) => TABAN[n].map(v => Math.round(v * (1 + .16 * (lv - 1)) * (1 + .08 * (yk || 0)) * (1 + .05 * (c || 0))));
const kristal = adet => Math.max(0, Math.min(6, (adet || 0) - 1));
const sinir = yk => 20 + 10 * (yk || 0);
const yucret = (n, yk) => 150 * (yk + 1) * (n - 2);
const ucret = (n, lv) => 5 * lv * (n - 2);
function yolOf(k) { const m = (window.MANGALAR || []).find(x => x.t === k.hikaye); return m && m.tur ? m.tur[0] : ''; }
const YETENEK = { ask: ['Kırmızı İp', 'Sahibinin profil kartında adının yanında küçük bir kalp parlar.'],
  intikam: ['Soğuk Hesap', 'Liderlik tablosunda sahibinin satırında ince bir buz çizgisi belirir.'],
  savas: ['Siper Ruhu', 'Sahibinin kart koleksiyonu ekranında bayrak süsü dalgalanır.'] };
const IKON = { HP: '<svg viewBox="0 0 16 16"><path d="M8 14S2 10 2 5.8A3 3 0 0 1 8 4a3 3 0 0 1 6 1.8C14 10 8 14 8 14Z"/></svg>',
  ATK: '<svg viewBox="0 0 16 16"><path d="M3 13 12 4M10 3h3v3M2 12l2 2"/></svg>', DEF: '<svg viewBox="0 0 16 16"><path d="M8 2 13 4v4c0 3-2.2 5-5 6-2.8-1-5-3-5-6V4Z"/></svg>' };
function kartEkran(k, own, mine, onChange) {
  const adet = own[k.id] || 0, lvMap = own.__lv || (own.__lv = {});
  let lv = lvMap[k.id] || 1; const ykMap = own.__yk || (own.__yk = {}); let yk = ykMap[k.id] || 0;
  k = Object.assign({}, k, { __adet: adet });
  const n = k.nadirlik, T = TIER[n], yol = yolOf(k), Y = YETENEK[yol] || YETENEK.savas;
  const d = document.createElement('div'); d.className = 'kc-zoom kc-ke'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', k.ad + ' kartı');
  d.style.setProperty('--c', T.c);
  d.innerHTML = `<div class="kc-kl"><div class="kc-uf" aria-hidden="true"></div></div>
    <aside class="kc-kr"><div class="kc-kt"><b>${esc(k.ad)}</b>${adet ? '' : '<i class="kc-kk" title="Sahip değilsin"></i>'}</div>
      <div class="kc-yol"><span>✦</span>${esc(YOL[yol] || 'Hikâye')} · ${esc(k.donem || k.hikaye)}</div>
      <div class="kc-dia" aria-label="Yükseliş"></div>
      <div class="kc-lvr"><span>Sv. <b class="kc-lvn"></b><small class="kc-cap">/20</small></span><button type="button" class="kc-mini kc-tk" aria-label="Takımyıldız">✦</button></div>
      <div class="kc-bar"><i></i></div>
      <dl class="kc-st3"></dl>
      <h4>Kart yeteneği</h4>
      <p class="kc-yt"><b>${Y[0]}</b>${esc(k.ad)} — ${esc(k.rol)}. ${Y[1]}</p>
      <p class="kc-km" role="status"></p>
      <div class="kc-kb"><button type="button" class="kc-btn kc-tkb">Takımyıldız</button><button type="button" class="kc-btn kc-gb">Güçlendir</button></div>
    </aside><button type="button" class="kc-x kc-dx" aria-label="Kapat">✕</button>`;
  d.querySelector('.kc-kl').appendChild(cardEl(k, { adet, yok: !adet, cam: true }));
  const gb = d.querySelector('.kc-gb'), km = d.querySelector('.kc-km');
  function paint() {
    const cap = sinir(yk);
    d.querySelector('.kc-lvn').textContent = lv; d.querySelector('.kc-cap').textContent = '/' + cap;
    d.querySelector('.kc-dia').innerHTML = Array.from({ length: 6 }, (_, i) => `<i class="${i < yk ? 'on' : ''}"></i>`).join('');
    d.querySelector('.kc-bar i').style.width = (lv / cap * 100) + '%';
    const v = deger(n, lv, yk, kristal(adet));
    d.querySelector('.kc-st3').innerHTML = ['HP', 'ATK', 'DEF'].map((x, i) => `<div><dt>${IKON[x]}${{ HP: 'Can', ATK: 'Saldırı', DEF: 'Savunma' }[x]}</dt><dd>${v[i]}</dd></div>`).join('');
    if (!mine || !adet) { gb.disabled = true; gb.textContent = mine ? 'Sahip değilsin' : 'Güçlendir'; }
    else if (lv >= cap && yk >= 6) { gb.disabled = true; gb.textContent = 'En yüksek seviye'; }
    else if (lv >= cap) { gb.disabled = false; gb.dataset.y = '1'; gb.innerHTML = `Yükselt <small>${fmt(yucret(n, yk))} puan</small>`; return; }
    else { gb.disabled = false; delete gb.dataset.y; gb.innerHTML = `Güçlendir <small>${fmt(ucret(n, lv))} puan</small>`; }
  }
  paint();
  gb.addEventListener('click', async () => {
    gb.disabled = true; km.textContent = '';
    try {
      const yuk = gb.dataset.y === '1';
      const r = await supabase.rpc(yuk ? 'kart_yukselt' : 'kart_guclendir', { p_kart: k.id });
      if (r.error) throw r.error;
      const once = lv, ykOnce = yk;
      lv = Number(r.data.seviye) || lv; yk = Number(r.data.yukselis != null ? r.data.yukselis : yk); lvMap[k.id] = lv; ykMap[k.id] = yk;
      window.dispatchEvent(new CustomEvent('lef-wallet', { detail: { balance: Number(r.data.bakiye) } }));
      paint(); if (onChange) onChange();
      d.appendChild(yuk ? yukseldi(k, lv, ykOnce, yk) : seviyeAtladi(k, once, lv, yk));
    } catch (e) {
      const m = (e && e.message) || '';
      km.textContent = /insufficient/.test(m) ? 'Yeterli puanın yok.' : /cap/.test(m) ? 'Seviye sınırına ulaştın, önce yükselt.' : /max/.test(m) ? 'Bu kart en yüksek seviyede.' : 'Güçlendirilemedi. Biraz sonra tekrar dene.';
      if (window.__lefSes) window.__lefSes.play('hata'); paint();
    }
  });
  const tk = () => d.appendChild(detay(k, adet));
  d.querySelector('.kc-tkb').addEventListener('click', tk); d.querySelector('.kc-tk').addEventListener('click', tk);
  d.querySelector('.kc-dx').addEventListener('click', () => d.remove());
  if (window.__lefSes) window.__lefSes.play('ac');
  return d;
}
function seviyeAtladi(k, a, b, yk) {
  const n = k.nadirlik, c = kristal(k.__adet), va = deger(n, a, yk, c), vb = deger(n, b, yk, c);
  const o = document.createElement('div'); o.className = 'kc-lu'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Seviye atladı');
  o.innerHTML = `<div class="kc-lub"><div class="kc-lua" aria-hidden="true"><i class="kc-beam"></i><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="r1"/><circle cx="50" cy="50" r="38" class="r2"/>
      <image class="em" href="crest.webp" x="17" y="17" width="66" height="66"/></svg></div>
    <div class="kc-lut"><h3>Seviye atladı</h3><div class="kc-luv">Sv. ${a} <span>››</span> <b>Sv. ${b}</b></div>
      <dl>${['HP', 'ATK', 'DEF'].map((x, i) => `<div><dt>${IKON[x]}${{ HP: 'Can', ATK: 'Saldırı', DEF: 'Savunma' }[x]}</dt><dd>${va[i]}</dd><dd class="ok">›</dd><dd class="up">${vb[i]}<i></i></dd></div>`).join('')}</dl></div></div>
    <p>Kapatmak için boş bir yere dokun</p>`;
  o.addEventListener('click', e => { if (!e.target.closest('.kc-lut')) o.remove(); });
  if (window.__lefSes) { window.__lefSes.play('satin'); window.__lefSes.play('yildiz4', .15); }
  return o;
}

function yukseldi(k, lv, a, b) {   // altın: seviye sınırı yükseldi
  const n = k.nadirlik, c = kristal(k.__adet), va = deger(n, lv, a, c), vb = deger(n, lv, b, c), dia = y => Array.from({ length: 6 }, (_, i) => `<i class="${i < y ? 'on' : ''}"></i>`).join('');
  const o = document.createElement('div'); o.className = 'kc-lu kc-asc'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Kart yükseldi');
  o.innerHTML = `<div class="kc-lub"><div class="kc-lua" aria-hidden="true"><i class="kc-beam"></i><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="r1"/><circle cx="50" cy="50" r="38" class="r2"/>
      <image class="em" href="crest.webp" x="17" y="17" width="66" height="66"/></svg></div>
    <div class="kc-lut"><h3>Kart yükseldi</h3><div class="kc-ad2"><span class="kc-dia">${dia(a)}</span><span class="kc-ar">››</span><span class="kc-dia">${dia(b)}</span></div>
      <div class="kc-luv">Sv. ${lv}/${sinir(a)} <span>››</span> Sv. ${lv}/<b>${sinir(b)}</b></div><p class="kc-cap2">Seviye sınırı ${sinir(b)}'a çıktı</p>
      <dl>${['HP', 'ATK', 'DEF'].map((x, i) => `<div><dt>${IKON[x]}${{ HP: 'Can', ATK: 'Saldırı', DEF: 'Savunma' }[x]}</dt><dd>${va[i]}</dd><dd class="ok">›</dd><dd class="up">${vb[i]}<i></i></dd></div>`).join('')}</dl></div></div>
    <p>Kapatmak için boş bir yere dokun</p>`;
  o.addEventListener('click', e => { if (!e.target.closest('.kc-lut')) o.remove(); });
  if (window.__lefSes) { window.__lefSes.play('satin'); window.__lefSes.play('yildiz5', .15); }
  return o;
}

/* ---------- Takımyıldız: aynı kartın her yeni kopyası bir kristal açar (en fazla 6) ---------- */
const KRISTAL = ['İlk Kıvılcım', 'Yankı', 'Bağ', 'Uyanış', 'Ant', 'Tam Işık'];
// kırık cam parçaları (yüzde koordinat, kutu 100x62): dağınık, HSR'deki gibi
const PARCA = [
  [[28, 6], [52, 2], [50, 26], [33, 30]], [[55, 4], [78, 10], [70, 30], [52, 26]], [[72, 33], [96, 30], [92, 54], [70, 52]],
  [[50, 36], [68, 40], [64, 60], [46, 58]], [[26, 40], [44, 36], [44, 58], [24, 60]], [[4, 28], [26, 24], [22, 46], [2, 48]]];
function detay(k, adet) {
  const acik = Math.max(0, Math.min(6, adet - 1)), TR = TIER[k.nadirlik];
  const d = document.createElement('div'); d.className = 'kc-zoom kc-dt'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', k.ad + ' takımyıldızı');
  d.style.setProperty('--c', TR.c);
  const sol = document.createElement('div'); sol.className = 'kc-dl';
  sol.appendChild(cardEl(k, { adet, yok: !adet, cam: true }));
  const sag = document.createElement('div'); sag.className = 'kc-dr';
  sag.innerHTML = `<div class="kc-dh"><small>Takımyıldız</small><b>${esc(k.ad)}</b><span>${adet ? acik + ' / 6 kristal açık' : 'Bu karta henüz sahip değilsin'}</span></div>
    <div class="kc-crw"><svg class="kc-cr" viewBox="0 0 100 62" aria-hidden="true"><defs><linearGradient id="kcg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".5" stop-color="#cfd6ff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity=".55"/></linearGradient></defs>
    ${PARCA.map((pt, i) => `<polygon class="kc-p${i < acik ? ' on' : ''}" style="--i:${i}" points="${pt.map(q => q.join(',')).join(' ')}" fill="url(#kcg)"/>`).join('')}</svg>
    <div class="kc-nodes">${PARCA.map((pt, i) => { const cx = pt.reduce((a, q) => a + q[0], 0) / 4, cy = pt.reduce((a, q) => a + q[1], 0) / 4;
      return `<button type="button" class="kc-nd${i < acik ? ' on' : ''}" style="left:${cx}%;top:${cy / .62}%" aria-label="${i + 1}. kristal: ${KRISTAL[i]}${i < acik ? ', açık' : ', kilitli'}"><i>${i < acik ? '✦' : ''}</i><span><em>${i + 1}</em>${KRISTAL[i]}</span></button>`; }).join('')}</div></div>
    <p class="kc-dm" role="status">${T('Aynı kart tekrar çıktıkça bir kristal açılır. Her kristal kartın değerlerini %5 artırır.')}</p>`;
  const x = document.createElement('button'); x.type = 'button'; x.className = 'kc-x kc-dx'; x.setAttribute('aria-label', 'Kapat'); x.textContent = '✕';
  d.append(sol, sag, x);
  const msg = sag.querySelector('.kc-dm');
  sag.querySelectorAll('.kc-nd').forEach((b, i) => b.addEventListener('click', e => {
    e.stopPropagation();
    msg.textContent = i < acik ? `${i + 1}. kristal "${KRISTAL[i]}" açık.` : `${i + 1}. kristal "${KRISTAL[i]}" için bu karttan ${i + 2}. kopya gerekiyor (şu an ${adet}).`;
    if (window.__lefSes) window.__lefSes.play(i < acik ? 'yildiz3' : 'hata');
  }));
  x.addEventListener('click', () => d.remove());
  if (window.__lefSes) { window.__lefSes.play('ac'); if (acik) window.__lefSes.play('kart', .25); }
  return d;
}

/* ---------- mağazadaki çekiliş alanı: afiş seçici + sahne + bilgi paneli + ×1 / ×10 ---------- */
const KW_CSS = `
/* Dilek ekranı düzeni: gökyüzü zemin, solda afiş şeridi, krem kâğıt afiş, iki renkli başlık, isim plakası, süslü krem düğmeler */
.kw{ --ac:#8b2a3b; --ac2:#a8394c; position:relative; margin:8px 0 22px; border-radius:14px; overflow:hidden; color:var(--murekkep-1); isolation:isolate;
  background:radial-gradient(60% 30% at 20% 18%,rgba(255,255,255,.35),transparent 70%),radial-gradient(70% 35% at 85% 60%,rgba(255,255,255,.28),transparent 70%),radial-gradient(50% 25% at 40% 95%,rgba(255,255,255,.3),transparent 70%),linear-gradient(180deg,#4a3d63 0%,#7b6a93 45%,#b5a6c4 100%); }
.kw-top{ position:relative; z-index:3; display:flex; align-items:center; gap:8px; padding:10px 12px 8px 0; }
.kw-ic{ flex:none; width:58px; height:22px; color:var(--altin-0); }
.kw-hd{ flex:1; min-width:0; line-height:1.1; color:var(--yazi-1); } .kw-hd small{ display:none; } .kw-hd b{ display:block; font-size:15px; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.kw-toz{ display:flex; align-items:center; gap:5px; height:28px; padding:0 10px 0 8px; border:0; border-radius:14px; background:rgba(40,34,52,.55); color:var(--yazi-1); font:inherit; font-size:13px; font-weight:700; font-variant-numeric:tabular-nums; cursor:pointer; }
.kw-toz[hidden]{ display:none; } .kw-toz svg{ width:16px; height:16px; fill:var(--altin-0); }
.kw-bal{ display:flex; align-items:center; gap:6px; height:28px; padding:0 4px 0 6px; border-radius:14px; background:rgba(40,34,52,.55); color:var(--yazi-1); font-size:13px; font-weight:700; font-variant-numeric:tabular-nums; }
.kw-bal i{ width:18px; height:18px; border-radius:50%; background:var(--altin-2); display:grid; place-items:center; color:var(--murekkep-1); font-style:normal; font-size:10px; font-weight:800; }
.kw-bal::after{ content:"+"; width:20px; height:20px; border-radius:50%; background:var(--altin-0); color:var(--murekkep-1); display:grid; place-items:center; font-size:15px; font-weight:700; line-height:1; }
.kw-gv{ position:relative; display:grid; grid-template-columns:58px 1fr; gap:0 8px; padding:0 10px 0 0; }
.kw-tabs{ position:relative; z-index:3; display:flex; flex-direction:column; gap:8px; padding:6px 0 0; background:linear-gradient(90deg,rgba(40,34,52,.55),rgba(40,34,52,.35)); border-radius:0 8px 8px 0; }
.kw-tab{ position:relative; width:52px; height:52px; margin-left:0; padding:0; border:0; border-radius:0 8px 8px 0; overflow:hidden; background:#3b3349 center 20%/cover; cursor:pointer; opacity:.7; transition:width .2s,opacity .2s; box-shadow:inset 0 0 0 1px rgba(255,255,255,.25); }
.kw-tab[aria-selected="true"]{ width:58px; opacity:1; box-shadow:inset 0 0 0 2px var(--altin-0); }
.kw-tab span{ display:none; }
.kw-tab b{ position:absolute; left:0; right:0; bottom:0; padding:1px 0; background:var(--ac); color:var(--yazi-1); font-size:8px; font-weight:800; text-align:center; line-height:12px; }
.kw-st{ position:relative; height:470px; margin-top:16px; border-radius:6px; overflow:hidden; background:#f3ede1; box-shadow:0 10px 30px rgba(30,20,40,.35); }
.kw-st::before{ content:""; position:absolute; inset:6px; z-index:4; border:1px solid rgba(150,120,80,.35); border-radius:3px; pointer-events:none; }
.kw-art{ position:absolute; inset:0; overflow:hidden; }
.kw-art::before{ content:""; position:absolute; inset:0; background:radial-gradient(70% 55% at 85% 55%,color-mix(in srgb,var(--ac) 22%,transparent),transparent 70%); }
.kw-art::after{ content:""; position:absolute; inset:0; z-index:3; pointer-events:none; background:linear-gradient(90deg,#f3ede1 34%,rgba(243,237,225,.85) 46%,rgba(243,237,225,0) 64%); }
.kw-art img{ position:absolute; bottom:0; width:auto; object-fit:cover; -webkit-mask-image:linear-gradient(90deg,transparent,#000 22%,#000 85%,transparent),linear-gradient(transparent 0,#000 12%); -webkit-mask-composite:source-in; mask-image:linear-gradient(90deg,transparent,#000 22%,#000 85%,transparent); opacity:0; transform:translateX(18px); transition:opacity .45s ease,transform .6s cubic-bezier(.2,.8,.2,1); }
.kw-art img.on{ opacity:1; transform:none; }
.kw-art img:nth-child(1){ right:-24%; top:4%; bottom:auto; height:40%; filter:brightness(.9) saturate(.85); z-index:1; }
.kw-art img:nth-child(3){ right:-28%; bottom:22%; height:42%; filter:brightness(.9) saturate(.85); z-index:1; }
.kw-art img:nth-child(2){ right:-2%; height:70%; z-index:2; }
.kw-nm{ position:absolute; z-index:5; display:flex; flex-direction:column; align-items:flex-start; gap:0; opacity:0; transition:opacity .4s .15s; }
.kw-st.on .kw-nm{ opacity:1; }
.kw-nm[data-j="0"],.kw-nm[data-j="2"]{ display:none; }
.kw-nm[data-j="1"]{ right:12px; bottom:20px; }
.kw-nm b{ display:flex; align-items:center; gap:7px; padding:5px 12px 2px; background:rgba(34,28,40,.86); color:var(--yazi-1); font-size:19px; font-weight:800; }
.kw-nm b::before{ content:""; width:22px; height:22px; flex:none; background:var(--crest) center/contain no-repeat; }
.kw-nm i{ align-self:stretch; padding:0 12px 5px 41px; background:rgba(34,28,40,.86); color:var(--altin-1); font-style:normal; font-size:13px; letter-spacing:2px; }
.kw-nm em{ margin-top:3px; padding:4px 12px; background:rgba(60,50,70,.82); color:var(--altin-0); font-style:normal; font-size:11.5px; font-weight:600; }
.kw-pn{ position:absolute; z-index:5; left:0; top:0; width:58%; padding:30px 0 0 18px; color:var(--murekkep-1); }
.kw-tg{ position:absolute; left:0; top:12px; padding:3px 18px 3px 14px; background:var(--ac); color:var(--yazi-1); font-size:11.5px; font-weight:700; clip-path:polygon(0 0,100% 0,calc(100% - 8px) 100%,0 100%); }
.kw-pn h3{ margin:12px 0 14px; font-size:30px; font-weight:800; line-height:1.05; letter-spacing:.005em; color:var(--murekkep-1); }
.kw-pn h3 span{ color:var(--ac); }
.kw-pr{ position:relative; padding-left:10px; border-left:3px solid var(--gece-3); }
.kw-pr b{ display:block; font-size:15px; font-weight:800; color:var(--murekkep-1); margin-bottom:5px; }
.kw-p{ display:block; margin:0; padding:6px 8px; background:var(--ac); color:var(--yazi-1); font-size:12px; font-weight:600; line-height:1.35; }
.kw-p::before{ content:"✦ "; font-size:11px; }
.kw-p em{ font-style:normal; font-weight:800; color:var(--yazi-1); }
.kw-sb{ margin:6px 0 0; padding-right:4px; font-size:11px; line-height:1.35; color:var(--murekkep-1); }
.kw-pt{ position:absolute; z-index:5; left:18px; bottom:16px; max-width:46%; font-size:11.5px; line-height:1.35; color:var(--murekkep-1); font-weight:600; }
.kw-pt::before{ content:attr(data-l); display:block; font-weight:800; color:var(--murekkep-1); }
.kw-ft{ position:relative; z-index:3; display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:8px 10px; padding:12px 10px 12px; }
.kw-ft .kw-sm{ grid-column:span 2; } .kw-ft .kc-b{ grid-column:span 3; }
.kw-ft .kw-sm{ height:32px; border-radius:16px; border:0; background:var(--altin-0); color:var(--murekkep-1); font:inherit; font-size:12.5px; font-weight:700; cursor:pointer; box-shadow:0 2px 6px rgba(30,20,40,.2); }
.kw .kc-b{ position:relative; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:1px; height:54px; min-height:0; padding:0 6px; border-radius:27px; border:0; background:var(--fildisi-1); color:#8a7458; overflow:visible;
  box-shadow:inset 0 0 0 2px var(--fildisi-1),inset 0 0 0 3px var(--altin-1),0 3px 10px rgba(30,20,40,.25); }
.kw .kc-b.gold{ background:var(--fildisi-1); color:#8a7458; }
.kw .kc-b::before{ content:"‹  ›"; position:absolute; inset:0; display:flex; align-items:center; justify-content:space-between; padding:0 14px; color:var(--altin-1); font-size:13px; letter-spacing:0; pointer-events:none; }
.kw .kc-b span{ order:1; font-size:15px; font-weight:700; color:#8a7458; }
.kw .kc-b small{ order:2; display:flex; align-items:center; gap:4px; padding:0; margin:0; border:0; font-size:12px; font-weight:700; color:#5a4c3c; opacity:1; }
.kw .kc-b small i{ width:14px; height:14px; border-radius:50%; background:var(--altin-2); }
.kw .kc-b::after{ display:none; }
.kw .kc-msg{ margin:0; padding:0 12px; color:var(--yazi-1); } .kw .kc-msg:empty{ display:none; } .kw .kc-msg:not(:empty){ padding:8px 12px 0; }
@media (min-width:760px){ .kw-st{ height:420px; } .kw-pn{ width:46%; } .kw-pn h3{ font-size:38px; } .kw-art::before{ width:62%; }
  .kw-art img:nth-child(2){ right:14%; height:96%; } .kw-art img:nth-child(1){ right:-4%; height:60%; } .kw-art img:nth-child(3){ right:2%; bottom:0; height:62%; }
  .kw-ft{ grid-template-columns:110px 110px 110px 1fr 200px 200px; align-items:center; } .kw-ft > *{ grid-row:1; } .kw-ft [data-a="rates"]{ grid-column:1; } .kw-ft [data-a="gecmis"]{ grid-column:2; } .kw-ft [data-a="col"]{ grid-column:3; } .kw-ft [data-n="1"]{ grid-column:5; } .kw-ft [data-n="10"]{ grid-column:6; } }
`;
const AFIS = [
  { k: 'ltf', ad: 'Sınırlı Seri', tag: 'Sınırlı Seri Çekilişi', kisa: 'Yeni',
    p: 'Her <em>10</em> çekilişte en az bir <em>4★</em> kart garanti.', sb: '5★ çıktığında %8 ihtimalle Sınırlı Seri kartlarından biri gelir. Hiç çıkmazsa en geç 250. çekilişte kesin gelir.', ss: true,
    yuz: ['ltf--tsukiyo', 'ltf--kagari', 'ltf--asahi'], ek: ['ltf--hoshina', 'ltf--hanami', 'ltf--hakari', 'ltf--ruri', 'ltf--rin', 'ltf--mamori', 'ltf--yuzuki', 'ltf--konoha', 'ltf--kikyou'] },
  { k: 'tarih', ad: 'Yıldız Çekilişi', tag: 'Kalıcı Çekiliş', kisa: '',
    p: 'Her <em>10</em> çekilişte en az bir <em>4★</em> kart garanti.', sb: 'Kalıcı · tarih kartları', yuz: null }
];
let kwCss = false;
async function hub() {
  const list = document.getElementById('mg2List'); if (!list || document.querySelector('.kw')) return;
  if (!kwCss) { kwCss = true; const st = document.createElement('style'); st.textContent = KW_CSS; document.head.appendChild(st); }
  const h = document.createElement('section'); h.className = 'kw'; h.setAttribute('aria-label', 'Kart çekilişi');
  const IK = '<svg class="kw-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 2.5l2.6 6.9 6.9 2.6-6.9 2.6L12 21.5l-2.6-6.9L2.5 12l6.9-2.6Z"/><path d="M12 8.5l1.1 2.4 2.4 1.1-2.4 1.1L12 15.5l-1.1-2.4L8.5 12l2.4-1.1Z" fill="currentColor"/></svg>';
  h.style.setProperty('--crest', `url("${new URL('./crest.webp', import.meta.url).href}")`);
  h.innerHTML = `<div class="kw-top">${IK}<div class="kw-hd"><small>Çekiliş</small><b>Çekiliş</b></div><button type="button" class="kw-toz" hidden aria-label="${T('Yıldız Tozu')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4Z"/></svg><b>0</b></button><span class="kw-bal"><i>P</i><b class="kw-bv">-</b></span></div>
    <div class="kw-gv"><div class="kw-tabs" role="tablist" aria-label="Afişler">${AFIS.map(a => `<button type="button" class="kw-tab" role="tab" data-k="${a.k}" aria-selected="false" aria-label="${esc(a.ad)}"><span>${esc(a.ad)}</span>${a.kisa ? `<b>${a.kisa}</b>` : ''}</button>`).join('')}</div>
    <div class="kw-st"><div class="kw-art"><img alt=""><img alt=""><img alt=""></div>
      <div class="kw-pn"><span class="kw-tg"></span><h3></h3><div class="kw-pr"><b>Şans arttı!</b><p class="kw-p"></p><p class="kw-sb"></p></div></div>
      <span class="kw-pt kc-pity" data-l="${T('Garanti')}">${Tn('5★: en geç # çekiliş · Sınırlı Seri: en geç # çekiliş', 90, 250)}</span><b class="kw-ad" hidden></b></div></div>
    <p class="kc-msg" role="status"></p>
    <div class="kw-ft"><button type="button" class="kw-sm" data-a="rates">Ayrıntılar</button><button type="button" class="kw-sm" data-a="gecmis">Geçmiş</button><button type="button" class="kw-sm" data-a="col">Kartlarım</button>
      <button type="button" class="kc-b" data-n="1"><small><i></i>×1</small><span>Çek ×1</span></button><button type="button" class="kc-b gold" data-n="10"><small><i></i>×10</small><span>Çek ×10</span></button></div>`;
  list.before(h);
  const ui = { b1: h.querySelector('[data-n="1"]'), b10: h.querySelector('[data-n="10"]'), msg: h.querySelector('.kc-msg'),
    pity: (p5, pss) => { if (p5 != null) ui.p5 = Number(p5) || 0; if (pss != null) ui.pss = Number(pss) || 0;
      h.querySelector('.kc-pity').textContent = Tn('5★: en geç # çekiliş · Sınırlı Seri: en geç # çekiliş', Math.max(1, 90 - (ui.p5 || 0)), Math.max(1, 250 - (ui.pss || 0))); } };
  ui.b1.addEventListener('click', () => cek(1, ui)); ui.b10.addEventListener('click', () => cek(10, ui));
  h.querySelector('[data-n="1"] small').title = FIYAT + ' puan'; h.querySelector('[data-n="10"] small').title = fmt(FIYAT * 10) + ' puan';
  h.querySelector('[data-a="col"]').addEventListener('click', async () => { const u = await uid(); if (u) koleksiyon(u); else ui.msg.textContent = 'Kartlarını görmek için giriş yapmalısın.'; });
  const bilgi = k => import('./cekilis-bilgi.js').then(m => m.ac(k)).catch(() => { ui.msg.textContent = 'Şu an açılamadı.'; });
  h.querySelector('[data-a="rates"]').addEventListener('click', () => bilgi('ayrinti'));
  h.querySelector('[data-a="gecmis"]').addEventListener('click', () => bilgi('gecmis'));
  const bal = h.querySelector('.kw-bv');
  const tozB = h.querySelector('.kw-toz');
  addEventListener('lef-toz', e => { if (e.detail && e.detail.toz != null) { tozB.hidden = false; tozB.querySelector('b').textContent = fmt(e.detail.toz); } });
  tozB.addEventListener('click', () => import('./toz-magaza.js').then(m => m.ac()).catch(() => {}));
  addEventListener('lef-wallet', e => { if (e.detail && e.detail.balance != null && !isNaN(e.detail.balance)) bal.textContent = fmt(e.detail.balance); });
  const all = await kartlar(), byId = {}; all.forEach(k => byId[k.id] = k);
  const tarih5 = all.filter(k => k.nadirlik === 5 && !/^ltf--/.test(k.id)).sort(() => Math.random() - .5).slice(0, 3).map(k => k.id);
  AFIS[1].yuz = tarih5;
  const resimUrl = id => byId[id] && window.__kartResim ? Promise.resolve(window.__kartResim(byId[id])).catch(() => null) : Promise.resolve(null);
  AFIS.forEach(a => { const t = h.querySelector(`.kw-tab[data-k="${a.k}"]`); resimUrl(a.yuz[1] || a.yuz[0]).then(u => { if (u) t.style.backgroundImage = `url("${u}")`; }); });
  const st = h.querySelector('.kw-st'), imgs = [...h.querySelectorAll('.kw-art img')];
  let cur = null;
  async function sec(k, ses) {
    if (cur === k) return; cur = k; const a = AFIS.find(x => x.k === k);
    h.dataset.b = k; h.querySelector('.kw-ad').textContent = T(a.ad);
    h.querySelectorAll('.kw-tab').forEach(t => t.setAttribute('aria-selected', String(t.dataset.k === k)));
    h.querySelector('.kw-tg').textContent = T(a.tag); { const w = T(a.ad).split(' '), h3 = h.querySelector('.kw-pn h3'); h3.textContent = w.slice(0, -1).join(' ') + (w.length > 1 ? ' ' : ''); const sp = document.createElement('span'); sp.textContent = w[w.length - 1]; h3.appendChild(sp); }
    h.querySelector('.kw-p').innerHTML = T(a.p); h.querySelector('.kw-sb').textContent = T(a.sb);
    st.classList.remove('on'); st.querySelectorAll('.kw-nm').forEach(n => n.remove());
    imgs.forEach(i => i.classList.remove('on'));
    if (ses && window.__lefSes) window.__lefSes.play('sekme');
    const urls = await Promise.all(a.yuz.map(resimUrl)); if (cur !== k) return;
    // sıra: sol, orta, sağ  -> img 1 sol, 2 orta, 3 sağ
    [0, 1, 2].forEach(j => { const id = a.yuz[j], im = imgs[j]; if (!id || !urls[j]) { im.removeAttribute('src'); return; }
      im.onload = () => { if (cur === k) setTimeout(() => im.classList.add('on'), j * 90); }; im.src = urls[j];
      const kk = byId[id]; if (!kk) return;
      const n = document.createElement('div'); n.className = 'kw-nm'; n.dataset.j = j;
      n.innerHTML = `<b></b><i>${'★'.repeat(kk.nadirlik)}</i><em></em>`; n.querySelector('b').textContent = kk.ad; n.querySelector('em').textContent = kk.rol || ''; if (!kk.rol) n.querySelector('em').remove(); st.appendChild(n); });
    requestAnimationFrame(() => st.classList.add('on'));
  }
  h.querySelectorAll('.kw-tab').forEach(t => t.addEventListener('click', () => sec(t.dataset.k, true)));
  sec('ltf');
  const u = await uid();
  if (u) {
    const r = await supabase.from('kart_sans').select('pity5,pity_ss').eq('user_id', u).maybeSingle(); if (r.data) ui.pity(r.data.pity5, r.data.pity_ss);
    try { const w = await supabase.from('wallets').select('balance').eq('user_id', u).maybeSingle(); if (w.data) bal.textContent = fmt(w.data.balance); } catch (_) {}
    import('./toz-magaza.js').then(m => m.yenile()).catch(() => {});

  }
}

/* ---------- profilde "Kartlar" düğmesi (herkesin profilinde) ---------- */
function profileBtn() {
  const info = document.querySelector('#v-profil .pf-info'); if (!info) return;
  let b = document.querySelector('#v-profil .pf-kc') || info.querySelector('.pf-kc');   // profil-duzen.js düğmeyi taşıyabilir
  if (!b) {
    b = document.createElement('button'); b.type = 'button'; b.className = 'fx-open pf-kc';
    b.addEventListener('click', () => { const P = window.__lefProfile; if (!P) return; const nick = document.getElementById('pfNick'); koleksiyon(P.id, P.mine ? '' : (nick ? nick.textContent : '')); });
    info.appendChild(b);
  }
  b.textContent = '';
  b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="2.5" width="9" height="13" rx="1.5"/><path d="M14 5.5v9.5a1.5 1.5 0 0 1-1.5 1.5H6"/></svg>Kartlar');
}

window.__lefKart = { cardEl, koleksiyon, kartlar, temizle: () => { koleksiyonCache = {}; },
  // karakter.js için
  kartEkran, detay, deger, kristal, sinir, yolOf, TIER, YOL, YETENEK, KRISTAL };
if (document.getElementById('v-magaza')) hub();
else new MutationObserver((m, o) => { if (document.getElementById('mg2List')) { o.disconnect(); hub(); } }).observe(document.body, { childList: true, subtree: true });
window.addEventListener('hashchange', () => { if (location.hash === '#magaza') hub(); });
window.addEventListener('lef-profile', profileBtn); profileBtn();

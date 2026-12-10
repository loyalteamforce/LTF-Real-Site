/* ============================================================
   KAPSÜL AÇILIŞI: kart çekilişinin oyun tarzı açılış sahnesi (özgün kod ve çizim)
   - Mavi bulutlu gökyüzü -> tek kapsül parlar ve döner -> patlar, kapsüller 3D alana saçılır
     -> her kapsül döner, nadirlik harfi görünür (R mavi, SR mor, UR altın)
   - Kartlar tek tek: kapsül büyür, içinde kartın resmi. UR (5★) için önce yukarıdan altın ışın,
     güneş patlaması, alevler içinde kara siluet ve alevle dolarak renklenen resim.
   - Sonuç: tüm kapsüller yan yana dizilir; birine dokununca kart büyük açılır.
   - window.__lefKapsul({ list, cardEl, again, done }) — kart-cekilis.js çağırır.
   ============================================================ */
const HARF = { 3: 'R', 4: 'SR', 5: 'UR' };
const RENK = { 3: '#6fb6ff', 4: '#c28bff', 5: '#ffd36b' };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ses = (a, d) => { try { window.__lefSes && window.__lefSes.play(a, d); } catch (_) {} };
const titre = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (_) {} };

const css = document.createElement('style');
css.textContent = `
.kp{ position:fixed; inset:0; z-index:95; overflow:hidden; color:#fff; -webkit-user-select:none; user-select:none; -webkit-tap-highlight-color:transparent; touch-action:manipulation;
  background:radial-gradient(ellipse at 50% 120%,#3f74c9 0%,transparent 60%),linear-gradient(180deg,#050b22 0%,#0c1d4b 45%,#16397c 100%); animation:kpIn .35s ease both; }
@keyframes kpIn{ from{ opacity:0 } }
.kp.kp-out{ animation:kpOut .3s ease both } @keyframes kpOut{ to{ opacity:0 } }
.kp-bl{ position:absolute; left:-30%; right:-30%; height:45%; pointer-events:none; filter:blur(18px); opacity:.55;
  background:radial-gradient(closest-side at 15% 60%,rgba(140,175,240,.55),transparent),radial-gradient(closest-side at 40% 40%,rgba(110,150,230,.5),transparent),
  radial-gradient(closest-side at 65% 65%,rgba(150,185,245,.5),transparent),radial-gradient(closest-side at 88% 45%,rgba(120,160,235,.45),transparent); animation:kpBulut 26s linear infinite alternate; }
.kp-bl.b1{ bottom:-8%; } .kp-bl.b2{ top:18%; opacity:.3; animation-duration:34s; animation-direction:alternate-reverse; } .kp-bl.b3{ top:-12%; opacity:.25; animation-duration:40s; }
@keyframes kpBulut{ from{ transform:translateX(-8%) } to{ transform:translateX(8%) } }
.kp-yz{ position:absolute; inset:0; pointer-events:none; opacity:.8; background-image:radial-gradient(1px 1px at 12% 14%,#fff,transparent),radial-gradient(1px 1px at 28% 32%,#cfe0ff,transparent),radial-gradient(1.4px 1.4px at 57% 9%,#fff,transparent),
  radial-gradient(1px 1px at 74% 26%,#fff,transparent),radial-gradient(1px 1px at 90% 12%,#dfe8ff,transparent),radial-gradient(1px 1px at 44% 22%,#fff,transparent),radial-gradient(1.2px 1.2px at 8% 40%,#fff,transparent),radial-gradient(1px 1px at 82% 38%,#fff,transparent); }
.kp-sc{ position:absolute; inset:0; display:grid; place-items:center; perspective:900px; }
/* kapsül */
.kp-k{ --c:#8fd0ff; --w:64px; position:relative; width:var(--w); height:calc(var(--w) * 3.2); perspective:600px; filter:drop-shadow(0 0 10px var(--c)) drop-shadow(0 0 2px #fff); }
.kp-k[data-n="3"].ac{ --c:#6fb6ff } .kp-k[data-n="4"].ac{ --c:#c28bff } .kp-k[data-n="5"].ac{ --c:#ffd36b }
.kp-in{ position:absolute; inset:0; transform-style:preserve-3d; transition:transform .6s cubic-bezier(.3,1.4,.4,1); }
.kp-k.ac .kp-in{ transform:rotateY(180deg); }
.kp-f{ position:absolute; inset:0; -webkit-backface-visibility:hidden; backface-visibility:hidden; overflow:hidden;
  clip-path:polygon(50% 0,100% 8%,100% 92%,50% 100%,0 92%,0 8%); }
.kp-ar{ background:linear-gradient(180deg,#2a4c9c,#122459 55%,#0b1639); }
.kp-ar::before{ content:""; position:absolute; inset:0; background:repeating-linear-gradient(135deg,rgba(255,255,255,.06) 0 2px,transparent 2px 9px); }
.kp-on{ transform:rotateY(180deg); background:#0d1430 center 22%/cover no-repeat; }
.kp-on::before{ content:""; position:absolute; inset:0; background:linear-gradient(180deg,rgba(5,8,20,.55),transparent 30%,transparent 62%,color-mix(in srgb,var(--c) 55%,#000) 100%); }
.kp-sv{ position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
.kp-sv path{ fill:none; vector-effect:non-scaling-stroke; }
.kp-sv .o1{ stroke:rgba(255,255,255,.85); stroke-width:1.4; } .kp-sv .o2{ stroke:var(--c); stroke-width:1; opacity:.8; }
.kp-sv .o3{ fill:var(--c); stroke:#fff; stroke-width:.8; }
.kp-hf{ position:absolute; left:0; right:0; top:11%; text-align:center; font:italic 900 calc(var(--w) * .34)/1 Georgia,'Times New Roman',serif; letter-spacing:-.04em; color:#fff;
  -webkit-text-stroke:1px var(--c); text-shadow:0 0 6px var(--c),0 0 14px var(--c); }
.kp-k[data-n="5"] .kp-hf{ background:linear-gradient(180deg,#fff7d6,#ffd36b 55%,#c98a1c); -webkit-background-clip:text; background-clip:text; color:transparent; }
.kp-yn{ position:absolute; z-index:2; left:50%; top:-14px; transform:translateX(-50%) rotate(-6deg); padding:1px 7px; border-radius:6px 6px 6px 0; font-size:10px; font-weight:900; letter-spacing:.06em; color:#2b1600;
  background:linear-gradient(90deg,#ffe08a,#ff9d2e); box-shadow:0 0 10px rgba(255,190,80,.9); white-space:nowrap; }
/* giriş: tek kapsül döner */
.kp-ilk{ --w:min(20vw,96px); animation:kpIlk 1.5s cubic-bezier(.5,0,.3,1) both; }
@keyframes kpIlk{ 0%{ opacity:0; transform:scale(.2) rotateY(0) } 20%{ opacity:1 } 80%{ transform:scale(1) rotateY(900deg) } 100%{ transform:scale(1.08) rotateY(1080deg) } }
.kp-ilk.renk{ transition:filter .3s; }
.kp-fl{ position:absolute; inset:0; z-index:9; pointer-events:none; background:radial-gradient(circle,#fff 0%,var(--c,#bfe2ff) 40%,transparent 75%); animation:kpFl .7s ease-out both; }
@keyframes kpFl{ 0%{ opacity:0; transform:scale(.3) } 25%{ opacity:1 } 100%{ opacity:0; transform:scale(2.4) } }
/* alan: kapsüller 3D saçılır */
.kp-alan{ position:absolute; inset:0; transform-style:preserve-3d; }
.kp-alan .kp-k{ --w:min(13vw,66px); position:absolute; left:50%; top:50%; margin:calc(var(--w) * -1.6) 0 0 calc(var(--w) * -.5);
  transform:translate3d(0,0,-200px) scale(.2); opacity:0; transition:transform .9s cubic-bezier(.15,1.1,.3,1),opacity .3s; }
.kp-alan.ac .kp-k{ opacity:1; transform:translate3d(var(--x),var(--y),var(--z)) rotate(var(--r)); }
.kp-alan .kp-k > .kp-sal{ position:absolute; inset:0; animation:kpSal 3s ease-in-out var(--sd) infinite alternate; transform-style:preserve-3d; }
@keyframes kpSal{ to{ transform:translateY(-10px) } }
.kp-alan.git .kp-k{ opacity:0; transform:translate3d(var(--x),var(--y),300px); transition-duration:.45s; }
.kp-alan.git .kp-k.fo{ opacity:1; transform:translate3d(0,0,420px); }
/* büyük kapsül (tek kart) */
.kp-buy{ position:absolute; inset:0; display:grid; place-items:center; }
.kp-buy .kp-k{ --w:min(42vw,22vh,240px); animation:kpBuy .7s cubic-bezier(.2,1.2,.3,1) both; }
@keyframes kpBuy{ from{ opacity:0; transform:scale(.35) rotateY(-160deg); filter:brightness(3) } }
.kp-buy .kp-yn{ font-size:13px; top:-20px; padding:2px 12px; }
.kp-ad{ position:absolute; left:max(5%,16px); bottom:calc(9% + env(safe-area-inset-bottom,0px)); max-width:60%; animation:kpAd .5s .35s cubic-bezier(.2,.9,.25,1) both; }
@keyframes kpAd{ from{ opacity:0; transform:translateX(-30px) } }
.kp-ad .h{ display:block; font:italic 900 44px/1 Georgia,'Times New Roman',serif; color:var(--c); text-shadow:0 0 18px var(--c); }
.kp-ad b{ display:block; margin-top:6px; font-size:24px; font-weight:800; text-shadow:0 2px 8px #000; }
.kp-ad small{ display:block; margin-top:2px; font-size:13px; color:rgba(255,255,255,.75); }
.kp-ad em{ display:block; margin-top:6px; font-style:normal; color:var(--c); letter-spacing:2px; }
.kp-dk{ position:absolute; left:0; right:0; bottom:calc(3% + env(safe-area-inset-bottom,0px)); text-align:center; font-size:12px; letter-spacing:.2em; color:rgba(255,255,255,.75); animation:kpNb 1.4s ease-in-out .8s infinite alternate both; }
@keyframes kpNb{ from{ opacity:.25 } }
.kp-isin{ position:absolute; left:50%; top:50%; width:170vmax; height:170vmax; margin:-85vmax; pointer-events:none; opacity:.5; border-radius:50%;
  background:repeating-conic-gradient(from 0deg,color-mix(in srgb,var(--c) 45%,transparent) 0 5deg,transparent 5deg 15deg); -webkit-mask:radial-gradient(circle,#000 0%,transparent 55%); mask:radial-gradient(circle,#000 0%,transparent 55%); animation:spinKp 24s linear infinite; }
@keyframes spinKp{ to{ transform:rotate(360deg) } }
/* UR: altın ışın, güneş patlaması, alev */
.kp-ur{ position:absolute; inset:0; z-index:4; pointer-events:none; }
.kp-kar{ position:absolute; inset:0; background:#020308; animation:kpKar 2.6s ease both; }
@keyframes kpKar{ 0%{ opacity:0 } 10%,70%{ opacity:.92 } 100%{ opacity:0 } }
.kp-isn{ position:absolute; left:50%; top:0; width:14px; height:100%; margin-left:-7px; transform-origin:50% 0; background:linear-gradient(90deg,transparent,#ffd36b 30%,#fffbe8 50%,#ffd36b 70%,transparent);
  box-shadow:0 0 30px 10px rgba(255,200,90,.7),0 0 90px 30px rgba(255,170,40,.35); animation:kpIsn 1.1s cubic-bezier(.6,0,.2,1) .15s both; }
@keyframes kpIsn{ 0%{ transform:scaleY(0) } 50%{ transform:scaleY(1); opacity:1 } 70%{ transform:scaleX(1.4) } 100%{ transform:scaleX(8); opacity:0 } }
.kp-gun{ position:absolute; left:50%; top:50%; width:220vmax; height:220vmax; margin:-110vmax; border-radius:50%; opacity:0;
  background:radial-gradient(circle,#fffdf0 0%,#ffe9a0 8%,rgba(255,190,70,.6) 22%,transparent 55%),repeating-conic-gradient(from 0deg,rgba(255,215,120,.85) 0 3deg,rgba(255,170,40,0) 3deg 12deg);
  animation:kpGun 1.4s ease-out 1s both; }
@keyframes kpGun{ 0%{ opacity:0; transform:scale(.1) rotate(0) } 25%{ opacity:1 } 100%{ opacity:0; transform:scale(1) rotate(40deg) } }
.kp-ates{ position:absolute; inset:-10% -30%; z-index:-1; pointer-events:none; }
.kp-ates i{ position:absolute; bottom:0; width:var(--s); height:var(--s); border-radius:50% 50% 50% 50% / 60% 60% 40% 40%; mix-blend-mode:screen;
  background:radial-gradient(circle at 50% 60%,#fff6c8 0%,#ffbf3b 30%,#ff6a00 60%,transparent 72%); animation:kpAlev var(--t) ease-in var(--d) infinite; bottom:-6%; opacity:0; }
@keyframes kpAlev{ 0%{ opacity:0; transform:translate(0,0) scale(1) } 15%{ opacity:.95 } 100%{ opacity:0; transform:translate(var(--dx),var(--dy)) scale(.2) } }
.kp-ates::before{ content:""; position:absolute; left:50%; top:50%; width:150%; aspect-ratio:1; transform:translate(-50%,-50%); border-radius:50%;
  background:conic-gradient(from 0deg,transparent,rgba(255,150,30,.7),transparent 30%,rgba(255,210,90,.6),transparent 60%,rgba(255,110,20,.6),transparent 85%);
  -webkit-mask:radial-gradient(circle,transparent 38%,#000 44%,#000 52%,transparent 60%); mask:radial-gradient(circle,transparent 38%,#000 44%,#000 52%,transparent 60%); animation:spinKp 2.2s linear infinite; filter:blur(2px); }
.kp-k.yan .kp-on{ background:none; }
.kp-sil,.kp-dol{ position:absolute; inset:0; background:center 22%/cover no-repeat; }
.kp-sil{ filter:brightness(0) drop-shadow(0 0 0 #000); }
.kp-dol{ -webkit-mask:linear-gradient(0deg,#000 0%,#000 45%,transparent 55%) 0 0/100% 220% no-repeat; mask:linear-gradient(0deg,#000 0%,#000 45%,transparent 55%) 0 0/100% 220% no-repeat;
  animation:kpDol 1.5s linear 1s both; }
@keyframes kpDol{ to{ -webkit-mask-position:0 100%; mask-position:0 100% } }
.kp-kn{ position:absolute; left:-10%; right:-10%; height:14%; margin-top:-7%; top:110%; background:radial-gradient(ellipse at 50% 50%,#fff6c8,#ffb020 35%,rgba(255,90,0,.5) 60%,transparent 72%); mix-blend-mode:screen; animation:kpKn 1.5s linear 1s both; }
@keyframes kpKn{ 0%{ top:105% } 95%{ opacity:1 } 100%{ top:-5%; opacity:0 } }
.kp-yan .kp-ates{ animation:kpAs 3s ease both; } @keyframes kpAs{ 0%{ opacity:0 } 15%{ opacity:1 } 80%{ opacity:1 } 100%{ opacity:0 } }
/* sonuç: yan yana kapsüller */
.kp-son{ position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:calc(56px + env(safe-area-inset-top,0px)) 12px calc(16px + env(safe-area-inset-bottom,0px)); }
.kp-son h4{ margin:0 0 30px; font-size:15px; letter-spacing:.3em; color:#e9eefc; font-weight:700; } .kp-son h4 i{ font-style:normal; color:#ffd36b; margin-right:8px; }
.kp-sr{ display:flex; gap:min(1.4vw,10px); justify-content:center; width:100%; max-width:900px; }
.kp-sr .kp-k{ --w:min(calc((100vw - 24px - 9 * 1.4vw) / 10),78px); cursor:pointer; animation:kpDiz .55s cubic-bezier(.2,1.3,.3,1) var(--d) both; }
.kp-sr.az .kp-k{ --w:min(26vw,120px); }
@keyframes kpDiz{ from{ opacity:0; transform:translateY(-60px) rotateY(180deg) } }
.kp-sr .kp-k:focus-visible{ outline:2px solid #fff; outline-offset:4px; }
.kp-ni{ margin-top:14px; font-size:11px; letter-spacing:.14em; color:rgba(255,255,255,.55); }
.kp-son .kc-acts{ display:flex; gap:10px; justify-content:center; width:100%; margin-top:26px; } .kp-son .kc-acts .kc-b{ flex:0 1 180px; }
.kp-sk{ position:absolute; z-index:10; top:calc(14px + env(safe-area-inset-top,0px)); right:14px; display:grid; place-items:center; width:42px; height:32px; padding:0; border-radius:4px;
  border:1px solid rgba(255,255,255,.3); background:rgba(0,0,0,.35); color:#fff; cursor:pointer; }
.kp-sk svg{ width:18px; height:18px; fill:#fff; stroke:#fff; stroke-width:2; }
.kp-sy{ position:absolute; z-index:10; top:calc(20px + env(safe-area-inset-top,0px)); left:16px; font-size:12px; letter-spacing:.2em; color:rgba(255,255,255,.65); }
.kp-zm{ position:absolute; inset:0; z-index:12; display:grid; place-items:center; background:rgba(2,5,16,.8); -webkit-backdrop-filter:blur(6px); backdrop-filter:blur(6px); animation:kpIn .2s both; }
.kp-zm .kc-card{ width:min(66vw,300px); animation:kpBuy .5s cubic-bezier(.2,1.2,.3,1) both; }
`;
document.head.appendChild(css);

const SV = '<svg class="kp-sv" viewBox="0 0 40 128" preserveAspectRatio="none" aria-hidden="true"><path class="o1" d="M20 1.5 38.5 11v106L20 126.5 1.5 117V11Z"/><path class="o2" d="M20 6 35 13.5v101L20 122 5 114.5v-101Z"/><path class="o2" d="M8 104h24M20 98v12"/><path class="o3" d="M20 108l3 4-3 4-3-4Z"/></svg>';

function kapsul(k, o) {
  o = o || {};
  const n = Number(k.nadirlik) || 3;
  const el = document.createElement('div'); el.className = 'kp-k'; el.dataset.n = n;
  el.innerHTML = `<div class="kp-in"><div class="kp-f kp-ar">${SV}</div><div class="kp-f kp-on">${o.ates ? '<div class="kp-sil"></div><div class="kp-dol"></div><div class="kp-kn"></div>' : ''}${SV}<div class="kp-hf">${HARF[n]}</div></div></div>`;
  if (o.yeni && k.yeni) el.insertAdjacentHTML('beforeend', '<span class="kp-yn">YENİ</span>');
  const on = el.querySelector('.kp-on');
  const koy = u => { if (!u) return; if (o.ates) on.querySelectorAll('.kp-sil,.kp-dol').forEach(x => x.style.backgroundImage = `url("${u}")`); else on.style.backgroundImage = `url("${u}")`; };
  try { const u = window.__kapak && window.__kapak(k.hikaye); koy(u); } catch (_) {}
  try { if (window.__kartResim) window.__kartResim(k).then(koy); } catch (_) {}
  return el;
}

const YER = [[-.78,-.62,-120],[.05,-.82,-260],[.8,-.5,-60],[-.35,-.12,80],[.42,.02,-200],[-.85,.4,-240],[.88,.55,40],[-.3,.72,-40],[.3,.85,-300],[.0,.2,140]];

function oynat({ list, cardEl, again, done }) {
  try { list.forEach(k => window.__kartResim && window.__kartResim(k)); } catch (_) {}
  const top = Math.max(...list.map(k => k.nadirlik));
  const root = document.createElement('div'); root.className = 'kp'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Yıldız Çekilişi');
  root.innerHTML = '<div class="kp-yz"></div><div class="kp-bl b3"></div><div class="kp-bl b2"></div><div class="kp-bl b1"></div><div class="kp-sc"></div>';
  const sc = root.querySelector('.kp-sc');
  const sk = document.createElement('button'); sk.type = 'button'; sk.className = 'kp-sk'; sk.setAttribute('aria-label', 'Atla'); sk.innerHTML = '<svg viewBox="0 0 20 20"><path d="M4 4l9 6-9 6Z"/><path d="M15 4v12"/></svg>';
  const sy = document.createElement('div'); sy.className = 'kp-sy';
  if (list.length > 1) root.append(sy, sk);
  document.body.appendChild(root); document.documentElement.classList.add('kc-kilit');
  let faz = 'giris', i = -1, kilit = 0, zaman = [];
  const sonra = (f, ms) => zaman.push(setTimeout(f, ms));
  const temizle = () => { zaman.forEach(clearTimeout); zaman = []; };

  // 1) tek kapsül parlar ve döner
  const ilk = kapsul({ nadirlik: 3 }); ilk.classList.add('kp-ilk'); sc.appendChild(ilk);
  ses('kart');
  sonra(() => { ilk.style.setProperty('--c', RENK[top]); ses('yildiz' + top); }, 1050);
  sonra(() => { const f = document.createElement('div'); f.className = 'kp-fl'; f.style.setProperty('--c', RENK[top]); root.appendChild(f); setTimeout(() => f.remove(), 800); ses('patlama'); titre(20); alan(); }, 1500);

  // 2) kapsüller saçılır, nadirlik harfleri açılır
  let alanEl = null;
  function alan() {
    if (faz !== 'giris') return; faz = 'alan'; ilk.remove();
    if (list.length === 1) { sonra(() => kart(0), 150); return; }
    alanEl = document.createElement('div'); alanEl.className = 'kp-alan';
    const W = Math.min(innerWidth, 900), H = innerHeight;
    list.forEach((k, j) => {
      const c = kapsul(k); const P = YER[j % YER.length], w = Math.min(innerWidth * .13, 66);
      c.style.setProperty('--x', Math.round(P[0] * (W / 2 - w * .7)) + 'px');
      c.style.setProperty('--y', Math.round(P[1] * (H / 2 - w * 1.9)) + 'px');
      c.style.setProperty('--z', P[2] + 'px');
      c.style.setProperty('--r', ((j * 37 % 21) - 10) + 'deg');
      c.style.transitionDelay = (j * 25) + 'ms';
      const s = document.createElement('div'); s.className = 'kp-sal'; s.style.setProperty('--sd', (-j * .4) + 's');
      s.append(...c.childNodes); c.appendChild(s); alanEl.appendChild(c);
    });
    sc.appendChild(alanEl);
    requestAnimationFrame(() => requestAnimationFrame(() => alanEl.classList.add('ac')));
    [...alanEl.children].forEach((c, j) => sonra(() => { c.classList.add('ac'); if (j % 3 === 0) ses('kart'); }, 750 + j * 120));
    sonra(() => kart(0), 750 + list.length * 120 + 1100);
  }

  // 3) kartlar tek tek
  function kart(j) {
    temizle();
    if (j >= list.length) return sonuc();
    i = j; faz = 'kart';
    const k = list[i], n = k.nadirlik, ur = n === 5;
    sy.textContent = (i + 1) + ' / ' + list.length;
    const ac = () => {
      sc.replaceChildren();
      const v = document.createElement('div'); v.className = 'kp-buy'; v.style.setProperty('--c', RENK[n]);
      v.innerHTML = '<div class="kp-isin"></div>';
      const c = kapsul(k, { yeni: true, ates: ur }); c.classList.add('ac');
      if (ur) { const a = document.createElement('div'); a.className = 'kp-ates'; a.innerHTML = Array.from({ length: 26 }, (_, q) => `<i style="left:${(q * 37 % 100)}%;--s:${30 + q * 13 % 50}px;--t:${(1 + (q % 5) * .25).toFixed(2)}s;--d:${(q * .09).toFixed(2)}s;--dx:${(q % 7 - 3) * 12}px;--dy:-${180 + q * 53 % 260}px"></i>`).join(''); c.appendChild(a); v.classList.add('kp-yan'); }
      v.appendChild(c);
      v.insertAdjacentHTML('beforeend', `<div class="kp-ad"><span class="h">${HARF[n]}</span><b>${esc(k.ad)}</b><small>${esc(k.rol)}</small><em>${'★'.repeat(n)}</em></div><div class="kp-dk">${list.length > 1 ? 'Devam etmek için dokun' : 'Kapatmak için dokun'}</div>`);
      sc.appendChild(v);
      ses('kart'); if (n >= 4) ses('yildiz' + n, .12); if (n >= 4) titre(n === 5 ? [30, 40, 60] : 25);
      kilit = performance.now() + (ur ? 2300 : 450);
    };
    const odak = () => {
      const fo = alanEl && alanEl.children[i];
      if (fo && alanEl.isConnected && !alanEl.classList.contains('git')) { fo.classList.add('fo'); alanEl.classList.add('git'); kilit = performance.now() + 9e9; sonra(() => (ur ? urGiris(ac) : ac()), 420); }
      else if (ur) urGiris(ac); else ac();
    };
    odak();
  }
  function urGiris(ac) {   // altın ışın -> güneş patlaması -> siluet + alev
    kilit = performance.now() + 9e9; sc.replaceChildren();
    const u = document.createElement('div'); u.className = 'kp-ur'; u.innerHTML = '<div class="kp-kar"></div><div class="kp-isn"></div><div class="kp-gun"></div>';
    root.appendChild(u); ses('yildiz5'); ses('patlama', .95); titre([20, 60, 40]);
    sonra(() => ac(), 1150);
    setTimeout(() => u.remove(), 2700);
  }

  // 4) sonuç: yan yana kapsüller
  function sonuc() {
    temizle(); faz = 'son'; sk.remove(); sy.remove(); root.querySelectorAll('.kp-ur').forEach(x => x.remove());
    if (list.length === 1) return bitir();
    ses('ac'); sc.replaceChildren();
    const s = document.createElement('div'); s.className = 'kp-son';
    s.innerHTML = '<h4><i>✦</i>Çekiliş sonucu</h4><div class="kp-sr"></div><div class="kp-ni">Kartı görmek için dokun</div><div class="kc-acts"></div>';
    const r = s.querySelector('.kp-sr'); if (list.length < 6) r.classList.add('az');
    list.forEach((k, j) => {
      const c = kapsul(k, { yeni: true }); c.classList.add('ac'); c.style.setProperty('--d', (j * .07) + 's');
      c.tabIndex = 0; c.setAttribute('role', 'button'); c.setAttribute('aria-label', `${k.ad}, ${k.nadirlik} yıldız`);
      const zm = e => { e.stopPropagation(); const z = document.createElement('div'); z.className = 'kp-zm'; z.appendChild(cardEl(k, { yeni: k.yeni })); z.addEventListener('click', ev => { ev.stopPropagation(); z.remove(); }); root.appendChild(z); ses('kart'); };
      c.addEventListener('click', zm); c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zm(e); } });
      r.appendChild(c);
    });
    const acts = s.querySelector('.kc-acts');
    const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'kc-b'; ok.innerHTML = '<span>Tamam</span>';
    ok.addEventListener('click', e => { e.stopPropagation(); bitir(); }); acts.appendChild(ok);
    if (again) { const ag = document.createElement('button'); ag.type = 'button'; ag.className = 'kc-b gold'; ag.innerHTML = `<span>Tekrar 10 çek</span><small>${again.fiyat}</small>`; ag.addEventListener('click', e => { e.stopPropagation(); bitir(); setTimeout(() => again(10), 420); }); acts.appendChild(ag); }
    sc.appendChild(s);
  }
  let bitti = false;
  function bitir() {
    if (bitti) return; bitti = true; temizle(); removeEventListener('keydown', key);
    root.classList.add('kp-out'); setTimeout(() => { root.remove(); document.documentElement.classList.remove('kc-kilit'); if (done) done(); }, 300);
  }
  const ileri = () => {
    if (performance.now() < kilit) return;
    if (faz === 'giris') { temizle(); alan(); }
    else if (faz === 'alan') kart(0);
    else if (faz === 'kart') kart(i + 1);
  };
  root.addEventListener('click', e => { if (e.target.closest('.kp-sk,.kc-acts,.kp-zm')) return; if (faz === 'son' && list.length === 1) bitir(); else ileri(); });
  sk.addEventListener('click', e => { e.stopPropagation(); sonuc(); });
  const key = e => { if (e.key === 'Escape') { const z = root.querySelector('.kp-zm'); if (z) z.remove(); else bitir(); } else if ((e.key === 'Enter' || e.key === ' ') && faz !== 'son') { e.preventDefault(); ileri(); } };
  addEventListener('keydown', key);
}
window.__lefKapsul = oynat;

/* ============================================================
   ETKİNLİK ÖDÜL SAHNESİ (Etkinlik Merkezi'nin siyah-altın ödül animasyonu)
   1) Eşya dokunulan yerden kavis çizerek ekranın ortasına uçar, arkasında altın iz bırakır.
   2) Ekran kararır; dönen altın madalyon, ışık hüzmeleri, şok dalgası ve kıvılcım patlaması.
      Sandık ödülünde önce sandık titrer, kapağı açılır, içinden ışık sütunu yükselir.
   3) "ÖDÜL ALINDI" şeridi, eşyanın adı, nadirlik ve 0'dan sayarak artan puan.
   4) Dokununca eşya küçülüp sağ üstteki puan bakiyesine uçar; bakiye sayarak artar ve parlar.
   - Nadirlik puandan gelir: 5-10 sıradan (bronz), 15-30 nadir (mor-altın), 50+ efsanevi (tam altın,
     ekran sarsıntısı, ışık sütunu, iki kat kıvılcım).
   - window.__lefEtkOdul({ ad, p, ik, svg, kaynak, once, sonra }) -> Promise (kapanınca çözülür)
   ============================================================ */
const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const ses = (n, d) => { try { window.__lefSes && window.__lefSes.play(n, d); } catch (_) {} };
const titre = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (_) {} };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Math.round(n).toLocaleString('tr-TR');

const SEVIYE = p => p >= 50 ? { ad: 'Efsanevi', n: 3, c: '#ffd36b', c2: '#fff3c4', k: 'ef' } : p >= 15 ? { ad: 'Nadir', n: 2, c: '#d8a8ff', c2: '#ffe3a0', k: 'na' } : { ad: 'Sıradan', n: 1, c: '#e0b27a', c2: '#fff0d6', k: 'si' };

const SANDIK = `<svg viewBox="0 0 120 110" class="eo-sd"><defs><linearGradient id="eoAh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9b6a2a"/><stop offset="1" stop-color="#4a2c0e"/></linearGradient>
<linearGradient id="eoAl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2c4"/><stop offset=".5" stop-color="#e9c46a"/><stop offset="1" stop-color="#9a6b1f"/></linearGradient></defs>
<g class="eo-gv"><rect x="10" y="48" width="100" height="56" rx="4" fill="url(#eoAh)" stroke="url(#eoAl)" stroke-width="4"/><path d="M10 64h100M10 88h100" stroke="#2a1806" stroke-width="2" opacity=".5"/>
<rect x="28" y="48" width="8" height="56" fill="url(#eoAl)"/><rect x="84" y="48" width="8" height="56" fill="url(#eoAl)"/><rect x="50" y="56" width="20" height="22" rx="3" fill="url(#eoAl)" stroke="#5a3a0e" stroke-width="1.5"/><circle cx="60" cy="66" r="3.5" fill="#3a2406"/><path d="M60 68v5" stroke="#3a2406" stroke-width="2.5"/></g>
<g class="eo-kp"><path d="M10 48c0-26 20-38 50-38s50 12 50 38Z" fill="url(#eoAh)" stroke="url(#eoAl)" stroke-width="4"/><path d="M28 48c0-20 6-32 4-34M92 48c0-20-6-32-4-34" stroke="url(#eoAl)" stroke-width="8" fill="none"/><path d="M14 46c10-4 82-4 92 0" stroke="#2a1806" stroke-width="2" opacity=".5" fill="none"/></g></svg>`;

const css = document.createElement('style');
css.textContent = `
.eo{ position:fixed; inset:0; z-index:96; overflow:hidden; color:#fff; font-family:inherit; cursor:pointer; -webkit-tap-highlight-color:transparent; -webkit-user-select:none; user-select:none; }
.eo-kar{ position:absolute; inset:0; background:radial-gradient(70% 50% at 50% 42%,rgba(60,42,14,.9),rgba(6,5,3,.96) 70%); opacity:0; transition:opacity .45s ease; }
.eo.on .eo-kar{ opacity:1; }
.eo canvas{ position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
.eo-st{ position:absolute; left:50%; top:42%; width:0; height:0; }
.eo-isin{ position:absolute; left:-80vmax; top:-80vmax; width:160vmax; height:160vmax; border-radius:50%; opacity:0; transition:opacity .6s;
  background:repeating-conic-gradient(from 0deg,rgba(255,214,120,.32) 0 4deg,transparent 4deg 13deg); -webkit-mask:radial-gradient(circle,#000 0,rgba(0,0,0,.6) 18%,transparent 52%); mask:radial-gradient(circle,#000 0,rgba(0,0,0,.6) 18%,transparent 52%); animation:eoDon 40s linear infinite; }
.eo.p2 .eo-isin{ opacity:1; }
.eo-isin.i2{ background:repeating-conic-gradient(from 6deg,rgba(255,240,200,.18) 0 2deg,transparent 2deg 22deg); animation-duration:26s; animation-direction:reverse; }
@keyframes eoDon{ to{ transform:rotate(360deg) } }
.eo-muh{ position:absolute; left:-110px; top:-110px; width:220px; height:220px; transform:scale(.2); opacity:0; }
.eo.p2 .eo-muh{ animation:eoMuh .75s cubic-bezier(.2,1.5,.35,1) both; }
@keyframes eoMuh{ 0%{ transform:scale(.2); opacity:0 } 60%{ opacity:1 } 100%{ transform:scale(1); opacity:1 } }
.eo-muh i{ position:absolute; border-radius:50%; }
.eo-muh .r1{ inset:0; background:repeating-conic-gradient(from 0deg,var(--c) 0 1.2deg,transparent 1.2deg 6deg); -webkit-mask:radial-gradient(circle,transparent 64%,#000 65%,#000 69%,transparent 70%); mask:radial-gradient(circle,transparent 64%,#000 65%,#000 69%,transparent 70%); animation:eoDon 30s linear infinite; opacity:.9; }
.eo-muh .r2{ inset:16px; border:2px solid transparent; background:conic-gradient(from 0deg,#fff3c4,#c99a3e,#6b4512,#e9c46a,#fff3c4,#9a6b1f,#fff3c4) border-box;
  -webkit-mask:linear-gradient(#000 0 0) padding-box,linear-gradient(#000 0 0); -webkit-mask-composite:xor; mask:linear-gradient(#000 0 0) padding-box exclude,linear-gradient(#000 0 0); animation:eoDon 9s linear infinite reverse; }
.eo-muh .r3{ inset:26px; background:radial-gradient(circle at 50% 40%,rgba(255,225,150,.45),rgba(40,26,8,.95) 62%); box-shadow:inset 0 0 0 1.5px rgba(255,227,160,.6),inset 0 0 40px rgba(0,0,0,.8),0 0 60px 6px color-mix(in srgb,var(--c) 45%,transparent); }
.eo-muh .r4{ inset:40px; border:1px dashed rgba(255,227,160,.45); animation:eoDon 14s linear infinite; }
.eo-muh .r5{ inset:-30px; background:radial-gradient(circle,color-mix(in srgb,var(--c) 40%,transparent),transparent 65%); animation:eoNefes 2.4s ease-in-out infinite alternate; }
@keyframes eoNefes{ from{ opacity:.55; transform:scale(.95) } to{ opacity:1; transform:scale(1.06) } }
.eo-es{ position:absolute; left:-58px; top:-58px; width:116px; height:116px; display:grid; place-items:center; opacity:0; }
.eo.p2 .eo-es{ opacity:1; animation:eoSuz 3s ease-in-out .8s infinite alternate; }
@keyframes eoSuz{ to{ transform:translateY(-7px) } }
.eo-es svg{ width:100%; height:100%; overflow:visible; filter:drop-shadow(0 0 12px color-mix(in srgb,var(--c) 85%,transparent)) drop-shadow(0 6px 10px rgba(0,0,0,.7)); }
.eo-es::after{ content:""; position:absolute; inset:0; pointer-events:none; background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.85) 48%,transparent 60%) -150% 0/250% 100% no-repeat; mix-blend-mode:overlay;
  -webkit-mask:var(--m) center/contain no-repeat; mask:var(--m) center/contain no-repeat; animation:eoParla 2.8s ease-in-out 1.2s infinite; }
@keyframes eoParla{ 0%{ background-position:-150% 0 } 45%,100%{ background-position:150% 0 } }
.eo-dalga{ position:absolute; left:-60px; top:-60px; width:120px; height:120px; border-radius:50%; border:3px solid var(--c2); box-shadow:0 0 24px var(--c),inset 0 0 24px var(--c); opacity:0; }
.eo.p2 .eo-dalga{ animation:eoDalga .9s cubic-bezier(.1,.7,.3,1) both; } .eo.p2 .eo-dalga.d2{ animation-delay:.12s; border-width:1.5px; }
@keyframes eoDalga{ 0%{ opacity:1; transform:scale(.3) } 100%{ opacity:0; transform:scale(4.5) } }
.eo-flas{ position:absolute; inset:0; background:radial-gradient(circle at 50% 42%,#fffbe8,rgba(255,220,140,.6) 25%,transparent 60%); opacity:0; pointer-events:none; }
.eo.p2 .eo-flas{ animation:eoFlas .7s ease-out both; } @keyframes eoFlas{ 0%{ opacity:0 } 15%{ opacity:1 } 100%{ opacity:0 } }
.eo-sut{ position:absolute; left:50%; top:-10%; bottom:58%; width:90px; margin-left:-45px; background:linear-gradient(180deg,transparent,rgba(255,230,160,.5) 40%,rgba(255,250,230,.95)); filter:blur(6px); transform-origin:50% 100%; transform:scaleY(0); opacity:0; }
.eo.ef.p2 .eo-sut,.eo.sandik.acik .eo-sut{ animation:eoSut 1.6s cubic-bezier(.2,.9,.3,1) both; }
@keyframes eoSut{ 0%{ transform:scaleY(0); opacity:1 } 30%{ transform:scaleY(1); opacity:1 } 100%{ transform:scaleY(1) scaleX(.2); opacity:0 } }
.eo.sars{ animation:eoSars .42s linear; } @keyframes eoSars{ 10%{ transform:translate(-6px,3px) } 25%{ transform:translate(5px,-4px) } 40%{ transform:translate(-4px,-3px) } 55%{ transform:translate(4px,4px) } 70%{ transform:translate(-2px,2px) } 85%{ transform:translate(2px,-1px) } }
.eo-ust{ position:absolute; left:0; right:0; top:calc(11% + env(safe-area-inset-top,0px)); display:flex; align-items:center; justify-content:center; gap:12px; opacity:0; }
.eo.p3 .eo-ust{ animation:eoUst .55s cubic-bezier(.2,1,.3,1) both; } @keyframes eoUst{ from{ opacity:0; transform:translateY(-20px); letter-spacing:.6em } to{ opacity:1 } }
.eo-ust b{ font:italic 900 22px/1 Georgia,'Times New Roman',serif; letter-spacing:.22em; background:linear-gradient(180deg,#fffbe9,#ffe3a0 45%,#c99a3e); -webkit-background-clip:text; background-clip:text; color:transparent; filter:drop-shadow(0 2px 0 rgba(0,0,0,.6)); }
.eo-ust i{ width:62px; height:10px; background:linear-gradient(90deg,transparent,#e9c46a); -webkit-mask:linear-gradient(#000,#000) center/100% 1.5px no-repeat,radial-gradient(circle at 100% 50%,#000 4px,transparent 5px); mask:linear-gradient(#000,#000) center/100% 1.5px no-repeat,radial-gradient(circle at 100% 50%,#000 4px,transparent 5px); }
.eo-ust i:last-child{ transform:scaleX(-1); }
.eo-alt{ position:absolute; left:0; right:0; top:calc(42% + 128px); text-align:center; }
.eo-alt > *{ opacity:0; } .eo.p3 .eo-alt > *{ animation:eoAlt .5s cubic-bezier(.2,1,.3,1) var(--d,0s) both; }
@keyframes eoAlt{ from{ opacity:0; transform:translateY(14px) } to{ opacity:1 } }
.eo-ad{ display:block; font-size:15px; font-weight:700; color:#f4ead2; text-shadow:0 2px 6px #000; }
.eo-sv{ display:inline-flex; align-items:center; gap:6px; margin-top:6px; padding:2px 12px; font-size:11px; letter-spacing:.24em; text-transform:uppercase; color:var(--c2);
  background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--c) 35%,transparent),transparent); }
.eo-sv em{ font-style:normal; color:var(--c); letter-spacing:2px; }
.eo-mik{ display:block; margin-top:4px; font:italic 900 58px/1 Georgia,'Times New Roman',serif; background:linear-gradient(180deg,#fffef6 0%,#ffe9a8 40%,#e0a83a 70%,#8a5d17 100%); -webkit-background-clip:text; background-clip:text; color:transparent;
  filter:drop-shadow(0 3px 0 rgba(0,0,0,.65)) drop-shadow(0 0 18px rgba(255,200,90,.45)); font-variant-numeric:tabular-nums; }
.eo-mik small{ font-size:16px; letter-spacing:.3em; margin-left:6px; }
.eo-dk{ position:absolute; left:0; right:0; bottom:calc(6% + env(safe-area-inset-bottom,0px)); text-align:center; font-size:12px; letter-spacing:.24em; color:rgba(244,234,210,.7); opacity:0; }
.eo.p3 .eo-dk{ animation:eoDk 1.5s ease-in-out 1s infinite alternate both; } @keyframes eoDk{ from{ opacity:.2 } to{ opacity:.9 } }
.eo-bak{ position:absolute; z-index:3; top:calc(12px + env(safe-area-inset-top,0px)); right:12px; display:flex; align-items:center; gap:6px; padding:5px 12px 5px 6px; border-radius:999px; border:1px solid rgba(233,196,106,.6);
  background:linear-gradient(180deg,rgba(40,30,12,.95),rgba(14,10,5,.95)); font-weight:800; font-size:14px; color:#ffe3a0; font-variant-numeric:tabular-nums; opacity:0; transform:translateY(-10px); transition:opacity .35s,transform .35s; }
.eo-bak svg{ width:22px; height:22px; } .eo.p3 .eo-bak{ opacity:1; transform:none; }
.eo-bak.vur{ animation:eoVur .5s cubic-bezier(.2,1.6,.4,1); box-shadow:0 0 22px rgba(255,211,107,.9); }
@keyframes eoVur{ 40%{ transform:scale(1.18) } }
.eo-uc{ position:fixed; z-index:4; pointer-events:none; width:56px; height:56px; margin:-28px 0 0 -28px; }
.eo-uc svg{ width:100%; height:100%; filter:drop-shadow(0 0 10px #ffd36b); }
.eo.kapan .eo-st,.eo.kapan .eo-alt > *,.eo.kapan .eo-ust,.eo.kapan .eo-dk{ animation:none !important; transition:opacity .35s,transform .45s cubic-bezier(.5,0,.75,0); opacity:0; }
.eo.kapan .eo-st{ transform:scale(.6); } .eo.kapan .eo-kar{ transition-delay:.6s; opacity:0; } .eo.kapan .eo-bak{ transition-delay:.9s; opacity:0; }
/* sandık */
.eo-sd{ overflow:visible; } .eo-sd .eo-kp{ transform-box:fill-box; transform-origin:8% 100%; }
.eo.sandik.p2 .eo-sd{ animation:eoTitre .12s linear 4 .5s; } @keyframes eoTitre{ 25%{ transform:rotate(-4deg) } 75%{ transform:rotate(4deg) } }
.eo.sandik.acik .eo-kp{ animation:eoKapak .55s cubic-bezier(.2,1.4,.4,1) both; } @keyframes eoKapak{ to{ transform:rotate(-38deg) translate(-4px,-10px) } }
.eo.sandik.acik .eo-es::before{ content:""; position:absolute; left:20%; right:20%; top:22%; height:30%; background:radial-gradient(ellipse at 50% 100%,#fffbe8,rgba(255,210,110,.8) 40%,transparent 70%); filter:blur(4px); animation:eoFlas .9s ease-out both; }
`;
document.head.appendChild(css);

/* kıvılcımlar ve toz (canvas) */
function parcacik(cv, seviye) {
  const x = cv.getContext('2d'); let W, H, dpr; const P = [], T = [];
  const boyut = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; };
  boyut(); addEventListener('resize', boyut);
  for (let i = 0; i < 46; i++) T.push({ x: Math.random(), y: Math.random(), v: .02 + Math.random() * .05, r: .6 + Math.random() * 1.6, f: Math.random() * 6 });
  let calis = true, son = performance.now();
  const patla = (cx, cy, n, guc) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, h = (guc || 1) * (4 + Math.random() * 11) * dpr;
      P.push({ x: cx * dpr, y: cy * dpr, vx: Math.cos(a) * h, vy: Math.sin(a) * h - 3 * dpr, o: 1, d: .012 + Math.random() * .02, w: (1 + Math.random() * 2) * dpr, k: Math.random() < .25 ? '#ffffff' : Math.random() < .5 ? seviye.c2 : seviye.c });
    }
  };
  const iz = (px, py) => { for (let i = 0; i < 2; i++) P.push({ x: px * dpr, y: py * dpr, vx: (Math.random() - .5) * 2 * dpr, vy: (Math.random() - .5) * 2 * dpr, o: .9, d: .04, w: 1.6 * dpr, k: seviye.c2 }); };
  (function kare(t) {
    if (!calis) return;
    const dt = Math.min(2, (t - son) / 16.7); son = t;
    x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
    for (const d of T) { d.y -= d.v * .004 * dt; if (d.y < -.02) { d.y = 1.02; d.x = Math.random(); } const a = .25 + .35 * Math.sin(t / 600 + d.f); x.fillStyle = `rgba(255,220,150,${a})`; x.beginPath(); x.arc(d.x * W, d.y * H, d.r * dpr, 0, 7); x.fill(); }
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i], ox = p.x, oy = p.y;
      p.vx *= Math.pow(.955, dt); p.vy = p.vy * Math.pow(.955, dt) + .22 * dpr * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.o -= p.d * dt;
      if (p.o <= 0) { P.splice(i, 1); continue; }
      x.strokeStyle = p.k; x.globalAlpha = p.o; x.lineWidth = p.w; x.lineCap = 'round'; x.beginPath(); x.moveTo(ox, oy); x.lineTo(p.x + (p.x - ox) * .6, p.y + (p.y - oy) * .6); x.stroke();
    }
    x.globalAlpha = 1; requestAnimationFrame(kare);
  })(son);
  return { patla, iz, dur: () => { calis = false; removeEventListener('resize', boyut); } };
}

function oynat(o) {
  return new Promise(coz => {
    const p = Number(o.p) || 0, sv = SEVIYE(p), sandik = o.ik === 'sandik';
    const once = Number(o.once) || 0, sonra = o.sonra != null ? Number(o.sonra) : once + p;
    const d = document.createElement('div'); d.className = 'eo ' + sv.k + (sandik ? ' sandik' : ''); d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Ödül alındı: ' + (o.ad || '') + ', ' + p + ' puan');
    d.style.setProperty('--c', sv.c); d.style.setProperty('--c2', sv.c2);
    const ikon = sandik ? SANDIK : (o.svg || '');
    const maske = 'url("data:image/svg+xml,' + encodeURIComponent((o.svg || '').replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')) + '")';
    d.innerHTML = `<div class="eo-kar"></div><canvas></canvas><div class="eo-sut"></div>
      <div class="eo-st"><div class="eo-isin"></div><div class="eo-isin i2"></div><div class="eo-dalga"></div><div class="eo-dalga d2"></div>
        <div class="eo-muh"><i class="r5"></i><i class="r1"></i><i class="r2"></i><i class="r3"></i><i class="r4"></i></div><div class="eo-es">${ikon}</div></div>
      <div class="eo-flas"></div>
      <div class="eo-ust"><i></i><b>ÖDÜL ALINDI</b><i></i></div>
      <div class="eo-alt"><span class="eo-ad">${esc(o.ad)}</span><span class="eo-sv" style="--d:.1s">${sv.ad} <em>${'◆'.repeat(sv.n)}</em></span><span class="eo-mik" style="--d:.2s">+0<small>PUAN</small></span></div>
      <div class="eo-dk">Devam etmek için dokun</div>
      <div class="eo-bak">${o.para || ''}<span>${fmt(once)}</span></div>`;
    if (!sandik) d.querySelector('.eo-es').style.setProperty('--m', maske);
    document.body.appendChild(d);
    const pc = parcacik(d.querySelector('canvas'), sv);
    const zm = []; const sonra2 = (f, ms) => zm.push(setTimeout(f, ms));
    const st = d.querySelector('.eo-st'), mik = d.querySelector('.eo-mik'), bak = d.querySelector('.eo-bak');
    const sayac = (el, a, b, ms, son) => { const t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.firstChild.nodeValue = son(a + (b - a) * e); if (k < 1) requestAnimationFrame(f); })(t0); };
    let faz = 0;
    const merkez = () => { const r = st.getBoundingClientRect(); return [r.left, r.top]; };
    requestAnimationFrame(() => d.classList.add('on'));

    // 1) eşya dokunulan yerden uçar
    const kaynak = o.kaynak && o.kaynak.getBoundingClientRect ? o.kaynak.getBoundingClientRect() : null;
    const ac = () => {
      faz = 2; d.classList.add('p2'); ses('odul'); ses('halka', .25);
      const [cx, cy] = merkez();
      const vur = () => { pc.patla(cx, cy, sv.n === 3 ? 170 : sv.n === 2 ? 110 : 70, sv.n === 3 ? 1.25 : 1); if (sv.n === 3) { d.classList.add('sars'); titre([30, 40, 80]); ses('yildiz5', .05); } else titre(sv.n === 2 ? 30 : 15); };
      if (sandik) { sonra2(() => { d.classList.add('acik'); ses('patlama'); vur(); }, 1050); sonra2(goster, 1500); }
      else { vur(); sonra2(goster, 520); }
    };
    const goster = () => {
      faz = 3; d.classList.add('p3'); ses('esya');
      sayac(mik, 0, p, 900, v => '+' + fmt(v));
      sonra2(() => { const [cx, cy] = merkez(); pc.patla(cx, cy + 150, 24, .6); }, 900);
      sonra2(() => { if (faz === 3) kapat(); }, 6500);
    };
    if (kaynak && !reduce) {
      const [cx, cy] = merkez(), sx = kaynak.left + kaynak.width / 2, sy = kaynak.top + kaynak.height / 2;
      const u = document.createElement('div'); u.className = 'eo-uc'; u.innerHTML = sandik ? SANDIK : (o.svg || ''); d.appendChild(u);
      const yuk = Math.min(sy, cy) - 140;
      const an = u.animate([
        { transform: `translate(${sx}px,${sy}px) scale(.8)`, offset: 0 },
        { transform: `translate(${(sx + cx) / 2}px,${yuk}px) scale(1.4) rotate(-12deg)`, offset: .5 },
        { transform: `translate(${cx}px,${cy}px) scale(2) rotate(0)`, offset: 1 }
      ], { duration: 620, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' });
      ses('kart');
      const t0 = performance.now();
      (function izle() { if (performance.now() - t0 > 640 || !u.isConnected) return; const r = u.getBoundingClientRect(); pc.iz(r.left + r.width / 2, r.top + r.height / 2); requestAnimationFrame(izle); })();
      an.onfinish = () => { u.remove(); ac(); };
    } else sonra2(ac, reduce ? 0 : 250);

    // 4) kapanış: eşya bakiyeye uçar
    let kapandi = false;
    function kapat() {
      if (kapandi) return; kapandi = true; faz = 4; zm.forEach(clearTimeout);
      const [cx, cy] = merkez(), br = bak.getBoundingClientRect();
      const u = document.createElement('div'); u.className = 'eo-uc'; u.innerHTML = sandik ? (o.svg || SANDIK) : (o.svg || ''); d.appendChild(u);
      d.classList.add('kapan'); ses('kapat');
      const an = u.animate([{ transform: `translate(${cx}px,${cy}px) scale(1.6)` }, { transform: `translate(${(cx + br.left) / 2 + 40}px,${cy - 120}px) scale(1)`, offset: .45 }, { transform: `translate(${br.left + 14}px,${br.top + br.height / 2}px) scale(.35)` }],
        { duration: reduce ? 1 : 620, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
      const t0 = performance.now();
      (function izle() { if (performance.now() - t0 > 600 || !u.isConnected) return; const r = u.getBoundingClientRect(); pc.iz(r.left + r.width / 2, r.top + r.height / 2); requestAnimationFrame(izle); })();
      an.onfinish = () => {
        u.remove(); bak.classList.add('vur'); ses('yildiz3'); pc.patla(br.left + 14, br.top + br.height / 2, 30, .5);
        sayac(bak.querySelector('span'), once, sonra, 600, fmt);
        setTimeout(() => { pc.dur(); d.remove(); removeEventListener('keydown', tus); coz(); }, 1250);
      };
    }
    d.addEventListener('click', () => { if (faz === 3) kapat(); else if (faz === 2 && !sandik) { zm.forEach(clearTimeout); goster(); } });
    const tus = e => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (faz >= 2) { if (faz === 2) goster(); kapat(); } } };
    addEventListener('keydown', tus);
  });
}
window.__lefEtkOdul = oynat;

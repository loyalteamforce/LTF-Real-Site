/* ============================================================
   HOYO-FX: oyun tarzı (HoYoverse esintili, özgün) arayüz animasyonları
   1) Mağaza satın alma = dilek açılışı: fiyata göre mavi (3★), mor (4★) ya da altın (5★) yıldız
      gökyüzünden kayar, ışık patlar, ürün kartı 3D dönerek açılır. Dokununca kapanır.
   2) Profil açılışı: banner'dan ışık süpürmesi geçer, profil fotoğrafından ışık halkası yayılır,
      isim ve bilgiler sırayla kayarak gelir.
   3) Liderlik: 1. sıranın arkasında ışık sütunu ve yıldız yağmuru, satırların altında altın çizgi akışı.
   4) Sekme geçişi: ekran bir an bulanıklaşır, ortadan iki ince altın çizgi açılır.
   5) Hikâye açılışı: hikâye adı süslü bir başlık kartıyla belirir.
   - "Hareketi azalt" açıksa hiçbiri çalışmaz (satın alma normal şekilde tamamlanır).
   - config.js bu dosyayı kendisi yükler. Mağaza, satın alınca window.__lefWish'i çağırır.
   ============================================================ */
const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const TIER = {
  3: { c: '#6fb6ff', c2: '#2a64c8', glow: '111,182,255', ad: 'Nadir' },
  4: { c: '#c28bff', c2: '#6c37c9', glow: '194,139,255', ad: 'Destansı' },
  5: { c: '#ffd36b', c2: '#c98a1c', glow: '255,211,107', ad: 'Efsanevi' }
};
const tierOf = fiyat => (fiyat >= 1200 ? 5 : fiyat >= 800 ? 4 : 3);

const css = document.createElement('style');
css.textContent = `
/* ---------- 1) dilek ---------- */
.hy-w{ position:fixed; inset:0; z-index:90; display:grid; place-items:center; background:radial-gradient(ellipse at 50% 40%,#16203a,#05070d 70%); opacity:0; transition:opacity .35s; cursor:pointer; overflow:hidden; }
.hy-w.on{ opacity:1; }
.hy-w canvas{ position:absolute; inset:0; width:100%; height:100%; }
.hy-w.gl .hy-pil{ display:none; }
.hy-w.gl .hy-card{ box-shadow:0 0 0 1px rgba(255,255,255,.1) inset,0 0 90px -4px rgba(var(--g),.95),0 0 220px -40px rgba(var(--g),.8); }
.hy-w .hy-fl{ position:absolute; inset:0; z-index:1; background:radial-gradient(circle closest-side at 50% 45%,#fff,rgba(var(--g),.9) 30%,rgba(var(--g),.25) 65%,transparent 100%); opacity:0; pointer-events:none; }
.hy-w.boom .hy-fl{ animation:hyFlash .9s ease-out forwards; }
@keyframes hyFlash{ 0%{ opacity:0; transform:scale(.2); } 18%{ opacity:1; } 100%{ opacity:0; transform:scale(2.2); } }
.hy-w.boom{ animation:hyShake .35s ease-out; }
@keyframes hyShake{ 20%{ transform:translate(4px,-3px) } 40%{ transform:translate(-4px,2px) } 60%{ transform:translate(2px,3px) } 80%{ transform:translate(-2px,-1px) } }
.hy-card{ position:relative; z-index:2; width:min(78vw,300px); padding:22px 18px 18px; border-radius:18px; text-align:center; color:#fff;
  background:linear-gradient(170deg,rgba(255,255,255,.1),rgba(255,255,255,.02)),linear-gradient(170deg,var(--c2),#0b0f1c 70%);
  border:1px solid var(--c); box-shadow:0 0 0 1px rgba(255,255,255,.08) inset,0 0 60px -6px rgba(var(--g),.85);
  transform:perspective(900px) rotateY(90deg) scale(.8); opacity:0; }
.hy-w.show .hy-card{ animation:hyCard .9s cubic-bezier(.2,1.25,.3,1) forwards; }
@keyframes hyCard{ 0%{ opacity:0; transform:perspective(900px) rotateY(90deg) scale(.8); } 60%{ opacity:1; } 100%{ opacity:1; transform:perspective(900px) rotateY(0) scale(1); } }
.hy-card::before,.hy-card::after{ content:""; position:absolute; width:14px; height:14px; border:1.5px solid var(--c); transform:rotate(45deg); background:#0b0f1c; }
.hy-card::before{ top:-8px; left:calc(50% - 7px); } .hy-card::after{ bottom:-8px; left:calc(50% - 7px); }
.hy-card .hy-art{ display:grid; place-items:center; min-height:120px; margin:4px 0 12px; }
.hy-card .hy-art canvas{ max-width:100%; height:auto !important; }
.hy-card .hy-art .tk{ width:96px; } .hy-card .hy-art .tk svg{ width:100%; display:block; }
.hy-card .hy-tier{ font-size:11px; letter-spacing:.3em; text-transform:uppercase; color:var(--c); font-weight:700; }
.hy-card h3{ margin:6px 0 8px; font-size:22px; font-weight:700; letter-spacing:.02em; }
.hy-stars{ display:flex; justify-content:center; gap:4px; font-size:20px; color:var(--c); text-shadow:0 0 12px rgba(var(--g),.9); }
.hy-stars i{ font-style:normal; opacity:0; transform:scale(2.4); }
.hy-w.show .hy-stars i{ animation:hyStar .45s cubic-bezier(.3,1.6,.5,1) forwards; }
@keyframes hyStar{ to{ opacity:1; transform:scale(1); } }
.hy-card .hy-tap{ margin-top:14px; font-size:12px; color:rgba(255,255,255,.55); opacity:0; }
.hy-w.show .hy-tap{ animation:hyFade .6s 1.4s forwards; }
@keyframes hyFade{ to{ opacity:1; } }
.hy-pil{ position:absolute; z-index:1; top:-10%; bottom:-10%; width:120px; left:calc(50% - 60px); background:linear-gradient(90deg,transparent,rgba(var(--g),.35),transparent); filter:blur(8px); opacity:0; }
.hy-w.show .hy-pil{ animation:hyPil 1.8s ease-out forwards; }
@keyframes hyPil{ 0%{ opacity:0; transform:scaleX(.2); } 30%{ opacity:1; } 100%{ opacity:.45; transform:scaleX(1); } }

/* ---------- 2) profil açılışı ---------- */
.hy-sweep{ position:absolute; inset:0; z-index:3; pointer-events:none; overflow:hidden; border-radius:inherit; }
.hy-sweep::before{ content:""; position:absolute; top:-20%; bottom:-20%; width:38%; left:-45%; transform:skewX(-18deg);
  background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),rgba(255,240,200,.25),transparent); }
#v-profil.hy-pf .hy-sweep::before{ animation:hySweep 1.1s cubic-bezier(.3,.6,.2,1) .15s; }
@keyframes hySweep{ to{ left:120%; } }
.hy-ring{ position:absolute; z-index:5; pointer-events:none; border-radius:50%; border:2px solid rgba(255,236,190,.9); box-shadow:0 0 18px rgba(255,220,150,.8); opacity:0; }
#v-profil.hy-pf .hy-ring{ animation:hyRing .9s ease-out .35s; }
#v-profil.hy-pf .hy-ring.r2{ animation-delay:.5s; }
@keyframes hyRing{ 0%{ opacity:.95; transform:scale(.9); } 100%{ opacity:0; transform:scale(1.6); } }
#v-profil.hy-pf .pf-info > *{ animation:hySlide .6s cubic-bezier(.2,.85,.25,1) backwards; }
#v-profil.hy-pf .pf-info > :nth-child(1){ animation-delay:.3s } #v-profil.hy-pf .pf-info > :nth-child(2){ animation-delay:.38s }
#v-profil.hy-pf .pf-info > :nth-child(3){ animation-delay:.46s } #v-profil.hy-pf .pf-info > :nth-child(n+4){ animation-delay:.54s }
@keyframes hySlide{ from{ opacity:0; transform:translateX(-22px); clip-path:inset(0 100% 0 0); } to{ clip-path:inset(0 0 0 0); } }

/* ---------- 3) liderlik ---------- */
.lb-pod.p1{ position:relative; }
.lb-pod.gl3-on .hy-col,.lb-pod.gl3-on .hy-rain{ display:none; }
.hy-col{ position:absolute; z-index:0; left:50%; bottom:0; width:70%; height:220%; transform:translateX(-50%); pointer-events:none;
  background:linear-gradient(0deg,rgba(255,211,107,.35),rgba(255,211,107,0) 85%); filter:blur(6px); border-radius:50% 50% 0 0; animation:hyCol 2.4s ease-in-out infinite alternate; }
@keyframes hyCol{ from{ opacity:.55; } to{ opacity:1; } }
.lb-pod.p1 > :not(.hy-col):not(.hy-rain){ position:relative; z-index:1; }
.hy-rain{ position:absolute; z-index:2; inset:-60% -10% 30%; pointer-events:none; overflow:hidden; }
.hy-rain i{ position:absolute; top:-10px; width:5px; height:5px; background:#ffe6a3; transform:rotate(45deg); box-shadow:0 0 8px #ffd36b; opacity:0; animation:hyFall var(--d,1.8s) linear var(--w,0s) infinite; }
@keyframes hyFall{ 0%{ opacity:0; transform:translateY(0) rotate(45deg) scale(.6); } 15%{ opacity:1; } 100%{ opacity:0; transform:translateY(150px) rotate(225deg) scale(1); } }
.lb-list .lb-row{ position:relative; }
.lb-list .lb-row::after{ content:""; position:absolute; left:0; right:0; bottom:-1px; height:1px; pointer-events:none;
  background:linear-gradient(90deg,transparent,#e9c46a,transparent); transform:scaleX(0); opacity:0; animation:hyLine 1s ease-out var(--hl,0s); }
@keyframes hyLine{ 0%{ transform:scaleX(0); opacity:1; } 60%{ opacity:1; } 100%{ transform:scaleX(1); opacity:0; } }

/* ---------- 4) sekme geçişi ---------- */
.hy-tr{ position:fixed; inset:0; z-index:60; pointer-events:none; -webkit-backdrop-filter:blur(7px); backdrop-filter:blur(7px); background:rgba(5,7,13,.25); animation:hyTr .5s ease-out forwards; }
.hy-tr::before,.hy-tr::after{ content:""; position:absolute; left:10%; right:10%; height:1px; background:linear-gradient(90deg,transparent,#e9c46a,transparent); transform:scaleX(0); animation:hyTrL .5s ease-out forwards; }
.hy-tr::before{ top:calc(50% - 22px); } .hy-tr::after{ top:calc(50% + 22px); }
@keyframes hyTr{ 0%{ opacity:1; } 100%{ opacity:0; -webkit-backdrop-filter:blur(0); backdrop-filter:blur(0); } }
@keyframes hyTrL{ 0%{ transform:scaleX(0); opacity:1; } 70%{ opacity:1; } 100%{ transform:scaleX(1); opacity:0; } }

/* ---------- 5) hikâye başlık kartı ---------- */
.hy-tc{ position:fixed; inset:0; z-index:85; display:grid; place-items:center; pointer-events:none; background:radial-gradient(ellipse at 50% 50%,#15131c,#050507 75%); animation:hyTc 2.3s ease forwards; }
@keyframes hyTc{ 0%{ opacity:0; } 12%{ opacity:1; } 78%{ opacity:1; } 100%{ opacity:0; } }
.hy-tc div{ text-align:center; color:#fff; padding:0 24px; }
.hy-tc small{ display:block; font-size:11px; letter-spacing:.42em; text-transform:uppercase; color:#e9c46a; opacity:0; animation:hyFade .6s .3s forwards; }
.hy-tc h2{ margin:12px 0; font-size:clamp(26px,7vw,40px); font-weight:700; letter-spacing:.04em; opacity:0; animation:hyTitle .9s cubic-bezier(.2,.85,.25,1) .45s forwards; }
@keyframes hyTitle{ from{ opacity:0; letter-spacing:.4em; filter:blur(6px); } to{ opacity:1; letter-spacing:.04em; filter:blur(0); } }
.hy-tc .hy-ln{ display:flex; align-items:center; justify-content:center; gap:10px; }
.hy-tc .hy-ln span{ width:min(28vw,130px); height:1px; background:linear-gradient(90deg,transparent,#e9c46a); transform:scaleX(0); animation:hyGrow .8s .6s ease-out forwards; }
.hy-tc .hy-ln span:last-child{ background:linear-gradient(270deg,transparent,#e9c46a); }
.hy-tc .hy-ln b{ width:8px; height:8px; border:1px solid #e9c46a; transform:rotate(45deg); }
@keyframes hyGrow{ to{ transform:scaleX(1); } }
.hy-tc em{ display:block; margin-top:12px; font-style:normal; font-size:13px; color:rgba(255,255,255,.6); opacity:0; animation:hyFade .6s .9s forwards; }
`;
if (!reduce) document.head.appendChild(css);

/* ============ 1) DİLEK AÇILIŞI ============ */
// Gerçek 3D sahne (dilek-3d.js + three.js) Mağaza açılınca önden indirilir; hazır değilse 2D sürüm oynar.
let D3 = null;
function preload() { if (D3 || reduce) return; import('./dilek-3d.js').then(m => { if (m.supported()) D3 = m; }).catch(() => {}); }
if (!reduce) { addEventListener('hashchange', () => { if (location.hash === '#magaza') preload(); }); if (location.hash === '#magaza') preload(); }
function wish(o) {
  if (reduce || !o) return;
  const T = TIER[o.tier || tierOf(o.fiyat || 0)];
  const tierN = o.tier || tierOf(o.fiyat || 0);
  const w = document.createElement('div'); w.className = 'hy-w'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', o.ad + ' alındı');
  w.style.setProperty('--c', T.c); w.style.setProperty('--c2', T.c2); w.style.setProperty('--g', T.glow);
  const cv = document.createElement('canvas'), fl = document.createElement('div'); fl.className = 'hy-fl';
  const pil = document.createElement('div'); pil.className = 'hy-pil';
  const card = document.createElement('div'); card.className = 'hy-card';
  card.innerHTML = `<div class="hy-tier">${T.ad}</div><div class="hy-art"></div><h3></h3><div class="hy-stars">${'<i>★</i>'.repeat(tierN)}</div><div class="hy-tap">Devam etmek için dokun</div>`;
  card.querySelector('h3').textContent = o.ad;
  if (o.art) card.querySelector('.hy-art').appendChild(o.art);
  card.querySelectorAll('.hy-stars i').forEach((s, i) => { s.style.animationDelay = (0.45 + i * 0.12) + 's'; });
  w.append(cv, pil, fl); if (!o.onShow) w.append(card); document.body.appendChild(w);   // onShow: çağıran kendi içeriğini gösterir (kart çekilişi)

  let hitAt = 0, done = false, gl = null, auto = 0, close3 = () => {};
  if (D3) {
    try {
      cv.remove(); w.classList.add('gl');
      gl = D3.run({ host: w, color: T.c, tier: tierN, onImpact() { hitAt = performance.now(); w.classList.add('boom'); setTimeout(() => { w.classList.add('show'); if (o.onShow) o.onShow(w, close3); }, 260); } });
    } catch (e) { gl = null; w.classList.remove('gl'); w.prepend(cv); }
  }
  if (gl) {
    close3 = function () { if (done) return; done = true; clearTimeout(auto); removeEventListener('keydown', key3); w.classList.remove('on'); setTimeout(() => { w.remove(); try { gl.stop(); } catch (e) {} }, 380); };
    const key3 = e => { if (e.key === 'Escape' || e.key === 'Enter') close3(); };
    if (!o.onShow) { w.addEventListener('click', () => { if (hitAt && performance.now() - hitAt > 500) close3(); }); addEventListener('keydown', key3); auto = setTimeout(close3, 12000); }
    requestAnimationFrame(() => w.classList.add('on'));
    return;
  }
  const x = cv.getContext('2d'); let W = 0, H = 0, raf = 0, t0 = performance.now();
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const size = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); addEventListener('resize', size);
  const stars = Array.from({ length: 140 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.3 + .2, p: Math.random() * 6 }));
  const sparks = [];
  const FALL = 1100;   // ms: yıldızın düşüşü
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const t = now - t0; x.clearRect(0, 0, W, H);
    for (const s of stars) { x.globalAlpha = .35 + .35 * Math.sin(now / 600 + s.p); x.fillStyle = '#cfe0ff'; x.beginPath(); x.arc(s.x * W, s.y * H, s.r, 0, 6.283); x.fill(); }
    x.globalAlpha = 1;
    if (t < FALL) {   // kayan yıldız
      const k = t / FALL, e = 1 - Math.pow(1 - k, 3);
      const sx = W * .92, sy = -40, ex = W / 2, ey = H * .44, hx = sx + (ex - sx) * e, hy = sy + (ey - sy) * e;
      const tl = 0.35, tx = sx + (ex - sx) * Math.max(0, e - tl), ty = sy + (ey - sy) * Math.max(0, e - tl);
      const g = x.createLinearGradient(tx, ty, hx, hy); g.addColorStop(0, 'rgba(' + T.glow + ',0)'); g.addColorStop(1, 'rgba(' + T.glow + ',.95)');
      x.strokeStyle = g; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(tx, ty); x.lineTo(hx, hy); x.stroke();
      const hg = x.createRadialGradient(hx, hy, 0, hx, hy, 26); hg.addColorStop(0, '#fff'); hg.addColorStop(.3, 'rgba(' + T.glow + ',.9)'); hg.addColorStop(1, 'rgba(' + T.glow + ',0)');
      x.fillStyle = hg; x.beginPath(); x.arc(hx, hy, 26, 0, 6.283); x.fill();
      if (Math.random() < .7) sparks.push({ x: hx, y: hy, vx: (Math.random() - .5) * 1.6, vy: (Math.random() - .2) * 1.6, l: 1 });
    } else if (!w.classList.contains('boom')) {   // patlama
      w.classList.add('boom');
      for (let i = 0; i < (tierN === 5 ? 90 : 60); i++) { const a = Math.random() * 6.283, v = 2 + Math.random() * (tierN === 5 ? 7 : 5); sparks.push({ x: W / 2, y: H * .44, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1.4 }); }
      setTimeout(() => { w.classList.add('show'); if (o.onShow) o.onShow(w, close); }, 180);
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i]; p.x += p.vx; p.y += p.vy; p.vy += .03; p.vx *= .985; p.l -= .016;
      if (p.l <= 0) { sparks.splice(i, 1); continue; }
      x.globalAlpha = Math.min(1, p.l); x.fillStyle = i % 3 ? T.c : '#fff'; x.beginPath(); x.arc(p.x, p.y, 1.8, 0, 6.283); x.fill();
    }
    x.globalAlpha = 1;
    if (t > 9000 && !o.onShow) close();
  }
  function close() {
    if (done) return; done = true; cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('keydown', key);
    w.classList.remove('on'); setTimeout(() => w.remove(), 380);
  }
  const key = e => { if (e.key === 'Escape' || e.key === 'Enter') close(); };
  w.addEventListener('click', () => { if (!o.onShow && performance.now() - t0 > FALL + 600) close(); });
  addEventListener('keydown', key);
  requestAnimationFrame(() => w.classList.add('on'));
  raf = requestAnimationFrame(frame);
}
window.__lefWish = wish;
window.__lefWishPreload = preload;

// Profil ve liderlik için gerçek 3D ışık (isik-3d.js); WebGL yoksa CSS sürümü kalır
let ISIK = null, isikYukleniyor = null;
function isik() {
  if (ISIK || reduce) return Promise.resolve(ISIK);
  if (!isikYukleniyor) isikYukleniyor = import('./dilek-3d.js').then(d => d.supported() ? import('./isik-3d.js') : null).then(m => (ISIK = m)).catch(() => null);
  return isikYukleniyor;
}
if (!reduce) (function () {
  /* ============ 2) PROFİL AÇILIŞI ============ */
  const pv = document.getElementById('v-profil');
  let lastPf = '';
  function playProfile() {
    if (!pv || !pv.classList.contains('on')) return;
    const bn = document.getElementById('pfBan'), av = document.getElementById('pfAv'), head = document.querySelector('.pf-head');
    if (!bn || !av || !head) return;
    if (!bn.querySelector('.hy-sweep')) { const s = document.createElement('div'); s.className = 'hy-sweep'; s.setAttribute('aria-hidden', 'true'); bn.appendChild(s); }
    let rings = head.querySelectorAll('.hy-ring');
    if (!rings.length) { for (let i = 0; i < 2; i++) { const r = document.createElement('div'); r.className = 'hy-ring' + (i ? ' r2' : ''); r.setAttribute('aria-hidden', 'true'); head.appendChild(r); } rings = head.querySelectorAll('.hy-ring'); }
    rings.forEach(r => { r.style.left = av.offsetLeft + 'px'; r.style.top = av.offsetTop + 'px'; r.style.width = av.offsetWidth + 'px'; r.style.height = av.offsetHeight + 'px'; });
    pv.classList.remove('hy-pf'); void pv.offsetWidth; pv.classList.add('hy-pf');
    const t0 = performance.now(), col = (getComputedStyle(pv).getPropertyValue('--tm-acc') || '').trim() || '#ffe0a3';
    isik().then(m => { if (m && pv.classList.contains('on') && performance.now() - t0 < 1200) { try { m.profil(col); } catch (_) {} } });
    clearTimeout(playProfile.t); playProfile.t = setTimeout(() => pv.classList.remove('hy-pf'), 1600);
  }
  window.addEventListener('lef-profile', () => {
    const P = window.__lefProfile, id = P ? P.id : '';
    if (id && id !== lastPf) { lastPf = id; setTimeout(playProfile, 30); }
  });

  /* ============ 4) SEKME GEÇİŞİ ============ */
  let prev = location.hash.slice(1);
  window.addEventListener('hashchange', () => {
    const now = location.hash.slice(1);
    if (now === prev) return; prev = now;
    if (document.querySelector('.mg-rd.on, .hy-w, .hy-tc')) return;
    const o = document.createElement('div'); o.className = 'hy-tr'; o.setAttribute('aria-hidden', 'true'); document.body.appendChild(o);
    setTimeout(() => o.remove(), 560);
    if (now === 'profil') setTimeout(playProfile, 60);
  });

  /* ============ 3) LİDERLİK ============ */
  function decorate(root) {
    const p1 = root.querySelector('.st.on .lb-pod.p1:not(.empty)');
    if (p1 && !p1.classList.contains('gl3-on')) isik().then(m => { if (m && p1.isConnected) { try { m.lider(p1); } catch (_) {} } });
    root.querySelectorAll('.lb-pod.p1:not(.hy-d)').forEach(p => {
      if (p.classList.contains('empty')) return;
      p.classList.add('hy-d');
      const col = document.createElement('div'); col.className = 'hy-col'; col.setAttribute('aria-hidden', 'true');
      const rain = document.createElement('div'); rain.className = 'hy-rain'; rain.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 14; i++) { const s = document.createElement('i'); s.style.left = (5 + Math.random() * 90) + '%'; s.style.setProperty('--d', (1.4 + Math.random() * 1.4) + 's'); s.style.setProperty('--w', (Math.random() * 2) + 's'); rain.appendChild(s); }
      p.prepend(col); p.appendChild(rain);
    });
    root.querySelectorAll('.lb-list').forEach(l => { [...l.querySelectorAll('.lb-row')].forEach((r, i) => r.style.setProperty('--hl', (i * 0.07).toFixed(2) + 's')); });
  }
  let mt = 0;
  new MutationObserver(() => { clearTimeout(mt); mt = setTimeout(() => decorate(document), 40); }).observe(document.body, { childList: true, subtree: true });

  /* ============ 5) HİKÂYE BAŞLIK KARTI ============ */
  const rd = document.getElementById('mgRd');
  if (rd) new MutationObserver(() => {
    if (!rd.classList.contains('on') || rd.dataset.hy === '1') { if (!rd.classList.contains('on')) rd.dataset.hy = ''; return; }
    rd.dataset.hy = '1';
    const t = document.querySelector('#mgRdT span'), sub = document.querySelector('#mgRdT small');
    const c = document.createElement('div'); c.className = 'hy-tc'; c.setAttribute('aria-hidden', 'true');
    c.innerHTML = '<div><small>Hikâye</small><h2></h2><div class="hy-ln"><span></span><b></b><span></span></div><em></em></div>';
    c.querySelector('h2').textContent = t ? t.textContent : '';
    c.querySelector('em').textContent = sub ? sub.textContent : '';
    document.body.appendChild(c); setTimeout(() => c.remove(), 2400);
  }).observe(rd, { attributes: true, attributeFilter: ['class'] });
})();

/* ============================================================
   KART RESİMLERİ: her karakter için özgün, oyun kartı tarzı illüstrasyon (kodla çizilir)
   - Katmanlar: hikâyenin sahnesi (kapaklar.js) kartın rengine boyanır -> ışık patlaması, hale ve hüzmeler
     -> 12 tema sahnesinden biri (at, kule, anahtar, ağaç, kalkan, girdap, dansçılar, mızrak, zincir,
     bilge, kehribar, notalar; hepsi özgün çizim) -> altın süs çizgileri, parıltılar, vinyet.
   - Renk, ışığın yeri, duruş ve aksesuar karakterin kimliğinden türetilir: 120 kartın hepsi farklı.
   - 5★ kartlarda altın taç ışığı ve daha yoğun parıltı, 4★'ta mor ışıltı.
   - window.__kartResim(kart) -> Promise<dataURL> (önbellekli). kart-cekilis.js kullanır.
   ============================================================ */
const W = 300, H = 450, CACHE = {};
const TAU = Math.PI * 2;
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let s = seed || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
const hsl = (h, s, l, a) => `hsla(${h},${s}%,${l}%,${a == null ? 1 : a})`;

// yol -> renk aileleri (ton aralıkları)
const PALET = { ask: [[330, 360], [0, 20], [280, 310]], intikam: [[190, 230], [160, 185], [240, 265]], savas: [[20, 45], [45, 60], [0, 15]] };
function yolOf(k) { const m = (window.MANGALAR || []).find(x => x.t === k.hikaye); return m && m.tur ? m.tur[0] : 'savas'; }

function loadImg(src) { return new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }); }

/* ---------- tema sahneleri (özgün çizimler): her kart bunlardan birini taşır ---------- */
const KREM = 'rgba(255,246,222,.95)', ALTIN = '#f3c45a';
function cizgi(x, w, col, blur) { x.save(); x.lineWidth = w; x.strokeStyle = col; x.shadowColor = col; x.shadowBlur = blur || 0; x.lineJoin = 'round'; x.lineCap = 'round'; x.stroke(); x.restore(); }
function dol(x, f, glow) { x.save(); x.fillStyle = f; if (glow) { x.shadowColor = glow; x.shadowBlur = 18; } x.fill(); x.restore(); }
function disk(x, cx, cy, R, c1, c2) { const g = x.createRadialGradient(cx - R * .3, cy - R * .3, R * .1, cx, cy, R); g.addColorStop(0, c1); g.addColorStop(1, c2); x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.fillStyle = g; x.fill(); }
function bulut(x, y, col, r) { x.beginPath(); x.moveTo(-10, H + 10); for (let i = 0; i <= 6; i++) { const px = i / 6 * W, py = y - 10 - r() * 30; x.quadraticCurveTo(px - 25, py - 30, px, py); } x.lineTo(W + 10, H + 10); x.closePath(); dol(x, col); cizgi(x, 2, KREM); }
function agacTepe(x, cx, cy, R, col, r) { x.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, rr = R * (.6 + r() * .4); x.moveTo(cx + Math.cos(a) * rr * .6 + rr * .4, cy + Math.sin(a) * rr * .6); x.arc(cx + Math.cos(a) * rr * .6, cy + Math.sin(a) * rr * .6, rr * .45, 0, TAU); } dol(x, col); }
const MOTIF = {
  at(x, r, P) {   // ay ışığında tek boynuzlu at
    disk(x, W * .62, H * .3, 70, 'rgba(255,240,180,.95)', 'rgba(255,200,90,.6)');
    agacTepe(x, 30, H * .25, 80, hsl(P.hue, 50, 18), r); agacTepe(x, W - 20, H * .55, 90, hsl(P.hue, 50, 16), r);
    x.save(); x.translate(W * .5, H * .64); x.scale(r() < .5 ? -1.35 : 1.35, 1.35);
    x.beginPath(); x.moveTo(-70, 40); x.quadraticCurveTo(-80, -10, -40, -20); x.lineTo(20, -25); x.quadraticCurveTo(40, -60, 30, -100); x.lineTo(48, -118);
    x.quadraticCurveTo(62, -110, 60, -96); x.lineTo(48, -70); x.quadraticCurveTo(70, -30, 60, 10); x.lineTo(70, 90); x.lineTo(58, 92); x.lineTo(44, 25); x.lineTo(-20, 25);
    x.lineTo(-30, 92); x.lineTo(-42, 92); x.lineTo(-46, 30); x.quadraticCurveTo(-64, 40, -60, 90); x.lineTo(-72, 90); x.closePath();
    dol(x, 'rgba(250,244,230,.97)', 'rgba(255,255,255,.7)'); cizgi(x, 2, hsl(P.hue, 40, 30));
    x.beginPath(); x.moveTo(50, -114); x.lineTo(74, -168); x.lineTo(56, -112); dol(x, ALTIN, ALTIN);
    x.beginPath(); for (let i = 0; i < 5; i++) { x.moveTo(30 - i * 4, -96 + i * 14); x.quadraticCurveTo(-10 - i * 8, -90 + i * 16, -24 - i * 6, -60 + i * 18); } cizgi(x, 4, 'rgba(255,250,240,.9)', 8);
    x.restore();
  },
  kule(x, r, P) {   // yanan kule ve dev güneş
    disk(x, W * .5, H * .3, 110, 'rgba(255,190,80,1)', 'rgba(230,90,30,.9)');
    x.save(); x.translate(W * (.42 + r() * .16), 0);
    x.beginPath(); x.moveTo(-34, H); x.lineTo(-22, 170); x.lineTo(-30, 150); x.lineTo(-12, 120); x.lineTo(-14, 80); x.lineTo(0, 60); x.lineTo(14, 80); x.lineTo(12, 120); x.lineTo(30, 150); x.lineTo(22, 170); x.lineTo(34, H); dol(x, '#1b1012');
    for (let i = 0; i < 9; i++) { const y = 160 + i * 26; x.beginPath(); x.moveTo(-30 - r() * 40, y); x.quadraticCurveTo(-70, y - 30, -40 - r() * 30, y - 60); x.quadraticCurveTo(-20, y - 30, -16, y); dol(x, i % 2 ? '#ff7a2a' : '#c2321a'); }
    x.restore();
    bulut(x, H * .82, 'rgba(240,200,140,.9)', r);
  },
  anahtar(x, r, P) {   // kemerde parlayan anahtar
    x.beginPath(); x.moveTo(40, H); x.lineTo(40, 170); x.quadraticCurveTo(40, 40, 150, 40); x.quadraticCurveTo(260, 40, 260, 170); x.lineTo(260, H); dol(x, hsl(P.hue, 35, 12)); cizgi(x, 3, 'rgba(255,240,200,.6)');
    x.save(); x.globalCompositeOperation = 'lighter'; const g = x.createLinearGradient(0, 60, 0, H); g.addColorStop(0, 'rgba(255,250,210,.85)'); g.addColorStop(1, 'rgba(255,220,120,.1)');
    x.beginPath(); x.moveTo(110, 70); x.lineTo(190, 70); x.lineTo(250, H); x.lineTo(50, H); x.closePath(); x.fillStyle = g; x.fill(); x.restore();
    x.save(); x.translate(150, 0);
    x.beginPath(); x.arc(0, 150, 32, 0, TAU); x.moveTo(18, 150); x.arc(0, 150, 18, 0, TAU, true); dol(x, ALTIN, ALTIN);
    for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(Math.cos(i * TAU / 4) * 32, 150 + Math.sin(i * TAU / 4) * 32, 9, 0, TAU); dol(x, ALTIN); }
    x.beginPath(); x.rect(-6, 180, 12, 190); x.rect(6, 330, 26, 10); x.rect(6, 350, 18, 10); dol(x, ALTIN, 'rgba(255,220,120,.9)');
    x.restore();
  },
  agac(x, r, P) {   // ışık saçan ağaç
    const g = x.createRadialGradient(150, 190, 10, 150, 190, 200); g.addColorStop(0, 'rgba(240,255,170,.9)'); g.addColorStop(1, 'rgba(120,180,40,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.save(); x.translate(150, H);
    const dal = (len, a, w, d) => { if (d > 6) return; x.save(); x.rotate(a); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -len); cizgi(x, w, 'rgba(250,255,210,.9)', 10); x.translate(0, -len);
      dal(len * .72, -.45 - r() * .2, w * .7, d + 1); dal(len * .72, .45 + r() * .2, w * .7, d + 1); if (d > 3) { x.beginPath(); x.arc(0, 0, 4 + r() * 6, 0, TAU); dol(x, 'rgba(190,255,120,.9)', '#c8ff7a'); } x.restore(); };
    dal(120, 0, 10, 0); x.restore();
    x.save(); x.translate(150, 230); x.beginPath(); x.moveTo(0, -40); x.lineTo(16, 0); x.lineTo(0, 40); x.lineTo(-16, 0); x.closePath(); dol(x, 'rgba(120,230,90,.95)', '#9bff6a'); x.restore();
  },
  kalkan(x, r, P) {   // kalkan ve yıldız ışığı
    x.save(); x.translate(150 + (r() - .5) * 30, 230); x.rotate((r() - .5) * .3);
    x.beginPath(); x.moveTo(0, -120); x.quadraticCurveTo(70, -110, 85, -80); x.quadraticCurveTo(90, 40, 0, 120); x.quadraticCurveTo(-90, 40, -85, -80); x.quadraticCurveTo(-70, -110, 0, -120); x.closePath();
    const g = x.createLinearGradient(0, -120, 0, 120); g.addColorStop(0, hsl(P.hue, 55, 38)); g.addColorStop(1, hsl(P.hue, 60, 14)); dol(x, g); cizgi(x, 5, ALTIN, 10);
    x.beginPath(); for (let i = -2; i <= 2; i++) { x.moveTo(i * 22, -100); x.lineTo(i * 18, 90); } cizgi(x, 1.5, 'rgba(255,255,255,.25)');
    x.beginPath(); x.moveTo(-30, -20); x.quadraticCurveTo(0, -60, 30, -20); x.quadraticCurveTo(0, 20, -30, -20); x.moveTo(0, -40); x.lineTo(0, 50); cizgi(x, 6, 'rgba(160,230,255,.95)', 14);
    x.restore();
    bulut(x, H * .86, 'rgba(230,190,110,.9)', r);
  },
  girdap(x, r, P) {   // kara delik girdabı
    const cx = 150 + (r() - .5) * 40, cy = 200;
    x.save(); x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(cx, cy, 150 - i * 18, 40 - i * 4, -.4, 0, TAU); cizgi(x, 4 - i * .5, hsl(P.hue2, 90, 70 - i * 6, .5), 12); }
    for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(cx, cy, 70 + i * 25, -1.2 + i * .4, 1.4 + i * .4); cizgi(x, 2, 'rgba(255,230,170,.55)', 8); }
    x.restore();
    disk(x, cx, cy, 62, '#05050a', '#000'); x.beginPath(); x.arc(cx, cy, 64, 0, TAU); cizgi(x, 3, 'rgba(255,255,255,.85)', 18);
    disk(x, cx + 100, cy - 120, 16, 'rgba(200,230,255,1)', 'rgba(70,120,220,.9)');
  },
  dans(x, r, P) {   // ışıktan dansçılar
    const cx = 150, cy = 210, N = 5 + Math.floor(r() * 2);
    for (let i = 0; i < N; i++) { const a = i / N * TAU - Math.PI / 2, px = cx + Math.cos(a) * 95, py = cy + Math.sin(a) * 110;
      x.save(); x.translate(px, py); x.rotate(a + Math.PI / 2);
      x.beginPath(); x.arc(0, -34, 9, 0, TAU); x.moveTo(-8, -22); x.quadraticCurveTo(-30, 0, -18, 40); x.quadraticCurveTo(0, 20, 18, 40); x.quadraticCurveTo(30, 0, 8, -22); x.closePath();
      x.moveTo(-6, -18); x.quadraticCurveTo(-40, -40, -50, -20); x.moveTo(6, -18); x.quadraticCurveTo(40, -40, 50, -20);
      dol(x, 'rgba(250,248,255,.95)', 'rgba(255,255,255,.9)'); x.restore(); }
    x.save(); x.translate(cx, cy); x.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, R = i % 2 ? 14 : 48; x.lineTo(Math.cos(a) * R, Math.sin(a) * R); } x.closePath(); dol(x, ALTIN, '#ffd36b'); x.restore();
  },
  ok(x, r, P) {   // kırılan yıldızdan inen mızrak
    const cx = 150 + (r() - .5) * 40;
    x.save(); x.translate(cx, 110); x.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, R = i % 2 ? 22 : 70 + r() * 30; x.lineTo(Math.cos(a) * R, Math.sin(a) * R); } x.closePath();
    dol(x, hsl(P.hue2, 85, 65, .9), hsl(P.hue2, 100, 70)); x.beginPath(); for (let i = 0; i < 7; i++) { x.moveTo(0, 0); x.lineTo(Math.cos(i) * 60, Math.sin(i) * 60); } cizgi(x, 1.5, 'rgba(255,255,255,.8)'); x.restore();
    x.save(); x.translate(cx, 0); x.beginPath(); x.moveTo(0, 160); x.lineTo(18, 210); x.lineTo(6, 214); x.lineTo(6, H); x.lineTo(-6, H); x.lineTo(-6, 214); x.lineTo(-18, 210); x.closePath(); dol(x, ALTIN, ALTIN);
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 10, H); x.quadraticCurveTo(s * 120, 330, s * 70, 220); x.quadraticCurveTo(s * 60, 300, s * 14, H - 60); dol(x, hsl(P.hue, 70, 45, .85)); cizgi(x, 2, KREM); }
    x.restore();
  },
  zincir(x, r, P) {   // zincirler ve turkuaz alev
    x.save(); x.rotate(-.35);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(-60 + i * 44, 120 + j * 120 + (i % 2) * 6, 22, 12, 0, 0, TAU); cizgi(x, 6, hsl(P.hue, 25, 22)); cizgi(x, 1.5, 'rgba(255,255,255,.35)'); }
    x.restore();
    x.save(); x.translate(150, H * .62); x.beginPath(); x.moveTo(0, -170); x.quadraticCurveTo(50, -90, 40, -20); x.quadraticCurveTo(80, -60, 70, 20); x.quadraticCurveTo(60, 100, 0, 110);
    x.quadraticCurveTo(-60, 100, -70, 20); x.quadraticCurveTo(-80, -50, -40, -20); x.quadraticCurveTo(-50, -90, 0, -170); dol(x, 'rgba(90,255,230,.85)', '#5affe6');
    x.beginPath(); x.moveTo(0, -80); x.quadraticCurveTo(24, -30, 18, 20); x.quadraticCurveTo(0, 70, -18, 20); x.quadraticCurveTo(-24, -30, 0, -80); dol(x, 'rgba(230,255,250,.95)'); x.restore();
  },
  bilge(x, r, P) {   // keplı figür ve yörüngeli küre
    for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(150, 230, 40 + i * 22, 0, TAU); cizgi(x, 1, hsl(P.hue2, 80, 75, .35)); }
    x.save(); x.translate(150, H);
    x.beginPath(); x.moveTo(-110, 0); x.quadraticCurveTo(-100, -170, -40, -200); x.lineTo(40, -200); x.quadraticCurveTo(100, -170, 110, 0); dol(x, '#0c0b16');
    x.beginPath(); x.ellipse(0, -250, 34, 40, 0, 0, TAU); dol(x, '#0c0b16'); x.beginPath(); x.moveTo(-60, -292); x.lineTo(0, -312); x.lineTo(60, -292); x.lineTo(0, -272); x.closePath(); dol(x, '#0c0b16'); cizgi(x, 1.5, 'rgba(255,255,255,.4)');
    x.restore();
    disk(x, 150, 260, 42, 'rgba(255,230,130,1)', 'rgba(220,150,30,.95)');
    x.save(); x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { x.beginPath(); x.ellipse(150, 260, 70, 22, i * 1.05, 0, TAU); cizgi(x, 2, 'rgba(255,220,120,.8)', 8); } x.restore();
  },
  kehribar(x, r, P) {   // şimşekli kehribar taş
    x.save(); x.translate(150, 220); x.rotate(-.5);
    x.beginPath(); x.ellipse(0, 0, 70, 104, 0, 0, TAU); const g = x.createRadialGradient(-10, -10, 10, 0, 0, 104); g.addColorStop(0, '#ffe7a0'); g.addColorStop(.5, '#d48a1c'); g.addColorStop(1, '#5a2a08'); dol(x, g, 'rgba(255,190,90,.7)'); cizgi(x, 3, 'rgba(230,255,250,.7)');
    x.beginPath(); x.ellipse(0, 0, 30, 46, 0, 0, TAU); dol(x, 'rgba(255,245,200,.85)', '#fff3c0'); x.restore();
    x.beginPath(); let px = 70, py = 30; x.moveTo(px, py); for (let i = 0; i < 6; i++) { px += (r() - .2) * 30; py += 30; x.lineTo(px, py); } cizgi(x, 3, 'rgba(240,250,255,.95)', 14);
    x.beginPath(); px = 230; py = 330; x.moveTo(px, py); for (let i = 0; i < 5; i++) { px -= r() * 30; py += 22; x.lineTo(px, py); } cizgi(x, 3, 'rgba(240,250,255,.95)', 14);
    for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(150, 220, 130 + i * 14, -2.6 + i * .3, -1.4 + i * .3); cizgi(x, 6 - i, hsl(P.hue2, 70, 70, .55)); }
  },
  nota(x, r, P) {   // müzik notaları
    x.save(); x.translate(110, 240); x.beginPath();
    x.moveTo(10, 100); x.bezierCurveTo(-60, 60, 50, -10, 30, -120); x.bezierCurveTo(20, -170, -30, -110, 20, -60); x.bezierCurveTo(70, -20, 60, 60, 0, 60); x.bezierCurveTo(-50, 60, -40, 0, 0, 0);
    cizgi(x, 9, ALTIN, 12); x.restore();
    for (let i = 0; i < 5; i++) { const nx = 170 + r() * 90, ny = 120 + i * 60 + r() * 20; x.beginPath(); x.ellipse(nx, ny, 12, 9, -.4, 0, TAU); dol(x, KREM, '#fff'); x.beginPath(); x.moveTo(nx + 11, ny - 2); x.lineTo(nx + 11, ny - 50); x.quadraticCurveTo(nx + 30, ny - 40, nx + 26, ny - 22); cizgi(x, 3, KREM); }
    x.beginPath(); for (let i = 0; i < 5; i++) { x.moveTo(0, 330 + i * 10); x.bezierCurveTo(100, 300 + i * 10, 200, 360 + i * 10, W, 320 + i * 10); } cizgi(x, 1.2, 'rgba(255,240,210,.6)');
  }
};
const MOTIFLER = Object.keys(MOTIF);

/* ---------- ana çizim ---------- */
async function ciz(k) {
  const seed = hash(k.id), r = rng(seed), n = k.nadirlik, yol = yolOf(k);
  const ar = PALET[yol] || PALET.savas, band = ar[Math.floor(r() * ar.length)], hue = band[0] + r() * (band[1] - band[0]);
  const hue2 = (hue + 25 + r() * 40) % 360;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true });

  // 1) hikâye sahnesi, kartın rengine boyanmış
  x.fillStyle = hsl(hue, 45, 10); x.fillRect(0, 0, W, H);
  const src = window.__kapak && window.__kapak(k.hikaye);
  const img = src ? await loadImg(src) : null;
  if (img) {
    const zoom = 1.15 + r() * .35, ox = (r() - .5) * 60, oy = (r() - .5) * 40;
    x.save(); x.globalAlpha = .45; x.drawImage(img, (W - W * zoom) / 2 + ox, (H - H * zoom) / 2 + oy, W * zoom, H * zoom); x.restore();
    x.save(); x.globalCompositeOperation = 'color'; x.fillStyle = hsl(hue, 55, 45); x.fillRect(0, 0, W, H); x.restore();
    x.save(); x.globalCompositeOperation = 'multiply'; const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, hsl(hue2, 50, 75)); g.addColorStop(1, hsl(hue, 60, 25)); x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore();
  }

  // 2) ışık kaynağı: patlama, hale, hüzmeler
  const lx = W * (.3 + r() * .4), ly = H * (.16 + r() * .2);
  x.save(); x.globalCompositeOperation = 'lighter';
  const rays = 9 + Math.floor(r() * 8), rot = r() * TAU;
  for (let i = 0; i < rays; i++) {
    const a = rot + i / rays * TAU, w = .03 + r() * .07, L = 260 + r() * 260;
    x.beginPath(); x.moveTo(lx, ly); x.lineTo(lx + Math.cos(a - w) * L, ly + Math.sin(a - w) * L); x.lineTo(lx + Math.cos(a + w) * L, ly + Math.sin(a + w) * L); x.closePath();
    const g = x.createRadialGradient(lx, ly, 0, lx, ly, L); g.addColorStop(0, hsl(hue2, 100, 85, .16 + r() * .1)); g.addColorStop(1, hsl(hue2, 100, 60, 0)); x.fillStyle = g; x.fill();
  }
  const glow = x.createRadialGradient(lx, ly, 0, lx, ly, 150); glow.addColorStop(0, 'rgba(255,255,255,.95)'); glow.addColorStop(.12, hsl(hue2, 100, 80, .8)); glow.addColorStop(.5, hsl(hue2, 90, 55, .25)); glow.addColorStop(1, hsl(hue2, 90, 40, 0));
  x.fillStyle = glow; x.beginPath(); x.arc(lx, ly, 150, 0, TAU); x.fill();
  // hale
  x.strokeStyle = hsl(hue2, 100, 85, .7); x.lineWidth = 2; x.beginPath(); x.arc(lx, ly, 58 + r() * 30, 0, TAU); x.stroke();
  x.strokeStyle = hsl(hue2, 100, 85, .3); x.lineWidth = 1; x.beginPath(); x.arc(lx, ly, 100 + r() * 40, 0, TAU); x.stroke();
  // 5★: dört uçlu büyük yıldız ışığı
  if (n >= 4) {
    const S = n === 5 ? 95 : 60; x.fillStyle = n === 5 ? 'rgba(255,236,180,.85)' : 'rgba(225,200,255,.7)';
    x.beginPath(); x.moveTo(lx, ly - S); x.quadraticCurveTo(lx + 6, ly - 6, lx + S * .55, ly); x.quadraticCurveTo(lx + 6, ly + 6, lx, ly + S); x.quadraticCurveTo(lx - 6, ly + 6, lx - S * .55, ly); x.quadraticCurveTo(lx - 6, ly - 6, lx, ly - S); x.fill();
  }
  x.restore();

  // 3) tema sahnesi (tek boynuzlu at, yanan kule, anahtar, ağaç, kalkan, girdap, dansçılar, mızrak, zincir, bilge, kehribar, notalar)
  const mk = MOTIFLER[hash(k.id + '#m') % MOTIFLER.length];
  x.save(); MOTIF[mk](x, rng(seed ^ 0x51ed), { hue, hue2, lx, ly, n }); x.restore();

  // 4) altın süs çizgileri
  x.save(); x.strokeStyle = n === 5 ? 'rgba(255,215,120,.8)' : 'rgba(255,240,210,.45)'; x.lineWidth = 1.3;
  const arcs = 2 + Math.floor(r() * 3);
  for (let i = 0; i < arcs; i++) { x.beginPath(); x.arc(lx + (r() - .5) * 60, ly + (r() - .5) * 60, 120 + i * 45 + r() * 20, rot + r() * 2, rot + 1 + r() * 2.5); x.stroke(); }
  for (let i = 0; i < 3; i++) { const yy = H * (.55 + r() * .35); x.beginPath(); x.moveTo(0, yy); x.bezierCurveTo(W * .3, yy - 40 * r(), W * .7, yy + 40 * r(), W, yy - 20); x.globalAlpha = .35; x.stroke(); }
  x.restore();

  // 5) parıltılar
  x.save(); x.globalCompositeOperation = 'lighter';
  const cnt = n === 5 ? 70 : n === 4 ? 45 : 28;
  for (let i = 0; i < cnt; i++) {
    const px = r() * W, py = r() * H, s = r() < .15 ? 1.4 + r() * 1 : .5 + r() * .9;
    const g = x.createRadialGradient(px, py, 0, px, py, s * 3); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, hsl(hue2, 100, 70, 0));
    x.fillStyle = g; x.beginPath(); x.arc(px, py, s * 3, 0, TAU); x.fill();
  }
  x.restore();

  // 6) vinyet ve alt koyulaşma (yazılar okunsun)
  const v = x.createRadialGradient(W / 2, H * .45, H * .2, W / 2, H * .5, H * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)');
  x.fillStyle = v; x.fillRect(0, 0, W, H);
  isimKarti(c, x, n, seed);
  return new Promise(res => c.toBlob(b => res(b), 'image/jpeg', .88));
}

/* ---------- 7) isim kartı görünümü: tek renk ailesi (ton eşleme) + yumuşak ışıma + dört uçlu yıldızlar ----------
   Neon renkler yerine nadirliğe göre üç tonlu eşleme: koyu -> orta -> açık. 3★ gece mavisi, 4★ lavanta, 5★ altın. */
const TON = {
  3: [[[22, 30, 74], [96, 120, 205], [236, 242, 255]], [[24, 36, 70], [92, 140, 200], [232, 244, 255]]],
  4: [[[36, 24, 78], [140, 110, 215], [244, 238, 255]], [[44, 26, 74], [170, 120, 210], [248, 236, 255]]],
  5: [[[86, 58, 30], [214, 170, 96], [255, 249, 232]], [[92, 54, 40], [222, 160, 110], [255, 246, 234]]]
};
function isimKarti(c, x, n, seed) {
  const T = TON[n] || TON[3], [d, m, l] = T[seed % T.length];
  const im = x.getImageData(0, 0, W, H), p = im.data;
  for (let i = 0; i < p.length; i += 4) {
    let y = (p[i] * .3 + p[i + 1] * .55 + p[i + 2] * .15) / 255;
    y = Math.min(1, .1 + y * 1.05);                                   // siyahları kaldır: yumuşak, havadar
    const a = y < .55 ? y / .55 : (y - .55) / .45, A = y < .55 ? d : m, B = y < .55 ? m : l;
    p[i] = A[0] + (B[0] - A[0]) * a; p[i + 1] = A[1] + (B[1] - A[1]) * a; p[i + 2] = A[2] + (B[2] - A[2]) * a;
  }
  x.putImageData(im, 0, 0);
  // ışıma: küçültüp büyüterek bulanık kopya, ekran karışımıyla
  const s = document.createElement('canvas'); s.width = W / 6; s.height = H / 6; s.getContext('2d').drawImage(c, 0, 0, s.width, s.height);
  x.save(); x.globalCompositeOperation = 'screen'; x.globalAlpha = .45; x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, W, H); x.restore();
  // üstten yumuşak ışık
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(${l[0]},${l[1]},${l[2]},.18)`); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(${d[0]},${d[1]},${d[2]},.35)`);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  // dört uçlu yıldızlar
  const r = rng(seed ^ 0x9e37); x.save(); x.fillStyle = 'rgba(255,255,255,.9)'; x.shadowColor = 'rgba(255,255,255,.8)'; x.shadowBlur = 6;
  for (let i = 0; i < (n === 5 ? 6 : 4); i++) {
    const cx = 20 + r() * (W - 40), cy = 20 + r() * (H * .6), S = 4 + r() * (i ? 7 : 12);
    x.beginPath(); x.moveTo(cx, cy - S); x.quadraticCurveTo(cx, cy, cx + S * .6, cy); x.quadraticCurveTo(cx, cy, cx, cy + S); x.quadraticCurveTo(cx, cy, cx - S * .6, cy); x.quadraticCurveTo(cx, cy, cx, cy - S); x.fill();
  }
  x.restore();
}

// hazır çizimi olan kartlar (kartlar-yeni/<ad>.webp)
const HAZIR = { 'ltf--yuzuki': 'yuzuki', 'ltf--konoha': 'konoha', 'ltf--rin': 'rin', 'ltf--kikyou': 'kikyou', 'ltf--ruri': 'ruri', 'ltf--mamori': 'mamori', 'ltf--tsukiyo': 'tsukiyo', 'ltf--hoshina': 'hoshina', 'ltf--hanami': 'hanami', 'ltf--kagari': 'kagari', 'ltf--hakari': 'hakari', 'ltf--asahi': 'asahi' };
/* Üretim sırası: kartlar tek tek, aralarında ana iş parçacığı serbest bırakılarak çizilir (donma olmasın).
   Son istenen önce çizilir (açık olan ekran öne geçer). Çizilen resim cihazda saklanır; bir daha çizilmez. */
const SURUM = 'kr1', KUYRUK = [];
let calisiyor = false, depo = null;
const depoAc = () => depo || (depo = (self.caches ? caches.open('ltf-kart-resim').catch(() => null) : Promise.resolve(null)));
const anahtar = id => new URL('__kart-resim/' + SURUM + '/' + encodeURIComponent(id) + '.jpg', document.baseURI).href;
const nefes = () => new Promise(r => setTimeout(r, 0));
async function uret(k) {
  const d = await depoAc();
  if (d) { try { const r = await d.match(anahtar(k.id)); if (r) return URL.createObjectURL(await r.blob()); } catch (_) {} }
  const b = await ciz(k); if (!b) return null;
  if (d) d.put(anahtar(k.id), new Response(b, { headers: { 'Content-Type': 'image/jpeg' } })).catch(() => {});
  return URL.createObjectURL(b);
}
async function isle() {
  if (calisiyor) return; calisiyor = true;
  while (KUYRUK.length) { const j = KUYRUK.pop(); try { j.res(await uret(j.k)); } catch (_) { j.res(null); } await nefes(); }
  calisiyor = false;
}
window.__kartResim = k => CACHE[k.id] || (CACHE[k.id] = HAZIR[k.id]
  ? Promise.resolve(new URL('kartlar-yeni/' + HAZIR[k.id] + '.webp', document.baseURI).href)
  : new Promise(res => { KUYRUK.push({ k, res }); isle(); }));

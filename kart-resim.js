/* ============================================================
   KART RESİMLERİ: her karakter için özgün, oyun kartı tarzı illüstrasyon (kodla çizilir)
   - Katmanlar: hikâyenin sahnesi (kapaklar.js) kartın rengine boyanır -> büyük ışık patlaması,
     hale ve hüzmeler -> kenarından parlayan karakter silueti (saç, duruş, pelerin, aksesuar karaktere göre)
     -> altın süs çizgileri, yüzen parıltılar, vinyet.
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

/* ---------- karakter silueti ---------- */
function figure(x, cx, base, sc, r, col, rim, opt) {
  x.save(); x.translate(cx, base); x.scale(sc, sc);
  const sac = opt.sac, duru = opt.duru;
  x.beginPath();
  // pelerin / palto
  if (opt.pelerin) { x.moveTo(-62, 0); x.quadraticCurveTo(-58, -110, -30, -150); x.lineTo(30, -150); x.quadraticCurveTo(64 + r() * 10, -100, 70, 0); x.closePath(); }
  x.fillStyle = col; x.fill();
  x.beginPath();
  // gövde
  x.moveTo(-34, 0); x.lineTo(-30, -120); x.quadraticCurveTo(-28, -150, -14, -158); x.lineTo(14, -158); x.quadraticCurveTo(28, -150, 30, -120); x.lineTo(34, 0); x.closePath();
  // kollar (duruşa göre)
  if (duru === 'kalkik') { x.moveTo(24, -145); x.lineTo(64, -210); x.lineTo(74, -204); x.lineTo(36, -132); }
  if (duru === 'yana') { x.moveTo(-28, -140); x.lineTo(-78, -100); x.lineTo(-72, -92); x.lineTo(-26, -122); x.moveTo(28, -140); x.lineTo(78, -100); x.lineTo(72, -92); x.lineTo(26, -122); }
  if (duru === 'gogus') { x.moveTo(-26, -135); x.quadraticCurveTo(0, -112, 26, -135); x.lineTo(24, -122); x.quadraticCurveTo(0, -100, -24, -122); }
  x.fill();
  // boyun + baş
  x.beginPath(); x.rect(-7, -172, 14, 18); x.fill();
  x.beginPath(); x.ellipse(0, -192, 19, 23, 0, 0, TAU); x.fill();
  // saç
  x.beginPath();
  if (sac === 'uzun') { x.moveTo(-22, -200); x.quadraticCurveTo(-34, -150, -26, -95); x.lineTo(-12, -150); x.lineTo(12, -150); x.lineTo(26, -95); x.quadraticCurveTo(34, -150, 22, -200); x.quadraticCurveTo(0, -226, -22, -200); }
  else if (sac === 'atkuyrugu') { x.moveTo(-21, -196); x.quadraticCurveTo(0, -224, 21, -196); x.quadraticCurveTo(40, -200, 46, -150); x.quadraticCurveTo(30, -175, 18, -182); x.lineTo(-21, -182); }
  else if (sac === 'kisa') { x.moveTo(-21, -186); x.quadraticCurveTo(-24, -218, 0, -218); x.quadraticCurveTo(26, -218, 22, -186); x.lineTo(14, -198); x.lineTo(-14, -198); }
  else { x.moveTo(-22, -190); x.quadraticCurveTo(-28, -224, 4, -222); x.quadraticCurveTo(30, -218, 22, -184); x.lineTo(30, -178); x.lineTo(6, -200); x.lineTo(-10, -196); }
  x.fill();
  // aksesuar
  x.beginPath();
  if (opt.aks === 'kilic') { x.save(); x.rotate(-.5); x.rect(40, -260, 6, 190); x.rect(30, -76, 26, 6); x.restore(); }
  if (opt.aks === 'sapka') { x.ellipse(0, -214, 34, 7, 0, 0, TAU); x.rect(-16, -236, 32, 22); }
  if (opt.aks === 'cicek') { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; x.moveTo(22 + Math.cos(a) * 9, -208 + Math.sin(a) * 9); x.arc(22 + Math.cos(a) * 6, -208 + Math.sin(a) * 6, 5, 0, TAU); } }
  if (opt.aks === 'kitap') { x.rect(-48, -128, 30, 22); }
  x.fill();
  x.restore();
  // kenar ışığı: aynı silueti ince parlak çizgiyle tekrar (ışık tarafı)
}

/* ---------- ana çizim ---------- */
async function ciz(k) {
  const seed = hash(k.id), r = rng(seed), n = k.nadirlik, yol = yolOf(k);
  const ar = PALET[yol] || PALET.savas, band = ar[Math.floor(r() * ar.length)], hue = band[0] + r() * (band[1] - band[0]);
  const hue2 = (hue + 25 + r() * 40) % 360;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');

  // 1) hikâye sahnesi, kartın rengine boyanmış
  x.fillStyle = hsl(hue, 45, 10); x.fillRect(0, 0, W, H);
  const src = window.__kapak && window.__kapak(k.hikaye);
  const img = src ? await loadImg(src) : null;
  if (img) {
    const zoom = 1.15 + r() * .35, ox = (r() - .5) * 60, oy = (r() - .5) * 40;
    x.save(); x.globalAlpha = .85; x.drawImage(img, (W - W * zoom) / 2 + ox, (H - H * zoom) / 2 + oy, W * zoom, H * zoom); x.restore();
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

  // 3) karakter silueti (kenarından parlayan)
  const opt = { sac: ['uzun', 'atkuyrugu', 'kisa', 'dalgali'][Math.floor(r() * 4)], duru: ['dik', 'kalkik', 'yana', 'gogus'][Math.floor(r() * 4)],
    pelerin: r() < .55, aks: ['yok', 'kilic', 'sapka', 'cicek', 'kitap'][Math.floor(r() * 5)] };
  if (yol === 'savas' && r() < .6) opt.aks = 'kilic';
  if (yol === 'ask' && r() < .5) opt.aks = 'cicek';
  const sol = r() < .5, fx = W * (sol ? .3 + r() * .14 : .56 + r() * .14), sc = 1.3 + r() * .35, base = H + 30 + r() * 40;
  const dark = hsl(hue, 40, 6, .97), rf = rng(seed ^ 0x9e3779b9);
  // kenar ışığı: açık renkli kopya ışığa doğru kaydırılır, koyu siluet üstüne biner
  const dx = Math.sign(lx - fx) * 3, dy = -2;
  x.save(); x.shadowColor = hsl(hue2, 100, 70, .9); x.shadowBlur = 24; figure(x, fx + dx, base + dy, sc, rng(seed ^ 0x9e3779b9), hsl(hue2, 100, 88, .95), null, opt); x.restore();
  figure(x, fx, base, sc, rf, dark, null, opt);
  // ışık tarafında ince kenar çizgisi
  x.save(); x.globalCompositeOperation = 'source-atop';
  const rim = x.createLinearGradient(lx, ly, fx, H * .7); rim.addColorStop(0, hsl(hue2, 100, 85, .35)); rim.addColorStop(.5, 'rgba(0,0,0,0)'); x.fillStyle = rim; x.restore();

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
    const px = r() * W, py = r() * H, s = r() < .15 ? 2.4 + r() * 2 : .6 + r() * 1.4;
    const g = x.createRadialGradient(px, py, 0, px, py, s * 3); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, hsl(hue2, 100, 70, 0));
    x.fillStyle = g; x.beginPath(); x.arc(px, py, s * 3, 0, TAU); x.fill();
  }
  x.restore();

  // 6) vinyet ve alt koyulaşma (yazılar okunsun)
  const v = x.createRadialGradient(W / 2, H * .45, H * .2, W / 2, H * .5, H * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)');
  x.fillStyle = v; x.fillRect(0, 0, W, H);
  return c.toDataURL('image/jpeg', .86);
}

window.__kartResim = k => CACHE[k.id] || (CACHE[k.id] = ciz(k).catch(() => null));

/* ============================================================
   AÇILIŞ EKRANI 2: KIZIL GÖZ (özgün çizim, canvas animasyonu)
   - Karanlıkta kıvrılan karanlık tellerden dev bir göz açılır; beyaz ışıklı akında dikenli çatlaklar,
     ortada saat gibi dönen halkalar ve LTF arması. Etrafta kızıl çatlaklar, kıvılcımlar ve kameraya
     doğru uçan cam kırıkları; gözün önünde kılıçlı küçük bir siluet durur.
   - acilis.js oturumun açılış ekranını seçerken bunu yükler (tren ya da göz). ~3,8 sn; dokununca geçilir.
   ============================================================ */
const TAU = Math.PI * 2, SURE = 3800, R = Math.random;
const w = document.createElement('div');
w.setAttribute('role', 'presentation'); w.setAttribute('aria-hidden', 'true');
w.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#030204;transition:opacity .6s ease;cursor:pointer';
const cv = document.createElement('canvas'); cv.style.cssText = 'width:100%;height:100%;display:block';
const atla = document.createElement('div'); atla.textContent = 'Geçmek için dokun';
atla.style.cssText = 'position:absolute;left:0;right:0;bottom:calc(28px + env(safe-area-inset-bottom,0px));text-align:center;font:500 12px system-ui,sans-serif;letter-spacing:.2em;color:rgba(255,255,255,.45);opacity:0;transition:opacity .6s 1.2s';
w.append(cv, atla); document.body.appendChild(w);
requestAnimationFrame(() => { atla.style.opacity = '1'; });

const x = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2); let W = 0, H = 0, S = 1;
function boyut() { W = innerWidth; H = innerHeight; S = Math.min(W * .62, H) / 400; cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
boyut(); addEventListener('resize', boyut);
const crest = new Image(); crest.src = new URL('./crest.webp', import.meta.url).href;
const ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

// gözü saran karanlık teller (kıvrımlı bantlar)
const tel = Array.from({ length: 46 }, (_, i) => ({ ust: i % 2 === 0, o: (R() - .5) * 2, k: .9 + R() * .9, w: 1 + R() * 5, a: .3 + R() * .6, kz: R() < .25, f: R() * TAU }));
// akta dikenli çatlaklar
function dal(a, n) { const p = [[Math.cos(a) * .32, Math.sin(a) * .32]]; let r = .32, an = a; for (let i = 0; i < n; i++) { r += .06 + R() * .07; an += (R() - .5) * .35; p.push([Math.cos(an) * r, Math.sin(an) * r]); } return p; }
const diken = Array.from({ length: 34 }, (_, i) => ({ p: dal(i / 34 * TAU + R() * .1, 6 + Math.floor(R() * 4)), y: Array.from({ length: 3 }, () => [2 + Math.floor(R() * 4), (R() < .5 ? -1 : 1) * (.3 + R() * .5)]) }));
// kızıl çatlaklar (arka plan)
const catlak = Array.from({ length: 22 }, () => { let px = R(), py = R(); const p = [[px, py]]; for (let i = 0; i < 6; i++) { px += (R() - .5) * .08; py += (R() - .5) * .08; p.push([px, py]); } return { p, a: .3 + R() * .7 }; });
// cam kırıkları: kameraya doğru gelir (z küçülür)
const kirik = Array.from({ length: 70 }, () => yeniKirik(true));
function yeniKirik(ilk) { const a = R() * TAU; return { a, d: .25 + R() * .9, z: ilk ? .3 + R() * 1.2 : 1.6, rot: R() * TAU, vr: (R() - .5) * 1.5, s: 6 + R() * 22, beyaz: R() < .55,
  pts: kose(3 + Math.floor(R() * 2)) }; }
function kose(n) { return Array.from({ length: n }, (_, i) => { const a = i / n * TAU + R() * .6, m = .4 + R() * .8; return [Math.cos(a) * m, Math.sin(a) * m]; }); }
const kiv = Array.from({ length: 120 }, () => ({ x: R(), y: R(), vy: -(.02 + R() * .05), vx: (R() - .5) * .02, r: .6 + R() * 1.6, p: R() * TAU }));

let t0 = 0, raf = 0, bitti = false;
function goz(cx, cy, rx, ry, ac) {
  // badem şekli: üst ve alt kapak eğrileri, açıklık ac (0-1)
  const h = ry * ac;
  x.beginPath(); x.moveTo(cx - rx, cy); x.bezierCurveTo(cx - rx * .45, cy - h * 1.35, cx + rx * .45, cy - h * 1.35, cx + rx, cy);
  x.bezierCurveTo(cx + rx * .45, cy + h * 1.35, cx - rx * .45, cy + h * 1.35, cx - rx, cy); x.closePath();
}
function kare(ts) {
  if (!t0) t0 = ts; const ms = ts - t0, k = ms / SURE, t = ms / 1000;
  raf = requestAnimationFrame(kare);
  const cx = W / 2, cy = H * .46, rx = 225 * S, ry = 125 * S, ac = ease((t - .25) / 1.1), sars = t > 1.2 && t < 1.5 ? (R() - .5) * 6 * S : 0;
  x.save(); x.translate(sars, sars * .6);
  // zemin
  const bg = x.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * .8); bg.addColorStop(0, '#1a0c10'); bg.addColorStop(.5, '#0b0608'); bg.addColorStop(1, '#020102');
  x.fillStyle = bg; x.fillRect(-20, -20, W + 40, H + 40);
  // kızıl çatlaklar
  x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
  for (const c of catlak) { x.beginPath(); c.p.forEach(([px, py], i) => i ? x.lineTo(px * W, py * H) : x.moveTo(px * W, py * H)); x.strokeStyle = `rgba(230,30,40,${c.a * (.4 + .3 * Math.sin(t * 3 + c.a * 9))})`; x.lineWidth = 1.2; x.shadowColor = '#ff2a2a'; x.shadowBlur = 8; x.stroke(); }
  x.restore();
  // göz etrafında kıvrılan teller
  x.save(); x.lineCap = 'round';
  for (const l of tel) {
    const yon = l.ust ? -1 : 1, oy = l.o * 40 * S, h = (ry * (ac * .9 + .25) + 30 * S * l.k) * yon, dal = Math.sin(t * 1.3 + l.f) * 6 * S;
    x.beginPath(); x.moveTo(cx - rx * (1.25 + l.k * .5), cy + oy * .3);
    x.bezierCurveTo(cx - rx * .5, cy + h * 1.4 + oy + dal, cx + rx * .5, cy + h * 1.4 + oy - dal, cx + rx * (1.25 + l.k * .5), cy + oy * .3 + yon * 20 * S * l.k);
    x.strokeStyle = l.kz ? `rgba(200,25,35,${l.a * .8})` : `rgba(${40 + l.a * 60},${36 + l.a * 50},${40 + l.a * 50},${l.a})`; x.lineWidth = l.w * S * .8;
    if (l.kz) { x.shadowColor = '#ff2030'; x.shadowBlur = 10; } else x.shadowBlur = 0;
    x.stroke();
  }
  x.restore();
  if (ac > .01) {
    // ak: beyaz ışık
    x.save(); goz(cx, cy, rx, ry, ac); x.clip();
    const ak = x.createRadialGradient(cx, cy, 0, cx, cy, rx); ak.addColorStop(0, '#ffffff'); ak.addColorStop(.55, '#f2eeee'); ak.addColorStop(1, '#8c7c80');
    x.fillStyle = ak; x.fillRect(cx - rx, cy - ry * 1.4, rx * 2, ry * 2.8);
    // dikenli çatlaklar
    x.strokeStyle = 'rgba(30,20,24,.85)'; x.lineCap = 'round';
    const ir = ry * .78, buy = ease((t - .6) / 1.2);
    for (const d of diken) {
      const n = Math.max(2, Math.ceil(d.p.length * buy)); x.lineWidth = 1.6 * S; x.beginPath();
      for (let i = 0; i < n; i++) { const [px, py] = d.p[i]; const X = cx + px * ir * 2.3, Y = cy + py * ir * 2.3 * .8; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }
      x.stroke();
      for (const [i, s] of d.y) if (i < n - 1) { const [ax, ay] = d.p[i], [bx, by] = d.p[i + 1], X = cx + ax * ir * 2.3, Y = cy + ay * ir * 2.3 * .8, an = Math.atan2(by - ay, bx - ax) + s;
        x.lineWidth = 1 * S; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(an) * 9 * S, Y + Math.sin(an) * 9 * S); x.stroke(); }
    }
    // göz bebeği: siyah disk ve saat halkaları
    x.fillStyle = '#060406'; x.beginPath(); x.arc(cx, cy, ir, 0, TAU); x.fill();
    x.strokeStyle = 'rgba(240,235,240,.85)';
    x.save(); x.translate(cx, cy);
    x.lineWidth = 1.2 * S; x.beginPath(); x.arc(0, 0, ir * .62, 0, TAU); x.stroke();
    x.rotate(t * .35); for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, l = i % 5 ? 3 : 7; x.lineWidth = (i % 5 ? .8 : 1.6) * S; x.beginPath(); x.moveTo(Math.cos(a) * ir * .62, Math.sin(a) * ir * .62); x.lineTo(Math.cos(a) * (ir * .62 - l * S), Math.sin(a) * (ir * .62 - l * S)); x.stroke(); }
    x.rotate(-t * .9); x.lineWidth = 1 * S; x.beginPath(); x.arc(0, 0, ir * .45, .3, TAU - .3); x.stroke();
    x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -ir * .4); x.stroke();
    x.rotate(t * 1.6); x.beginPath(); x.moveTo(0, 0); x.lineTo(ir * .3, 0); x.stroke();
    x.restore();
    if (crest.complete && crest.naturalWidth) { const cs = ir * .5; x.globalAlpha = .85 * ease((t - 1) / .6); x.drawImage(crest, cx - cs / 2, cy - cs / 2, cs, cs); x.globalAlpha = 1; }
    // kapak gölgesi
    const kg = x.createRadialGradient(cx, cy, rx * .4, cx, cy, rx * 1.05); kg.addColorStop(0, 'rgba(0,0,0,0)'); kg.addColorStop(1, 'rgba(10,0,4,.75)');
    x.fillStyle = kg; x.fillRect(cx - rx, cy - ry * 1.4, rx * 2, ry * 2.8);
    x.restore();
    // gözden yayılan ışık
    x.save(); x.globalCompositeOperation = 'lighter'; const gl = x.createRadialGradient(cx, cy, rx * .3, cx, cy, rx * 1.6);
    gl.addColorStop(0, `rgba(255,240,240,${.18 * ac})`); gl.addColorStop(1, 'rgba(255,240,240,0)'); x.fillStyle = gl; x.fillRect(0, 0, W, H); x.restore();
  }
  // siluet: gözün önünde, uzun saçlı, kılıçlı
  { const sx = cx + 4 * S, sy = cy + ry * .95, s = 1.15 * S;
    x.save(); x.translate(sx, sy); x.scale(s, s); x.fillStyle = '#050304';
    x.beginPath(); x.ellipse(0, -46, 4.2, 5, 0, 0, TAU); x.fill();
    x.beginPath(); x.moveTo(-4, -46); x.quadraticCurveTo(-7, -25, -5, -6); x.lineTo(-1, -6); x.lineTo(-1, -40); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(-3.5, -40); x.lineTo(3.5, -40); x.lineTo(4.5, -14); x.lineTo(2.5, 0); x.lineTo(.6, 0); x.lineTo(0, -12); x.lineTo(-.6, 0); x.lineTo(-2.5, 0); x.lineTo(-4.5, -14); x.closePath(); x.fill();
    x.strokeStyle = '#050304'; x.lineWidth = 1; x.beginPath(); x.moveTo(4, -22); x.lineTo(30, 4); x.stroke();
    x.restore();
    const zg = x.createRadialGradient(sx, sy, 0, sx, sy, 60 * S); zg.addColorStop(0, 'rgba(255,240,240,.25)'); zg.addColorStop(1, 'rgba(255,240,240,0)'); x.fillStyle = zg; x.fillRect(sx - 60 * S, sy - 6 * S, 120 * S, 14 * S); }
  // kıvılcımlar
  x.save(); x.globalCompositeOperation = 'lighter';
  for (const p of kiv) { p.y += p.vy / 60; p.x += p.vx / 60; if (p.y < -.02) { p.y = 1.02; p.x = R(); }
    x.globalAlpha = .5 + .5 * Math.sin(t * 6 + p.p); x.fillStyle = '#ff3a32'; x.shadowColor = '#ff2020'; x.shadowBlur = 6; x.beginPath(); x.arc(p.x * W, p.y * H, p.r, 0, TAU); x.fill(); }
  x.restore(); x.globalAlpha = 1;
  // cam kırıkları
  for (let i = 0; i < kirik.length; i++) {
    const c = kirik[i]; c.z -= .006 + (t > 1.2 ? .006 : 0); c.rot += c.vr / 60; if (c.z <= .08) { kirik[i] = yeniKirik(false); continue; }
    const sc = 1 / c.z, px = cx + Math.cos(c.a) * c.d * W * .5 * sc, py = cy + Math.sin(c.a) * c.d * H * .5 * sc, s = c.s * S * sc * .5;
    if (px < -100 || px > W + 100 || py < -100 || py > H + 100) { kirik[i] = yeniKirik(false); continue; }
    x.save(); x.globalAlpha = Math.min(1, (1.6 - c.z) * 1.5); x.translate(px, py); x.rotate(c.rot); x.beginPath();
    c.pts.forEach(([a, b], j) => j ? x.lineTo(a * s, b * s) : x.moveTo(a * s, b * s)); x.closePath();
    if (c.beyaz) { const g = x.createLinearGradient(-s, -s, s, s); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#7b7378'); x.fillStyle = g; }
    else x.fillStyle = '#0d0a0c';
    x.fill(); x.strokeStyle = c.beyaz ? 'rgba(255,255,255,.8)' : 'rgba(220,40,50,.7)'; x.lineWidth = 1; x.stroke(); x.restore();
  }
  x.restore();
  // vinyet ve sondaki beyaz parlama
  const v = x.createRadialGradient(cx, cy, Math.min(W, H) * .3, cx, cy, Math.max(W, H) * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.75)'); x.fillStyle = v; x.fillRect(0, 0, W, H);
  if (k > .85) { x.fillStyle = `rgba(255,245,245,${(k - .85) / .15 * .8})`; x.fillRect(0, 0, W, H); }
  if (k >= 1) kapat();
}
function kapat() {
  if (bitti) return; bitti = true; w.style.opacity = '0';
  setTimeout(() => { cancelAnimationFrame(raf); removeEventListener('resize', boyut); w.remove(); }, 620);
}
w.addEventListener('click', kapat); addEventListener('keydown', kapat, { once: true });
raf = requestAnimationFrame(kare);
try { if (window.__lefSes) { window.__lefSes.play('patlama', 1.2); window.__lefSes.play('yildiz5', .3); } } catch (_) {}

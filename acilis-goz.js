/* ============================================================
   AÇILIŞ EKRANI: KIZIL GÖZ (gönderilen görsel acilis/kizil-goz.webp + efektler)
   - Görsel tam ekran; kamera yavaşça göze yaklaşır, göz bebeğinde dönen ışık halkaları ve nabız,
     gözden yayılan beyaz ışık, yükselen kızıl kıvılcımlar, kameraya doğru uçan cam kırıkları,
     kızıl şimşek çakmaları ve hafif sarsıntı. Sonda kamera göz bebeğinin içine dalar, beyaz parlamayla siteye geçilir.
   - ~4,6 sn; dokununca geçilir. acilis.js yükler (oturum başına bir kez).
   ============================================================ */
const SURE = 5000, TAU = Math.PI * 2, R = Math.random;
// görseldeki göz bebeğinin yeri (görsel pikseli, 736x414)
const GX = 368, GY = 166, GR = 68;
// gözün beyaz açıklığı (kapaklar bunun üstüne kapanır)
const EX = 372, EY = 172, ERX = 150, ERY = 104;
const w = document.createElement('div');
w.setAttribute('role', 'presentation'); w.setAttribute('aria-hidden', 'true');
w.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000;transition:opacity .6s ease;cursor:pointer;overflow:hidden';
const cv = document.createElement('canvas'); cv.style.cssText = 'width:100%;height:100%;display:block';
const atla = document.createElement('div'); atla.textContent = 'Geçmek için dokun';
atla.style.cssText = 'position:absolute;left:0;right:0;bottom:calc(28px + env(safe-area-inset-bottom,0px));text-align:center;font:500 12px system-ui,sans-serif;letter-spacing:.2em;color:rgba(255,255,255,.55);opacity:0;transition:opacity .6s 1.2s;text-shadow:0 1px 4px #000';
w.append(cv, atla); document.body.appendChild(w);
const x = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 3); let W = 0, H = 0;
function boyut() { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; }
boyut(); addEventListener('resize', boyut);
const im = new Image(); im.src = new URL('./acilis/kizil-goz.webp', import.meta.url).href;
const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

const kiv = Array.from({ length: 60 }, () => ({ x: R(), y: R(), vy: .03 + R() * .08, vx: (R() - .5) * .03, r: .6 + R() * 1.8, p: R() * TAU }));
const yeni = ilk => { const n = 3 + Math.floor(R() * 2); return { a: R() * TAU, d: .3 + R() * .9, z: ilk ? .4 + R() * 1.2 : 1.6, rot: R() * TAU, vr: (R() - .5) * 2, s: 8 + R() * 26, beyaz: R() < .6,
  pts: Array.from({ length: n }, (_, i) => { const a = i / n * TAU + R() * .6, m = .4 + R() * .8; return [Math.cos(a) * m, Math.sin(a) * m]; }) }; };
const kirik = Array.from({ length: 18 }, () => yeni(true));
let simsek = null;

let t0 = 0, raf = 0, bitti = false;
function kare(ts) {
  raf = requestAnimationFrame(kare);
  if (!im.complete || !im.naturalWidth) return;
  if (!t0) { t0 = ts; atla.style.opacity = '1'; }
  const ms = ts - t0, k = ms / SURE, t = ms / 1000;
  const iw = im.naturalWidth, ih = im.naturalHeight, ox = GX / 736 * iw, oy = GY / 414 * ih;
  // kamera: yavaş yaklaşma, sonda göz bebeğine dalış
  const dalis = ease((k - .82) / .18), zoom = (1 + .06 * ease(k / .8)) * (1 + dalis * 5);
  const base = Math.max(W / iw, H / ih), sc = base * zoom;
  const sars = (t > .9 && t < 1.25) || (k > .8 && k < .86) ? (R() - .5) * 8 : 0;
  // göz bebeği ekranın ortasına doğru; görsel ekranı hep kaplasın
  let px = W / 2 - ox * sc, py = H * .45 - oy * sc;
  px = Math.min(0, Math.max(W - iw * sc, px)); py = Math.min(0, Math.max(H - ih * sc, py));
  const ex = px + ox * sc + sars, ey = py + oy * sc + sars * .6, er = GR / 736 * iw * sc;
  x.drawImage(im, px + sars, py + sars * .6, iw * sc, ih * sc);

  x.save(); x.globalCompositeOperation = 'lighter';
  // gözden yayılan ışık (nabız)
  const nb = .55 + .25 * Math.sin(t * 4) + dalis;
  let g = x.createRadialGradient(ex, ey, er * .9, ex, ey, er * 3.2); g.addColorStop(0, `rgba(255,245,245,${.35 * nb})`); g.addColorStop(1, 'rgba(255,240,240,0)');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  // göz bebeğinde dönen halkalar
  x.save(); x.translate(ex, ey); x.strokeStyle = 'rgba(255,255,255,.8)'; x.shadowColor = '#fff'; x.shadowBlur = 10;
  x.rotate(t * .8); x.lineWidth = 2; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(0, 0, er * .78, i * TAU / 3, i * TAU / 3 + 1.4); x.stroke(); }
  x.rotate(-t * 2); x.lineWidth = 1.2; x.strokeStyle = 'rgba(255,90,90,.75)'; x.shadowColor = '#ff3030';
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; x.beginPath(); x.moveTo(Math.cos(a) * er * .55, Math.sin(a) * er * .55); x.lineTo(Math.cos(a) * er * (i % 3 ? .6 : .66), Math.sin(a) * er * (i % 3 ? .6 : .66)); x.stroke(); }
  // genişleyen ışık dalgası
  const dalga = (t * .7) % 1; x.strokeStyle = `rgba(255,235,235,${(1 - dalga) * .5})`; x.lineWidth = 3 * (1 - dalga); x.shadowColor = '#fff';
  x.beginPath(); x.arc(0, 0, er * (1 + dalga * 2.2), 0, TAU); x.stroke();
  x.restore();
  x.restore();
  // göz kapakları: kapalı başlar, açılır, bir kez kırpar
  { const ac = t < .45 ? 0 : t < 1.15 ? ease((t - .45) / .7) : t < 2.45 ? 1 : t < 2.6 ? 1 - ease((t - 2.45) / .15) : t < 2.9 ? ease((t - 2.6) / .3) : 1;
    if (ac < 1) {
      const ecx = px + EX / 736 * iw * sc + sars, ecy = py + EY / 414 * ih * sc + sars * .6, rx = ERX / 736 * iw * sc, ry = ERY / 414 * ih * sc, bx = rx * 1.35, by = ry * 1.8;
      const h = ry * 1.25 * ac;   // açıklığın yarı yüksekliği
      x.save(); x.globalCompositeOperation = 'source-over'; x.shadowBlur = 0;
      const kapak = yon => { x.beginPath(); x.moveTo(ecx - bx, ecy);
        for (let i = 0; i <= 40; i++) { const u = -1 + i / 20, yy = ecy + yon * h * (1 - u * u); x.lineTo(ecx + u * bx, yy); }
        x.lineTo(ecx + bx, ecy + yon * by); x.lineTo(ecx - bx, ecy + yon * by); x.closePath(); };
      const dolgu = () => { x.save(); x.translate(ecx, ecy); x.scale(1, by / bx); const g2 = x.createRadialGradient(0, 0, 0, 0, 0, bx);
        g2.addColorStop(0, '#120a0c'); g2.addColorStop(.78, '#0d0709'); g2.addColorStop(1, 'rgba(10,5,7,0)'); x.fillStyle = g2; x.fillRect(-bx, -bx, bx * 2, bx * 2); x.restore(); };
      for (const yon of [-1, 1]) { x.save(); kapak(yon); x.clip(); dolgu();
        // kapak üstünde kıvrık teller
        x.strokeStyle = 'rgba(120,100,105,.35)'; x.lineWidth = 1.2;
        for (let j = 1; j < 7; j++) { x.beginPath(); for (let i = 0; i <= 40; i++) { const u = -1 + i / 20, yy = ecy + yon * (h * (1 - u * u) + j * by * .1 * (1 - u * u * .6)); i ? x.lineTo(ecx + u * bx * .95, yy) : x.moveTo(ecx + u * bx * .95, yy); } x.stroke(); }
        x.restore();
        // kapak kenarında kızıl parıltı
        x.beginPath(); for (let i = 0; i <= 40; i++) { const u = -1 + i / 20; const yy = ecy + yon * h * (1 - u * u); i ? x.lineTo(ecx + u * rx * 1.1, yy * 1 + 0) : x.moveTo(ecx + u * rx * 1.1, yy); }
        x.strokeStyle = 'rgba(255,60,60,.85)'; x.lineWidth = 2; x.shadowColor = '#ff2a2a'; x.shadowBlur = 14; x.stroke(); x.shadowBlur = 0; }
      x.restore();
    } }
  x.save(); x.globalCompositeOperation = 'lighter';
  // kızıl şimşek
  if (!simsek && R() < .025) simsek = { l: 1, p: (() => { let a = R() * W, b = R() * H * .3; const p = [[a, b]]; for (let i = 0; i < 8; i++) { a += (R() - .5) * 60; b += 20 + R() * 40; p.push([a, b]); } return p; })() };
  if (simsek) { x.strokeStyle = `rgba(255,40,40,${simsek.l})`; x.lineWidth = 2; x.shadowColor = '#ff2020'; x.shadowBlur = 18; x.beginPath(); simsek.p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke();
    x.fillStyle = `rgba(255,30,30,${simsek.l * .08})`; x.fillRect(0, 0, W, H); simsek.l -= .08; if (simsek.l <= 0) simsek = null; }
  // yükselen kızıl kıvılcımlar
  x.shadowBlur = 8; x.shadowColor = '#ff2a2a';
  for (const p of kiv) { p.y -= p.vy / 60; p.x += p.vx / 60; if (p.y < -.02) { p.y = 1.02; p.x = R(); }
    x.globalAlpha = .45 + .55 * Math.sin(t * 7 + p.p); x.fillStyle = '#ff3b30'; x.beginPath(); x.arc(p.x * W, p.y * H, p.r, 0, TAU); x.fill(); }
  x.restore(); x.globalAlpha = 1;
  // kameraya uçan cam kırıkları
  for (let i = 0; i < kirik.length; i++) {
    const c = kirik[i]; c.z -= .007 + dalis * .03; c.rot += c.vr / 60; if (c.z <= .1) { kirik[i] = yeni(false); continue; }
    const s1 = 1 / c.z, qx = ex + Math.cos(c.a) * c.d * W * .5 * s1, qy = ey + Math.sin(c.a) * c.d * H * .5 * s1, s = c.s * s1 * .5;
    if (qx < -120 || qx > W + 120 || qy < -120 || qy > H + 120) { kirik[i] = yeni(false); continue; }
    x.save(); x.globalAlpha = Math.min(1, (1.6 - c.z) * 1.4) * ease(t / .8); x.translate(qx, qy); x.rotate(c.rot); x.beginPath();
    c.pts.forEach(([a, b], j) => j ? x.lineTo(a * s, b * s) : x.moveTo(a * s, b * s)); x.closePath();
    if (c.beyaz) { const gg = x.createLinearGradient(-s, -s, s, s); gg.addColorStop(0, '#fff'); gg.addColorStop(1, '#6e6468'); x.fillStyle = gg; } else x.fillStyle = '#0c090b';
    x.fill(); x.strokeStyle = c.beyaz ? 'rgba(255,255,255,.85)' : 'rgba(230,40,50,.8)'; x.lineWidth = 1; x.stroke(); x.restore();
  }
  // girişte her şey karanlıktan belirsin
  if (t < .8) { x.fillStyle = `rgba(0,0,0,${1 - ease(t / .8)})`; x.fillRect(0, 0, W, H); }
  // vinyet ve son parlama
  g = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .8); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  if (k > .88) { x.fillStyle = `rgba(255,248,248,${Math.min(1, (k - .88) / .12)})`; x.fillRect(0, 0, W, H); }
  if (k >= 1) kapat();
}
function kapat() {
  if (bitti) return; bitti = true; w.style.opacity = '0';
  setTimeout(() => { cancelAnimationFrame(raf); removeEventListener('resize', boyut); w.remove(); }, 620);
}
im.onerror = () => kapat();
w.addEventListener('click', kapat); addEventListener('keydown', kapat, { once: true });
raf = requestAnimationFrame(kare);
setTimeout(kapat, SURE + 4000);   // görsel hiç yüklenmezse takılı kalmasın
try { if (window.__lefSes) { window.__lefSes.play('yildiz5', .3); window.__lefSes.play('patlama', 1); window.__lefSes.play('kayan', 3.6); } } catch (_) {}

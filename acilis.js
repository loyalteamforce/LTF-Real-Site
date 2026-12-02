/* ============================================================
   AÇILIŞ EKRANI: uzayda kırılan yıldız treni ve LTF arması (özgün çizim, canvas animasyonu)
   - Toz bulutu ve yıldızlar, süzülen kaya parçaları; ortada katman katman dönen, çatlamış ışık halkaları
     ve LTF kalkanı; önünden ikiye kırılmış bir yıldız treni geçer, parçaları ve kıvılcımları dağılır.
   - Site açılınca ~3,5 sn oynar, sonra solarak Ana Sayfa'ya geçer. Dokununca / tuşa basınca hemen geçilir.
   - Her oturumda bir kez (sessionStorage). "Hareketi azalt" açıksa hiç gösterilmez.
   - Artık her açılışta bunun yerine Kızıl Göz görseli (acilis-goz.js) gösterilir; tren kullanılmıyor.
   - config.js bu dosyayı ilk yükler.
   ============================================================ */
(function () {
  const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let goster = true;
  try { if (sessionStorage.getItem('ltfAcilis')) goster = false; sessionStorage.setItem('ltfAcilis', '1'); } catch (_) {}
  if (!goster || reduce || !document.body || !document.getElementById('app')) return;
  // Açılış: Kızıl Göz görseli (acilis-goz.js). Aşağıdaki tren animasyonu yalnızca window.__ACILIS = 'tren' ile oynar.
  if (window.__ACILIS !== 'tren') { import('./acilis-goz.js').catch(() => {}); return; }

  const TAU = Math.PI * 2, SURE = 3600;
  const w = document.createElement('div');
  w.setAttribute('role', 'presentation'); w.setAttribute('aria-hidden', 'true');
  w.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#04050b;transition:opacity .6s ease;cursor:pointer';
  const cv = document.createElement('canvas'); cv.style.cssText = 'width:100%;height:100%;display:block';
  const atla = document.createElement('div'); atla.textContent = 'Geçmek için dokun';
  atla.style.cssText = 'position:absolute;left:0;right:0;bottom:calc(28px + env(safe-area-inset-bottom,0px));text-align:center;font:500 12px system-ui,sans-serif;letter-spacing:.2em;color:rgba(255,255,255,.45);opacity:0;transition:opacity .6s 1.2s';
  w.append(cv, atla); document.body.appendChild(w);
  requestAnimationFrame(() => { atla.style.opacity = '1'; });

  const x = cv.getContext('2d'); let W = 0, H = 0, S = 1;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  function boyut() { W = innerWidth; H = innerHeight; S = Math.min(W, H) / 400; cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
  boyut(); addEventListener('resize', boyut);
  const R = () => Math.random();

  const yildiz = Array.from({ length: 260 }, () => ({ x: R(), y: R(), r: R() * 1.3 + .2, p: R() * 6 }));
  const toz = Array.from({ length: 26 }, () => ({ x: R(), y: R(), r: .1 + R() * .22, a: .04 + R() * .07 }));
  const kaya = Array.from({ length: 34 }, () => ({ x: R(), y: R(), s: 3 + R() * 14, vx: (R() - .5) * .02, vy: (R() - .5) * .015, a: R() * TAU, va: (R() - .5) * .8,
    pts: Array.from({ length: 6 + Math.floor(R() * 3) }, (_, i, A) => [Math.cos(i / 6 * TAU), Math.sin(i / 6 * TAU), .6 + R() * .5]) }));
  const kivilcim = [];
  const crest = new Image(); crest.src = new URL('./crest.webp', import.meta.url).href;

  function halka(cx, cy, r, w2, a, t, kirik) {
    x.save(); x.translate(cx, cy); x.rotate(t);
    x.strokeStyle = `rgba(235,240,255,${a})`; x.lineWidth = w2; x.shadowColor = 'rgba(200,215,255,.9)'; x.shadowBlur = 14 * S;
    const parca = kirik ? 3 : 1;
    for (let i = 0; i < parca; i++) { const b = i / parca * TAU + .12, e = (i + 1) / parca * TAU - (kirik ? .25 : .001); x.beginPath(); x.arc(0, 0, r, b, e); x.stroke(); }
    x.restore();
  }
  function elmas(cx, cy, r, a, rot) {
    x.save(); x.translate(cx, cy); x.rotate(rot); x.beginPath(); x.moveTo(0, -r); x.quadraticCurveTo(r * .12, -r * .12, r * .45, 0); x.quadraticCurveTo(r * .12, r * .12, 0, r);
    x.quadraticCurveTo(-r * .12, r * .12, -r * .45, 0); x.quadraticCurveTo(-r * .12, -r * .12, 0, -r); x.fillStyle = `rgba(245,248,255,${a})`; x.shadowColor = '#fff'; x.shadowBlur = 12 * S; x.fill(); x.restore();
  }
  // tren: vagon dizisi, eğik; kırık noktada iki parçaya ayrılır
  function vagon(L, h) {
    x.beginPath(); x.moveTo(0, -h / 2); x.lineTo(L, -h / 2); x.lineTo(L + h * .3, 0); x.lineTo(L, h / 2); x.lineTo(0, h / 2); x.closePath();
    const g = x.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#5a5f72'); g.addColorStop(.45, '#20232e'); g.addColorStop(1, '#0b0c12');
    x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(220,225,240,.5)'; x.lineWidth = 1; x.stroke();
    for (let i = 8; i < L - 10; i += 14) { x.fillStyle = 'rgba(255,214,140,.85)'; x.fillRect(i, -h * .18, 7, h * .22); }
    x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(0, -h / 2, L, 2);
  }
  function tren(t, ayr) {
    const h = 26 * S, L = 92 * S, ang = -.42;
    x.save(); x.translate(W * .5, H * .54); x.rotate(ang);
    // ön parça (sağ üste doğru gider)
    x.save(); x.translate(ayr * 30 * S, -ayr * 6 * S); x.rotate(-ayr * .05);
    for (let i = 0; i < 3; i++) { x.save(); x.translate(10 * S + i * (L + 6 * S), 0); vagon(L, h); x.restore(); }
    x.save(); x.translate(10 * S + 3 * (L + 6 * S), 0); x.beginPath(); x.moveTo(0, -h / 2); x.lineTo(L * .5, -h / 2); x.quadraticCurveTo(L * .9, -h * .2, L, 0); x.quadraticCurveTo(L * .9, h * .2, L * .5, h / 2); x.lineTo(0, h / 2); x.closePath();
    x.fillStyle = '#1a1c25'; x.fill(); x.strokeStyle = 'rgba(230,235,250,.6)'; x.stroke(); x.fillStyle = 'rgba(255,230,170,.9)'; x.beginPath(); x.arc(L * .8, 0, 4 * S, 0, TAU); x.fill(); x.restore();
    x.restore();
    // arka parça (sol alta doğru kopar)
    x.save(); x.translate(-ayr * 40 * S, ayr * 14 * S); x.rotate(ayr * .12);
    for (let i = 1; i <= 3; i++) { x.save(); x.translate(-i * (L + 6 * S), 0); vagon(L, h); x.restore(); }
    x.restore();
    x.restore();
  }

  const t0 = performance.now(); let raf = 0, bitti = false, carpti = false;
  function kare(now) {
    raf = requestAnimationFrame(kare);
    const t = (now - t0) / 1000, k = Math.min(1, (now - t0) / SURE);
    const cx = W * .5, cy = H * .46;
    x.fillStyle = '#04050b'; x.fillRect(0, 0, W, H);
    // toz bulutu
    for (const d of toz) { const g = x.createRadialGradient(d.x * W, d.y * H, 0, d.x * W, d.y * H, d.r * Math.max(W, H)); g.addColorStop(0, `rgba(150,160,200,${d.a})`); g.addColorStop(1, 'rgba(150,160,200,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    const ana = x.createRadialGradient(cx, cy, 0, cx, cy, 240 * S); ana.addColorStop(0, `rgba(235,240,255,${.55 * Math.min(1, t * 1.5)})`); ana.addColorStop(.35, 'rgba(170,185,230,.18)'); ana.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = ana; x.fillRect(0, 0, W, H);
    for (const s of yildiz) { x.globalAlpha = .4 + .5 * Math.sin(t * 2 + s.p); x.fillStyle = '#dfe6ff'; x.beginPath(); x.arc(s.x * W, s.y * H, s.r, 0, TAU); x.fill(); }
    x.globalAlpha = 1;
    // halkalar ve arma
    const gir = Math.min(1, t / .9), ac = .2 + .8 * gir;
    halka(cx, cy, 150 * S * (0.7 + .3 * gir), 3 * S, .55 * ac, t * .15, true);
    halka(cx, cy, 122 * S, 2 * S, .7 * ac, -t * .25, true);
    halka(cx, cy, 98 * S, 5 * S, .9 * ac, t * .4, false);
    halka(cx, cy, 80 * S, 1.5 * S, .6 * ac, -t * .6, true);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * .4; elmas(cx + Math.cos(a) * 98 * S, cy + Math.sin(a) * 98 * S, (i % 2 ? 9 : 15) * S * gir, .9 * gir, a + Math.PI / 2); }
    x.save(); x.beginPath(); x.arc(cx, cy, 74 * S, 0, TAU); x.clip();
    const ic = x.createRadialGradient(cx, cy, 0, cx, cy, 74 * S); ic.addColorStop(0, 'rgba(255,255,255,.95)'); ic.addColorStop(1, 'rgba(200,210,240,.55)'); x.fillStyle = ic; x.fillRect(cx - 80 * S, cy - 80 * S, 160 * S, 160 * S);
    if (crest.complete && crest.naturalWidth) { x.globalAlpha = .55 * gir; x.drawImage(crest, cx - 56 * S, cy - 56 * S, 112 * S, 112 * S); x.globalAlpha = 1; }
    // çatlak
    x.strokeStyle = 'rgba(60,70,100,.65)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(cx - 70 * S, cy - 30 * S); x.lineTo(cx - 20 * S, cy - 8 * S); x.lineTo(cx + 6 * S, cy + 20 * S); x.lineTo(cx + 60 * S, cy + 34 * S); x.moveTo(cx - 20 * S, cy - 8 * S); x.lineTo(cx - 6 * S, cy - 50 * S); x.stroke();
    x.restore();
    // tren (1. sn'de kırılır)
    const ayr = Math.max(0, (t - .9)) * 1.2;
    if (!carpti && t > .9) { carpti = true; for (let i = 0; i < 90; i++) { const a = R() * TAU, v = 1 + R() * 5; kivilcim.push({ x: cx, y: H * .54, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1 }); } }
    tren(t, Math.min(ayr, 3));
    for (let i = kivilcim.length - 1; i >= 0; i--) { const p = kivilcim[i]; p.x += p.vx; p.y += p.vy; p.vx *= .97; p.vy *= .97; p.l -= .012; if (p.l <= 0) { kivilcim.splice(i, 1); continue; }
      x.globalAlpha = p.l; x.fillStyle = i % 3 ? '#ffe2a8' : '#fff'; x.beginPath(); x.arc(p.x, p.y, 1.6, 0, TAU); x.fill(); }
    x.globalAlpha = 1;
    // kaya parçaları
    for (const r of kaya) { r.x += r.vx / 60; r.y += r.vy / 60; r.a += r.va / 60; const px = r.x * W, py = r.y * H, s = r.s * S;
      x.save(); x.translate(px, py); x.rotate(r.a); x.beginPath(); r.pts.forEach(([c, sn, m], i) => i ? x.lineTo(c * s * m, sn * s * m) : x.moveTo(c * s * m, sn * s * m)); x.closePath();
      const g = x.createLinearGradient(-s, -s, s, s); g.addColorStop(0, '#8c8f9e'); g.addColorStop(1, '#1b1c24'); x.fillStyle = g; x.fill(); x.restore(); }
    // vinyet
    const v = x.createRadialGradient(cx, cy, Math.min(W, H) * .3, cx, cy, Math.max(W, H) * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.7)'); x.fillStyle = v; x.fillRect(0, 0, W, H);
    if (k >= 1) kapat();
  }
  function kapat() {
    if (bitti) return; bitti = true; w.style.opacity = '0';
    setTimeout(() => { cancelAnimationFrame(raf); removeEventListener('resize', boyut); w.remove(); }, 620);
  }
  w.addEventListener('click', kapat); addEventListener('keydown', kapat, { once: true });
  raf = requestAnimationFrame(kare);
  try { if (window.__lefSes) window.__lefSes.play('kayan', .1); } catch (_) {}
})();

/* ======================================================================
   GÖKYÜZÜ — tek canvas'ta gece göğü: yıldızlar, yavaş bulut katmanları,
   uzakta mühürlü kapı silueti ve fare paralaksı. Tamamı kodla çizilir (özgün).
   - Kullanım: window.__ltfGok(canvas) → { dur(), devam() }
   - Grafik kalitesi: localStorage 'lefGrafik' = yuksek | orta | dusuk
     (düşükte parıltı ve bulut hareketi kapanır, tek kare çizilir)
   - Animasyon: localStorage 'lefHareket' = tam | azaltilmis; ya da sistemde "hareketi azalt"
     açıksa paralaks ve hareket olmaz.
   - Sekme arka plana geçince döngü durur.
   ====================================================================== */
(function () {
  function oku(k, v) { try { return localStorage.getItem(k) || v; } catch (_) { return v; } }
  var sistemAzalt = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  window.__ltfTercih = {
    kalite: function () { var q = oku('lefGrafik', 'yuksek'); return q === 'orta' || q === 'dusuk' ? q : 'yuksek'; },
    azalt: function () { var a = false; try { a = !!(JSON.parse(localStorage.getItem('lefAyar') || '{}') || {}).azHareket; } catch (_) {} return sistemAzalt || a || oku('lefHareket', 'tam') === 'azaltilmis'; }
  };
  var root = document.documentElement;
  function sinif() { root.classList.toggle('ltf-dusuk', window.__ltfTercih.kalite() === 'dusuk'); root.classList.toggle('ltf-orta', window.__ltfTercih.kalite() === 'orta'); root.classList.toggle('ltf-azalt', window.__ltfTercih.azalt()); }
  sinif();

  // küçük, tekrarlanabilir rastgele
  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  function bulutKatmani(w, h, n, renk, alfa, r) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d');
    for (var i = 0; i < n; i++) {
      var cx = r() * w, cy = h * (.35 + r() * .5), s = h * (.18 + r() * .28);
      for (var j = 0; j < 6; j++) {
        var px = cx + (r() - .5) * s * 2.4, py = cy + (r() - .5) * s * .5, rr = s * (.45 + r() * .6);
        var g = x.createRadialGradient(px, py, 0, px, py, rr);
        g.addColorStop(0, 'rgba(' + renk + ',' + alfa + ')'); g.addColorStop(1, 'rgba(' + renk + ',0)');
        x.fillStyle = g; x.beginPath(); x.ellipse(px, py, rr * 1.7, rr * .55, 0, 0, 6.283); x.fill();
        // sarma: kenardan taşanı öbür uçta da çiz (dikişsiz döngü)
        if (px - rr * 1.7 < 0 || px + rr * 1.7 > w) {
          var ox = px < w / 2 ? w : -w; var g2 = x.createRadialGradient(px + ox, py, 0, px + ox, py, rr);
          g2.addColorStop(0, 'rgba(' + renk + ',' + alfa + ')'); g2.addColorStop(1, 'rgba(' + renk + ',0)');
          x.fillStyle = g2; x.beginPath(); x.ellipse(px + ox, py, rr * 1.7, rr * .55, 0, 0, 6.283); x.fill();
        }
      }
    }
    return c;
  }

  // uzakta mühürlü kapı: iki kule, kemerli büyük kapı, ortasında anahtar deliği ışığı
  function kapi(x, cx, by, s, en) {
    x.save(); x.translate(cx, by); x.scale(s * (en || 1), s);
    // Alttan sise karışarak kaybolan uzak siluet (zemine yapışık blok gibi durmasın)
    var g = x.createLinearGradient(0, -205, 0, 0);
    g.addColorStop(0, 'rgba(14,16,38,.88)'); g.addColorStop(.55, 'rgba(14,16,38,.7)'); g.addColorStop(1, 'rgba(14,16,38,0)');
    x.fillStyle = g;
    x.beginPath();
    // sol kule
    x.moveTo(-150, 0); x.lineTo(-150, -150); x.lineTo(-140, -150); x.lineTo(-140, -168); x.lineTo(-128, -168); x.lineTo(-128, -150);
    x.lineTo(-116, -150); x.lineTo(-116, -168); x.lineTo(-104, -168); x.lineTo(-104, -150); x.lineTo(-96, -150); x.lineTo(-96, -96);
    // sur ve kemer
    x.lineTo(-62, -96); x.lineTo(-62, -120); x.quadraticCurveTo(0, -205, 62, -120); x.lineTo(62, -96);
    // sağ kule
    x.lineTo(96, -96); x.lineTo(96, -150); x.lineTo(104, -150); x.lineTo(104, -168); x.lineTo(116, -168); x.lineTo(116, -150);
    x.lineTo(128, -150); x.lineTo(128, -168); x.lineTo(140, -168); x.lineTo(140, -150); x.lineTo(150, -150); x.lineTo(150, 0);
    x.closePath(); x.fill();
    // kapı kanatları (biraz daha açık), ortadaki aralık
    var k = x.createLinearGradient(0, -186, 0, 0);
    k.addColorStop(0, 'rgba(34,36,72,.9)'); k.addColorStop(1, 'rgba(34,36,72,0)');
    x.fillStyle = k;
    x.beginPath(); x.moveTo(-50, 0); x.lineTo(-50, -112); x.quadraticCurveTo(0, -186, 50, -112); x.lineTo(50, 0); x.closePath(); x.fill();
    // kanatların arasından sızan ince sıcak ışık
    var i = x.createLinearGradient(0, -150, 0, -20);
    i.addColorStop(0, 'rgba(217,188,130,.5)'); i.addColorStop(1, 'rgba(217,188,130,0)');
    x.strokeStyle = i; x.lineWidth = 1.6;
    x.beginPath(); x.moveTo(0, -150); x.lineTo(0, -20); x.stroke();
    x.strokeStyle = 'rgba(217,188,130,.2)'; x.lineWidth = 1.2;
    x.beginPath(); x.moveTo(-50, -112); x.quadraticCurveTo(0, -186, 50, -112); x.stroke();
    x.restore();
  }

  window.__ltfGok = function (cv, opt) {
    opt = opt || {};
    var x = cv.getContext('2d'); if (!x) return { dur: function () {}, devam: function () {} };
    var q, azalt, hareketli, dpr;
    function tercih() { q = window.__ltfTercih.kalite(); azalt = window.__ltfTercih.azalt(); hareketli = !azalt && q !== 'dusuk';
      dpr = Math.min(window.devicePixelRatio || 1, q === 'yuksek' ? 2 : 1.25); }
    tercih();
    var W = 0, H = 0, yildizlar = [], bulut = [], r = rnd(7331);
    var mx = 0, my = 0, tx = 0, ty = 0, raf = 0, calis = false, t0 = performance.now();
    var kapiAcik = opt.kapi !== false;

    function kur() {
      W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); x.setTransform(dpr, 0, 0, dpr, 0, 0);
      r = rnd(7331);
      var n = Math.round((W * H) / (q === 'yuksek' ? 5200 : q === 'orta' ? 9000 : 14000));
      yildizlar = [];
      for (var i = 0; i < n; i++) {
        var yy = Math.pow(r(), 1.6) * H * .78;
        yildizlar.push({ x: r() * W, y: yy, r: r() < .08 ? 1.3 + r() * .7 : .4 + r() * .7, f: r() * 6.28, h: .6 + r() * 1.8,
          d: r() < .5 ? 3 : 6, mavi: r() < .25 });
      }
      var bw = Math.max(800, Math.round(W * 1.2));
      bulut = [
        { c: bulutKatmani(bw, Math.round(H * .5), 5, '76,72,130', .16, r), y: H * .38, v: 3, d: 10 },
        { c: bulutKatmani(bw, Math.round(H * .45), 6, '58,55,102', .26, r), y: H * .55, v: 6, d: 16 },
        { c: bulutKatmani(bw, Math.round(H * .4), 6, '24,28,58', .55, r), y: H * .68, v: 10, d: 24 }
      ];
    }

    function ciz(now) {
      var t = (now - t0) / 1000;
      tx += (mx - tx) * .06; ty += (my - ty) * .06;
      // gök geçişi: gece laciverti → alacakaranlık moru → ufukta soluk ışık
      var g = x.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#0a0f22'); g.addColorStop(.45, '#10162B'); g.addColorStop(.78, '#3A3766'); g.addColorStop(1, '#5a4f78');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      // ufuk parıltısı
      var hg = x.createRadialGradient(W / 2, H * .86, 0, W / 2, H * .86, Math.max(W, H) * .6);
      hg.addColorStop(0, 'rgba(217,188,130,.16)'); hg.addColorStop(1, 'rgba(217,188,130,0)');
      x.fillStyle = hg; x.fillRect(0, 0, W, H);
      // yıldızlar
      for (var i = 0; i < yildizlar.length; i++) {
        var s = yildizlar[i], a = hareketli ? .55 + .45 * Math.sin(t * s.h + s.f) : .8;
        x.globalAlpha = a; x.fillStyle = s.mavi ? '#8FD3E8' : '#F1EBDD';
        var px = s.x - tx * s.d, py = s.y - ty * s.d;
        if (s.r > 1.2) {   // büyük yıldızlar dört köşeli
          x.beginPath(); var k = s.r * 2.6;
          x.moveTo(px, py - k); x.lineTo(px + s.r * .5, py - s.r * .5); x.lineTo(px + k, py); x.lineTo(px + s.r * .5, py + s.r * .5);
          x.lineTo(px, py + k); x.lineTo(px - s.r * .5, py + s.r * .5); x.lineTo(px - k, py); x.lineTo(px - s.r * .5, py - s.r * .5); x.closePath(); x.fill();
        } else { x.fillRect(px, py, s.r, s.r); }
      }
      x.globalAlpha = 1;
      // bulutlar (ilk iki katman kapının arkasında)
      for (var b = 0; b < bulut.length; b++) {
        var L = bulut[b], cw = L.c.width, off = hareketli ? (t * L.v) % cw : 0;
        var bx = -off - tx * L.d, by = L.y - L.c.height / 2 - ty * L.d * .5;
        if (b === 2 && kapiAcik) kapi(x, W / 2 - tx * 8, H * .9 - ty * 4, W < 700 ? Math.min(W / 760, H / 900, 1.1) : Math.min(W / 760, H / 560, 2.2), W < 700 ? 1 : 1.75);   // geniş ekranda kuleler pencerenin iki yanından görünsün
        for (var ox = bx - cw; ox < W + cw; ox += cw) x.drawImage(L.c, ox, by);
      }
      // en önde zemin sisi
      var zg = x.createLinearGradient(0, H * .8, 0, H);
      zg.addColorStop(0, 'rgba(16,22,43,0)'); zg.addColorStop(1, 'rgba(16,22,43,.85)');
      x.fillStyle = zg; x.fillRect(0, H * .8, W, H * .2);
    }

    function dongu(now) { ciz(now); if (calis) raf = requestAnimationFrame(dongu); }
    function devam() { if (calis || !hareketli) { if (!hareketli) ciz(performance.now()); return; } calis = true; raf = requestAnimationFrame(dongu); }
    function dur() { calis = false; cancelAnimationFrame(raf); }

    kur(); ciz(performance.now()); devam();
    var rt = 0;
    // ayarlar değişince (grafik kalitesi / animasyon) yeniden kur
    addEventListener('ltf-tercih', function () { sinif(); dur(); tercih(); kur(); ciz(performance.now()); devam(); });
    addEventListener('lef-ayar', function () { window.dispatchEvent(new Event('ltf-tercih')); });
    addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { kur(); ciz(performance.now()); }, 120); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) dur(); else devam(); });
    if (hareketli && matchMedia('(hover:hover)').matches) {
      addEventListener('pointermove', function (e) { mx = (e.clientX / W - .5) * 2; my = (e.clientY / H - .5) * 2; }, { passive: true });
    }
    return { dur: dur, devam: devam };
  };
})();

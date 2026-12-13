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
// Tam ekran kaplayan bir ekran (eğitim, ödül, sohbet, Ardevyl, koleksiyon...) açıksa arka plan çizilmez.
// Ekranın ortasındaki öğenin sabit (fixed) ve tüm ekranı kaplayan bir atası var mı diye bakılır; sonuç 600 ms saklanır.
if (!window.__lefOrtulu) { let son = 0, deger = false;
  window.__lefOrtulu = () => { const t = performance.now(); if (t < 4000 || t - son < 600) return deger; son = t; deger = false;   // açılışın ilk saniyelerinde bakılmaz (DOM kuruluyor)
    const W = innerWidth, H = innerHeight;
    for (const [px, py] of [[W / 2, H / 2], [W / 2, H * .3]]) {
      let a = document.elementFromPoint(px, py);
      while (a && a !== document.body && a !== document.documentElement) {
        const cs = getComputedStyle(a);
        if (cs.position === 'fixed') { const r = a.getBoundingClientRect(), m = cs.backgroundColor.match(/[\d.]+/g) || [], al = m.length > 3 ? +m[3] : (m.length ? 1 : 0);
          if (r.width >= W * .95 && r.height >= H * .95 && r.top <= 2 && r.left <= 2 && (al >= .5 || (cs.backdropFilter && cs.backdropFilter !== 'none'))) deger = true; break; }   // saydam kapsayıcılar sayılmaz
        a = a.parentElement;
      }
      if (deger) break;
    }
    return deger; }; }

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

  // katmanlı uzak şehir/kale silueti: kuleler, sivri çatılar, mazgallı surlar, beşik çatılı salonlar, pencere ışıkları
  // (düz dikdörtgen blok yok). Ortada kapı için boşluk bırakılabilir. Tek sefer çizilip önbelleğe alınır.
  function silKatmani(w, h, r, renk, isik, bosluk) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d'), pen = [], X = 0;
    x.fillStyle = renk; x.beginPath(); x.moveTo(0, h);
    function kule(bx, gw, gh) {
      var ust = h - gh, sp = gw * (.9 + r() * .9);
      x.lineTo(bx, h); x.lineTo(bx, ust);
      if (r() < .35) { x.lineTo(bx - 2, ust); x.lineTo(bx - 2, ust - 3); x.lineTo(bx + gw + 2, ust - 3); x.lineTo(bx + gw + 2, ust); x.lineTo(bx + gw, ust); }  // korniş
      x.lineTo(bx, ust); x.lineTo(bx + gw / 2, ust - sp); x.lineTo(bx + gw, ust);                         // sivri çatı
      x.lineTo(bx + gw, h);
      var kat = Math.floor(gh / 14);
      for (var k = 1; k < kat; k++) if (r() < .32) pen.push([bx + gw / 2 - 1.2, ust + k * 14, 2.4, 4.5]);
    }
    function sur(bx, sw, sh) {
      var ust = h - sh; x.lineTo(bx, ust);
      for (var m = bx; m < bx + sw - 6; m += 8) { x.lineTo(m, ust - 4); x.lineTo(m + 4, ust - 4); x.lineTo(m + 4, ust); x.lineTo(m + 8, ust); }
      x.lineTo(bx + sw, ust);
    }
    function salon(bx, sw, sh) {
      var ust = h - sh, cat = sw * (.28 + r() * .2);
      x.lineTo(bx, ust); x.lineTo(bx + sw / 2, ust - cat); x.lineTo(bx + sw, ust);
      for (var j = bx + 6; j < bx + sw - 6; j += 9) if (r() < .4) pen.push([j, ust + 6 + r() * (sh * .4), 2.2, 4]);
    }
    while (X < w) {
      if (bosluk && X > bosluk[0] && X < bosluk[1]) { x.lineTo(X, h - h * .06); X = bosluk[1]; x.lineTo(X, h - h * .06); continue; }
      var t = r();
      if (t < .32) { var gw = 10 + r() * 16, gh = h * (.42 + r() * .4); kule(X, gw, gh); X += gw; }
      else if (t < .62) { var sw = 24 + r() * 60; sur(X, sw, h * (.2 + r() * .12)); X += sw; }
      else { var hw = 30 + r() * 42; salon(X, hw, h * (.26 + r() * .16)); X += hw; }
    }
    x.lineTo(w, h); x.closePath(); x.fill();
    if (isik) pen.forEach(function (p) { x.fillStyle = 'rgba(' + isik + ',' + (.35 + r() * .5).toFixed(2) + ')'; x.fillRect(p[0], p[1], p[2], p[3]); });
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
    x.moveTo(-150, 0); x.lineTo(-150, -150); x.lineTo(-154, -150); x.lineTo(-154, -156); x.lineTo(-123, -228); x.lineTo(-92, -156); x.lineTo(-92, -150); x.lineTo(-96, -150); x.lineTo(-96, -96);
    // sur ve kemer
    x.lineTo(-62, -96); x.lineTo(-62, -120); x.quadraticCurveTo(0, -205, 62, -120); x.lineTo(62, -96);
    // sağ kule
    x.lineTo(96, -96); x.lineTo(96, -150); x.lineTo(92, -150); x.lineTo(92, -156); x.lineTo(123, -228); x.lineTo(154, -156); x.lineTo(154, -150); x.lineTo(150, -150); x.lineTo(150, 0);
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
    // kule pencereleri: dar, kemerli ışık yarıkları
    x.fillStyle = 'rgba(228,200,140,.55)';
    [[-127, -138], [-127, -112], [119, -138], [119, -112]].forEach(function (p) { x.beginPath(); x.moveTo(p[0], p[1] + 10); x.lineTo(p[0], p[1] + 2); x.quadraticCurveTo(p[0] + 4, p[1] - 3, p[0] + 8, p[1] + 2); x.lineTo(p[0] + 8, p[1] + 10); x.closePath(); x.fill(); });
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
    var W = 0, H = 0, yildizlar = [], bulut = [], siluet = [], r = rnd(7331);
    var mx = 0, my = 0, tx = 0, ty = 0, raf = 0, calis = false, t0 = performance.now();
    var kapiAcik = opt.kapi !== false;
    // geniş ekranda giriş paneli sağa geçer; kapı sol-ortada görünür kalır
    function kapiX() { return opt.kapiSol && W >= 1000 ? W * .36 : W / 2; }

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
      // siluet katmanları: uzak (soluk, alacakaranlık tonu) ve orta (koyu, kapının iki yanında boşluklu)
      var sh1 = Math.round(H * .2), sh2 = Math.round(H * .2), sw = Math.round(W + 80);
      var orta = kapiX() + 40, bos = (W < 700 ? 120 : 230);
      siluet = [
        { c: silKatmani(sw, sh1, rnd(911), 'rgba(48,46,92,.85)', '217,188,130', null), y: H * .86 - sh1, d: 6 },
        { c: silKatmani(sw, sh2, rnd(4242), 'rgba(22,26,56,.96)', '228,200,140', [orta - bos, orta + bos]), y: H - sh2 + 6, d: 12 }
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
        if (b === 1 && siluet[0]) {
          var sy0 = siluet[0].y - ty * 2, zb = sy0 + siluet[0].c.height - 1;
          x.drawImage(siluet[0].c, -40 - tx * siluet[0].d, sy0);
          var zgr = x.createLinearGradient(0, zb, 0, H); zgr.addColorStop(0, 'rgba(48,46,92,.85)'); zgr.addColorStop(1, 'rgba(16,22,43,1)');
          x.fillStyle = zgr; x.fillRect(0, zb, W, H - zb);   // siluetin altı: uzak ova, ışık bandı kalmasın
        }
        if (b === 2 && siluet[1]) x.drawImage(siluet[1].c, -40 - tx * siluet[1].d, siluet[1].y - ty * 3);
        if (b === 2 && kapiAcik) kapi(x, kapiX() - tx * 8, H * .9 - ty * 4, W < 700 ? Math.min(W / 760, H / 900, 1.1) : Math.min(W / 760, H / 560, 2.2), W < 700 ? 1 : 1.2);   // geniş ekranda kuleler pencerenin iki yanından görünsün
        for (var ox = bx - cw; ox < W + cw; ox += cw) x.drawImage(L.c, ox, by);
      }
      // en önde zemin sisi
      var zg = x.createLinearGradient(0, H * .8, 0, H);
      zg.addColorStop(0, 'rgba(16,22,43,0)'); zg.addColorStop(1, 'rgba(16,22,43,.85)');
      x.fillStyle = zg; x.fillRect(0, H * .8, W, H * .2);
    }

    var sonKare = 0;
    function dongu(now) { if (now - sonKare > 30) { sonKare = now; if (!window.__lefOrtulu || !window.__lefOrtulu()) ciz(now); } if (calis) raf = requestAnimationFrame(dongu); }   // ~30 kare: yavaş süzülen arka plan için yeterli, ana iş parçacığı serbest kalır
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

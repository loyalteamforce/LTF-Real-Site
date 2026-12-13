/* ======================================================================
   LTF BİLEŞEN KİTİ — davranışlar (tema/bilesenler.css ile birlikte)
   window.__lk:
     ikon(ad)                        -> Lucide SVG metni (tek ikon seti)
     panel(html, {baslik, aciklama}) -> açık panel elemanı (köşe yıldızlarıyla)
     onay({baslik, metin, iptal, onayla}) -> Promise<boolean>
     modal(el, {kapat})              -> açar; ESC + odak tuzağı + odak geri dönüşü; {kapat()} döner
     toast(metin, {tur, sure})       -> üst ortada şerit; birikince sıraya girer
     sayac(el, hedef, {sure})        -> sayı animasyonu (tabular)
     sekmeler(kutu, {degisti})       -> kayan yıldızlı sekmeler, ok tuşlarıyla gezinme
     anahtar(btn), kaydirici(input)  -> ayar bileşenlerini bağlar
   Sesler: ses.js'in genel tıklama dinleyicisi çalar (data-ses-tur). Burada çift ses çalınmaz.
   Metinler Türkçe yazılır; dil.js İngilizceye çevirir (dil-en.js).
   ====================================================================== */
(function () {
  if (window.__lk) return;
  var doc = document;
  var azHareket = function () {
    return matchMedia('(prefers-reduced-motion: reduce)').matches || doc.documentElement.classList.contains('ltf-azalt');
  };
  var ses = function (ad) { try { window.__lefSes && window.__lefSes.play(ad); } catch (_) {} };
  var T = function (s) { return window.__lefT ? window.__lefT(s) : s; };

  /* ---------- Lucide ikonları (ISC lisansı, lucide.dev) — yalnızca kullanılanlar ---------- */
  var YOL = {
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    'arrow-left': '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    coins: '<circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/>',
    inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
    bell: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
    'scroll-text': '<path d="M15 12h-5"/><path d="M15 8h-5"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/><path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3"/>',
    'calendar-days': '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    'book-open': '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    gem: '<path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/>',
    settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    'log-in': '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" x2="3" y1="12" y2="12"/>'
  };
  function ikon(ad, sinif) {
    return '<svg class="lk-ik' + (sinif ? ' ' + sinif : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (YOL[ad] || '') + '</svg>';
  }
  function kose() { return '<i class="lk-kose k1"></i><i class="lk-kose k2"></i><i class="lk-kose k3"></i><i class="lk-kose k4"></i>'; }

  function panel(icerik, o) {
    o = o || {};
    var p = doc.createElement('div'); p.className = 'lk-panel';
    var bas = '';
    if (o.baslik) {
      bas = '<div class="lk-panel-bas"><h2 id="' + (o.baslikId || '') + '">' + o.baslik + '</h2>' +
        (o.aciklama ? '<p>' + o.aciklama + '</p>' : '') + '<div class="lk-ayrac"><i class="lk-yildiz"></i></div></div>';
    }
    p.innerHTML = kose() + bas + (icerik || '');
    return p;
  }

  /* ---------- Modal: ESC, odak tuzağı, odak geri dönüşü, tek açık kapanış ---------- */
  var yigin = [];
  var ODAKLANIR = 'button:not([disabled]),[href],input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';
  function modal(perde, o) {
    o = o || {};
    var onceki = doc.activeElement, kapali = false;
    perde.setAttribute('role', perde.getAttribute('role') || 'dialog');
    perde.setAttribute('aria-modal', 'true');
    if (!perde.parentNode) doc.body.appendChild(perde);
    requestAnimationFrame(function () { perde.classList.add('on'); });
    ses('ac');
    var kayit = { perde: perde, kapat: kapat };
    yigin.push(kayit);
    function tus(e) {
      if (yigin[yigin.length - 1] !== kayit) return;
      if (e.key === 'Escape') { e.preventDefault(); kapat(false); return; }
      if (e.key !== 'Tab') return;
      var l = [].filter.call(perde.querySelectorAll(ODAKLANIR), function (x) { return x.offsetParent !== null; });
      if (!l.length) return;
      var ilk = l[0], son = l[l.length - 1];
      if (e.shiftKey && doc.activeElement === ilk) { e.preventDefault(); son.focus(); }
      else if (!e.shiftKey && doc.activeElement === son) { e.preventDefault(); ilk.focus(); }
    }
    doc.addEventListener('keydown', tus);
    perde.addEventListener('click', function (e) { if (e.target === perde && o.disaTikKapat !== false) kapat(false); });
    var odak = perde.querySelector('[data-odak]') || perde.querySelector(ODAKLANIR);
    if (odak) setTimeout(function () { odak.focus({ preventScroll: true }); }, 30);
    function kapat(sonuc) {
      if (kapali) return; kapali = true;
      doc.removeEventListener('keydown', tus);
      yigin.splice(yigin.indexOf(kayit), 1);
      perde.classList.add('kapaniyor');
      setTimeout(function () { perde.remove(); }, azHareket() ? 0 : 170);
      if (onceki && onceki.focus) onceki.focus({ preventScroll: true });
      if (o.kapat) o.kapat(sonuc);
    }
    return kayit;
  }

  /* ---------- Onay diyaloğu ---------- */
  var sayacId = 0;
  function onay(o) {
    o = o || {};
    return new Promise(function (coz) {
      var id = 'lkOnay' + (++sayacId);
      var perde = doc.createElement('div'); perde.className = 'lk-perde';
      perde.setAttribute('aria-labelledby', id + 'b');
      var p = panel(
        '<div class="lk-onay-alt">' +
          '<button type="button" class="lk-btn acik" data-r="0" data-ses-tur="geri"><span class="ik">' + ikon('x') + '</span><span class="yz">' + T(o.iptal || 'İptal') + '</span></button>' +
          '<button type="button" class="lk-btn" data-r="1" data-odak data-ses-tur="anaBtn"><span class="ik">' + ikon('check') + '</span><span class="yz">' + T(o.onayla || 'Onayla') + '</span></button>' +
        '</div>',
        { baslik: T(o.baslik || 'Emin misin?'), aciklama: o.metin ? T(o.metin) : '', baslikId: id + 'b' });
      perde.appendChild(p);
      var m = modal(perde, { kapat: function (s) { coz(!!s); } });
      p.addEventListener('click', function (e) {
        var b = e.target.closest('[data-r]'); if (!b) return;
        m.kapat(b.getAttribute('data-r') === '1');
      });
    });
  }

  /* ---------- Toast: sıraya girer, aynı anda en fazla 3 ---------- */
  var toastKutu = null, sira = [], gorunen = 0;
  function toast(metin, o) {
    o = o || {};
    sira.push({ metin: metin, tur: o.tur || '', sure: o.sure || 2600 });
    toastSirala();
  }
  function toastSirala() {
    if (!toastKutu) {
      toastKutu = doc.createElement('div'); toastKutu.className = 'lk-toastlar';
      toastKutu.setAttribute('role', 'status'); toastKutu.setAttribute('aria-live', 'polite');
      doc.body.appendChild(toastKutu);
    }
    while (sira.length && gorunen < 3) {
      var t = sira.shift(); gorunen++;
      var el = doc.createElement('div'); el.className = 'lk-toast' + (t.tur ? ' ' + t.tur : '');
      el.innerHTML = '<i class="lk-yildiz"></i><span></span>';
      el.lastChild.textContent = T(t.metin);
      toastKutu.appendChild(el);
      ses(t.tur === 'hata' ? 'hata' : 'bildirim');
      (function (el, sure) {
        setTimeout(function () {
          el.classList.add('cikiyor');
          setTimeout(function () { el.remove(); gorunen--; toastSirala(); }, azHareket() ? 0 : 180);
        }, sure);
      })(el, t.sure);
    }
  }

  /* ---------- Sayı sayacı ---------- */
  var bicim = function (n) { return Math.round(n).toLocaleString(window.__lefDil === 'en' ? 'en-US' : 'tr-TR'); };
  function sayac(el, hedef, o) {
    o = o || {};
    var bas = +(el.getAttribute('data-deger') || 0), sure = o.sure || 700;
    el.setAttribute('data-deger', hedef);
    var kap = el.closest('.lk-kaynak');
    if (kap && hedef > bas) { kap.classList.add('artti'); setTimeout(function () { kap.classList.remove('artti'); }, sure + 300); }
    if (azHareket() || bas === hedef) { el.textContent = bicim(hedef); return; }
    var t0 = performance.now();
    (function adim(t) {
      var k = Math.min(1, (t - t0) / sure), e = 1 - Math.pow(1 - k, 3);
      el.textContent = bicim(bas + (hedef - bas) * e);
      if (k < 1) requestAnimationFrame(adim);
    })(t0);
  }

  /* ---------- Sekmeler: kayan işaret + ok tuşları ---------- */
  function sekmeler(kutu, o) {
    o = o || {};
    kutu.setAttribute('role', 'tablist');
    var isaret = kutu.querySelector('.lk-sekme-isaret');
    if (!isaret) { isaret = doc.createElement('i'); isaret.className = 'lk-sekme-isaret'; isaret.setAttribute('aria-hidden', 'true'); kutu.appendChild(isaret); }
    var liste = [].slice.call(kutu.querySelectorAll('.lk-sekme'));
    function konum() {
      var s = kutu.querySelector('.lk-sekme[aria-selected="true"]') || liste[0]; if (!s) return;
      var dikey = getComputedStyle(kutu).flexDirection === 'column';
      if (dikey) { isaret.style.height = s.offsetHeight + 'px'; isaret.style.width = ''; isaret.style.transform = 'translateY(' + s.offsetTop + 'px)'; }
      else { isaret.style.width = (s.offsetWidth - 24) + 'px'; isaret.style.height = ''; isaret.style.transform = 'translateX(' + (s.offsetLeft + 12) + 'px)'; }
    }
    function sec(s, odakla) {
      liste.forEach(function (x) { var on = x === s; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; });
      konum();
      if (odakla) s.focus();
      s.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: azHareket() ? 'auto' : 'smooth' });
      if (o.degisti) o.degisti(s.getAttribute('data-sekme'), s);
    }
    liste.forEach(function (s) {
      s.setAttribute('role', 'tab'); s.setAttribute('data-ses-tur', 'sekme');
      s.addEventListener('click', function () { sec(s); });
      s.addEventListener('keydown', function (e) {
        var i = liste.indexOf(s), y = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') y = liste[(i + 1) % liste.length];
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') y = liste[(i - 1 + liste.length) % liste.length];
        if (e.key === 'Home') y = liste[0];
        if (e.key === 'End') y = liste[liste.length - 1];
        if (y) { e.preventDefault(); sec(y, true); }
      });
    });
    sec(kutu.querySelector('.lk-sekme[aria-selected="true"]') || liste[0]);
    addEventListener('resize', konum);
    return { sec: function (ad) { var s = kutu.querySelector('[data-sekme="' + ad + '"]'); if (s) sec(s); } };
  }

  /* ---------- Ayar bileşenleri ---------- */
  function anahtar(b, degisti) {
    b.setAttribute('role', 'switch');
    if (!b.hasAttribute('aria-checked')) b.setAttribute('aria-checked', 'false');
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-checked') !== 'true';
      b.setAttribute('aria-checked', String(on));
      if (degisti) degisti(on);
    });
  }
  function kaydirici(inp, cikti) {
    function boya() {
      var k = (inp.value - (inp.min || 0)) / ((inp.max || 100) - (inp.min || 0));
      inp.style.setProperty('--d', (k * 100) + '%');
      if (cikti) cikti.textContent = inp.value;
    }
    inp.addEventListener('input', boya); boya();
  }

  window.__lk = { ikon: ikon, panel: panel, modal: modal, onay: onay, toast: toast, sayac: sayac,
    sekmeler: sekmeler, anahtar: anahtar, kaydirici: kaydirici };
})();

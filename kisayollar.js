/* ============================================================
   KISAYOLLAR: Ardevyl alt menüden çıkarılır, Ana Sayfa'da kartın altına buton olarak gelir.
   - Müzik sekmesi kaldırıldı; banner videosunun sesi profildeki ses düğmesiyle açılır.
   - Ardevyl: sohbet panelini açar (maskota dokunmak da aynı işi yapar).
   - config.js bu dosyayı kendisi yükler; app.html'ye ekleme gerekmez.
   - Alt menü boyutları dock-buyuk.css içindedir.
   ============================================================ */
(function () {
  var bar = document.getElementById('dockBar'), home = document.getElementById('v-ana-sayfa');
  if (!bar || !home) return;   // bu sayfada alt menü yok (login, açılış vb.)

  /* ---------- Alt menüden çıkar ----------
     ardevyl.js düğmesini sonradan ekler; yeni eklenenler de yakalanır.
     "dock-btn" sınıfı alınınca gösterge ve kaydırarak sekme değiştirme bu düğmeleri saymaz. */
  function tidy() {
    var moved = false;
    bar.querySelectorAll('.ag-dockbtn.dock-btn, .dock-btn[data-view="muzik"]').forEach(function (b) {
      b.classList.remove('dock-btn'); b.classList.add('dock-out'); moved = true;
    });
    if (moved && window.__dockInd) window.__dockInd(true);
  }
  tidy();
  new MutationObserver(tidy).observe(bar, { childList: true });

  /* ---------- Kayan gösterge boyut değişince yeniden hizalansın ----------
     dock-buyuk.css sayfa yüklendikten sonra gelir; butonlar büyüyünce gösterge eski ölçüde kalıyordu. */
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(function () { if (window.__dockInd) window.__dockInd(true); });
    ro.observe(bar);
    bar.querySelectorAll('.dock-btn').forEach(function (b) { ro.observe(b); });
  }

  /* ---------- Ana Sayfa kısayolları ---------- */
  var css = document.createElement('style');
  css.textContent =
    '.dock-out{display:none!important}' +
    '.ks-row{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;margin-top:12px;max-width:560px}' +
    '.ks-b{display:flex;align-items:center;justify-content:center;gap:9px;height:52px;border-radius:16px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:var(--yazi-1);font:inherit;font-size:14px;font-weight:600;cursor:pointer}' +
    '.ks-b:hover{background:rgba(255,255,255,.12)}' +
    '.ks-b svg{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}' +
    '.ks-b .ks-dot{fill:currentColor;stroke:none}.ks-b svg.ks-lg{width:20px;height:22px;stroke:none}';
  document.head.appendChild(css);

  var ARD = '<svg class="ks-lg" viewBox="0 0 100 112" aria-hidden="true"><defs><mask id="ksM"><rect width="100" height="112" fill="#fff"/><path d="M30 92 L50 34 L70 92" fill="none" stroke="#000" stroke-width="9" stroke-linejoin="miter"/><rect x="41" y="70" width="18" height="6" fill="#000"/></mask></defs><path mask="url(#ksM)" d="M50 3 L93 15 V52 C93 81 75 99 50 109 C25 99 7 81 7 52 V15Z" fill="#C9A43A"/></svg>';

  var row = document.createElement('div');
  row.className = 'ks-row';
  row.innerHTML =
    '<button type="button" class="ks-b" data-k="ardevyl">' + ARD + '<span>Ardevyl</span></button>';
  row.addEventListener('click', function (e) {
    var b = e.target.closest('[data-k]'); if (!b) return;
    if (window.Ardevyl && window.Ardevyl.open) window.Ardevyl.open();
  });

  function mount() {
    var anchor = home.querySelector('.pc-wrap') || home.querySelector('h2');
    if (!anchor || row.previousElementSibling === anchor) return;
    anchor.after(row);
  }
  mount();
  new MutationObserver(mount).observe(home, { childList: true });
})();

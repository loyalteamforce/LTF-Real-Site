/* ======================================================================
   ARKA PLAN: tam ekran sahne resmi (kodla çizim yok).
   - Resim assets/manifest.json'da "bg/lobi" id'siyle tanımlıysa o gösterilir;
     yoksa düz koyu zemin (yer tutucu) kalır. Resimler: assets/art/bg/.
   - window.__ltfTercih: grafik kalitesi ve "hareketi azalt" tercihi (diğer modüller okur).
   - window.__ltfGok(el, opt): eski adla uyumlu; verilen tuval/öğeyi arka plan katmanı yapar.
   ====================================================================== */
(function () {
  function oku(k, v) { try { return localStorage.getItem(k) || v; } catch (_) { return v; } }
  var sistemAzalt = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  window.__ltfTercih = {
    kalite: function () { var q = oku('lefGrafik', 'yuksek'); return q === 'orta' || q === 'dusuk' ? q : 'yuksek'; },
    azalt: function () { var a = false; try { a = !!(JSON.parse(localStorage.getItem('lefAyar') || '{}') || {}).azHareket; } catch (_) {} return sistemAzalt || a || oku('lefHareket', 'tam') === 'azaltilmis'; }
  };
  var root = document.documentElement;
  function sinif() { var q = window.__ltfTercih.kalite(); root.classList.toggle('ltf-dusuk', q === 'dusuk'); root.classList.toggle('ltf-orta', q === 'orta'); root.classList.toggle('ltf-azalt', window.__ltfTercih.azalt()); }
  sinif();
  addEventListener('ltf-tercih', sinif);
  addEventListener('lef-ayar', sinif);

  var anahtar = 'bg/lobi', resim = null, bekleyen = [];
  function uygula(el) {
    el.style.background = resim ? 'var(--gece-0, #0A0F22) url("' + resim + '") center / cover no-repeat' : 'var(--gece-0, #0A0F22)';
  }
  // varlık listesi (site kökünde)
  fetch('/assets/manifest.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (m) {
    var v = m && (m.assets || []).filter(function (a) { return a.id === anahtar; })[0];
    if (v && v.file) resim = '/' + v.file.replace(/^\//, '');
    bekleyen.forEach(uygula);
  }).catch(function () {});

  window.__ltfGok = function (el) {
    if (!el) return { dur: function () {}, devam: function () {} };
    bekleyen.push(el); uygula(el);
    return { dur: function () {}, devam: function () {} };
  };
})();

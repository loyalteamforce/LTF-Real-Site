/* =========================================================================
   Dil (çeviri) motoru
   - Seçili dil: localStorage 'lefDil' ('tr' varsayılan, 'en')
   - 'en' seçiliyse sayfadaki tüm arayüz yazılarını (metinler + placeholder,
     aria-label, title, data-label, alt) dil-en.js sözlüğüyle çevirir; sonradan
     eklenen her şeyi de MutationObserver ile anında çevirir.
   - Kullanıcı içerikleri (mesajlar, biyografi, hikâye metni, isimler) çevrilmez.
   - window.__lefDil, window.__lefT(metin) diğer dosyalar için.
   ========================================================================= */
(function () {
  var DIL = 'tr';
  try { DIL = localStorage.getItem('lefDil') || 'tr'; } catch (_) {}
  if (DIL !== 'en') DIL = 'tr';
  window.__lefDil = DIL;
  window.__lefT = function (s) { return s; };
  var html = document.documentElement;
  html.lang = DIL;
  window.__lefDilSec = function (d) { try { localStorage.setItem('lefDil', d); } catch (_) {} location.reload(); };
  // uygulama dışındaki sayfalarda (giriş, karşılama) sağ üstte küçük TR | EN seçici
  function secici() {
    if (document.getElementById('st') || document.querySelector('.dl-sec')) return;
    var st = document.createElement('style');
    st.textContent = '.dl-sec{position:fixed;z-index:var(--z-bildirim,95);top:calc(12px + env(safe-area-inset-top,0px));right:12px;display:flex;gap:2px;padding:3px;border-radius:999px;background:rgba(10,10,14,.55);border:1px solid rgba(255,255,255,.18);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);font:600 12px/1 system-ui,-apple-system,sans-serif}'
      + '.dl-sec button{height:26px;min-width:34px;padding:0 9px;border:0;border-radius:999px;background:transparent;color:rgba(255,255,255,.75);font:inherit;cursor:pointer}'
      + '.dl-sec button[aria-pressed="true"]{background:var(--fildisi-1);color:var(--murekkep-1)}';
    document.head.appendChild(st);
    var w = document.createElement('div'); w.className = 'dl-sec'; w.setAttribute('role', 'group'); w.setAttribute('aria-label', 'Dil / Language'); w.setAttribute('data-dil-yok', '');
    [['tr', 'TR'], ['en', 'EN']].forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.textContent = x[1]; b.setAttribute('aria-pressed', String(DIL === x[0])); b.setAttribute('aria-label', x[0] === 'tr' ? 'Türkçe' : 'English'); b.onclick = function () { if (DIL !== x[0]) window.__lefDilSec(x[0]); }; w.appendChild(b); });
    document.body.appendChild(w);
  }
  if (document.body) secici(); else document.addEventListener('DOMContentLoaded', secici);
  if (DIL === 'tr') { html.classList.remove('dil-bekle'); return; }

  var D = null, cache = new Map();
  var AY = { 'Ocak': 'January', 'Şubat': 'February', 'Mart': 'March', 'Nisan': 'April', 'Mayıs': 'May', 'Haziran': 'June', 'Temmuz': 'July', 'Ağustos': 'August', 'Eylül': 'September', 'Ekim': 'October', 'Kasım': 'November', 'Aralık': 'December',
    'Oca': 'Jan', 'Şub': 'Feb', 'Mar': 'Mar', 'Nis': 'Apr', 'May': 'May', 'Haz': 'Jun', 'Tem': 'Jul', 'Ağu': 'Aug', 'Eyl': 'Sep', 'Eki': 'Oct', 'Kas': 'Nov', 'Ara': 'Dec' };
  var AY_RE = new RegExp('^(\\d{1,2}) (' + Object.keys(AY).join('|') + ')( \\d{4})?( \\d{1,2}:\\d{2})?$');
  var GUN = { 'Pazartesi': 'Monday', 'Salı': 'Tuesday', 'Çarşamba': 'Wednesday', 'Perşembe': 'Thursday', 'Cuma': 'Friday', 'Cumartesi': 'Saturday', 'Pazar': 'Sunday' };
  var EK = { 'Sen:': 'You:', 'Yanıtlanıyor:': 'Replying to:', 'Etkinlik:': 'Event:', 'Ödül:': 'Reward:', 'Görüldü': 'Seen', 'İletildi': 'Delivered' };

  function bul(k) { return D && Object.prototype.hasOwnProperty.call(D, k) ? D[k] : null; }
  function sayili(core) {
    var nums = [];
    var k = core.replace(/\d+(?:[.,:]\d+)*/g, function (m) { nums.push(m); return '#'; });
    if (!nums.length) return null;
    var v = bul(k); if (v == null) return null;
    var i = 0; return v.replace(/#/g, function () { return i < nums.length ? nums[i++] : '#'; });
  }
  // "{m}" yer tutuculu kalıplar (ör. hikâye adı geçen maskot cümleleri)
  var KALIP = null;
  function kaliplar() {
    if (KALIP) return KALIP; KALIP = [];
    Object.keys(D).forEach(function (k) {
      if (k.indexOf('{m}') < 0) return;
      var re = new RegExp('^' + k.split('{m}').map(function (x) { return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('(.+?)') + '$');
      KALIP.push([re, D[k]]);
    });
    return KALIP;
  }
  function cevir1(core) {
    if (!core || !/[A-Za-zÇĞİÖŞÜçğıöşüâ]/.test(core)) return null;
    var v = bul(core); if (v != null) return v;
    v = sayili(core); if (v != null) return v;
    var K = kaliplar();
    for (var i = 0; i < K.length; i++) {
      var mm = K[i][0].exec(core);
      if (mm) { var j = 1; return K[i][1].replace(/\{m\}/g, function () { var x = mm[j++] || ''; return cevir1(x) || x; }); }
    }
    // "MÖ 6. yy" / "MS 6. yy"
    var y = /^(MÖ|MS) (\d+)\. yy$/.exec(core);
    if (y) { var n = +y[2], suf = (n % 100 > 10 && n % 100 < 14) ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th'); return n + suf + ' c. ' + (y[1] === 'MÖ' ? 'BC' : 'AD'); }
    // "Ad, 5 yıldız, Bölge · MÖ 6. yy" (kart açıklamaları)
    y = /^(.+?), (\d) yıldız, (.+)$/.exec(core);
    if (y) return y[1] + ', ' + y[2] + ' stars, ' + (cevir1(y[3]) || y[3]);
    var m = AY_RE.exec(core);
    if (m) return AY[m[2]] + ' ' + m[1] + (m[3] ? ',' + m[3] : '') + (m[4] || '');
    if (GUN[core]) return GUN[core];
    m = /^(.+) profilini aç$/.exec(core); if (m) return 'Open ' + m[1] + "'s profile";
    m = /^(.+?)'(?:ya|ye|a|e) takıl$/.exec(core); if (m) return 'Tease ' + m[1];
    m = /^(.+?), (\d[\d.]*) puan$/.exec(core); if (m) return (cevir1(m[1]) || m[1]) + ', ' + m[2] + ' points';
    // " · " ile ayrılmış parçalar: en az biri çevrilirse hepsini birleştir
    if (core.indexOf(' · ') > 0) {
      var ps = core.split(' · '), deg = false;
      ps = ps.map(function (p) { var t = cevir1(p); if (t != null) { deg = true; return t; } return p; });
      if (deg) return ps.join(' · ');
    }
    // "Etiket: değer"
    m = /^([^:]{1,24}:) ([\s\S]+)$/.exec(core);
    if (m) { var e = bul(m[1]) || EK[m[1]]; if (e) return e + ' ' + (cevir1(m[2]) || m[2]); }
    // "Ad · saat" vb. sonda sayı
    m = /^(.+?) (\d{1,2}:\d{2})$/.exec(core); if (m) { var a = cevir1(m[1]); if (a != null) return a + ' ' + m[2]; }
    return null;
  }
  function T(s) {
    if (!D || s == null) return s;
    s = String(s);
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), core = m[2].replace(/\s+/g, ' ');
    if (!core) return s;
    var c = cache.get(core);
    if (c === undefined) { c = cevir1(core); if (cache.size > 5000) cache.clear(); cache.set(core, c); }
    return c == null ? s : m[1] + c + m[3];
  }
  window.__lefT = T;

  var ATR = ['placeholder', 'aria-label', 'title', 'data-label', 'alt'];
  var YOK = '.sh-b,.sh-al span,.sh-rp span,.sh-mnkl,.sh-on q,.sh-row em,#mgRdB,#bioEdit [contenteditable],#pfNick,.agc-b.u,.agc-b.a,[data-dil-yok],[contenteditable="true"],script,style,code,pre';
  function atla(el) { try { return !!(el && el.closest && el.closest(YOK)); } catch (_) { return false; } }
  function metin(n) {
    var p = n.parentNode; if (!p || p.nodeType !== 1 || atla(p)) return;
    var v = n.nodeValue; if (!v || !/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(v)) return;
    var t = T(v); if (t !== v) n.nodeValue = t;
  }
  function oznitelik(el) {
    for (var i = 0; i < ATR.length; i++) { var a = ATR[i], v = el.getAttribute(a); if (v) { var t = T(v); if (t !== v) el.setAttribute(a, t); } }
  }
  function tara(root) {
    if (!root) return;
    if (root.nodeType === 3) { metin(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) { if (atla(root)) return; oznitelik(root); }
    var w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) { if (n.nodeType === 1 && n.matches && n.matches(YOK)) return NodeFilter.FILTER_REJECT; return NodeFilter.FILTER_ACCEPT; }
    });
    var n; while ((n = w.nextNode())) { if (n.nodeType === 3) metin(n); else oznitelik(n); }
  }
  function basla() {
    tara(document.body);
    if (document.title) document.title = T(document.title);
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) {
        var m = ms[i];
        if (m.type === 'childList') { for (var j = 0; j < m.addedNodes.length; j++) tara(m.addedNodes[j]); }
        else if (m.type === 'characterData') metin(m.target);
        else if (m.type === 'attributes' && m.target.nodeType === 1 && !atla(m.target)) { var v = m.target.getAttribute(m.attributeName); if (v) { var t = T(v); if (t !== v) m.target.setAttribute(m.attributeName, t); } }
      }
    }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATR });
    html.classList.remove('dil-bekle');
  }
  // tarayıcı pencereleri
  ['alert', 'confirm', 'prompt'].forEach(function (k) { var f = window[k]; if (f) window[k] = function (a, b) { return f.call(window, T(a), b); }; });

  setTimeout(function () { html.classList.remove('dil-bekle'); }, 2500);   // ne olursa olsun sayfa görünür kalsın
  import('./dil-en.js').then(function (mod) {
    D = mod.default || {};
    if (document.body) basla(); else document.addEventListener('DOMContentLoaded', basla);
  }).catch(function () { html.classList.remove('dil-bekle'); });
})();

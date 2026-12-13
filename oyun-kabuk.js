/* ======================================================================
   OYUN KABUĞU — uygulamanın (app.html) "oyun ana menüsü" katmanı
   - Arkada tek canvas'ta canlı gece göğü (gokyuzu.js), önde içerik
   - Alt menü: lacivert cam şerit, seçili sekmede altın ikon ve altına kayan dört köşeli yıldız
   - Sekme geçişi: kısa yıldız maskesi + önce çerçeve sonra içerik (en fazla ~320 ms)
   - Yazı tipleri: başlıklarda serif, arayüzde yuvarlak sans (oyun-tema.css)
   - Ayarlar: ana ses / müzik / efekt seviyeleri, grafik kalitesi (ayarlar.js'e eklenir)
   config.js bu dosyayı yükler; yalnızca #app olan sayfada çalışır.
   ====================================================================== */
const app = document.getElementById('app');
if (app) {
  const root = document.documentElement;
  root.classList.add('ltf-oyun');
  ['oyun-tema.css', 'oyun-ekranlar.css'].forEach(h => {
    if (document.querySelector('link[href="' + h + '"]')) return;
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = h; document.head.appendChild(l);
  });
  if (!window.__lk) { const k = document.createElement('script'); k.src = 'tema/bilesenler.js'; document.head.appendChild(k); }

  const css = document.createElement('style');
  css.textContent = `
html.ltf-oyun{ background:var(--gece); }
html.ltf-oyun body{ background:transparent; font-family:var(--sans); }
html.ltf-oyun .view > h2, html.ltf-oyun .st-top h3{ font-family:var(--serif); font-weight:700; letter-spacing:.01em; }
.kb-gok{ position:fixed; inset:0; width:100%; height:100%; z-index:-1; pointer-events:none; }
/* sekme geçişi: önce çerçeve, sonra içerik */
html.ltf-oyun .view.on{ animation:kbGir 300ms var(--yay) both; }
@keyframes kbGir{ from{ opacity:0; transform:translateY(10px); } to{ opacity:1; transform:none; } }
.kb-maske{ position:fixed; left:50%; top:50%; z-index:60; width:90px; height:90px; margin:-45px 0 0 -45px; pointer-events:none;
  background:var(--altin); opacity:0; clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);
  animation:kbMaske 320ms var(--yay) forwards; }
@keyframes kbMaske{ 0%{ opacity:.0; transform:scale(.2) rotate(0deg); } 30%{ opacity:.35; } 100%{ opacity:0; transform:scale(2.4) rotate(45deg); } }
/* alt menü */
html.ltf-oyun .dock-bar{ background:rgba(16,22,43,.86); border:1px solid color-mix(in srgb,var(--altin-1) 28%,transparent);
  box-shadow:0 0 0 1px rgba(4,6,18,.5), 0 12px 30px -8px rgba(4,6,18,.8); gap:6px; padding:6px 8px; }
html.ltf-oyun .dock-btn{ width:54px; height:46px; color:rgba(241,235,221,.55); transition:color .2s, transform 100ms ease-out; }
html.ltf-oyun .dock-btn:hover{ background:transparent; color:var(--fildisi); }
html.ltf-oyun .dock-btn:active{ transform:scale(.97); }
html.ltf-oyun .dock-btn:not(:active){ transition:color .2s, transform 260ms cubic-bezier(.34,1.56,.64,1); }
html.ltf-oyun .dock-btn[aria-current="page"]{ color:var(--altin); }
html.ltf-oyun .dock-btn:focus-visible{ outline:2px solid var(--yildiz); outline-offset:0; }
html.ltf-oyun .dock-ind{ background:transparent; box-shadow:none; }
html.ltf-oyun .dock-ind::after{ content:""; position:absolute; left:50%; bottom:-3px; width:9px; height:9px; margin-left:-4.5px; background:var(--altin);
  clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%); }
html.ltf-oyun .dock-tip{ background:var(--fildisi); color:var(--murekkep); font-family:var(--sans); font-weight:700; border-radius:4px; }
/* ses düğmesi uygulamada sağ altta, alt menünün üstünde */
html.ltf-oyun body:has(.st.on,.sh.on,.mg-rd.on,.mg2-sh.on,.kc-col,.wp,.yn-w) .ltf-ses{ opacity:0; pointer-events:none; }
html.ltf-oyun .ltf-ses{ transition:opacity .2s; top:auto; left:auto; right:12px; bottom:calc(84px + env(safe-area-inset-bottom,0px)); width:44px; height:44px; }
/* ayarlar: seviye çubukları */
.kb-ayar{ display:flex; align-items:center; gap:10px; min-width:150px; }
.kb-ayar input[type=range]{ -webkit-appearance:none; appearance:none; width:120px; height:28px; background:transparent; cursor:pointer; }
.kb-ayar input[type=range]::-webkit-slider-runnable-track{ height:3px; border-radius:2px; background:linear-gradient(90deg,var(--altin) var(--d,50%),rgba(255,255,255,.18) var(--d,50%)); }
.kb-ayar input[type=range]::-moz-range-track{ height:3px; background:rgba(255,255,255,.18); }
.kb-ayar input[type=range]::-moz-range-progress{ height:3px; background:var(--altin); }
.kb-ayar input[type=range]::-webkit-slider-thumb{ -webkit-appearance:none; width:16px; height:16px; margin-top:-6.5px; background:var(--fildisi); border:2px solid var(--altin);
  clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%); }
.kb-ayar input[type=range]::-moz-range-thumb{ width:14px; height:14px; background:var(--fildisi); border:2px solid var(--altin); border-radius:2px; transform:rotate(45deg); }
.kb-ayar input[type=range]:focus-visible{ outline:2px solid var(--yildiz); outline-offset:2px; }
.kb-ayar output{ width:36px; text-align:right; font-variant-numeric:tabular-nums; font-size:12.5px; color:rgba(241,235,221,.75); }
@media (prefers-reduced-motion:reduce){ .kb-maske{ display:none; } html.ltf-oyun .view.on{ animation-duration:150ms; } }
html.ltf-azalt .kb-maske{ display:none; }
`;
  document.head.appendChild(css);

  // gökyüzü
  import('./gokyuzu.js').then(() => {
    const cv = document.createElement('canvas'); cv.className = 'kb-gok'; cv.setAttribute('aria-hidden', 'true');
    document.body.prepend(cv);
    if (window.__ltfGok) window.__ltfGok(cv, { kapi: false });
  }).catch(() => {});

  // sekme geçişinde yıldız maskesi
  let son = location.hash;
  addEventListener('hashchange', () => {
    if (location.hash === son) return; son = location.hash;
    if (root.classList.contains('ltf-azalt') || root.classList.contains('lef-az')) return;
    const m = document.createElement('i'); m.className = 'kb-maske'; m.setAttribute('aria-hidden', 'true');
    document.body.appendChild(m); setTimeout(() => m.remove(), 340);
  });

  // ---- ayarlar: ses seviyeleri + grafik kalitesi ----
  const T = s => (window.__lefT ? window.__lefT(s) : s);
  function satir(ad, acik, sag) {
    const r = document.createElement('div'); r.className = 'st-row';
    const sp = document.createElement('span'); sp.textContent = ad;
    if (acik) { const sm = document.createElement('small'); sm.className = 'st-a'; sm.textContent = acik; sp.appendChild(sm); }
    r.append(sp, sag); return r;
  }
  function seviyeSatiri(k, ad) {
    const w = document.createElement('div'); w.className = 'kb-ayar';
    const inp = document.createElement('input'); inp.type = 'range'; inp.min = '0'; inp.max = '100'; inp.step = '5'; inp.setAttribute('aria-label', ad);
    const out = document.createElement('output');
    const VAR = { ana: 1, muzik: .25, efekt: .45 };
    const oku = () => { if (window.__lefSes) return window.__lefSes.seviye()[k]; try { const o = JSON.parse(localStorage.getItem('lefSesSeviye') || '{}'); return k in o ? o[k] : VAR[k]; } catch (_) { return VAR[k]; } };
    const boya = () => { const v = Math.round(oku() * 100); inp.value = String(v); out.textContent = '%' + v; inp.style.setProperty('--d', v + '%'); };
    inp.addEventListener('input', () => { if (window.__lefSes) window.__lefSes.ayarla(k, Number(inp.value) / 100); out.textContent = '%' + inp.value; inp.style.setProperty('--d', inp.value + '%'); });
    inp.addEventListener('change', () => { if (k !== 'muzik' && window.__lefSes) window.__lefSes.play('tik'); });
    w.append(inp, out); boya();
    return satir(ad, null, w);
  }
  function kaliteSatiri() {
    const seg = document.createElement('div'); seg.className = 'st-seg'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Grafik kalitesi');
    const cur = () => (window.__ltfTercih ? window.__ltfTercih.kalite() : 'yuksek');
    const L = [['yuksek', 'Yüksek'], ['orta', 'Orta'], ['dusuk', 'Düşük']];
    const btns = L.map(([k, ad]) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = ad;
      b.addEventListener('click', () => {
        try { localStorage.setItem('lefGrafik', k); } catch (_) {}
        btns.forEach((x, i) => { x.classList.toggle('on', L[i][0] === k); x.setAttribute('aria-pressed', String(L[i][0] === k)); });
        window.dispatchEvent(new Event('ltf-tercih'));
      });
      return b;
    });
    btns.forEach((b, i) => { b.classList.toggle('on', L[i][0] === cur()); b.setAttribute('aria-pressed', String(L[i][0] === cur())); });
    seg.append(...btns);
    return satir('Grafik kalitesi', 'Düşükte parıltı, parçacık ve bulanıklık kapanır', seg);
  }
  function ayarEkle() {
    const card = document.querySelector('#st .st-card');
    if (!card || card.dataset.oyun) return false;
    const hs = [...card.querySelectorAll('.st-h')];
    const sesH = hs.find(e => /Ses/.test(e.textContent) || /Sound/.test(e.textContent));
    const gorH = hs.find(e => /Görünüm|Appearance/.test(e.textContent));
    if (!sesH || !gorH) return false;
    card.dataset.oyun = '1';
    // Görünüm başlığından sonraki ilk satırın önüne kalite
    const gorSonrasi = gorH.nextElementSibling;
    card.insertBefore(kaliteSatiri(), gorSonrasi);
    // Ses başlığından hemen sonra üç seviye
    const sesSonrasi = sesH.nextElementSibling;
    [['ana', 'Ana ses'], ['muzik', 'Müzik'], ['efekt', 'Efektler']].forEach(([k, ad]) => card.insertBefore(seviyeSatiri(k, ad), sesSonrasi));
    return true;
  }
  if (!ayarEkle()) {
    const mo = new MutationObserver(() => { if (ayarEkle()) mo.disconnect(); });
    mo.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => mo.disconnect(), 20000);
  }
  void T;
}

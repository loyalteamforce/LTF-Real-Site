/* ============================================================
   OKUYUCU — SAHNE MODU (görsel roman düzeni)
   - Okuyucu üst çubuğuna "Sahne" düğmesi ekler. Açılınca hikâye metni sahne sahne oynar:
     arkada gece sahnesi, altta isim etiketli diyalog kutusu, yazı daktilo gibi akar.
   - Dokun / Boşluk / Enter: önce satırı tamamlar, sonra sonrakine geçer. "Otomatik" kendiliğinden ilerler,
     "Atla" sonraki bölüme geçer. ESC ya da kitap düğmesi normal okumaya döner ve kalınan yere kaydırır.
   - İsim etiketi: paragrafta geçen ilk karakter adı (karakter listesinden), yoksa "Anlatıcı".
   - "Hareketi azalt" açıksa yazı bir anda gelir. İkonlar: Lucide (ISC). config.js yükler.
   ============================================================ */
(function () {
  const rd = document.getElementById('mgRd'), rdB = document.getElementById('mgRdB');
  const bar = rd && rd.querySelector('.mg-rd-bar');
  if (!rd || !rdB || !bar || window.__lefSahne) return;
  window.__lefSahne = 1;
  const T = s => (window.__lefT ? window.__lefT(s) : s);
  const ses = n => { try { window.__lefSes && window.__lefSes.play(n); } catch (_) {} };
  const azalt = () => (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.classList.contains('ltf-azalt');
  const SV = (p, w) => `<svg viewBox="0 0 24 24" width="${w || 18}" height="${w || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IK = {
    sahne: '<path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"/><path d="m6.2 5.3 3.1 3.9"/><path d="m12.4 3.4 3.1 4"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
    oynat: '<polygon points="6 3 20 12 6 21 6 3"/>',
    dur: '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
    atla: '<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" x2="19" y1="5" y2="19"/>',
    kitap: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>'
  };

  const css = document.createElement('style');
  css.textContent = `
.vn{ position:absolute; inset:0; z-index:6; display:none; flex-direction:column; color:var(--yazi-1); -webkit-user-select:none; user-select:none; cursor:pointer;
  background:radial-gradient(120% 70% at 50% 110%,color-mix(in srgb,var(--alaca) 85%,transparent),transparent 60%),linear-gradient(180deg,var(--gece-0),var(--gece-1) 55%,var(--gece-2)); }
.vn.on{ display:flex; animation:vnGel var(--t-orta) var(--e-cik) both; } @keyframes vnGel{ from{ opacity:0 } }
.vn-ust{ display:flex; align-items:center; gap:8px; padding:max(10px, env(safe-area-inset-top)) 14px 10px; }
.vn-ust b{ flex:1; min-width:0; font:600 13px var(--sans); letter-spacing:.12em; text-transform:uppercase; color:var(--altin-1); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.vn-d{ display:inline-flex; align-items:center; gap:6px; min-width:44px; height:44px; padding:0 12px; border-radius:var(--r-hap); border:1px solid var(--cizgi-koyu);
  background:color-mix(in srgb,var(--gece-0) 60%,transparent); color:var(--yazi-1); font:600 13px var(--sans); cursor:pointer; transition:transform var(--t-hizli) var(--e-cik), border-color var(--t-hizli); }
.vn-d:active{ transform:scale(.97); } .vn-d[aria-pressed="true"]{ border-color:var(--altin-1); color:var(--altin-0); }
.vn-d:focus-visible{ outline:2px solid var(--yildiz); outline-offset:2px; }
.vn-sahne{ flex:1; min-height:0; display:grid; place-items:center; padding:0 24px; }
.vn-bolum{ text-align:center; opacity:0; transform:translateY(8px); transition:opacity var(--t-yavas) ease, transform var(--t-yavas) var(--e-cik); }
.vn-bolum.on{ opacity:1; transform:none; }
.vn-bolum small{ display:block; font-size:12px; letter-spacing:.24em; text-transform:uppercase; color:var(--altin-1); margin-bottom:8px; }
.vn-bolum h3{ margin:0; font:700 clamp(24px,6vw,36px)/1.15 var(--serif); color:var(--altin-0); }
.vn-bolum i{ display:block; width:120px; height:1px; margin:14px auto 0; background:linear-gradient(90deg,transparent,var(--altin-1),transparent); }
.vn-kutu{ position:relative; margin:0 12px calc(14px + env(safe-area-inset-bottom)); padding:26px 20px 30px; min-height:168px; border-radius:var(--r-panel);
  background:color-mix(in srgb,var(--gece-0) 86%,transparent); border:1px solid var(--cizgi-koyu); border-top-color:var(--altin-2); box-shadow:0 -10px 40px color-mix(in srgb,var(--gece-0) 50%,transparent); }
@media (min-width:900px){ .vn-kutu{ width:min(880px,calc(100% - 48px)); margin-inline:auto; margin-bottom:28px; } }
.vn-ad{ position:absolute; left:16px; top:-15px; padding:5px 14px; border-radius:var(--r-panel); background:var(--fildisi-1); color:var(--murekkep-1); font:700 14px/1 var(--serif); letter-spacing:.02em; border:1px solid var(--altin-1); }
.vn-ad.anlatici{ background:var(--gece-2); color:var(--yazi-2); border-color:var(--cizgi-acik); font-family:var(--sans); font-weight:600; font-size:12px; letter-spacing:.1em; text-transform:uppercase; }
.vn-yazi{ margin:0; font:400 var(--rd-fs,17px)/1.75 var(--sans); color:var(--yazi-1); min-height:3.5em; }
.vn-ok{ position:absolute; right:16px; bottom:10px; width:10px; height:10px; background:var(--altin-1); clip-path:polygon(0 0,100% 0,50% 100%); opacity:0; }
.vn-ok.on{ opacity:1; animation:vnOk 1.1s ease-in-out infinite; } @keyframes vnOk{ 50%{ transform:translateY(3px); opacity:.5 } }
.vn-cubuk{ position:absolute; left:0; right:0; bottom:0; height:2px; background:var(--cizgi-koyu); overflow:hidden; border-radius:0 0 var(--r-panel) var(--r-panel); }
.vn-cubuk i{ display:block; height:100%; width:0; background:var(--altin-1); transition:width var(--t-orta) ease; }
@media (prefers-reduced-motion:reduce){ .vn.on,.vn-ok.on{ animation:none } .vn-bolum{ transition:none } }`;
  document.head.appendChild(css);

  const btn = document.createElement('button'); btn.type = 'button';
  btn.setAttribute('aria-label', T('Sahne modu')); btn.title = T('Sahne modu'); btn.innerHTML = SV(IK.sahne);
  bar.appendChild(btn);

  const vn = document.createElement('div'); vn.className = 'vn'; vn.setAttribute('role', 'region'); vn.setAttribute('aria-label', T('Sahne modu'));
  vn.innerHTML = `<div class="vn-ust"><b data-dil-yok></b>
    <button type="button" class="vn-d vn-oto" aria-pressed="false">${SV(IK.oynat, 16)}<span></span></button>
    <button type="button" class="vn-d vn-atla">${SV(IK.atla, 16)}<span></span></button>
    <button type="button" class="vn-d vn-cik">${SV(IK.kitap, 18)}</button></div>
    <div class="vn-sahne"><div class="vn-bolum" data-dil-yok><small></small><h3></h3><i></i></div></div>
    <div class="vn-kutu"><span class="vn-ad" data-dil-yok></span><p class="vn-yazi" aria-live="polite" data-dil-yok></p><i class="vn-ok"></i><span class="vn-cubuk"><i></i></span></div>`;
  rd.appendChild(vn);
  const $ = s => vn.querySelector(s);
  const baslikEl = $('.vn-ust b'), oto = $('.vn-oto'), atlaB = $('.vn-atla'), cik = $('.vn-cik');
  const bolumEl = $('.vn-bolum'), adEl = $('.vn-ad'), yazi = $('.vn-yazi'), ok = $('.vn-ok'), cubuk = $('.vn-cubuk i');
  oto.querySelector('span').textContent = T('Otomatik'); atlaB.querySelector('span').textContent = T('Atla');
  cik.setAttribute('aria-label', T('Okuma moduna dön')); cik.title = T('Okuma moduna dön');

  let parca = [], i = 0, yaziyor = false, tamMetin = '', zm = 0, otoT = 0, otomatik = false, isimler = [];

  // Metni sahnelere böl: başlık → bölüm kartı, paragraf → en fazla ~240 karakterlik satırlar
  function hazirla() {
    parca = [];
    isimler = [...rdB.querySelectorAll('.mg-cast b')].map(b => b.textContent.trim()).filter(Boolean);
    let bolum = 0;
    rdB.querySelectorAll('h3.mg-tx-h, p.mg-tx').forEach(el => {
      if (el.tagName === 'H3') { bolum++; parca.push({ tur: 'b', no: bolum, metin: el.textContent.replace(/^(Bölüm|Chapter)\s*\d+:\s*/, ''), el }); return; }
      const cumle = el.textContent.match(/[^.!?…]+[.!?…]+["'”’»]*\s*|[^.!?…]+$/g) || [el.textContent];
      let buf = '';
      cumle.forEach(c => { if ((buf + c).length > 240 && buf) { parca.push({ tur: 'p', metin: buf.trim(), el, bolum }); buf = ''; } buf += c; });
      if (buf.trim()) parca.push({ tur: 'p', metin: buf.trim(), el, bolum });
    });
  }
  function konusan(m) {
    let en = null, ix = Infinity;
    isimler.forEach(n => { const k = m.indexOf(n); if (k !== -1 && k < ix) { ix = k; en = n; } });
    return en;
  }
  function otoKur() {
    clearTimeout(otoT);
    if (!otomatik || yaziyor) return;
    otoT = setTimeout(ileri, 1200 + Math.min(4000, tamMetin.length * 22));
  }
  function yazBitir() {
    clearTimeout(zm); yaziyor = false; yazi.textContent = tamMetin; ok.classList.add('on'); otoKur();
  }
  function goster() {
    const p = parca[i]; if (!p) { kapat(true); return; }
    cubuk.style.width = ((i + 1) / parca.length * 100).toFixed(1) + '%';
    ok.classList.remove('on'); clearTimeout(zm); clearTimeout(otoT);
    if (p.tur === 'b') {
      bolumEl.querySelector('small').textContent = T('Bölüm') + ' ' + p.no; bolumEl.querySelector('h3').textContent = p.metin;
      bolumEl.classList.remove('on'); void bolumEl.offsetWidth; bolumEl.classList.add('on');
      adEl.hidden = true; tamMetin = ''; yazi.textContent = ''; yaziyor = false; ok.classList.add('on'); ses('sekme');
      if (otomatik) otoT = setTimeout(ileri, 1800);
      return;
    }
    if (bolumEl.classList.contains('on') && parca[i - 1] && parca[i - 1].tur === 'b') bolumEl.classList.remove('on');
    const k = konusan(p.metin);
    adEl.hidden = false; adEl.classList.toggle('anlatici', !k); adEl.textContent = k || T('Anlatıcı');
    tamMetin = p.metin;
    if (azalt()) { yazi.textContent = tamMetin; yaziyor = false; ok.classList.add('on'); otoKur(); return; }
    yazi.textContent = ''; yaziyor = true; let n = 0;
    const adim = () => { n = Math.min(tamMetin.length, n + 2); yazi.textContent = tamMetin.slice(0, n); if (n < tamMetin.length) zm = setTimeout(adim, 28); else yazBitir(); };
    adim();
  }
  function ileri() { if (yaziyor) { yazBitir(); return; } i++; goster(); }
  function sonrakiBolum() {
    let j = i + 1; while (j < parca.length && parca[j].tur !== 'b') j++;
    i = j; ses('tik'); goster();
  }
  function ac() {
    hazirla(); if (!parca.length) return;
    // okunan yerden başla: görünür ilk paragraf
    const ust = rdB.getBoundingClientRect().top; i = 0;
    for (let k = 0; k < parca.length; k++) { if (parca[k].el.getBoundingClientRect().bottom > ust + 40) { i = k; break; } }
    const t = document.querySelector('#mgRdT span'); baslikEl.textContent = t ? t.textContent : '';
    bolumEl.classList.remove('on'); vn.classList.add('on'); ses('ac'); goster(); cik.focus({ preventScroll: true });
  }
  function kapat(sona) {
    if (!vn.classList.contains('on')) return;
    clearTimeout(zm); clearTimeout(otoT); vn.classList.remove('on'); otomatik = false; oto.setAttribute('aria-pressed', 'false'); oto.querySelector('svg').outerHTML = SV(IK.oynat, 16);
    const p = parca[Math.min(i, parca.length - 1)];
    if (p && p.el) rdB.scrollTo({ top: p.el.getBoundingClientRect().top - rdB.getBoundingClientRect().top + rdB.scrollTop - 16 });
    if (sona) rdB.scrollTop = rdB.scrollHeight;
    ses('kapat'); btn.focus({ preventScroll: true });
  }
  btn.addEventListener('click', ac);
  cik.addEventListener('click', e => { e.stopPropagation(); kapat(); });
  atlaB.addEventListener('click', e => { e.stopPropagation(); sonrakiBolum(); });
  oto.addEventListener('click', e => {
    e.stopPropagation(); otomatik = !otomatik; oto.setAttribute('aria-pressed', String(otomatik));
    oto.querySelector('svg').outerHTML = SV(otomatik ? IK.dur : IK.oynat, 16); ses('tik');
    if (otomatik && !yaziyor) otoKur(); else clearTimeout(otoT);
  });
  vn.addEventListener('click', e => { if (e.target.closest('.vn-d')) return; ileri(); });
  document.addEventListener('keydown', e => {
    if (!vn.classList.contains('on')) return;
    if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); kapat(); }
    else if ((e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') && !e.target.closest('.vn-d')) { e.preventDefault(); ileri(); }
  }, true);
  // okuyucu kapanınca ya da başka hikâye açılınca sahne kapanır
  new MutationObserver(() => { if (!rd.classList.contains('on')) { clearTimeout(zm); clearTimeout(otoT); vn.classList.remove('on'); } }).observe(rd, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(() => { if (vn.classList.contains('on')) { clearTimeout(zm); clearTimeout(otoT); vn.classList.remove('on'); } }).observe(rdB, { childList: true });
})();

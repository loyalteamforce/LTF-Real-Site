/* ============================================================
   OKUYUCU AYARLARI
   - Üst çubukta iki düğme: "Aa" (görünüm) ve bölüm listesi.
   - Görünüm: yazı boyutu (4 kademe), satır aralığı (3), sayfa rengi (Koyu / Sepya / Kâğıt).
   - Bölümler: başlığa dokun → o bölüme kayar; şu an okunan bölüm işaretli.
   - Bitirilen hikâyelerin kapağına "Okundu" işareti (localStorage: lefBitti).
   - Ayarlar bu cihazda saklanır (lefOkuyucu). config.js bu dosyayı yükler.
   ============================================================ */
(function () {
  const rd = document.getElementById('mgRd'), rdB = document.getElementById('mgRdB');
  const bar = rd && rd.querySelector('.mg-rd-bar');
  if (!rd || !rdB || !bar || window.__lefOkuyucu) return;
  window.__lefOkuyucu = 1;
  const T = s => (window.__lefT ? window.__lefT(s) : s);
  const ses = n => { try { window.__lefSes && window.__lefSes.play(n); } catch (_) {} };

  const FS = [15, 17, 20, 23], LH = { s: 1.6, n: 1.85, g: 2.1 };
  let A = { fs: 1, lh: 'n', bg: 'koyu' };
  try { A = Object.assign(A, JSON.parse(localStorage.getItem('lefOkuyucu') || '{}')); } catch (_) {}
  // eski "yazı boyutu" ayarıyla uyumlu başla (ayarlar panelindeki s/m/l)
  try { if (!localStorage.getItem('lefOkuyucu')) { const o = localStorage.getItem('lef_fs'); if (o) A.fs = { s: 0, m: 1, l: 2 }[o] ?? 1; } } catch (_) {}
  const kaydet = () => { try { localStorage.setItem('lefOkuyucu', JSON.stringify(A)); localStorage.setItem('lef_fs', ['s', 'm', 'l', 'l'][A.fs]); } catch (_) {} };

  const css = document.createElement('style');
  css.textContent = `
#mgRd{--rd-bg:var(--gece-0);--rd-bar:var(--gece-1);--rd-tx:var(--fildisi-1);--rd-mu:var(--yazi-2);--rd-ln:color-mix(in srgb,var(--fildisi-1) 10%,transparent);--rd-ch:color-mix(in srgb,var(--fildisi-1) 7%,transparent)}
#mgRd[data-bg="sepya"]{--rd-bg:#1a1611;--rd-bar:#211c15;--rd-tx:var(--altin-0);--rd-mu:#a8987c;--rd-ln:color-mix(in srgb,var(--altin-0) 12%,transparent);--rd-ch:color-mix(in srgb,var(--altin-0) 8%,transparent)}
#mgRd[data-bg="kagit"]{--rd-bg:var(--fildisi-1);--rd-bar:#ebe5d8;--rd-tx:#2b2620;--rd-mu:var(--murekkep-2);--rd-ln:rgba(43,38,32,.14);--rd-ch:rgba(43,38,32,.07)}
#mgRd{background:var(--rd-bg);color:var(--rd-tx);transition:background .2s}
#mgRd .mg-rd-bar{background:var(--rd-bar);border-bottom-color:var(--rd-ln);color:var(--rd-tx)}
#mgRd .mg-rd-bar button{background:var(--rd-ch);color:var(--rd-tx)}
#mgRd .mg-rd-t small{color:var(--rd-mu)}
#mgRd .mg-tx{color:var(--rd-tx);font-size:var(--rd-fs,17px);line-height:var(--rd-lh,1.85)}
#mgRd .mg-tx-h{color:var(--rd-tx);scroll-margin-top:14px}
#mgRd .mg-cast summary{color:var(--rd-mu);background:var(--rd-ch);border-color:var(--rd-ln)}
#mgRd .mg-cast span{background:var(--rd-ch);color:var(--rd-tx)}
#mgRd .mg-end{color:var(--rd-mu)}
#mgRd .ok-b{font-size:14px;font-weight:700;letter-spacing:-.02em}
.ok-sh{position:absolute;left:0;right:0;bottom:0;z-index:5;max-height:72%;display:flex;flex-direction:column;background:var(--gece-2);color:var(--yazi-1);
  border-top:1px solid color-mix(in srgb,var(--fildisi-1) 10%,transparent);border-radius:18px 18px 0 0;padding:8px 16px calc(16px + env(safe-area-inset-bottom));
  transform:translateY(102%);transition:transform .26s cubic-bezier(.2,.8,.2,1);box-shadow:0 -12px 40px color-mix(in srgb,var(--gece-0) 40%,transparent)}
.ok-sh.on{transform:none}
.ok-sh::before{content:"";display:block;width:36px;height:4px;border-radius:2px;background:color-mix(in srgb,var(--fildisi-1) 20%,transparent);margin:0 auto 12px}
.ok-sh h4{margin:0 0 10px;font-size:13px;font-weight:600;color:var(--yazi-2);letter-spacing:.02em}
.ok-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0;border-top:1px solid color-mix(in srgb,var(--fildisi-1) 7%,transparent)}
.ok-row:first-of-type{border-top:0}
.ok-row > span{font-size:14px;color:var(--yazi-1)}
.ok-seg{display:flex;gap:4px;padding:3px;border-radius:12px;background:var(--gece-1);border:1px solid var(--gece-3)}
.ok-seg button{min-width:44px;height:34px;padding:0 10px;border:0;border-radius:9px;background:transparent;color:var(--yazi-2);font:inherit;font-size:13px;font-weight:600;cursor:pointer}
.ok-seg button.on{background:var(--gece-3);color:var(--yazi-1)}
.ok-seg button[data-bg]{display:flex;align-items:center;gap:7px}
.ok-seg button[data-bg] i{width:14px;height:14px;border-radius:50%;border:1px solid color-mix(in srgb,var(--fildisi-1) 25%,transparent)}
.ok-seg button[data-bg].on i{border-color:var(--altin-2)}
.ok-fs{display:flex;align-items:center;gap:10px}
.ok-fs button{width:40px;height:34px;border-radius:9px;border:1px solid var(--gece-3);background:var(--gece-1);color:var(--yazi-1);font:inherit;font-weight:700;cursor:pointer}
.ok-fs button:disabled{opacity:.35;cursor:default}
.ok-fs b{min-width:34px;text-align:center;font-size:13px;color:var(--altin-2);font-variant-numeric:tabular-nums}
.ok-list{overflow-y:auto;overscroll-behavior:contain;margin:0 -16px;padding:0 16px}
.ok-list button{width:100%;display:flex;align-items:center;gap:12px;padding:12px 0;border:0;border-top:1px solid color-mix(in srgb,var(--fildisi-1) 7%,transparent);background:none;color:var(--yazi-1);font:inherit;font-size:14px;text-align:left;cursor:pointer}
.ok-list button:first-child{border-top:0}
.ok-list button em{flex:none;width:26px;font-style:normal;font-size:12px;color:var(--murekkep-2);font-variant-numeric:tabular-nums}
.ok-list button.on{color:var(--altin-2)}.ok-list button.on em{color:var(--altin-2)}
.ok-dim{position:absolute;inset:0;z-index:4;background:color-mix(in srgb,var(--gece-0) 35%,transparent);opacity:0;pointer-events:none;transition:opacity .2s}
.ok-dim.on{opacity:1;pointer-events:auto}
.mg-cover .ok-done{position:absolute;top:12px;right:10px;z-index:3;display:flex;align-items:center;gap:4px;height:22px;padding:0 8px;border-radius:999px;
  background:rgba(10,10,12,.62);border:1px solid color-mix(in srgb,var(--altin-2) 55%,transparent);color:var(--altin-1);font-size:10.5px;font-weight:700;letter-spacing:.04em}
.mg-cover .ok-done svg{width:11px;height:11px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.mg-cover:has(.ok-done) .mg-big{opacity:0}
@media (prefers-reduced-motion:reduce){.ok-sh{transition:none}}`;
  document.head.appendChild(css);

  function uygula() {
    rd.style.setProperty('--rd-fs', FS[A.fs] + 'px');
    rd.style.setProperty('--rd-lh', LH[A.lh] || 1.85);
    rd.dataset.bg = A.bg;
  }
  uygula();

  /* ---- düğmeler ---- */
  const bAa = document.createElement('button'); bAa.type = 'button'; bAa.className = 'ok-b'; bAa.textContent = 'Aa';
  bAa.setAttribute('aria-label', T('Okuma ayarları'));
  const bLs = document.createElement('button'); bLs.type = 'button';
  bLs.setAttribute('aria-label', T('Bölümler'));
  bLs.innerHTML = '<svg viewBox="0 0 18 18"><path d="M6.5 4.5h9M6.5 9h9M6.5 13.5h9"/><path d="M2.6 4.5h.01M2.6 9h.01M2.6 13.5h.01" stroke-width="2.4"/></svg>';
  bar.appendChild(bLs); bar.appendChild(bAa);

  const dim = document.createElement('div'); dim.className = 'ok-dim';
  const sh = document.createElement('div'); sh.className = 'ok-sh'; sh.setAttribute('role', 'dialog');
  rd.appendChild(dim); rd.appendChild(sh);
  let acik = '';

  function kapat() { sh.classList.remove('on'); dim.classList.remove('on'); acik = ''; }
  dim.addEventListener('click', () => { kapat(); ses('kapat'); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && acik) { e.stopImmediatePropagation(); kapat(); } }, true);
  new MutationObserver(() => { if (!rd.classList.contains('on')) kapat(); else setTimeout(isaretle, 120); })
    .observe(rd, { attributes: true, attributeFilter: ['class'] });

  function seg(name, items, cur) {
    return '<div class="ok-seg" data-k="' + name + '">' + items.map(([v, l, ex]) =>
      '<button type="button" data-v="' + v + '"' + (ex || '') + ' class="' + (String(v) === String(cur) ? 'on' : '') + '">' + l + '</button>').join('') + '</div>';
  }
  function gorunum() {
    sh.setAttribute('aria-label', T('Okuma ayarları'));
    sh.innerHTML = '<h4>' + T('Okuma ayarları') + '</h4>' +
      '<div class="ok-row"><span>' + T('Yazı boyutu') + '</span><div class="ok-fs"><button type="button" data-d="-1" aria-label="A-">A−</button><b></b><button type="button" data-d="1" aria-label="A+">A+</button></div></div>' +
      '<div class="ok-row"><span>' + T('Satır aralığı') + '</span>' + seg('lh', [['s', T('Sık')], ['n', T('Normal')], ['g', T('Geniş')]], A.lh) + '</div>' +
      '<div class="ok-row"><span>' + T('Sayfa') + '</span>' + seg('bg', [
        ['koyu', '<i style="background:var(--gece-0)"></i>' + T('Koyu'), ' data-bg'],
        ['sepya', '<i style="background:#1a1611"></i>' + T('Sepya'), ' data-bg'],
        ['kagit', '<i style="background:var(--fildisi-1)"></i>' + T('Kâğıt'), ' data-bg']], A.bg) + '</div>';
    const fsB = sh.querySelector('.ok-fs b'), [dn, up] = sh.querySelectorAll('.ok-fs button');
    const fsY = () => { fsB.textContent = FS[A.fs]; dn.disabled = A.fs === 0; up.disabled = A.fs === FS.length - 1; };
    fsY();
    sh.querySelectorAll('.ok-fs button').forEach(b => b.addEventListener('click', () => {
      // okunan yeri korumak için oranı sakla
      const max = rdB.scrollHeight - rdB.clientHeight, p = max > 0 ? rdB.scrollTop / max : 0;
      A.fs = Math.max(0, Math.min(FS.length - 1, A.fs + +b.dataset.d)); fsY(); uygula(); kaydet(); ses('tik');
      rdB.scrollTop = p * (rdB.scrollHeight - rdB.clientHeight);
    }));
    sh.querySelectorAll('.ok-seg').forEach(g => g.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      A[g.dataset.k] = b.dataset.v; g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      uygula(); kaydet(); ses('sekme');
    }));
  }
  function basliklar() { return [...rdB.querySelectorAll('h3.mg-tx-h')]; }
  function simdiki(hs) {
    const top = rdB.getBoundingClientRect().top + 80; let ci = 0;
    hs.forEach((h, i) => { if (h.getBoundingClientRect().top <= top) ci = i; });
    return ci;
  }
  function bolumler() {
    sh.setAttribute('aria-label', T('Bölümler'));
    const hs = basliklar(), ci = simdiki(hs);
    sh.innerHTML = '<h4>' + T('Bölümler') + '</h4><div class="ok-list"></div>';
    const ls = sh.querySelector('.ok-list');
    hs.forEach((h, i) => {
      const b = document.createElement('button'); b.type = 'button'; if (i === ci) b.className = 'on';
      const em = document.createElement('em'); em.textContent = String(i + 1).padStart(2, '0');
      const s = document.createElement('span'); s.textContent = h.textContent.replace(/^(Bölüm|Chapter)\s*\d+:\s*/, '');
      b.appendChild(em); b.appendChild(s);
      b.addEventListener('click', () => { kapat(); ses('tik'); rdB.scrollTo({ top: h.getBoundingClientRect().top - rdB.getBoundingClientRect().top + rdB.scrollTop - 12, behavior: 'smooth' }); });
      ls.appendChild(b);
    });
    if (!hs.length) ls.innerHTML = '<p style="color:var(--murekkep-2);font-size:13px">—</p>';
  }
  function ac(tur) {
    if (acik === tur) { kapat(); ses('kapat'); return; }
    acik = tur; (tur === 'aa' ? gorunum : bolumler)();
    sh.classList.add('on'); dim.classList.add('on'); ses('ac');
  }
  bAa.addEventListener('click', () => ac('aa'));
  bLs.addEventListener('click', () => ac('ls'));

  /* ---- bitirilen hikâyelere "Okundu" ---- */
  function isaretle() {
    let bit = [];
    try { bit = JSON.parse(localStorage.getItem('lefBitti') || '[]'); } catch (_) {}
    document.querySelectorAll('#mgGrid .mg-cover, #mgTrack .mg-cover').forEach(c => {
      const t = c.querySelector('b') && c.querySelector('b').textContent;
      const var_ = c.querySelector('.ok-done');
      if (bit.indexOf(t) !== -1) {
        if (!var_) { const s = document.createElement('span'); s.className = 'ok-done'; s.innerHTML = '<svg viewBox="0 0 12 12"><path d="m2.5 6.2 2.3 2.3 4.7-5"/></svg>' + T('Okundu'); c.appendChild(s); }
      } else if (var_) var_.remove();
    });
  }
  isaretle();
  window.addEventListener('storage', isaretle);
})();

/* ============================================================
   ANA SAYFA VİTRİNİ
   - "Öne çıkanlar": kaydırılabilir etkinlik afişleri (otomatik geçer, dokununca durur).
   - Giriş takvimi: 7 günlük seri şeridi (günlük giriş ödülü extras.js'te verilir; burada gösterilir).
   - "Okumaya devam et": son açılan hikâye ve kaldığın yer (localStorage: lefOkuma).
   - config.js bu dosyayı kendisi yükler.
   ============================================================ */
(function () {
  const home = document.getElementById('v-ana-sayfa');
  if (!home || window.__lefVitrin) return;
  window.__lefVitrin = 1;
  const reduce = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) { return false; } })();
  const T = s => (window.__lefT ? window.__lefT(s) : s);
  const ses = n => { try { window.__lefSes && window.__lefSes.play(n); } catch (_) {} };

  /* ---------- stil ---------- */
  const css = document.createElement('style');
  css.textContent = `
.av-car{position:relative;margin:14px -16px 4px}
.av-tr{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding:0 16px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.av-tr::-webkit-scrollbar{display:none}
.av-sl{position:relative;flex:none;width:calc(100% - 8px);max-width:560px;height:156px;border-radius:18px;overflow:hidden;scroll-snap-align:center;border:1px solid color-mix(in srgb,var(--fildisi-1) 10%,transparent);
  color:var(--yazi-1);text-align:left;padding:18px 18px 16px;display:flex;flex-direction:column;justify-content:flex-end;cursor:pointer;font:inherit;background:var(--gece-2)}
.av-sl svg.art{position:absolute;inset:0;width:100%;height:100%;z-index:0}
.av-sl::after{content:"";position:absolute;inset:0;z-index:0;background:linear-gradient(90deg,rgba(8,8,12,.82) 0%,rgba(8,8,12,.45) 55%,rgba(8,8,12,0) 100%)}
.av-sl > *:not(svg){position:relative;z-index:1}
.av-k{font-size:10.5px;font-weight:700;letter-spacing:.2em;color:var(--altin-2);margin-bottom:4px}
.av-t{font-family:Cinzel,Georgia,serif;font-size:21px;font-weight:700;line-height:1.15;letter-spacing:.01em}
.av-d{font-size:12.5px;color:var(--yazi-2);margin-top:4px;max-width:62%}
.av-go{position:absolute!important;right:14px;bottom:14px;height:32px;padding:0 14px;border-radius:999px;background:var(--fildisi-1);color:var(--murekkep-1);font-size:12.5px;font-weight:700;display:flex;align-items:center}
.av-dots{display:flex;justify-content:center;gap:6px;margin-top:10px}
.av-dots i{width:6px;height:6px;border-radius:3px;background:color-mix(in srgb,var(--fildisi-1) 22%,transparent);transition:width .25s,background .25s}
.av-dots i.on{width:18px;background:var(--altin-2)}
@media (min-width:900px){.av-car{margin:14px 0 4px}.av-tr{padding:0}.av-sl{width:calc(50% - 5px)}}

.av-cal{margin-top:12px;padding:14px;border-radius:16px;background:color-mix(in srgb,var(--fildisi-1) 4%,transparent);border:1px solid color-mix(in srgb,var(--fildisi-1) 8%,transparent)}
.av-ch{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:10px}
.av-ch h3{font-size:14px;color:var(--yazi-2);font-weight:600;margin:0}.av-ch small{font-size:12px;color:var(--yazi-2)}
.av-days{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}
.av-day{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:9px 0 8px;border-radius:12px;background:var(--gece-2);border:1px solid var(--gece-3);font-size:11px;color:var(--yazi-2)}
.av-day b{font-size:13px;color:var(--yazi-1);font-variant-numeric:tabular-nums}
.av-day svg{width:16px;height:16px}
.av-day.ok{background:color-mix(in srgb,var(--altin-2) 10%,transparent);border-color:color-mix(in srgb,var(--altin-2) 35%,transparent)}
.av-day.now{border-color:var(--altin-2);box-shadow:inset 0 0 0 1px var(--altin-2)}
.av-day.ok::after{content:"";position:absolute;top:5px;right:5px;width:6px;height:6px;border-radius:50%;background:var(--altin-2)}
.av-day.d7 b{color:var(--altin-2)}

.av-dev{display:flex;align-items:center;gap:12px;width:100%;margin-top:12px;padding:12px 14px;border-radius:16px;background:color-mix(in srgb,var(--fildisi-1) 4%,transparent);border:1px solid color-mix(in srgb,var(--fildisi-1) 8%,transparent);color:var(--yazi-1);font:inherit;text-align:left;cursor:pointer}
.av-dev:hover{background:color-mix(in srgb,var(--fildisi-1) 7%,transparent)}
.av-dev .ic{flex:none;width:42px;height:42px;border-radius:12px;display:grid;place-items:center;background:var(--gece-2);border:1px solid var(--gece-3)}
.av-dev .ic svg{width:20px;height:20px;fill:none;stroke:var(--altin-2);stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.av-dev .tx{flex:1;min-width:0}.av-dev small{display:block;font-size:11.5px;color:var(--yazi-2)}
.av-dev b{display:block;font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.av-pb{height:3px;border-radius:3px;background:color-mix(in srgb,var(--fildisi-1) 10%,transparent);margin-top:7px;overflow:hidden}.av-pb i{display:block;height:100%;background:var(--altin-2)}
.av-dev .ok{flex:none;color:var(--yazi-2)}
`;
  document.head.appendChild(css);

  /* ---------- afiş çizimleri (özgün, kodla) ---------- */
  const rnd = (seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647)(7);
  const stars = (n, col) => Array.from({ length: n }, () => `<circle cx="${(rnd() * 400).toFixed(1)}" cy="${(rnd() * 160).toFixed(1)}" r="${(rnd() * 1.3 + .3).toFixed(2)}" fill="${col}" opacity="${(rnd() * .6 + .2).toFixed(2)}"/>`).join('');
  const ART = {
    kis: `<svg class="art" viewBox="0 0 400 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="avK" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0c1a2e"/><stop offset="1" stop-color="#1d3654"/></linearGradient></defs><rect width="400" height="160" fill="url(#avK)"/>${stars(46, '#cfe4ff')}<g transform="translate(320 70)" stroke="#d6e8ff" stroke-width="2" stroke-linecap="round" opacity=".85">${[0, 60, 120].map(a => `<g transform="rotate(${a})"><path d="M0-52V52M0-34l-10-10M0-34l10-10M0 34l-10 10M0 34l10 10"/></g>`).join('')}</g><path d="M0 140 Q100 118 200 138 T400 128 V160 H0Z" fill="#e8f1ff" opacity=".12"/></svg>`,
    merkez: `<svg class="art" viewBox="0 0 400 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="avM" cx=".8" cy=".4" r=".9"><stop offset="0" stop-color="#4a3410"/><stop offset="1" stop-color="#0f0c08"/></radialGradient></defs><rect width="400" height="160" fill="url(#avM)"/>${stars(30, '#ffe3a0')}<g transform="translate(318 78)" fill="none" stroke="#C9A43A" stroke-width="1.4"><circle r="46" opacity=".5"/><circle r="30" opacity=".8"/><path d="M0-58V58M-58 0H58" opacity=".35"/><rect x="-16" y="-16" width="32" height="32" transform="rotate(45)" fill="#C9A43A" fill-opacity=".18"/></g></svg>`,
    cekilis: `<svg class="art" viewBox="0 0 400 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="avC" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#140f2a"/><stop offset="1" stop-color="#3a2466"/></linearGradient></defs><rect width="400" height="160" fill="url(#avC)"/>${stars(60, '#fff3d0')}<path transform="translate(318 76)" d="M0-56C3-18 18-3 56 0C18 3 3 18 0 56C-3 18-18 3-56 0C-18-3-3-18 0-56Z" fill="#f1d27a"/><path transform="translate(268 36) scale(.3)" d="M0-56C3-18 18-3 56 0C18 3 3 18 0 56C-3 18-18 3-56 0C-18-3-3-18 0-56Z" fill="#fff3d0"/></svg>`,
    egitim: `<svg class="art" viewBox="0 0 400 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="avE" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#160f24"/><stop offset="1" stop-color="#3b1f5c"/></linearGradient></defs><rect width="400" height="160" fill="url(#avE)"/>${stars(36, '#e7d7ff')}<g transform="translate(318 80)" fill="none" stroke="#d9c3ff" stroke-width="1.3"><circle r="54" opacity=".25"/><circle r="40" opacity=".45"/><circle r="26" opacity=".7"/><circle r="12" fill="#efe4ff" fill-opacity=".85" stroke="none"/></g></svg>`
  };

  /* ---------- gezinti yardımcıları ---------- */
  const goView = v => { if (location.hash.slice(1) !== v) location.hash = v; };
  const SLIDES = [
    { k: 'ETKİNLİK', t: 'Kış Masalları', d: 'Görevleri bitir, Nefertari kartını al.', a: 'kis', f: () => window.__lefEtkinlik && window.__lefEtkinlik.open() },
    { k: 'ETKİNLİK MERKEZİ', t: 'Birlikte Nice Yıllara', d: 'Giriş ödülleri, şölen görevleri ve takım ödülleri.', a: 'merkez', f: () => window.__lefEtkMerkez && window.__lefEtkMerkez.open() },
    { k: 'KART ÇEKİLİŞİ', t: 'Yıldız Çekilişi', d: 'Hikâyelerin karakterlerini topla. 5★ en geç 90 çekilişte.', a: 'cekilis', f: () => goView('magaza') },
    { k: 'EĞİTİM SALONU', t: 'Gelişim', d: 'Kartlar, hikâyeler, sınıf ve meydan okumalar.', a: 'egitim', f: () => window.__lefEgitim && window.__lefEgitim.open() }
  ];

  /* ---------- afiş şeridi ---------- */
  const car = document.createElement('section');
  car.className = 'av-car'; car.setAttribute('aria-label', T('Öne çıkanlar'));
  car.innerHTML = '<div class="av-tr" role="list"></div><div class="av-dots" aria-hidden="true"></div>';
  const tr = car.firstChild, dots = car.lastChild;
  SLIDES.forEach((s, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'av-sl'; b.setAttribute('role', 'listitem');
    b.setAttribute('aria-label', T(s.t) + ' — ' + T(s.d));
    b.innerHTML = ART[s.a] + `<div class="av-k"></div><div class="av-t"></div><div class="av-d"></div><span class="av-go">${T('Git')}</span>`;
    b.querySelector('.av-k').textContent = T(s.k); b.querySelector('.av-t').textContent = T(s.t); b.querySelector('.av-d').textContent = T(s.d);
    b.addEventListener('click', () => { try { s.f(); } catch (_) {} });
    tr.appendChild(b); dots.appendChild(document.createElement('i'));
  });
  let cur = 0, auto = 0, durdu = false;
  const sec = () => { const w = tr.firstChild ? tr.firstChild.getBoundingClientRect().width + 10 : 1; return Math.round(tr.scrollLeft / w); };
  const boya = () => { cur = Math.max(0, Math.min(SLIDES.length - 1, sec())); [...dots.children].forEach((d, i) => d.classList.toggle('on', i === cur)); };
  tr.addEventListener('scroll', () => requestAnimationFrame(boya), { passive: true });
  const git = i => { const el = tr.children[i]; if (el) tr.scrollTo({ left: el.offsetLeft - tr.firstChild.offsetLeft, behavior: reduce ? 'auto' : 'smooth' }); };
  const basla = () => { clearInterval(auto); if (reduce || durdu) return; auto = setInterval(() => { if (document.hidden || !home.classList.contains('on') || !car.isConnected) return; git((cur + 1) % SLIDES.length); }, 5500); };
  ['pointerdown', 'focusin'].forEach(e => tr.addEventListener(e, () => { durdu = true; clearInterval(auto); }));
  boya(); basla();

  /* ---------- giriş takvimi ---------- */
  const cal = document.createElement('section'); cal.className = 'av-cal';
  const GEM = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5 14 8l-6 6.5L2 8Z" fill="#C9A43A"/><path d="M8 1.5 14 8H2Z" fill="#fff" opacity=".22"/></svg>';
  function takvim() {
    const G = window.__lefGorev, S = G && G.S ? G.S() : null, seri = S ? Math.max(1, S.streak || 1) : 1;
    const bugun = ((seri - 1) % 7) + 1;
    cal.innerHTML = `<div class="av-ch"><h3>${T('Giriş takvimi')}</h3><small>${seri} ${T('günlük seri')}</small></div><div class="av-days">` +
      Array.from({ length: 7 }, (_, i) => { const g = i + 1, puan = 10 + Math.min(seri - bugun + g, 7) * 2;
        return `<div class="av-day${g <= bugun ? ' ok' : ''}${g === bugun ? ' now' : ''}${g === 7 ? ' d7' : ''}">${GEM}<b>+${puan}</b><span>${g === bugun ? T('Bugün') : T('Gün') + ' ' + g}</span></div>`; }).join('') + '</div>';
  }

  /* ---------- okumaya devam et ---------- */
  const OK = 'lefOkuma';
  const oku = () => { try { const o = JSON.parse(localStorage.getItem(OK) || 'null'); return o && o.t ? o : null; } catch (_) { return null; } };
  const yaz = o => { try { localStorage.setItem(OK, JSON.stringify(o)); } catch (_) {} };
  const rdB = document.getElementById('mgRdB'), rdT = document.getElementById('mgRdT');
  let kayT = 0;
  if (rdB) rdB.addEventListener('scroll', () => {
    clearTimeout(kayT);
    kayT = setTimeout(() => {
      const t = rdT && rdT.querySelector('span') ? rdT.querySelector('span').textContent : ''; if (!t) return;
      const max = rdB.scrollHeight - rdB.clientHeight; if (max < 50) return;
      const p = Math.max(0, Math.min(1, rdB.scrollTop / max));
      yaz({ t, p: +p.toFixed(4), at: Date.now() }); dev();
      if (p > .97) { try { const b = JSON.parse(localStorage.getItem('lefBitti') || '[]'); if (b.indexOf(t) === -1) { b.push(t); localStorage.setItem('lefBitti', JSON.stringify(b)); } } catch (_) {} }
    }, 300);
  }, { passive: true });

  /* ---------- okuyucu: üstte ilerleme çizgisi + kalan süre ---------- */
  const rdBar = document.querySelector('#mgRd .mg-rd-bar');
  if (rdB && rdBar) {
    const st = document.createElement('style');
    st.textContent = '.mg-rd-bar{position:relative}.av-rp{position:absolute;left:0;right:0;bottom:-1px;height:2px;background:transparent;pointer-events:none}.av-rp i{display:block;height:100%;width:0;background:var(--altin-2);transition:width .12s linear}';
    document.head.appendChild(st);
    const rp = document.createElement('div'); rp.className = 'av-rp'; rp.innerHTML = '<i></i>'; rdBar.appendChild(rp);
    const ri = rp.firstChild; let kel = 0;
    const kalan = () => {
      const max = rdB.scrollHeight - rdB.clientHeight, p = max > 0 ? Math.max(0, Math.min(1, rdB.scrollTop / max)) : 0;
      ri.style.width = (p * 100).toFixed(1) + '%';
      const sm = rdT && rdT.querySelector('small'); if (!sm || !kel) return;
      const dk = Math.max(0, Math.ceil(kel * (1 - p) / 200));
      sm.textContent = '8 ' + T('bölüm') + ' · ' + (dk ? dk + ' ' + T('dk kaldı') : T('bitti'));
    };
    rdB.addEventListener('scroll', () => requestAnimationFrame(kalan), { passive: true });
    new MutationObserver(() => { if (!document.getElementById('mgRd').classList.contains('on')) return; setTimeout(() => { kel = (rdB.innerText || '').split(/\s+/).length; kalan(); }, 60); })
      .observe(document.getElementById('mgRd'), { attributes: true, attributeFilter: ['class'] });
  }

  const dv = document.createElement('button'); dv.type = 'button'; dv.className = 'av-dev';
  function dev() {
    const o = oku();
    if (!o || o.p > .97) { dv.hidden = true; return; }
    dv.hidden = false;
    dv.innerHTML = '<span class="ic"><svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg></span><span class="tx"><small></small><b></b><span class="av-pb"><i></i></span></span><span class="ok" aria-hidden="true">›</span>';
    dv.querySelector('small').textContent = T('Okumaya devam et') + ' · %' + Math.round(o.p * 100);
    dv.querySelector('b').textContent = o.t;
    dv.querySelector('.av-pb i').style.width = Math.round(o.p * 100) + '%';
  }
  dv.addEventListener('click', () => {
    const o = oku(); if (!o) return;
    goView('manga');
    setTimeout(() => {
      const c = [...document.querySelectorAll('#mgGrid .mg-cover')].find(x => { const b = x.querySelector('b'); return b && b.textContent === o.t; });
      if (!c) return; c.click();
      setTimeout(() => { if (rdB) rdB.scrollTop = o.p * (rdB.scrollHeight - rdB.clientHeight); }, 450);
    }, 250);
  });

  /* ---------- yerleştir (extras.js ana sayfayı yeniden çizerse tekrar takılır) ---------- */
  function mount() {
    const hero = home.querySelector('.x-hero');
    if (hero && car.previousElementSibling !== hero) hero.after(car);
    const soz = [...home.querySelectorAll('.x-card')].find(c => !c.id);   // "Günün sözü"
    if (soz) {
      if (cal.nextElementSibling !== soz) soz.before(cal);
      if (dv.nextElementSibling !== cal) cal.before(dv);
    }
    takvim(); dev();
  }
  mount();
  let mT = 0;
  new MutationObserver(() => { clearTimeout(mT); mT = setTimeout(mount, 30); }).observe(home, { childList: true });
  window.addEventListener('lef-gorev', takvim);
  window.addEventListener('hashchange', () => { if (location.hash === '#ana-sayfa' || !location.hash) { dev(); boya(); } });
})();

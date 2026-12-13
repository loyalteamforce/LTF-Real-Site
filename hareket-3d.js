/* ============================================================
   HAREKET 3D: sitenin her yerine ek 3D animasyonlar
   1) Eğilen kartlar: Keşfet kutuları, duyurular, liderlik kartı ve Ana Sayfa kartları
      imlece / parmağa göre 3D eğilir, üstünde ışık gezer; basınca hafifçe içeri çöker.
   2) Görünürken açılma: kartlar, liderlik satırları ve mağaza rafları ekrana girerken
      aşağıdan 3D dönerek sırayla açılır.
   3) Liderlik podyumu: tablo açılınca 2., 1. ve 3. sıra 3D dönerek yükselir.
   4) Alt menü: sekme değişince seçilen simge kendi etrafında döner.
   5) Profil: aşağı kaydırınca banner hafifçe geriye yatar (3D derinlik).
   - "Hareketi azalt" açıksa hiçbiri çalışmaz.
   - config.js bu dosyayı kendisi yükler.
   ============================================================ */
const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

if (!reduce) (function () {
  const TILT = '.x-tile-hub,.dy-card,.dy-it,.lb-mini,.x-card,.ka-it';   // profil fotoğrafı eğilmez
  const REVEAL = '.x-tile-hub,.dy-card,.dy-it,.x-card,.lb-row,.mg2-row,.bio,.ka-it,.lc-st,.lb-cls';

  const css = document.createElement('style');
  css.textContent = `
.t3d{ transform:perspective(800px) rotateX(var(--tx,0deg)) rotateY(var(--ty,0deg)) scale(var(--ts,1)); transition:transform .45s cubic-bezier(.2,.8,.2,1); transform-style:preserve-3d; will-change:transform; }
.t3d.t3-live{ transition:transform .08s linear; }
.t3d::after{ content:""; position:absolute; inset:0; border-radius:inherit; pointer-events:none; opacity:0; transition:opacity .3s;
  background:radial-gradient(circle at var(--gx,50%) var(--gy,50%),rgba(255,255,255,.16),transparent 60%); }
.t3d.t3-live::after{ opacity:1; }
.t3d{ position:relative; }
.r3:not(.r3-in){ opacity:0; }
.r3.r3-in{ animation:r3in .6s cubic-bezier(.2,.85,.25,1) var(--r3d,0ms) backwards; }
@keyframes r3in{ from{ opacity:0; transform:perspective(900px) rotateX(-24deg) translateY(18px) scale(.97); } }
.lb-podium.p3d .lb-pod{ animation:podIn .8s cubic-bezier(.2,1.2,.3,1) backwards; transform-origin:50% 100%; }
.lb-podium.p3d .lb-pod.p2{ animation-delay:.08s } .lb-podium.p3d .lb-pod.p1{ animation-delay:.2s } .lb-podium.p3d .lb-pod.p3{ animation-delay:.32s }
@keyframes podIn{ from{ opacity:0; transform:perspective(700px) rotateX(70deg) translateY(30px); } }
.pf-bwrap{ transform-origin:50% 0; transform-style:preserve-3d; }
`;
  document.head.appendChild(css);

  /* ---------- 1) eğilen kartlar ---------- */
  let cur = null;
  function leave() { if (!cur) return; cur.classList.remove('t3-live'); ['--tx', '--ty', '--ts'].forEach(k => cur.style.removeProperty(k)); cur = null; }
  document.addEventListener('pointermove', e => {
    const el = e.target.closest && e.target.closest(TILT);
    if (el !== cur) leave();
    if (!el || (e.pointerType === 'touch' && !e.isPrimary)) return;
    cur = el; el.classList.add('t3d', 't3-live');
    const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    const max = 9;
    el.style.setProperty('--ty', ((px - .5) * 2 * max).toFixed(2) + 'deg');
    el.style.setProperty('--tx', ((.5 - py) * 2 * max).toFixed(2) + 'deg');
    el.style.setProperty('--gx', (px * 100).toFixed(1) + '%'); el.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
  }, { passive: true });
  document.addEventListener('pointerleave', leave, true);
  document.addEventListener('pointerout', e => { if (cur && !cur.contains(e.relatedTarget)) leave(); }, { passive: true });
  document.addEventListener('pointerdown', e => { const el = e.target.closest && e.target.closest(TILT); if (el) { el.classList.add('t3d'); el.style.setProperty('--ts', '.97'); } }, { passive: true });
  const up = () => { document.querySelectorAll('.t3d').forEach(el => el.style.removeProperty('--ts')); if (cur && matchMedia('(hover:none)').matches) leave(); };
  document.addEventListener('pointerup', up, { passive: true }); document.addEventListener('pointercancel', up, { passive: true });

  /* ---------- 2) görünürken 3D açılma ---------- */
  if (window.IntersectionObserver) {
    let batch = 0, bt = 0;
    const io = new IntersectionObserver(es => {
      es.forEach(en => {
        if (!en.isIntersecting) return;
        const el = en.target; io.unobserve(el);
        el.style.setProperty('--r3d', Math.min(batch++, 10) * 55 + 'ms');
        el.classList.add('r3-in');
        el.addEventListener('animationend', () => { el.classList.remove('r3', 'r3-in'); el.style.removeProperty('--r3d'); }, { once: true });
      });
      clearTimeout(bt); bt = setTimeout(() => { batch = 0; }, 120);
    }, { rootMargin: '0px 0px -6% 0px' });
    const seen = new WeakSet();
    function scan(root) {
      const r0 = root.querySelectorAll ? root : document, liste = [...r0.querySelectorAll(REVEAL)];
      if (r0.matches && r0.matches(REVEAL)) liste.push(r0);
      liste.forEach(el => {
        if (seen.has(el)) return; seen.add(el);
        const r = el.getBoundingClientRect();
        if (r.width && r.top < innerHeight * .94 && r.bottom > 0 && !el.closest('.st.on')) return;   // zaten ekrandaysa dokunma (sayfa açılışında titreme olmasın)
        el.classList.add('r3'); io.observe(el);
      });
    }
    let t = 0;
    // sadece yeni eklenen düğümler taranır (eskiden her değişimde bütün sayfa taranıyordu)
    const yeni = new Set();
    new MutationObserver(ms => {
      for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) yeni.add(n);
      if (!yeni.size) return; clearTimeout(t);
      t = setTimeout(() => { const l = [...yeni]; yeni.clear(); l.forEach(n => { if (n.isConnected) scan(n); }); }, 60);
    }).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('hashchange', () => setTimeout(() => scan(document), 80));
    scan(document);
    // güvenlik: bir şey açılmadan kalırsa 3 sn sonra görünür yap
    setInterval(() => { document.querySelectorAll('.r3:not(.r3-in)').forEach(el => { const r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0 && r.width) { el.classList.add('r3-in'); } }); }, 3000);
  }

  /* ---------- 4) alt menü: seçilen simge döner ---------- */
  window.addEventListener('hashchange', () => {
    setTimeout(() => {
      const b = document.querySelector('.dock-btn[aria-current], .dock-btn.on, .dock-btn[aria-selected="true"]');
      const ic = b && b.querySelector('svg'); if (!ic || !ic.animate) return;
      ic.animate([{ transform: 'perspective(200px) rotateY(0deg)' }, { transform: 'perspective(200px) rotateY(360deg)' }], { duration: 650, easing: 'cubic-bezier(.3,1.2,.4,1)' });
    }, 30);
  });

  /* ---------- 5) profil: kaydırınca banner geriye yatar ---------- */
  let raf = 0;
  function tiltBanner() {
    raf = 0;
    const pv = document.getElementById('v-profil'), w = document.querySelector('.pf-bwrap');
    if (!pv || !w || !pv.classList.contains('on')) return;
    const k = Math.min(Math.max(scrollY, 0), 260) / 260;
    w.style.transform = k ? `perspective(1000px) rotateX(${(k * 14).toFixed(2)}deg) scale(${(1 - k * .05).toFixed(3)})` : '';
    w.style.opacity = k ? String(1 - k * .25) : '';
  }
  window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(tiltBanner); }, { passive: true });
  window.addEventListener('hashchange', () => { const w = document.querySelector('.pf-bwrap'); if (w) { w.style.transform = ''; w.style.opacity = ''; } });
})();

/* ============================================================
   AÇILIŞ (tek sistem): uygulamaya doğrudan gelindiğinde oturumda bir kez.
   - Gece zemini → LTF logosunun çizgilerinden ışık geçer → anahtar deliği parlar → perde dairesel açılır.
   - En fazla 2,5 sn; her dokunuş/tuşla hemen geçilir (dokunuş tarayıcı ses iznini de açar).
   - index.html kendi kapısını gösterdiyse (ltfAcilis işareti) hiç çalışmaz. "Hareketi azalt" açıksa kısa solma.
   - Eski Kızıl Göz açılışı isteğe bağlı: localStorage 'ltfAcilisTur' = 'goz'.
   - config.js bu dosyayı ilk yükler.
   ============================================================ */
(function () {
  let goster = true;
  try { if (sessionStorage.getItem('ltfAcilis')) goster = false; sessionStorage.setItem('ltfAcilis', '1'); } catch (_) {}
  const ac = () => document.documentElement.classList.remove('ac-bekle');
  if (!goster || !document.body || !document.getElementById('app')) return ac();
  try { if (localStorage.getItem('ltfAcilisTur') === 'goz') { ac(); import('./acilis-goz.js').catch(() => {}); return; } } catch (_) {}
  const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.classList.contains('ltf-azalt');
  const T = s => (window.__lefT ? window.__lefT(s) : s);
  const logo = new URL('./lef-logo.webp', import.meta.url).href;
  const st = document.createElement('style');
  st.textContent = `
.ac1{ position:fixed; inset:0; z-index:var(--z-acilis,100); display:grid; place-items:center; background:radial-gradient(120% 80% at 50% 40%,var(--gece-1,#10162B),var(--gece-0,#0A0F22) 70%);
  cursor:pointer; -webkit-tap-highlight-color:transparent; clip-path:circle(150% at 50% 62%); }
.ac1.ac{ transition:clip-path 520ms cubic-bezier(.65,0,.35,1), opacity 520ms ease; clip-path:circle(0% at 50% 62%); opacity:.6; }
.ac1-lg{ position:relative; width:min(320px,72vw); aspect-ratio:900/585; opacity:0; transform:translateY(6px) scale(.98); transition:opacity 500ms ease-out, transform 800ms cubic-bezier(.2,.8,.2,1); }
.ac1.g .ac1-lg{ opacity:1; transform:none; }
.ac1-lg img{ width:100%; height:100%; display:block; }
.ac1-is{ position:absolute; inset:0; overflow:hidden; -webkit-mask:url(${logo}) center/100% 100% no-repeat; mask:url(${logo}) center/100% 100% no-repeat; }
.ac1-is::before{ content:""; position:absolute; top:-10%; bottom:-10%; left:-60%; width:45%; background:linear-gradient(100deg,transparent,var(--fildisi-0,#F7F2E6) 50%,color-mix(in srgb,var(--altin-1,#D9BC82) 60%,transparent) 62%,transparent); }
.ac1.s .ac1-is::before{ transform:translateX(420%); transition:transform 800ms cubic-bezier(.45,0,.2,1); }
.ac1-kd{ position:absolute; left:50%; top:62%; width:14px; height:28px; margin:-14px 0 0 -7px; opacity:0; filter:drop-shadow(0 0 10px var(--altin-1,#D9BC82)); }
.ac1-kd::before{ content:""; position:absolute; left:0; top:0; width:14px; height:14px; border-radius:50%; background:var(--altin-0,#F3E2B5); }
.ac1-kd::after{ content:""; position:absolute; left:2px; top:10px; width:10px; height:18px; background:var(--altin-0,#F3E2B5); clip-path:polygon(30% 0,70% 0,100% 100%,0 100%); }
.ac1.k .ac1-kd{ opacity:1; transition:opacity 260ms ease; }
.ac1-dk{ position:absolute; left:0; right:0; bottom:calc(56px + env(safe-area-inset-bottom,0px)); text-align:center; font:600 12px/1 var(--sans,system-ui); letter-spacing:.22em; text-transform:uppercase; color:var(--yazi-2,rgba(241,235,221,.68)); opacity:0; transition:opacity 300ms; }
.ac1.g .ac1-dk{ opacity:1; transition-delay:500ms; }
@media (prefers-reduced-motion:reduce){ .ac1-is{ display:none } .ac1,.ac1.ac{ clip-path:none } }`;
  document.head.appendChild(st);
  const w = document.createElement('div'); w.className = 'ac1'; w.setAttribute('role', 'presentation'); w.setAttribute('aria-hidden', 'true');
  w.innerHTML = `<div class="ac1-lg"><img src="${logo}" alt="" width="900" height="585"><span class="ac1-is"></span></div><i class="ac1-kd"></i><p class="ac1-dk"></p>`;
  w.querySelector('.ac1-dk').textContent = T('Başlamak için dokun');
  document.body.appendChild(w); ac();
  const zaman = [], sonra = (ms, f) => zaman.push(setTimeout(f, ms));
  let bitti = false;
  function kapat() {
    if (bitti) return; bitti = true; zaman.forEach(clearTimeout);
    removeEventListener('keydown', kapat, true);
    w.classList.add('ac'); setTimeout(() => { w.remove(); st.remove(); }, 560);
  }
  w.addEventListener('pointerup', () => { try { window.__lefSes && window.__lefSes.play('acilis.arma'); } catch (_) {} kapat(); });
  addEventListener('keydown', kapat, true);
  requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add('g')));
  if (reduce) { sonra(900, kapat); return; }
  sonra(350, () => w.classList.add('s'));
  sonra(1150, () => w.classList.add('k'));
  sonra(1950, kapat);   // perde 0,52 sn'de açılır: toplam ~2,5 sn
})();

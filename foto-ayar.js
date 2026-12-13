/* ============================================================
   FOTOĞRAF KONUMLANDIRMA: profil fotoğrafı ve banner için sürükle-kaydır ekranı
   - Fotoğrafı (ya da videoyu) parmakla yukarı-aşağı / sağa-sola kaydırırsın, üstünde 3x3 ızgara vardır.
   - Profil fotoğrafında yakınlaştırma çubuğu da vardır (iki parmakla da yakınlaşır).
   - window.__lefFotoAyar({ src, video, tur: 'avatar' | 'banner', x, y })
       -> Promise<null | { x, y, zoom, kes: { sx, sy, sw, sh }, w, h }>
     x / y: yüzde (0-100) — banner için object-position olarak saklanır.
     kes: kaynak görüntüde kırpılacak alan (profil fotoğrafı için).
   ============================================================ */
const css = document.createElement('style');
css.textContent = `
.fa{ position:fixed; inset:0; z-index:120; display:flex; flex-direction:column; background:rgba(4,6,14,.94); color:var(--yazi-1); -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px);
  padding:calc(14px + env(safe-area-inset-top,0px)) 16px calc(16px + env(safe-area-inset-bottom,0px)); animation:faIn .22s ease both; touch-action:none; -webkit-user-select:none; user-select:none; }
@keyframes faIn{ from{ opacity:0 } }
.fa-ust,.fa-ipucu,.fa-alt{ position:relative; z-index:2; }
.fa-ust{ display:flex; align-items:center; justify-content:space-between; gap:10px; min-height:40px; }
.fa-ust h3{ margin:0; font-size:16px; font-weight:700; }
.fa-ust button{ min-width:72px; height:36px; padding:0 14px; border-radius:999px; border:1px solid color-mix(in srgb,var(--fildisi-1) 22%,transparent); background:color-mix(in srgb,var(--fildisi-1) 8%,transparent); color:var(--yazi-1); font:inherit; font-size:14px; cursor:pointer; }
.fa-ust .kay{ border:0; background:#2f7bff; font-weight:700; }
.fa-ipucu{ margin:6px 0 0; text-align:center; font-size:12.5px; color:color-mix(in srgb,var(--fildisi-1) 60%,transparent); }
.fa-alan{ flex:1; min-height:0; display:grid; place-items:center; }
.fa-cer{ position:relative; overflow:hidden; background:var(--gece-0); cursor:grab; touch-action:none; box-shadow:0 0 0 1px color-mix(in srgb,var(--fildisi-1) 25%,transparent),0 0 0 9999px rgba(4,6,14,.55); }
.fa-cer.tut{ cursor:grabbing; }
.fa-cer.avatar{ border-radius:50%; }
.fa-cer img,.fa-cer video{ position:absolute; left:0; top:0; max-width:none; transform-origin:0 0; pointer-events:none; will-change:transform; }
.fa-iz{ position:absolute; inset:0; pointer-events:none; opacity:.55; transition:opacity .2s;
  background:linear-gradient(90deg,transparent calc(33.333% - .5px),color-mix(in srgb,var(--fildisi-1) 75%,transparent) calc(33.333% - .5px),color-mix(in srgb,var(--fildisi-1) 75%,transparent) calc(33.333% + .5px),transparent calc(33.333% + .5px),transparent calc(66.666% - .5px),color-mix(in srgb,var(--fildisi-1) 75%,transparent) calc(66.666% - .5px),color-mix(in srgb,var(--fildisi-1) 75%,transparent) calc(66.666% + .5px),transparent calc(66.666% + .5px)),
    linear-gradient(180deg,transparent calc(33.333% - .5px),color-mix(in srgb,var(--fildisi-1) 75%,transparent) calc(33.333% - .5px),color-mix(in srgb,var(--fildisi-1) 75%,transparent) calc(33.333% + .5px),transparent calc(33.333% + .5px),transparent calc(66.666% - .5px),color-mix(in srgb,var(--fildisi-1) 75%,transparent) calc(66.666% - .5px),color-mix(in srgb,var(--fildisi-1) 75%,transparent) calc(66.666% + .5px),transparent calc(66.666% + .5px));
  box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--fildisi-1) 60%,transparent); }
.fa-cer.tut .fa-iz{ opacity:1; }
.fa-cer.avatar .fa-iz{ border-radius:50%; }
.fa-alt{ display:flex; flex-direction:column; align-items:center; gap:12px; }
.fa-zm{ display:flex; align-items:center; gap:10px; width:min(100%,360px); }
.fa-zm svg{ flex:none; width:18px; height:18px; fill:none; stroke:color-mix(in srgb,var(--fildisi-1) 70%,transparent); stroke-width:1.6; stroke-linecap:round; }
.fa-zm input{ flex:1; accent-color:#2f7bff; height:28px; }
.fa-dg{ display:flex; gap:8px; }
.fa-dg button{ height:34px; padding:0 14px; border-radius:999px; border:1px solid color-mix(in srgb,var(--fildisi-1) 20%,transparent); background:color-mix(in srgb,var(--fildisi-1) 6%,transparent); color:var(--yazi-1); font:inherit; font-size:13px; cursor:pointer; }
.fa-dg button[aria-pressed="true"]{ background:rgba(47,123,255,.25); border-color:#2f7bff; }
`;
document.head.appendChild(css);

const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const ORAN = { avatar: 1, banner: 2.2 };

function ac(o) {
  return new Promise(res => {
    const tur = o.tur === 'avatar' ? 'avatar' : 'banner', oran = ORAN[tur];
    const el = document.createElement('div'); el.className = 'fa'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', tur === 'avatar' ? 'Profil fotoğrafını ayarla' : 'Banner konumunu ayarla');
    el.innerHTML = `<div class="fa-ust"><button type="button" class="ip">İptal</button><h3>${tur === 'avatar' ? 'Fotoğrafı ayarla' : 'Banner konumu'}</h3><button type="button" class="kay">Kaydet</button></div>
      <p class="fa-ipucu">Fotoğrafı parmağınla kaydır${tur === 'avatar' ? ', yakınlaştırmak için çubuğu kullan' : ''}</p>
      <div class="fa-alan"><div class="fa-cer ${tur}"><div class="fa-iz"></div></div></div>
      <div class="fa-alt">${tur === 'avatar' ? `<label class="fa-zm"><svg viewBox="0 0 20 20"><circle cx="9" cy="9" r="5.5"/><path d="M13 13l4 4M6.5 9h5"/></svg><input type="range" min="1" max="3" step=".01" value="1" aria-label="Yakınlaştır"><svg viewBox="0 0 20 20"><circle cx="9" cy="9" r="5.5"/><path d="M13 13l4 4M6.5 9h5M9 6.5v5"/></svg></label>` : ''}
        <div class="fa-dg"><button type="button" class="iz" aria-pressed="true">Izgara</button><button type="button" class="or">Ortala</button></div></div>`;
    const cer = el.querySelector('.fa-cer'), iz = el.querySelector('.fa-iz'), zm = el.querySelector('.fa-zm input');
    const m = document.createElement(o.video ? 'video' : 'img');
    if (o.video) { m.muted = true; m.loop = true; m.playsInline = true; m.autoplay = true; m.crossOrigin = 'anonymous'; }
    cer.insertBefore(m, iz);
    document.body.appendChild(el);
    let W0 = 0, H0 = 0, F = { w: 0, h: 0 }, zoom = 1, ox = 0, oy = 0, hazir = false;
    const olc = () => {   // çerçeve boyu: ekrana sığan en büyük
      const alan = el.querySelector('.fa-alan').getBoundingClientRect();
      let w = Math.min(alan.width, tur === 'avatar' ? 340 : 720), h = w / oran;
      if (h > alan.height - 10) { h = alan.height - 10; w = h * oran; }
      F = { w: Math.round(w), h: Math.round(h) }; cer.style.width = F.w + 'px'; cer.style.height = F.h + 'px';
    };
    const olcek = () => Math.max(F.w / W0, F.h / H0) * zoom;
    const sinirla = () => { const s = olcek(); ox = cl(ox, F.w - W0 * s, 0); oy = cl(oy, F.h - H0 * s, 0); };
    const ciz = () => { sinirla(); const s = olcek(); m.style.width = W0 + 'px'; m.style.height = H0 + 'px'; m.style.transform = `translate(${ox}px,${oy}px) scale(${s})`; };
    const yuzde = () => { const s = olcek(), ax = F.w - W0 * s, ay = F.h - H0 * s; return { x: ax < -.5 ? Math.round(ox / ax * 1000) / 10 : 50, y: ay < -.5 ? Math.round(oy / ay * 1000) / 10 : 50 }; };
    const yuzdeKoy = (x, y) => { const s = olcek(), ax = F.w - W0 * s, ay = F.h - H0 * s; ox = ax * (x / 100); oy = ay * (y / 100); };
    const basla = () => {
      W0 = o.video ? m.videoWidth : m.naturalWidth; H0 = o.video ? m.videoHeight : m.naturalHeight;
      if (!W0 || !H0) return;
      hazir = true; olc(); yuzdeKoy(o.x == null ? 50 : o.x, o.y == null ? 50 : o.y); ciz();
    };
    m.addEventListener(o.video ? 'loadedmetadata' : 'load', basla);
    m.addEventListener('error', () => kapat(null));
    m.src = o.src;
    const boyut = () => { if (!hazir) return; const p = yuzde(); olc(); yuzdeKoy(p.x, p.y); ciz(); };
    addEventListener('resize', boyut);

    // sürükleme + iki parmakla yakınlaştırma
    const P = new Map(); let son = null, ilkMesafe = 0, ilkZoom = 1;
    cer.addEventListener('pointerdown', e => { cer.setPointerCapture(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY }); cer.classList.add('tut');
      if (P.size === 2) { const [a, b] = [...P.values()]; ilkMesafe = Math.hypot(a.x - b.x, a.y - b.y); ilkZoom = zoom; } son = { x: e.clientX, y: e.clientY }; });
    cer.addEventListener('pointermove', e => {
      if (!P.has(e.pointerId) || !hazir) return;
      P.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (P.size === 2 && tur === 'avatar') {
        const [a, b] = [...P.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (ilkMesafe > 0) zoomYap(cl(ilkZoom * d / ilkMesafe, 1, 3));
        return;
      }
      if (P.size !== 1 || !son) return;
      ox += e.clientX - son.x; oy += e.clientY - son.y; son = { x: e.clientX, y: e.clientY }; ciz();
    });
    const birak = e => { P.delete(e.pointerId); son = P.size ? { ...[...P.values()][0] } : null; if (!P.size) cer.classList.remove('tut'); };
    cer.addEventListener('pointerup', birak); cer.addEventListener('pointercancel', birak);
    function zoomYap(z) {   // merkeze göre yakınlaştır
      const s0 = olcek(), cx = (F.w / 2 - ox) / s0, cy = (F.h / 2 - oy) / s0;
      zoom = z; const s = olcek(); ox = F.w / 2 - cx * s; oy = F.h / 2 - cy * s; ciz(); if (zm) zm.value = z;
    }
    if (zm) zm.addEventListener('input', () => zoomYap(Number(zm.value)));
    el.querySelector('.iz').addEventListener('click', e => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', on); iz.hidden = !on; });
    el.querySelector('.or').addEventListener('click', () => { if (!hazir) return; yuzdeKoy(50, 50); ciz(); });
    el.querySelector('.ip').addEventListener('click', () => kapat(null));
    el.querySelector('.kay').addEventListener('click', () => {
      if (!hazir) return kapat(null);
      const s = olcek(), p = yuzde();
      kapat({ x: p.x, y: p.y, zoom, w: W0, h: H0, kes: { sx: -ox / s, sy: -oy / s, sw: F.w / s, sh: F.h / s } });
    });
    const tus = e => { if (e.key === 'Escape') kapat(null); };
    addEventListener('keydown', tus);
    let bitti = false;
    function kapat(v) { if (bitti) return; bitti = true; removeEventListener('resize', boyut); removeEventListener('keydown', tus); try { if (o.video) m.pause(); } catch (_) {} el.remove(); res(v); }
  });
}
window.__lefFotoAyar = ac;

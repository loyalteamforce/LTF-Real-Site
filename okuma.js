/* ============================================================
   HIZLI OKUMA: uzun metin paneli (gazete, not, kart hikâyesi)
   oku({ baslik, metin }) — "— ad" ile başlayan satırlar sağa yaslanır (imza).
   Esc / kapat düğmesi / boşluğa dokunma kapatır. Odak geri döner.
   ============================================================ */
const T = s => (window.__lefT ? window.__lefT(s) : s);
const ses = a => { try { window.__lefSes && window.__lefSes.play(a); } catch (_) {} };

const css = document.createElement('style');
css.textContent = `
.ok-w{ position:fixed; inset:0; z-index:96; background:rgba(5,7,15,.9); display:flex; flex-direction:column; animation:okA 180ms ease-out both; }
@keyframes okA{ from{ opacity:0; } }
html.ltf-azalt .ok-w{ animation:none; }
.ok-ust{ display:flex; align-items:center; gap:10px; padding:calc(12px + env(safe-area-inset-top)) 16px 10px; }
.ok-ust svg{ width:20px; height:20px; flex:none; stroke:#C9A43A; fill:none; stroke-width:1.6; stroke-linecap:round; stroke-linejoin:round; }
.ok-ust b{ flex:1; min-width:0; font:600 14px/1.2 var(--sans,inherit); color:var(--yazi-1,#fff); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.ok-x{ flex:none; width:44px; height:44px; display:grid; place-items:center; border:0; background:none; color:var(--yazi-1,#fff); cursor:pointer; }
.ok-x svg{ width:22px; height:22px; stroke:currentColor; stroke-width:1.6; fill:none; }
.ok-g{ flex:1; overflow-y:auto; overscroll-behavior:contain; padding:4px 20px calc(28px + env(safe-area-inset-bottom)); scrollbar-width:thin; scrollbar-color:rgba(255,255,255,.35) transparent; }
.ok-m{ max-width:560px; margin:0 auto; font-size:15.5px; line-height:1.62; color:#E8E9EE; }
.ok-m h3{ margin:4px 0 14px; font:700 19px/1.3 var(--serif,inherit); color:#fff; }
.ok-m p{ margin:0; }
.ok-m p.imza{ text-align:right; color:var(--yazi-2,#B9C0D4); }
.ok-m p.bas{ margin-top:10px; font-weight:700; color:#fff; }
`;
document.head.appendChild(css);

const BELGE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l3 3v15H6z"/><path d="M9 9h6M9 13h6M9 17h4"/></svg>';
const KAPAT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>';

export function oku({ baslik = '', metin = '' } = {}) {
  const w = document.createElement('div'); w.className = 'ok-w'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', baslik || T('Hızlı okuma'));
  w.innerHTML = `<div class="ok-ust">${BELGE}<b>${T('Hızlı okuma')}</b><button type="button" class="ok-x" aria-label="${T('Kapat')}">${KAPAT}</button></div><div class="ok-g" tabindex="0"><div class="ok-m"><h3></h3></div></div>`;
  w.querySelector('h3').textContent = baslik;
  const m = w.querySelector('.ok-m');
  String(metin).split('\n').forEach((s, i, a) => {
    const p = document.createElement('p'); p.textContent = s;
    if (/^\s*[—–-]\s/.test(s)) p.className = 'imza';
    else if (/:\s*$/.test(s) && i < a.length - 1) p.className = 'bas';
    m.appendChild(p);
  });
  const once = document.activeElement;
  const kapat = () => { removeEventListener('keydown', tus, true); w.remove(); ses('kapat'); if (once && once.focus) once.focus({ preventScroll: true }); };
  const tus = e => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); kapat(); } };
  addEventListener('keydown', tus, true);
  w.querySelector('.ok-x').addEventListener('click', kapat);
  w.addEventListener('click', e => { if (e.target === w || e.target.classList.contains('ok-g')) kapat(); });
  document.body.appendChild(w); ses('ac');
  w.querySelector('.ok-g').focus({ preventScroll: true });
  return { kapat };
}
window.__lefOku = { oku };

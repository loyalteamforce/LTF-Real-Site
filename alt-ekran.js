/* ============================================================
   ALT EKRAN ŞABLONU — her yeni ekran aynı kabuğu kullanır:
   sol üst geri oku + başlık, sağ üst puan çubuğu + kapat, altında kayan gövde.
   ac({ baslik, icerik: Node|string, kapaninca }) -> { govde, kapat }
   Esc ve geri oku kapatır. Açılış 220 ms, kapanış 160 ms; azaltılmış harekette animasyon yok.
   ============================================================ */
import { ikon } from './ikonlar.js';
const T = s => (window.__lefT ? window.__lefT(s) : s);
const ses = a => { try { window.__lefSes && window.__lefSes.play(a); } catch (_) {} };
const fmt = n => Number(n || 0).toLocaleString(window.__lefDil === 'en' ? 'en-US' : 'tr-TR');

const css = document.createElement('style');
css.textContent = `
.ae{ position:fixed; inset:0; z-index:70; display:flex; flex-direction:column; background:var(--gece-0,#0A0F22); color:var(--yazi-1);
  animation:aeGir 220ms cubic-bezier(.2,.8,.2,1) both; }
.ae:focus{ outline:none; }
.ae.cik{ animation:aeCik 160ms ease-in both; }
@keyframes aeGir{ from{ opacity:0; transform:translateX(24px); } to{ opacity:1; transform:none; } }
@keyframes aeCik{ to{ opacity:0; transform:translateX(16px); } }
html.ltf-azalt .ae, html.ltf-azalt .ae.cik{ animation:none; }
.ae-ust{ display:flex; align-items:center; gap:10px; padding:calc(12px + env(safe-area-inset-top)) 12px 12px; border-bottom:1px solid var(--cizgi-koyu,rgba(255,255,255,.08)); }
.ae-ust h2{ flex:1; min-width:0; margin:0; font:700 20px/1.2 var(--serif); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.ae-b{ flex:none; width:44px; height:44px; display:grid; place-items:center; border-radius:50%; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); background:none; color:var(--yazi-1); cursor:pointer; transition:transform 100ms ease-out, border-color .2s; }
.ae-b:active{ transform:scale(.96); } .ae-b:hover{ border-color:var(--altin-2); }
.ae-b svg, .ae-para svg{ width:20px; height:20px; fill:none; stroke:currentColor; stroke-width:1.7; stroke-linecap:round; stroke-linejoin:round; }
.ae-para{ display:flex; align-items:center; gap:6px; height:34px; padding:0 12px; border-radius:999px; border:1px solid var(--cizgi-koyu,rgba(255,255,255,.1)); font-weight:700; font-size:13px; font-variant-numeric:tabular-nums; }
.ae-para svg{ width:16px; height:16px; color:var(--altin-1,#C9A43A); }
.ae-govde{ flex:1; overflow-y:auto; overscroll-behavior:contain; padding:16px 16px calc(24px + env(safe-area-inset-bottom)); }
.ae-govde > *{ max-width:720px; margin-left:auto; margin-right:auto; }
@media (max-width:360px){ .ae-para{ display:none; } }`;
document.head.appendChild(css);

const acik = [];
addEventListener('keydown', e => { if (e.key === 'Escape' && acik.length && !document.querySelector('body > .kc-zoom, body > .kc-lu, body > .kc-col')) { e.stopPropagation(); acik[acik.length - 1](); } }, true);

export function ac({ baslik = '', icerik = '', kapaninca } = {}) {
  const el = document.createElement('section');
  el.className = 'ae'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', T(baslik));
  const bal = window.__lefWallet ? window.__lefWallet.balance : null;
  el.innerHTML = `<header class="ae-ust"><button type="button" class="ae-b ae-geri" aria-label="${T('Geri')}">${ikon('geri')}</button><h2></h2>` +
    (bal != null ? `<span class="ae-para">${ikon('para')}<b>${fmt(bal)}</b></span>` : '') +
    `<button type="button" class="ae-b ae-kapat" aria-label="${T('Kapat')}">${ikon('kapat')}</button></header><div class="ae-govde"></div>`;
  el.querySelector('h2').textContent = T(baslik);
  const govde = el.querySelector('.ae-govde');
  if (typeof icerik === 'string') govde.innerHTML = icerik; else if (icerik) govde.appendChild(icerik);
  const once = document.activeElement;
  let bitti = false;
  function kapat() {
    if (bitti) return; bitti = true; ses('kapat');
    const i = acik.indexOf(kapat); if (i > -1) acik.splice(i, 1);
    const son = () => { try { kapaninca && kapaninca(govde); } catch (_) {} el.remove(); if (once && once.focus) once.focus(); };
    if (document.documentElement.classList.contains('ltf-azalt')) son();
    else { el.classList.add('cik'); setTimeout(son, 160); }
  }
  el.querySelector('.ae-geri').addEventListener('click', kapat);
  el.querySelector('.ae-kapat').addEventListener('click', kapat);
  document.body.appendChild(el); acik.push(kapat); ses('ac');
  el.tabIndex = -1; el.focus({ preventScroll: true });   // odak pencerede; klavyeyle Tab ilk düğmeye gider
  return { govde, kapat };
}
window.__lefEkran = { ac };

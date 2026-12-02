/* ============================================================
   AÇILIŞ EKRANI 2: KIZIL GÖZ (gönderilen görsel: acilis/kizil-goz.webp)
   - Görsel tam ekran gösterilir (telefonda ortadaki göz ve siluet görünecek şekilde kırpılır),
     yavaşça belirir ve sonunda solarak siteye geçer.
   - acilis.js oturumun açılış ekranını seçerken bunu yükler (tren ya da göz). ~3,8 sn; dokununca geçilir.
   ============================================================ */
const SURE = 3800;
const w = document.createElement('div');
w.setAttribute('role', 'presentation'); w.setAttribute('aria-hidden', 'true');
w.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000;transition:opacity .6s ease;cursor:pointer;overflow:hidden';
const im = document.createElement('img');
im.src = new URL('./acilis/kizil-goz.webp', import.meta.url).href; im.alt = ''; im.decoding = 'async';
im.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 50%;opacity:0;transition:opacity .8s ease';
const atla = document.createElement('div'); atla.textContent = 'Geçmek için dokun';
atla.style.cssText = 'position:absolute;left:0;right:0;bottom:calc(28px + env(safe-area-inset-bottom,0px));text-align:center;font:500 12px system-ui,sans-serif;letter-spacing:.2em;color:rgba(255,255,255,.55);opacity:0;transition:opacity .6s 1.2s;text-shadow:0 1px 4px #000';
w.append(im, atla); document.body.appendChild(w);
const goster = () => { im.style.opacity = '1'; atla.style.opacity = '1'; };
if (im.complete) requestAnimationFrame(goster); else { im.onload = goster; im.onerror = () => kapat(); }

let bitti = false;
function kapat() {
  if (bitti) return; bitti = true; w.style.opacity = '0';
  setTimeout(() => w.remove(), 620);
}
setTimeout(kapat, SURE);
w.addEventListener('click', kapat); addEventListener('keydown', kapat, { once: true });
try { if (window.__lefSes) window.__lefSes.play('yildiz5', .3); } catch (_) {}

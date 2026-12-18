/* ============================================================
   ROZET: profil adının yanındaki rozet simgesi (eski magaza.js'ten ayrıldı)
   window.__lefRozet = { ROZET, preview(k), restore(), saved(id, k) } — dolap.js ve dukkan.js kullanır.
   ============================================================ */
import { supabase } from './config-temel.js';

(function () {
  if (window.__lefRozet) return;
  var css = document.createElement('style');
  css.textContent = '.mg-tick{display:inline-block;width:.9em;height:.9em;margin-left:.3em;vertical-align:-.1em}.mg-tick svg{display:block;width:100%;height:100%}';
  document.head.appendChild(css);
  var ROZET = {
    'gri-tik': { n: 'Gri Tik', svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.00 0.80 L14.48 2.73 L17.60 2.30 L18.79 5.21 L21.70 6.40 L21.27 9.52 L23.20 12.00 L21.27 14.48 L21.70 17.60 L18.79 18.79 L17.60 21.70 L14.48 21.27 L12.00 23.20 L9.52 21.27 L6.40 21.70 L5.21 18.79 L2.30 17.60 L2.73 14.48 L0.80 12.00 L2.73 9.52 L2.30 6.40 L5.21 5.21 L6.40 2.30 L9.52 2.73Z" fill="#b9bdc4"/><g clip-path="none"><path d="M12 0.8 V23.2 A11.2 11.2 0 0 0 12 0.8Z" fill="#000" opacity=".14"/></g><circle cx="12" cy="12" r="7.6" fill="none" stroke="#fff" stroke-width=".8" opacity=".6"/><path d="m7.6 12.4 3 3 5.9-6.3" fill="none" stroke="#1d2026" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
    'altin-tik': { n: 'Altın Tik', svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.00 0.80 L14.48 2.73 L17.60 2.30 L18.79 5.21 L21.70 6.40 L21.27 9.52 L23.20 12.00 L21.27 14.48 L21.70 17.60 L18.79 18.79 L17.60 21.70 L14.48 21.27 L12.00 23.20 L9.52 21.27 L6.40 21.70 L5.21 18.79 L2.30 17.60 L2.73 14.48 L0.80 12.00 L2.73 9.52 L2.30 6.40 L5.21 5.21 L6.40 2.30 L9.52 2.73Z" fill="#d8b04a"/><g clip-path="none"><path d="M12 0.8 V23.2 A11.2 11.2 0 0 0 12 0.8Z" fill="#000" opacity=".14"/></g><circle cx="12" cy="12" r="7.6" fill="none" stroke="#fff3c4" stroke-width=".8" opacity=".6"/><path d="m7.6 12.4 3 3 5.9-6.3" fill="none" stroke="#2a1d05" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
    'tac': { n: 'Taç', svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.2 17.6 2 7.2l5.4 3.9L12 3.6l4.6 7.5L22 7.2l-1.2 10.4Z" fill="#d8b04a"/><path d="M12 3.6l4.6 7.5L22 7.2l-1.2 10.4H12Z" fill="#000" opacity=".13"/><rect x="3.2" y="18.6" width="17.6" height="2.4" rx=".6" fill="#b8902f"/><path d="M12 11.2 13.6 13.2 12 15.2 10.4 13.2Z" fill="#fff3c4"/></svg>' },
    'yildiz': { n: 'Yıldız', svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5 C12.9 8 16 11.1 22.5 12 C16 12.9 12.9 16 12 22.5 C11.1 16 8 12.9 1.5 12 C8 11.1 11.1 8 12 1.5Z" fill="#e9c55a"/><path d="M12 1.5 C12.9 8 16 11.1 22.5 12 L12 12Z M12 22.5 C11.1 16 8 12.9 1.5 12 L12 12Z" fill="#000" opacity=".14"/><path d="M19.5 3.2 20.1 4.9 21.8 5.5 20.1 6.1 19.5 7.8 18.9 6.1 17.2 5.5 18.9 4.9Z" fill="#f6e3a1"/></svg>' },
    'alev': { n: 'Alev', svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22.5c-4.3 0-7.3-2.9-7.3-6.9 0-3.3 2-5.3 3.3-7.2.5 1.6 1.3 2.7 2.5 3.3.2-3.5 1.8-6.6 4.6-9.2-.1 3.4 1.3 5.3 2.8 7.2 1.2 1.6 2 3.4 2 5.6 0 4.2-3.3 7.2-7.9 7.2Z" fill="#e0662a"/><path d="M12 22.5c-4.3 0-7.3-2.9-7.3-6.9 0-3.3 2-5.3 3.3-7.2.5 1.6 1.3 2.7 2.5 3.3L12 22.5Z" fill="#000" opacity=".12"/><path d="M12 21c-2.2 0-3.7-1.5-3.7-3.5 0-1.9 1.3-3 2.2-4.3.3.9.8 1.6 1.6 1.9.2-1.7 1-3.1 2.1-4.1.1 1.7.8 2.8 1.6 3.8.6.8.9 1.6.9 2.7 0 2-1.6 3.5-4.7 3.5Z" fill="#f4b74a"/></svg>' }
  };
  /* ---------- Rozet: profil adının yanında ---------- */
  var rozetCache = {}, preview = undefined;
  async function rozetOf(id) {
    if (Object.prototype.hasOwnProperty.call(rozetCache, id)) return rozetCache[id];
    try { var r = await supabase.from('profiles').select('rozet').eq('id', id).maybeSingle(); rozetCache[id] = !r.error && r.data ? r.data.rozet || null : null; }
    catch (e) { rozetCache[id] = null; }
    return rozetCache[id];
  }
  function rozetSil() { var n = document.getElementById('pfNick'); if (n && n.parentNode) n.parentNode.querySelectorAll('.mg-tick').forEach(function (x) { x.remove(); }); }
  window.addEventListener('lef-profile-temizle', rozetSil);
  async function paintRozet() {
    var P = window.__lefProfile, n = document.getElementById('pfNick'); if (!P || !n) return;
    if (!Object.prototype.hasOwnProperty.call(rozetCache, P.id)) rozetSil();
    var k = preview !== undefined && P.mine ? preview : await rozetOf(P.id);
    if (window.__lefProfile !== P) return;
    n.parentNode.querySelectorAll('.mg-tick').forEach(function (x) { x.remove(); });
    if (k && ROZET[k]) { var s = document.createElement('span'); s.className = 'mg-tick'; s.title = ROZET[k].n; s.innerHTML = ROZET[k].svg; n.after(s); }
  }
  window.addEventListener('lef-profile', paintRozet); paintRozet();
  // Profil sekmesine dönünce kendi rozetini sunucudan tazele (yenilemeden görünsün)
  window.addEventListener('hashchange', function () { var P = window.__lefProfile; if (P && P.mine && location.hash.slice(1) === 'profil') { delete rozetCache[P.id]; paintRozet(); } });
  window.__lefRozet = {
    ROZET: ROZET,
    preview: function (k) { preview = k || null; paintRozet(); },
    restore: function () { preview = undefined; paintRozet(); },
    saved: function (id, k) { rozetCache[id] = k || null; preview = undefined; paintRozet(); }
  };
})();

/* ============================================================
   PROFİL İSTATİSTİKLERİ: isim bloğunun altında puan · sıra · kart · arkadaş şeridi
   - Veri: profil_ozet(p uuid) RPC (sadece sayılar; kimin arkadaşı olduğu dönmez).
   - Kartlar → kart koleksiyonu, Sıra → liderlik tablosu, Arkadaş → arkadaşlar paneli açılır (kendi profilinde).
   - config.js bu dosyayı kendisi yükler.
   ============================================================ */
import { supabase } from './config.js';

(function () {
  const head = document.querySelector('#v-profil .pf-head');
  if (!head || window.__lefPfStat) return;
  window.__lefPfStat = 1;
  const T = s => (window.__lefT ? window.__lefT(s) : s);
  const fmt = n => Number(n || 0).toLocaleString('tr-TR');

  const css = document.createElement('style');
  css.textContent =
    '#v-profil.pf-loading .ps{display:none}.ps{display:grid;grid-template-columns:repeat(4,1fr);margin:14px 14px 0;padding:12px 4px;border-radius:16px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);position:relative;z-index:1}' +
    '.ps button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:2px 0;border:0;background:none;color:#fff;font:inherit;cursor:pointer;min-width:0}' +
    '.ps button + button{border-left:1px solid rgba(255,255,255,.08)}' +
    '.ps b{font-size:18px;font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:-.01em}' +
    '.ps small{font-size:11.5px;color:#9ca3af}' +
    '.ps .gd b{color:#C9A43A}' +
    '.ps button:focus-visible{outline:2px solid #fff;outline-offset:2px;border-radius:10px}' +
    '.ps.yuk b{color:transparent;background:rgba(255,255,255,.08);border-radius:6px;min-width:34px}';
  document.head.appendChild(css);

  const el = document.createElement('div'); el.className = 'ps yuk'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', T('Profil istatistikleri'));
  const K = [['puan', 'Puan'], ['sira', 'Sıra'], ['kart', 'Kart'], ['arkadas', 'Arkadaş']];
  el.innerHTML = K.map(k => `<button type="button" data-k="${k[0]}"${k[0] === 'sira' ? ' class="gd"' : ''}><b>0</b><small>${T(k[1])}</small></button>`).join('');
  head.after(el);

  el.addEventListener('click', e => {
    const b = e.target.closest('[data-k]'); if (!b) return;
    const k = b.dataset.k, P = window.__lefProfile || {};
    try {
      if (k === 'sira' && window.__lefLeaderboard) window.__lefLeaderboard.open();
      else if (k === 'kart') { const kb = [...document.querySelectorAll('#v-profil button')].find(x => /^\s*Kartlar\s*$/.test(x.textContent)); if (kb) kb.click(); }
      else if (k === 'arkadas' && P.mine) { const fb = [...document.querySelectorAll('#v-profil button')].find(x => /Arkadaşlar/.test(x.textContent)); if (fb) fb.click(); }
      else if (k === 'puan' && P.mine && window.__lefWalletOpen) window.__lefWalletOpen();
    } catch (_) {}
  });

  let tok = 0;
  async function yukle() {
    const P = window.__lefProfile; if (!P || !P.id) return;
    const my = ++tok; el.classList.add('yuk');
    try {
      const { data, error } = await supabase.rpc('profil_ozet', { p: P.id });
      if (my !== tok) return;
      if (error || !data) { el.hidden = true; return; }
      el.hidden = false;
      K.forEach(([k]) => { const b = el.querySelector(`[data-k="${k}"] b`); b.textContent = k === 'sira' ? '#' + fmt(data[k]) : fmt(data[k]); });
      el.classList.remove('yuk');
    } catch (_) { if (my === tok) el.hidden = true; }
  }
  window.addEventListener('lef-profile', yukle);
  window.addEventListener('lef-wallet', yukle);
  yukle();
})();

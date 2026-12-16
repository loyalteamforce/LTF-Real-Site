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
    '#v-profil.pf-loading .ps{display:none}.ps{display:grid;grid-template-columns:repeat(4,1fr);margin:14px 14px 0;padding:12px 4px;border-radius:16px;background:color-mix(in srgb,var(--fildisi-1) 4%,transparent);border:1px solid color-mix(in srgb,var(--fildisi-1) 8%,transparent);position:relative;z-index:1}' +
    '.ps button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:2px 0;border:0;background:none;color:var(--yazi-1);font:inherit;cursor:pointer;min-width:0}' +
    '.ps button + button{border-left:1px solid color-mix(in srgb,var(--fildisi-1) 8%,transparent)}' +
    '.ps b{font-size:18px;font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:-.01em}' +
    '.ps small{font-size:11.5px;color:var(--yazi-2)}' +
    '.ps .gd b{color:var(--altin-2)}' +
    '.ps button:focus-visible{outline:2px solid var(--fildisi-1);outline-offset:2px;border-radius:10px}' +
    '.ps.yuk b{color:transparent;background:color-mix(in srgb,var(--fildisi-1) 8%,transparent);border-radius:6px;min-width:34px}' +
    '#v-profil.pf-loading .ba{display:none}.ba{margin:14px 14px 0;padding:14px;border-radius:16px;background:color-mix(in srgb,var(--fildisi-1) 4%,transparent);border:1px solid color-mix(in srgb,var(--fildisi-1) 8%,transparent)}' +
    '.ba-h{display:flex;align-items:center;justify-content:space-between;width:100%;padding:0;border:0;background:none;color:var(--yazi-1);font:inherit;cursor:pointer}' +
    '.ba-h span{font-size:14px;font-weight:600;color:var(--yazi-2)}.ba-h em{font-style:normal;font-size:12.5px;color:var(--altin-2);font-weight:600}' +
    '.ba-h i{display:inline-block;margin-left:8px;width:8px;height:8px;border-right:2px solid var(--yazi-2);border-bottom:2px solid var(--yazi-2);transform:rotate(45deg) translateY(-2px);transition:transform .2s}' +
    '.ba-h i{transform:rotate(-45deg)}.ba-h em{display:inline-flex;align-items:center;gap:6px}.ba-h u{width:7px;height:7px;border-radius:50%;background:var(--altin-1,#C9A43A);text-decoration:none}' +
    '.ba-l{display:none;flex-direction:column;gap:8px;margin-top:12px}.ba.ac .ba-l{display:flex}' +
    '.ba-it{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;background:var(--gece-2);border:1px solid var(--gece-3)}' +
    '.ba-it.ok{border-color:color-mix(in srgb,var(--altin-2) 40%,transparent);background:color-mix(in srgb,var(--altin-2) 7%,transparent)}' +
    '.ba-ic{flex:none;width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:var(--gece-2);color:var(--murekkep-1)}' +
    '.ba-it.ok .ba-ic{background:var(--altin-2);color:var(--murekkep-1)}' +
    '.ba-ic svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
    '.ba-tx{flex:1;min-width:0}.ba-tx b{display:block;font-size:14px;font-weight:600}.ba-tx small{display:block;font-size:12px;color:var(--yazi-2)}' +
    '.ba-pb{display:block;height:3px;border-radius:3px;background:color-mix(in srgb,var(--fildisi-1) 8%,transparent);margin-top:6px;overflow:hidden}.ba-pb i{display:block;height:100%;background:var(--altin-2)}' +
    '.ba-n{flex:none;font-size:12px;color:var(--yazi-2);font-variant-numeric:tabular-nums}.ba-it.ok .ba-n{color:var(--altin-2)}';
  document.head.appendChild(css);

  const el = document.createElement('div'); el.className = 'ps yuk'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', T('Profil istatistikleri'));
  const K = [['puan', 'Puan'], ['sira', 'Sıra'], ['kart', 'Kart'], ['arkadas', 'Arkadaş']];
  el.innerHTML = K.map(k => `<button type="button" data-k="${k[0]}"${k[0] === 'sira' ? ' class="gd"' : ''}><b>0</b><small>${T(k[1])}</small></button>`).join('');
  head.after(el);

  /* ---------- başarımlar (sadece kendi profilinde): basarim.js ekranını açar ---------- */
  const ba = document.createElement('section'); ba.className = 'ba'; ba.hidden = true;
  el.after(ba);
  let son = null;
  function basarim() {
    const P = window.__lefProfile || {};
    if (!P.mine) { ba.hidden = true; return; }
    const o = window.__lefBasOzet;
    ba.innerHTML = `<button type="button" class="ba-h"><span>${T('Başarımlar')}</span><em>${o ? fmt(o.tamam) + '/' + fmt(o.toplam) : ''}${o && o.hazir ? '<u aria-hidden="true"></u>' : ''}<i></i></em></button>`;
    ba.hidden = false;
  }
  ba.addEventListener('click', e => { if (e.target.closest('.ba-h') && window.__lefBasarim) window.__lefBasarim.open(); });
  window.addEventListener('lef-basarim', basarim);
  window.addEventListener('lef-profile', basarim);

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
      son = data; basarim();
    } catch (_) { if (my === tok) el.hidden = true; }
  }
  window.addEventListener('lef-profile', yukle);
  window.addEventListener('lef-wallet', yukle);
  yukle();

  /* ---------- profili paylaş: telefonda paylaşım sayfası, yoksa bağlantıyı kopyala ---------- */
  const pc = document.createElement('style');
  pc.textContent = '.pf-share{position:absolute;right:60px;top:76px;width:38px;height:38px;display:grid;place-items:center;padding:0;border-radius:50%;border:1px solid color-mix(in srgb,var(--fildisi-1) 14%,transparent);background:color-mix(in srgb,var(--fildisi-1) 6%,transparent);color:var(--yazi-2);cursor:pointer;transition:background .2s,color .2s}' +
    '.pf-share:hover{background:color-mix(in srgb,var(--fildisi-1) 14%,transparent);color:var(--yazi-1)}.pf-share.yalniz{right:14px}#v-profil.pf-loading .pf-share{display:none}' +
    '.pf-share svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}' +
    '.pf-share.ok{color:var(--altin-2);border-color:color-mix(in srgb,var(--altin-2) 50%,transparent)}.pf-head:has(.pf-share:not(.yalniz)) .pf-info{padding-right:98px}';
  document.head.appendChild(pc);
  const sb = document.createElement('button'); sb.type = 'button'; sb.className = 'pf-share';
  sb.setAttribute('aria-label', T('Profili paylaş'));
  const IKON = '<svg viewBox="0 0 18 18"><path d="M9 11.5V2.5M5.8 5.6 9 2.4l3.2 3.2"/><path d="M5.5 8H4.2A1.2 1.2 0 0 0 3 9.2v5.1a1.2 1.2 0 0 0 1.2 1.2h9.6a1.2 1.2 0 0 0 1.2-1.2V9.2A1.2 1.2 0 0 0 13.8 8h-1.3"/></svg>';
  const TIK = '<svg viewBox="0 0 18 18"><path d="m4 9.5 3 3 7-7.5"/></svg>';
  sb.innerHTML = IKON; head.appendChild(sb);
  const yerlestir = () => { const g = document.getElementById('pfGear'); sb.classList.toggle('yalniz', !g || g.hidden); };
  window.addEventListener('lef-profile', yerlestir); yerlestir();
  sb.addEventListener('click', async () => {
    const p = window.__lefProfile; if (!p || !p.id) return;
    const url = location.origin + location.pathname + '?u=' + encodeURIComponent(p.id);
    const ad = (document.getElementById('pfNick') || {}).textContent || 'LTF';
    try { window.__lefSes && window.__lefSes.play('tik'); } catch (_) {}
    if (navigator.share && matchMedia('(pointer:coarse)').matches) {
      try { await navigator.share({ title: ad + ' · Loyal Elite Force', url }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(url); } catch (_) {
      const t = document.createElement('textarea'); t.value = url; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } catch (_) {} t.remove();
    }
    sb.classList.add('ok'); sb.innerHTML = TIK; sb.setAttribute('aria-label', T('Bağlantı kopyalandı'));
    setTimeout(() => { sb.classList.remove('ok'); sb.innerHTML = IKON; sb.setAttribute('aria-label', T('Profili paylaş')); }, 1600);
  });

  /* ---------- paylaşılan bağlantıyla gelindiyse (?u=...) o profili aç ---------- */
  try {
    const q = new URLSearchParams(location.search), u = q.get('u');
    if (u && /^[0-9a-f-]{36}$/i.test(u)) {
      q.delete('u'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + '#profil');
      let n = 0;
      const dene = () => {
        // kendi profilim yüklenince (ilk lef-profile) paylaşılan profile geç
        if (window.__lefProfile || ++n > 40) { window.dispatchEvent(new CustomEvent('lef-open-profile', { detail: { id: u } })); return; }
        setTimeout(dene, 250);
      };
      dene();
    }
  } catch (_) {}
})();

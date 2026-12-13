/* ============================================================
   KEŞFET · ÜYE ARAMA (profildeki "Üye ara" buraya taşındı)
   - Keşfet'in en üstünde arama kutusu: ad veya kullanıcı adıyla üye arar.
   - Arama boşken Instagram'daki gibi "Son aramalar" (açtığın profiller ve aradığın kelimeler, tek tek silinebilir,
     "Tümünü temizle") ve altında "Yeni üyeler" listelenir. Son aramalar bu cihazda saklanır (localStorage: lefSonArama).
   - Bir üyeye dokununca profili açılır (app.html'deki 'lef-open-profile' olayı).
   - Keşfet'in oyun ekranı açıkken arama gizlenir, ana Keşfet ekranına dönünce geri gelir.
   - config.js bu dosyayı kendisi yükler.
   ============================================================ */
import { supabase } from './config.js';

(function () {
  const ex = document.getElementById('v-kesfet');
  if (!ex) return;
  const BASE = supabase.supabaseUrl + '/storage/v1/object/public/';
  const safe = u => (typeof u === 'string' && u.indexOf(BASE) === 0) ? u : null;

  const css = document.createElement('style');
  css.textContent =
    '.ka{position:sticky;top:env(safe-area-inset-top,0px);z-index:20;margin:4px -16px 14px;padding:10px 16px;background:var(--gece-1)}' +
    '.ka .mg-search{margin:0}' +
    '.ka-h{margin:16px 2px 8px;font-size:13px;font-weight:600;color:var(--yazi-2)}' +
    '.ka-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}' +
    '.ka-it{display:flex;align-items:center;gap:10px;min-width:0;padding:10px 12px;border-radius:14px;border:1px solid color-mix(in srgb,var(--fildisi-1) 10%,transparent);background:color-mix(in srgb,var(--fildisi-1) 4%,transparent);color:var(--yazi-1);font:inherit;font-size:14px;text-align:left;cursor:pointer}' +
    '.ka-it:hover{background:color-mix(in srgb,var(--fildisi-1) 9%,transparent)}.ka-it:focus-visible{outline:2px solid var(--fildisi-1);outline-offset:2px}' +
    '.ka-it img,.ka-it i{width:36px;height:36px;border-radius:50%;object-fit:cover;background:var(--gece-3);flex:none;display:grid;place-items:center;font-style:normal;font-weight:700;color:var(--yazi-2)}' +
    '.ka-it span{min-width:0}.ka-it b{display:block;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.ka-it small{display:block;color:var(--yazi-2);font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.ka-empty{padding:14px 4px;font-size:14px;color:var(--yazi-2)}' +
    '.ka-games{margin:22px 2px 0;font-size:13px;font-weight:600;color:var(--yazi-2)}' +
    '.ka-sh{display:flex;align-items:center;justify-content:space-between;margin:14px 2px 6px}.ka-sh b{font-size:16px;font-weight:700;color:var(--yazi-1)}' +
    '.ka-sh button{border:0;background:none;padding:6px 2px;color:#5b9dff;font:inherit;font-size:14px;font-weight:600;cursor:pointer}' +
    '.ka-son{display:flex;flex-direction:column;margin:0 -6px}' +
    '.ka-sr{display:flex;align-items:center;gap:12px;padding:7px 6px;border-radius:12px}.ka-sr:active{background:color-mix(in srgb,var(--fildisi-1) 6%,transparent)}' +
    '.ka-sr .ac{flex:1;min-width:0;display:flex;align-items:center;gap:12px;padding:0;border:0;background:none;color:var(--yazi-1);font:inherit;text-align:left;cursor:pointer}' +
    '.ka-sr .ac img,.ka-sr .ac i{width:46px;height:46px;border-radius:50%;object-fit:cover;background:var(--gece-3);flex:none;display:grid;place-items:center;font-style:normal;font-weight:700;font-size:17px;color:var(--yazi-2)}' +
    '.ka-sr .ac i svg{width:20px;height:20px;fill:none;stroke:var(--fildisi-1);stroke-width:1.6}' +
    '.ka-sr .ac span{min-width:0}.ka-sr .ac b{display:block;font-size:14.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.ka-sr .ac small{display:block;font-size:13px;color:var(--yazi-2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.ka-sr .x{flex:none;width:36px;height:36px;display:grid;place-items:center;border:0;border-radius:50%;background:none;color:var(--yazi-2);cursor:pointer}.ka-sr .x:hover{background:color-mix(in srgb,var(--fildisi-1) 8%,transparent);color:var(--yazi-1)}' +
    '.ka-sr .x svg{width:16px;height:16px;stroke:currentColor;stroke-width:2;stroke-linecap:round}' +
    '.ka-sr .ac:focus-visible,.ka-sr .x:focus-visible,.ka-sh button:focus-visible{outline:2px solid var(--fildisi-1);outline-offset:2px}' +
    '.ka-list.yatay{display:flex;gap:4px;overflow-x:auto;margin:0 -16px;padding:2px 16px 4px;scroll-padding:0 16px;scrollbar-width:none;scroll-snap-type:x proximity}.ka-list.yatay::-webkit-scrollbar{display:none}' +
    '.ka-list.yatay .ka-it{flex:none;width:74px;flex-direction:column;gap:6px;padding:4px 2px;border:0;background:none;text-align:center;scroll-snap-align:start}' +
    '.ka-list.yatay .ka-it img,.ka-list.yatay .ka-it i{width:58px;height:58px;font-size:20px;box-shadow:0 0 0 2px var(--gece-0),0 0 0 3px color-mix(in srgb,var(--fildisi-1) 14%,transparent)}' +
    '.ka-list.yatay .ka-it span{width:100%}.ka-list.yatay .ka-it b{font-size:12px;font-weight:500}.ka-list.yatay .ka-it small{display:none}' +
    '@media (max-width:600px){.ka-list:not(.yatay){grid-template-columns:1fr;gap:2px;margin:0 -6px}.ka-it{border:0;background:none;padding:7px 6px;gap:12px}.ka-it img,.ka-it i{width:46px;height:46px;font-size:17px}.ka-it b{font-size:14.5px}.ka-it small{font-size:13px}}';
  document.head.appendChild(css);

  const box = document.createElement('div');
  box.innerHTML =
    '<div class="ka"><label class="mg-search"><svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="8" cy="8" r="5.25"/><line x1="11.9" y1="11.9" x2="15.5" y2="15.5"/></svg>' +
    '<input id="kaQ" type="search" placeholder="Üye ara" autocomplete="off" maxlength="30" aria-label="Üye ara"></label></div>' +
    '<div id="kaS" hidden><div class="ka-sh"><b>Son aramalar</b><button type="button" id="kaT">Tümünü temizle</button></div><div class="ka-son" id="kaSL" role="list"></div></div>' +
    '<p class="ka-h" id="kaH">Yeni üyeler</p><div class="ka-list" id="kaL" role="list"></div>';
  const q = box.querySelector('#kaQ'), list = box.querySelector('#kaL'), head = box.querySelector('#kaH');
  const sonK = box.querySelector('#kaS'), sonL = box.querySelector('#kaSL');
  // ---- son aramalar (profil ya da kelime), en yeni üstte, en fazla 20 ----
  const ANAH = 'lefSonArama';
  const sonOku = () => { try { const a = JSON.parse(localStorage.getItem(ANAH) || '[]'); return Array.isArray(a) ? a : []; } catch (_) { return []; } };
  const sonYaz = a => { try { localStorage.setItem(ANAH, JSON.stringify(a.slice(0, 20))); } catch (_) {} };
  const anahtar = o => o.id ? 'u:' + o.id : 'q:' + String(o.q || '').toLocaleLowerCase('tr');
  function sonEkle(o) { const k = anahtar(o); sonYaz([o, ...sonOku().filter(x => anahtar(x) !== k)]); }
  function sonSil(o) { const k = anahtar(o); sonYaz(sonOku().filter(x => anahtar(x) !== k)); sonCiz(); }
  const XS = '<svg viewBox="0 0 16 16"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>';
  const AS = '<svg viewBox="0 0 18 18"><circle cx="8" cy="8" r="5.25"/><line x1="11.9" y1="11.9" x2="15.5" y2="15.5"/></svg>';
  function sonCiz() {
    const a = sonOku(), bos = !q.value.trim();
    sonK.hidden = !bos || !a.length; sonL.replaceChildren();
    a.forEach(o => {
      const r = document.createElement('div'); r.className = 'ka-sr'; r.setAttribute('role', 'listitem');
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ac';
      const t = document.createElement('span'), n = document.createElement('b'), sm = document.createElement('small');
      if (o.id) {
        const au = safe(o.avatar_url), av = document.createElement(au ? 'img' : 'i');
        if (au) { av.src = au; av.alt = ''; av.loading = 'lazy'; } else av.textContent = (o.display_name || o.username || '?').trim().charAt(0).toLocaleUpperCase('tr');
        n.textContent = o.display_name || o.username; sm.textContent = '@' + o.username; const aw = document.createElement('span'); aw.className = 'ak-w'; aw.dataset.akid = o.id; aw.append(av); b.append(aw);
        b.addEventListener('click', () => ac(o));
      } else {
        const av = document.createElement('i'); av.innerHTML = AS; b.append(av);
        n.textContent = o.q; sm.textContent = 'Arama';
        b.addEventListener('click', () => { q.value = o.q; q.dispatchEvent(new Event('input')); q.focus(); });
      }
      t.append(n, sm); b.append(t);
      const x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.innerHTML = XS; x.setAttribute('aria-label', 'Kaldır: ' + (o.q || o.display_name || o.username));
      x.addEventListener('click', e => { e.stopPropagation(); sonSil(o); });
      r.append(b, x); sonL.appendChild(r);
    });
  }
  box.querySelector('#kaT').addEventListener('click', () => { sonYaz([]); sonCiz(); });
  function ac(u) {
    sonEkle({ id: u.id, username: u.username, display_name: u.display_name || '', avatar_url: u.avatar_url || '' });
    sonCiz();
    window.dispatchEvent(new CustomEvent('lef-open-profile', { detail: { id: u.id } }));
  }
  q.addEventListener('keydown', e => { if (e.key === 'Enter') { const v = q.value.trim(); if (v.length >= 2) { sonEkle({ q: v }); } q.blur(); } });
  const gamesH = document.createElement('p'); gamesH.className = 'ka-games'; gamesH.textContent = 'Oyunlar ve eğlence';

  function row(u) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ka-it'; b.setAttribute('role', 'listitem');
    const au = safe(u.avatar_url), av = document.createElement(au ? 'img' : 'i');
    if (au) { av.src = au; av.alt = ''; av.loading = 'lazy'; } else av.textContent = (u.display_name || u.username || '?').trim().charAt(0).toLocaleUpperCase('tr');
    const t = document.createElement('span'), n = document.createElement('b'), s = document.createElement('small');
    n.textContent = u.display_name || u.username; s.textContent = '@' + u.username + (u.class ? ' · ' + u.class + ' sınıfı' : '');
    const aw = document.createElement('span'); aw.className = 'ak-w'; if (u.id) aw.dataset.akid = u.id; aw.append(av);
    t.append(n, s); b.append(aw, t);
    b.addEventListener('click', () => ac(u));
    return b;
  }
  function show(rows, title, emptyText) {
    head.textContent = title; list.replaceChildren(); list.classList.toggle('yatay', title === 'Yeni üyeler');
    if (!rows || !rows.length) { const p = document.createElement('p'); p.className = 'ka-empty'; p.textContent = emptyText; list.appendChild(p); return; }
    rows.forEach(u => list.appendChild(row(u)));
  }
  const COLS = 'id,username,display_name,avatar_url,class';
  let recent = null, tok = 0, timer = 0;
  async function loadRecent() {
    if (recent) { show(recent, 'Yeni üyeler', 'Henüz üye yok.'); return; }
    try { const r = await supabase.from('profiles').select(COLS).order('created_at', { ascending: false }).limit(12); recent = r.data || []; }
    catch (_) { recent = []; }
    if (!q.value.trim()) show(recent, 'Yeni üyeler', 'Üyeler yüklenemedi.');
  }
  q.addEventListener('input', () => {
    clearTimeout(timer);
    const v = q.value.trim().replace(/[^\p{L}\p{N}_.]/gu, '');
    sonCiz();
    if (v.length < 2) { loadRecent(); return; }
    const my = ++tok;
    timer = setTimeout(async () => {
      head.textContent = 'Aranıyor…';
      try {
        const r = await supabase.from('profiles').select(COLS).or('username.ilike.%' + v + '%,display_name.ilike.%' + v + '%').limit(20);
        if (my !== tok) return;
        show(r.error ? [] : r.data, 'Sonuçlar', r.error ? 'Arama başarısız. Tekrar dene.' : 'Kimse bulunamadı.');
      } catch (_) { if (my === tok) show([], 'Sonuçlar', 'Arama başarısız. Tekrar dene.'); }
    }, 250);
  });

  // Keşfet ana ekranındayken başlığın hemen altına yerleştir (extras.js ekranı yeniden çizerse aynı düğümler tekrar takılır)
  const nodes = [...box.children];
  function attach() {
    const grid = ex.querySelector('.x-grid'), h2 = ex.querySelector('h2');
    if (!grid || !h2) return;
    if (nodes[0].isConnected && nodes[0].previousElementSibling === h2 && grid.previousElementSibling === gamesH) return;
    h2.after(...nodes); grid.before(gamesH);
  }
  attach(); loadRecent(); sonCiz();
  new MutationObserver(attach).observe(ex, { childList: true });
})();

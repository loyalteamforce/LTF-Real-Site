/* ============================================================
   PROFİL TASARIMI (Dolabım): sadece Mağaza'dan aldıkların
   - Kendi profilinde "Profil tasarımı" düğmesi çıkar. Panelde sahip olduğun çerçeveler, temalar ve rozetler
     listelenir; dokununca canlı önizlenir, "Kaydet" ile profiline uygulanır.
   - Hiçbir şeyin yoksa Mağaza'ya yönlendirir. Satın almadan takmayı sunucu da engeller.
   - Çizimler: profil-cerceve.js (window.__lefPcer), profil-tema.js (window.__lefTema), magaza.js (window.__lefRozet).
   - config.js bu dosyayı kendisi yükler.
   ============================================================ */
import { supabase } from './config.js';

(async function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const info = $('.pf-info'); if (!info) return;
  let uid = null;
  try { const ss = await supabase.auth.getSession(); uid = ss.data.session && ss.data.session.user.id; } catch (_) {}
  if (!uid) return;

  const COL = { ak: 'ad_karti', pcer: 'pf_cerceve', tema: 'pf_tema', rozet: 'rozet' };
  const TITLE = { ak: 'Ad kartları', pcer: 'Profil çerçeveleri', tema: 'Profil temaları', rozet: 'Rozetler' };
  const css = document.createElement('style');
  // Karakter/Görünüm düzeni: telefonda alt sayfa; geniş ekranda sağda panel, solda canlı profil önizlemesi açık kalır.
  css.textContent =
    '.dl-open{margin-top:8px}' +
    '.dl-sh{position:fixed;inset:0;z-index:var(--z-modal);display:flex;align-items:flex-end;justify-content:center}.dl-sh[hidden]{display:none}' +
    '.dl-bd{position:absolute;inset:0;background:color-mix(in srgb,var(--gece-0) 62%,transparent)}' +
    '.dl-card{position:relative;width:min(100%,520px);max-height:88dvh;overflow-y:auto;padding:18px 16px calc(14px + env(safe-area-inset-bottom));border-radius:var(--r-panel) var(--r-panel) 0 0;background:var(--gece-1);border:1px solid var(--cizgi-koyu);border-top:1px solid var(--altin-2);color:var(--yazi-1);animation:dlUp var(--t-orta) var(--e-cik) both}' +
    '@keyframes dlUp{from{transform:translateY(24px);opacity:0}}@keyframes dlSag{from{transform:translateX(28px);opacity:0}}' +
    '@media (min-width:900px){.dl-sh{justify-content:flex-end;align-items:stretch}.dl-bd{background:linear-gradient(90deg,transparent 0 40%,color-mix(in srgb,var(--gece-0) 55%,transparent))}' +
    '.dl-card{width:440px;max-height:none;height:100%;border-radius:0;border-width:0 0 0 1px;border-left-color:var(--altin-2);padding:28px 24px;display:flex;flex-direction:column;animation-name:dlSag}#dlBody{flex:1}}' +
    '.dl-hd{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:6px;padding-bottom:10px;border-bottom:1px solid var(--cizgi-koyu)}' +
    '.dl-hd b{font:600 var(--f-20,20px)/1.1 var(--serif);color:var(--altin-0);letter-spacing:.02em}' +
    '.dl-hd span{font-size:12px;color:var(--yazi-2)}.dl-hd span.err{color:var(--tehlike)}' +
    '.dl-h{display:flex;align-items:center;gap:8px;margin:16px 2px 8px;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--altin-1)}' +
    '.dl-h::after{content:"";flex:1;height:1px;background:var(--cizgi-koyu)}' +
    '.dl-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}' +
    '.dl-g.wide{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}' +
    '.dl-it{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;min-height:44px;padding:8px 6px;border-radius:var(--r-panel);border:1px solid var(--cizgi-koyu);background:var(--gece-2);color:var(--yazi-1);font:inherit;font-size:12px;cursor:pointer;min-width:0;transition:border-color var(--t-hizli),transform var(--t-hizli) var(--e-cik)}' +
    '.dl-it:hover{border-color:var(--altin-2)}.dl-it:active{transform:scale(.97)}' +
    '.dl-it.on{border-color:var(--altin-1);box-shadow:inset 0 0 0 1px var(--altin-1);background:color-mix(in srgb,var(--altin-1) 10%,var(--gece-2))}' +
    '.dl-it.on::after{content:"";position:absolute;top:5px;right:5px;width:8px;height:8px;background:var(--altin-1);clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)}' +
    '.dl-it:focus-visible{outline:2px solid var(--yildiz);outline-offset:2px}' +
    '.dl-it .akt{display:block;width:100%;aspect-ratio:2.2/1;object-fit:cover;object-position:center 24%;border-radius:calc(var(--r-panel) - 4px);background:var(--gece-1)}.dl-it .akt.no{width:100%;height:auto;aspect-ratio:2.2/1;border-radius:calc(var(--r-panel) - 4px)}' +
    '.dl-it canvas{display:block;max-width:100%}.dl-it .tk{width:34px;height:34px}.dl-it .tk svg{display:block;width:100%;height:100%}' +
    '.dl-it .no{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;border:1px dashed var(--cizgi-acik);color:var(--yazi-2)}' +
    '.dl-it b{font-weight:600;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.dl-empty{padding:18px 6px;text-align:center;font-size:14px;color:var(--yazi-2);line-height:1.5}' +
    '.dl-ft{display:flex;justify-content:flex-end;gap:8px;margin-top:14px;padding-top:12px;border-top:1px solid var(--cizgi-koyu)}' +
    '.dl-b{min-height:44px;padding:0 18px;border-radius:var(--r-hap);border:1px solid var(--cizgi-acik);background:transparent;color:var(--yazi-1);font:inherit;font-size:14px;cursor:pointer;transition:transform var(--t-hizli) var(--e-cik)}.dl-b:active{transform:scale(.97)}' +
    '.dl-b.pri{background:var(--fildisi-1);color:var(--murekkep-1);border-color:var(--altin-1);font-weight:700}.dl-b:disabled{opacity:.5}' +
    '@media (prefers-reduced-motion:reduce){.dl-card{animation:none}}';
  document.head.appendChild(css);

  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'fx-open dl-open'; btn.hidden = true; btn.textContent = 'Profil tasarımı';
  info.appendChild(btn);

  const sh = document.createElement('div');
  sh.className = 'dl-sh ux-noswipe'; sh.hidden = true;
  sh.innerHTML = '<div class="dl-bd"></div><div class="dl-card" role="dialog" aria-modal="true" aria-label="Profil tasarımı">' +
    '<div class="dl-hd"><b>Profil tasarımı</b><span id="dlMsg" role="status"></span></div><div id="dlBody"></div>' +
    '<div class="dl-ft"><button type="button" class="dl-b" id="dlShop">Mağazaya git</button><button type="button" class="dl-b" id="dlCancel">İptal</button><button type="button" class="dl-b pri" id="dlSave" data-ses-tur="anaBtn">Kaydet</button></div></div>';
  document.body.appendChild(sh);
  const body = $('#dlBody', sh), msg = $('#dlMsg', sh), saveB = $('#dlSave', sh);
  const say = (t, err) => { msg.textContent = t || ''; msg.className = err ? 'err' : ''; };

  let saved = {}, pick = {}, names = {};
  const P = () => window.__lefProfile;
  window.addEventListener('lef-profile', () => { const p = P(); btn.hidden = !(p && p.mine); });
  if (P()) btn.hidden = !P().mine;

  function thumb(tur, k) {
    if (!k) { const n = document.createElement('span'); n.className = tur === 'ak' ? 'no akt' : 'no'; n.textContent = '–'; return n; }
    if (tur === 'ak') { const im = document.createElement('img'); im.className = 'akt'; im.alt = ''; im.loading = 'lazy'; window.__lefAdKarti && window.__lefAdKarti.url(k).then(u => { if (u) im.src = u; }); return im; }
    if (tur === 'rozet') { const d = document.createElement('span'); d.className = 'tk'; d.innerHTML = window.__lefRozet && window.__lefRozet.ROZET[k] ? window.__lefRozet.ROZET[k].svg : ''; return d; }
    const c = document.createElement('canvas');
    if (tur === 'pcer' && window.__lefPcer) window.__lefPcer.preview(c, k, 80, 80);
    if (tur === 'tema' && window.__lefTema) window.__lefTema.swatch(c, k, 64, 80);
    return c;
  }
  function previewAll() {
    if (window.__lefAdKarti) window.__lefAdKarti.preview(pick.ak || null);
    if (window.__lefTema) window.__lefTema.preview(pick.tema || null);
    if (window.__lefPcer) window.__lefPcer.apply(pick.pcer || null);
    if (window.__lefRozet) window.__lefRozet.preview(pick.rozet || null);
  }
  function restoreAll() {
    if (window.__lefAdKarti) window.__lefAdKarti.restore();
    if (window.__lefTema) window.__lefTema.restore();
    if (window.__lefPcer) window.__lefPcer.restore();
    if (window.__lefRozet) window.__lefRozet.restore();
  }
  function draw(own) {
    body.replaceChildren();
    const any = Object.keys(COL).some(t => own[t].length);
    if (!any) { body.innerHTML = '<p class="dl-empty">Henüz takabileceğin bir şey yok.<br>Çerçeve, tema ve rozetler Mağaza\'da; ad kartları çekilişte kazandığın kartlardan gelir.</p>'; saveB.disabled = true; return; }
    saveB.disabled = false;
    Object.keys(COL).forEach(tur => {
      if (!own[tur].length) return;
      const h = document.createElement('p'); h.className = 'dl-h'; h.textContent = TITLE[tur]; body.appendChild(h);
      const g = document.createElement('div'); g.className = tur === 'ak' ? 'dl-g wide' : 'dl-g'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', TITLE[tur]);
      [''].concat(own[tur]).forEach(k => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'dl-it'; b.dataset.t = tur; b.dataset.k = k;
        b.setAttribute('aria-pressed', String((pick[tur] || '') === k)); b.classList.toggle('on', (pick[tur] || '') === k);
        b.appendChild(thumb(tur, k)); const nm = document.createElement('b'); nm.textContent = k ? (names[tur + '-' + k] || k) : (tur === 'ak' ? 'Ad kartı yok' : 'Yok'); b.appendChild(nm);
        g.appendChild(b);
      });
      body.appendChild(g);
    });
  }
  body.addEventListener('click', e => {
    const b = e.target.closest('.dl-it'); if (!b) return;
    pick[b.dataset.t] = b.dataset.k || null; say('');
    body.querySelectorAll('.dl-it[data-t="' + b.dataset.t + '"]').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
    previewAll();
  });

  async function open() {
    const p = P(); if (!p || !p.mine) return;
    say('Yükleniyor…'); sh.hidden = false; body.replaceChildren();
    try {
      const [o, pr, it, ks, ka] = await Promise.all([
        supabase.from('magaza_sahip').select('urun_id').eq('user_id', uid),
        supabase.from('profiles').select('pf_cerceve,pf_tema,rozet,ad_karti').eq('id', uid).maybeSingle(),
        supabase.from('magaza_urunler').select('id,ad'),
        supabase.from('kart_sahip').select('kart_id').eq('user_id', uid),
        supabase.from('kartlar').select('id,ad')
      ]);
      if (o.error || pr.error) throw o.error || pr.error;
      names = {}; (it.data || []).forEach(r => { names[r.id] = r.ad; });
      const own = { ak: [], pcer: [], tema: [], rozet: [] };
      // ad kartı: sahip olduğun ve görseli olan kartlar
      const kl = (ks && !ks.error && ks.data) || [], kad = {};
      ((ka && ka.data) || []).forEach(r => { kad[r.id] = r.ad; });
      const var_ = await Promise.all(kl.map(r => window.__lefAdKarti ? window.__lefAdKarti.url(r.kart_id) : null));
      kl.forEach((r, i) => { if (!var_[i]) return; own.ak.push(r.kart_id); names['ak-' + r.kart_id] = kad[r.kart_id] || r.kart_id; });
      (o.data || []).forEach(r => { const i = r.urun_id.indexOf('-'), t = r.urun_id.slice(0, i); const k = r.urun_id.slice(i + 1); if (own[t]) own[t].push(k); });
      saved = { ak: pr.data && pr.data.ad_karti || null, pcer: pr.data && pr.data.pf_cerceve || null, tema: pr.data && pr.data.pf_tema || null, rozet: pr.data && pr.data.rozet || null };
      pick = Object.assign({}, saved); say(''); draw(own);
    } catch (_) { say('Yüklenemedi. Tekrar dene.', true); }
  }
  function close(revert) { sh.hidden = true; if (revert) restoreAll(); }
  btn.addEventListener('click', open);
  $('.dl-bd', sh).addEventListener('click', () => close(true));
  $('#dlCancel', sh).addEventListener('click', () => close(true));
  $('#dlShop', sh).addEventListener('click', () => { close(true); location.hash = 'magaza'; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sh.hidden) close(true); });
  saveB.addEventListener('click', async () => {
    const upd = {}; Object.keys(COL).forEach(t => { if ((pick[t] || null) !== (saved[t] || null)) upd[COL[t]] = pick[t] || null; });
    if (!Object.keys(upd).length) { close(false); return; }
    saveB.disabled = true; say('Kaydediliyor…');
    const r = await supabase.from('profiles').update(upd).eq('id', uid);
    saveB.disabled = false;
    if (r.error) { say(/owned_required/.test(r.error.message || '') ? (upd.ad_karti ? 'Bu ad kartı için o karta sahip olmalısın.' : 'Bunu takmak için önce Mağaza\'dan almalısın.') : 'Kaydedilemedi. Tekrar dene.', true); return; }
    const MOD = { ak: window.__lefAdKarti, pcer: window.__lefPcer, tema: window.__lefTema, rozet: window.__lefRozet };
    Object.keys(COL).forEach(t => { if (COL[t] in upd && MOD[t]) MOD[t].saved(uid, pick[t] || null); });
    window.dispatchEvent(new CustomEvent('lef-equip', { detail: upd }));
    saved = Object.assign({}, pick); say(''); close(false);
  });
})();

/* ============================================================
   ANA MENÜ ÜST ÇUBUĞU (oyun menüsü düzeni)
   - Sol üst: profil (fotoğraf + ad + selamlama); dokununca Profil.
   - Sağ üst: kaynak çubuğu (cüzdan puanı, "+" cüzdanı açar) + posta (posta.js'in düğmesi) + ayarlar.
   - extras.js ana sayfayı yeniden çizdiğinde tekrar takılır. Veri: puan-karti.js (window.__lefWallet), profil.
   - config.js yükler.
   ============================================================ */
(function () {
  const home = document.getElementById('v-ana-sayfa'); if (!home) return;
  const T = s => (window.__lefT ? window.__lefT(s) : s);
  const fmt = n => Number(n || 0).toLocaleString('tr-TR');
  const css = document.createElement('style');
  css.textContent = `
.am-ust{ display:flex; align-items:center; gap:10px; margin:0 0 14px; min-height:52px; }
.am-pr{ display:flex; align-items:center; gap:10px; min-width:0; flex:1; padding:4px 10px 4px 4px; border:0; border-radius:var(--r-hap); background:none; color:inherit; font:inherit; text-align:left; cursor:pointer; transition:transform var(--t-hizli) var(--e-cik); }
.am-pr:active{ transform:scale(.97); }
.am-av{ position:relative; flex:none; width:46px; height:46px; border-radius:50%; overflow:hidden; display:grid; place-items:center; background:var(--gece-2); border:1.5px solid var(--altin-1); box-shadow:0 0 0 3px color-mix(in srgb,var(--gece-0) 70%,transparent); color:var(--altin-1); font:700 18px var(--serif); }
.am-av img{ width:100%; height:100%; object-fit:cover; }
.am-ad{ min-width:0; display:flex; flex-direction:column; gap:2px; }
.am-ad small{ font-size:11px; letter-spacing:.08em; color:var(--yazi-2); }
.am-ad b{ font:700 19px/1.1 var(--serif); color:var(--yazi-1); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.am-sag{ display:flex; align-items:center; gap:6px; flex:none; }
.am-kaynak{ display:flex; align-items:center; gap:6px; height:34px; padding:0 4px 0 10px; border-radius:var(--r-hap); border:1px solid var(--cizgi-koyu); background:color-mix(in srgb,var(--gece-0) 70%,transparent); color:var(--yazi-1); font:inherit; cursor:pointer; }
.am-kaynak svg{ width:16px; height:16px; stroke:var(--altin-1); fill:none; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round; }
.am-kaynak b{ font-size:13px; font-weight:700; font-variant-numeric:tabular-nums; }
.am-kaynak i{ display:grid; place-items:center; width:24px; height:24px; border-radius:50%; background:var(--altin-1); color:var(--murekkep-1); font-style:normal; font-weight:800; font-size:15px; line-height:1; }
.am-ik{ position:relative; width:44px; height:44px; display:grid; place-items:center; border-radius:50%; border:1px solid var(--cizgi-koyu); background:color-mix(in srgb,var(--gece-0) 55%,transparent); color:var(--yazi-1); cursor:pointer; transition:transform var(--t-hizli) var(--e-cik), border-color var(--t-hizli); }
.am-ik:hover{ border-color:var(--altin-2); } .am-ik:active,.am-kaynak:active{ transform:scale(.97); }
.am-ik svg{ width:20px; height:20px; fill:none; stroke:currentColor; stroke-width:1.7; stroke-linecap:round; stroke-linejoin:round; }
.am-ik i{ position:absolute; right:8px; top:8px; width:9px; height:9px; border-radius:50%; background:var(--tehlike); box-shadow:0 0 0 2px var(--gece-0); }
.am-ust{ grid-column:1 / -1; width:100%; }
#v-ana-sayfa .x-hero.am-gizli{ display:none; }
@media (max-width:360px){ .am-ad small{ display:none } .am-kaynak{ padding-left:8px } }`;
  document.head.appendChild(css);
  const SV = {
    coin: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/></svg>',
    zarf: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
    ayar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>'
  };
  const ust = document.createElement('div'); ust.className = 'am-ust';
  ust.innerHTML = `<button type="button" class="am-pr" data-ses-tur="tik"><span class="am-av" aria-hidden="true"></span><span class="am-ad"><small></small><b></b></span></button>
    <div class="am-sag"><button type="button" class="am-kaynak" data-ses-tur="tik">${SV.coin}<b class="lk-sayi">0</b><i aria-hidden="true">+</i></button><button type="button" class="am-ik am-posta" hidden>${SV.zarf}</button><button type="button" class="am-ik am-ayar">${SV.ayar}</button></div>`;
  const pr = ust.querySelector('.am-pr'), av = ust.querySelector('.am-av'), sm = ust.querySelector('.am-ad small'), ad = ust.querySelector('.am-ad b');
  const kay = ust.querySelector('.am-kaynak'), kb = kay.querySelector('b');
  pr.setAttribute('aria-label', T('Profil')); kay.setAttribute('aria-label', T('Cüzdan')); ust.querySelector('.am-ayar').setAttribute('aria-label', T('Ayarlar'));
  pr.addEventListener('click', () => { location.hash = 'profil'; });
  kay.addEventListener('click', () => { if (window.__lefPuanKart && window.__lefPuanKart.ac) window.__lefPuanKart.ac(); else if (window.__lefWalletOpen) window.__lefWalletOpen(); });
  const posta = ust.querySelector('.am-posta'); posta.setAttribute('aria-label', T('Posta kutusu'));
  posta.addEventListener('click', () => { const z = home.querySelector('.x-hero .pm-ac'); if (z) z.click(); });
  ust.querySelector('.am-ayar').addEventListener('click', () => { const g = document.getElementById('pfGear'); if (g) g.click(); });
  const yaz = (el, v) => { if (el.textContent !== v) el.textContent = v; };   // aynıysa dokunma (gözlemci döngüye girmesin)
  const bakiye = v => { if (v == null || isNaN(v)) return; yaz(kb, fmt(v)); };
  window.addEventListener('lef-wallet', e => bakiye(Number(e.detail && e.detail.balance)));
  function boya() {
    const hero = home.querySelector('.x-hero');
    if (hero) { yaz(sm, (hero.querySelector('small') || {}).textContent || ''); yaz(ad, (hero.querySelector('h2') || {}).textContent || ''); }
    // Fotoğraf yalnız KENDİ profilimizden alınır. Profil sayfası başkasını da gösterdiği için #pfImg doğrudan kopyalanmaz.
    if (benimFoto === null) { fotoGetir(); }
    if (benimFoto) { const im = av.querySelector('img'); if (!im || im.getAttribute('src') !== benimFoto) av.innerHTML = `<img alt="" src="${benimFoto.replace(/"/g, '&quot;')}">`; }
    else { const h = (ad.textContent || 'L').trim().charAt(0).toUpperCase(); if (av.querySelector('img') || av.textContent !== h) av.textContent = h; }
    try { if (window.__lefWallet && window.__lefWallet.balance != null) bakiye(window.__lefWallet.balance); } catch (_) {}
  }
  let benimFoto = null, getiriliyor = false;   // null: henüz bilinmiyor, '': fotoğraf yok
  const kendiFoto = () => { const P = window.__lefProfile, img = document.getElementById('pfImg');
    if (!P || !P.mine || !img) return; benimFoto = (!img.hidden && img.getAttribute('src')) || ''; };
  function fotoGetir() {
    if (getiriliyor) return; getiriliyor = true;
    import('./config.js').then(async ({ supabase }) => {
      const s = await supabase.auth.getSession(), u = s.data.session && s.data.session.user; if (!u) return;
      const { data } = await supabase.from('profiles').select('avatar_url').eq('id', u.id).maybeSingle();
      if (benimFoto === null) { benimFoto = (data && /^https:\/\//.test(data.avatar_url || '')) ? data.avatar_url : ''; boya(); }
    }).catch(() => {}).finally(() => { getiriliyor = false; });
  }
  function tak() {
    const hero = home.querySelector('.x-hero'); if (!hero) return;
    // yalnız yerinde değilse taşı (lobi araya kendi bölümünü koyar; her seferinde taşımak odağı düşürürdü)
    if (ust.parentNode !== home || !(ust.compareDocumentPosition(hero) & Node.DOCUMENT_POSITION_FOLLOWING)) hero.before(ust);
    hero.classList.add('am-gizli');
    // posta.js'in zarfı gizli başlıkta kalır; buradaki düğme onu tetikler ve okunmamış noktasını yansıtır
    const zarf = hero.querySelector('.pm-ac'); posta.hidden = !zarf;
    const nokta = !!(zarf && zarf.querySelector('i')), var_ = !!posta.querySelector('i');
    if (nokta && !var_) posta.insertAdjacentHTML('beforeend', '<i aria-hidden="true"></i>'); else if (!nokta && var_) posta.querySelector('i').remove();
    boya();
  }
  let t = 0; const plan = () => { clearTimeout(t); t = setTimeout(tak, 30); };
  tak(); new MutationObserver(plan).observe(home, { childList: true, subtree: true });
  window.addEventListener('lef-profile', () => { kendiFoto(); setTimeout(boya, 50); });
  // kendi fotoğrafımızı değiştirince (yükleme bitince) yenile
  document.addEventListener('load', e => { if (e.target && e.target.id === 'pfImg') { kendiFoto(); boya(); } }, true);
  window.addEventListener('hashchange', () => { if (!location.hash || location.hash === '#ana-sayfa') boya(); });
})();

/* ============================================================
   PROFİL DÜZENİ: profildeki düğmeleri tek, düzenli bir blokta toplar
   - Üstte iki büyük düğme: kendi profilinde Sohbet + Arkadaşlar; başkasınınkinde Mesaj + arkadaşlık durumu.
   - Altında eşit boyda kutular: Kartlar, Profil tasarımı, Profil efekti, Puan gönder.
   - "Profilime dön" banner'ın sol üst köşesine geri düğmesi olur.
   - Düğmeleri ekleyen dosyalar (friends.js, sohbet.js, kart-cekilis.js, dolap.js, fx.js, puan-karti.js)
     aynen çalışır; bu dosya sadece onları yerleştirir. config.js bu dosyayı kendisi yükler.
   ============================================================ */
const pv = document.getElementById('v-profil');
if (pv) (function () {
  const css = document.createElement('style');
  css.textContent = `
.pz{ display:flex; flex-direction:column; gap:10px; margin:14px 16px 6px; }
.pz [hidden]{ display:none !important; }
.pz-ana{ display:flex; flex-wrap:wrap; gap:8px; }
.pz-ana:empty,.pz-iz:empty{ display:none; }
.pz-ana .fr-acts{ display:contents; }
.pz-ana .fr-msg{ order:9; flex:1 0 100%; margin:0; text-align:center; } .pz-ana .fr-msg:empty{ display:none; }
.pz-ana button{ flex:1 1 0; min-width:0; height:46px; margin:0; padding:0 12px; border-radius:14px; display:inline-flex; align-items:center; justify-content:center; gap:8px;
  font:inherit; font-size:14.5px; font-weight:650; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
  background:color-mix(in srgb,var(--fildisi-1) 7%,transparent); color:var(--yazi-1); border:1px solid color-mix(in srgb,var(--fildisi-1) 16%,transparent); box-shadow:none; cursor:pointer; transition:transform .12s,background .15s; }
.pz-ana button:active{ transform:scale(.97); }
.pz-ana button[data-pz="sohbet"]{ order:-1; flex-grow:1.3; color:var(--yazi-1); background:color-mix(in srgb,var(--fildisi-1) 13%,transparent); border-color:color-mix(in srgb,var(--fildisi-1) 28%,transparent); }
.pz-ana button[data-pz="pri"]{ background:var(--fildisi-1); color:var(--murekkep-1); border-color:var(--fildisi-1); }
.pz-ana button[data-pz="kucuk"]{ flex:0 0 auto; padding:0 16px; color:color-mix(in srgb,var(--fildisi-1) 75%,transparent); }
.pz-ana button:disabled{ opacity:1; cursor:default; color:color-mix(in srgb,var(--fildisi-1) 80%,transparent); }
.pz-ana button svg{ flex:none; width:18px; height:18px; }
.pz-ana .fr-dot{ margin-left:2px; }
.pz-iz{ display:grid; grid-template-columns:repeat(auto-fit,minmax(90px,1fr)); gap:8px; }
.pz-iz button{ display:flex; flex-direction:column; align-items:center; justify-content:center; gap:6px; width:auto; height:68px; margin:0 !important; padding:6px 4px;
  border-radius:14px; border:1px solid color-mix(in srgb,var(--fildisi-1) 10%,transparent); background:color-mix(in srgb,var(--fildisi-1) 4.5%,transparent); color:var(--yazi-1); font:inherit; font-size:12.5px; font-weight:600; line-height:1.15; text-align:center; cursor:pointer;
  transition:transform .12s,background .15s,border-color .15s; }
.pz-iz button:hover{ background:color-mix(in srgb,var(--fildisi-1) 9%,transparent); border-color:color-mix(in srgb,var(--fildisi-1) 22%,transparent); }
.pz-iz button:active{ transform:scale(.96); }
.pz-iz button svg{ width:20px !important; height:20px !important; opacity:.9; }
.pz-iz .pz-ik{ display:block; width:20px; height:20px; }
.pz-iz .pz-ik svg{ width:20px; height:20px; fill:none; stroke:currentColor; stroke-width:1.6; stroke-linecap:round; stroke-linejoin:round; }
#pfBack.pz-geri{ position:absolute; z-index:6; top:calc(12px + env(safe-area-inset-top,0px)); left:12px; margin:0; height:34px; padding:0 14px 0 10px; display:inline-flex; align-items:center; gap:4px;
  border-radius:17px; border:1px solid color-mix(in srgb,var(--fildisi-1) 22%,transparent); background:rgba(10,10,14,.55); -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px); color:var(--yazi-1); font-size:13px; font-weight:600; }
#pfBack.pz-geri[hidden]{ display:none; }
.pf-bwrap{ position:relative; }
/* başkasının profilinde ses butonu sağ üstte: 'Profilim' ile çakışmasın */
.pf-bwrap:has(#pfBack.pz-geri:not([hidden])) .pf-snd{ left:auto; right:12px; }
.pf-info > .fx-open,.pf-info > .pf-sh,.pf-info > .pf-kc{ display:none; }   /* taşınmadan önce bir an bile dağınık görünmesin */
`;
  document.head.appendChild(css);

  const IK = {
    tasarim: '<svg viewBox="0 0 20 20"><path d="M10 2.5a7.5 7.5 0 1 0 0 15c1 0 1.5-.6 1.5-1.4 0-.9-.7-1.2-.7-2 0-.8.6-1.3 1.4-1.3h1.6a3.7 3.7 0 0 0 3.7-3.7C17.5 5.6 14.2 2.5 10 2.5Z"/><circle cx="6.5" cy="9" r="1"/><circle cx="9" cy="6" r="1"/><circle cx="12.6" cy="6.6" r="1"/></svg>',
    efekt: '<svg viewBox="0 0 20 20"><path d="M10 2.5 11.6 8.4 17.5 10l-5.9 1.6L10 17.5l-1.6-5.9L2.5 10l5.9-1.6Z"/><path d="M15.5 2.5v3M14 4h3"/></svg>',
    puan: '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="7.5"/><path d="M10 6v8M7.5 8.2c0-1 1.1-1.7 2.5-1.7s2.5.7 2.5 1.7-1.1 1.4-2.5 1.8-2.5.8-2.5 1.8 1.1 1.7 2.5 1.7 2.5-.7 2.5-1.7"/></svg>',
    tema: '<svg viewBox="0 0 20 20"><rect x="3" y="3" width="14" height="14" rx="3"/><path d="M3 13l4-4 3 3 2-2 5 5"/></svg>',
    sohbet: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4.5h12a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5H9l-4 3v-3H4A1.5 1.5 0 0 1 2.5 13V6A1.5 1.5 0 0 1 4 4.5Z"/><path d="M6.5 8.5h7M6.5 11h4.5"/></svg>'
  };

  const pz = document.createElement('div'); pz.className = 'pz';
  const ana = document.createElement('div'); ana.className = 'pz-ana';
  const iz = document.createElement('div'); iz.className = 'pz-iz';
  pz.append(ana, iz);

  const tasi = (el, hedef, once) => { if (el && el.parentNode !== hedef) { if (once) hedef.prepend(el); else hedef.appendChild(el); } };
  function ikon(b, k) { if (b.querySelector('svg')) return; const i = document.createElement('span'); i.className = 'pz-ik'; i.setAttribute('aria-hidden', 'true'); i.innerHTML = IK[k] || ''; b.prepend(i); }

  let calis = false;
  function duzen() {
    if (calis) return; calis = true;
    try {
      const head = pv.querySelector('.pf-head'); if (!head) return;
      if (pz.previousElementSibling !== head) head.after(pz);
      // üst sıra: arkadaşlık düğmeleri + Mesaj
      tasi(pv.querySelector('.fr-acts'), ana);
      tasi(pv.querySelector('.pf-sh'), ana, true);
      // kutular
      const kc = pv.querySelector('.pf-kc'); tasi(kc, iz);
      pv.querySelectorAll('.dl-open').forEach(b => { tasi(b, iz); ikon(b, 'tasarim'); });
      pv.querySelectorAll('.fx-open:not(.pf-kc):not(.pf-sh):not(.dl-open)').forEach(b => { tasi(b, iz); ikon(b, 'efekt'); });
      pv.querySelectorAll('.tm-open').forEach(b => { tasi(b, iz); ikon(b, 'tema'); });
      const ps = pv.querySelector('.pc-send'); if (ps) { tasi(ps, iz); ikon(ps, 'puan'); }
      // sıra: Kartlar önce
      if (kc && iz.firstElementChild !== kc) iz.prepend(kc);
      // düğme rolleri (renk/sıra)
      ana.querySelectorAll('button').forEach(b => {
        const t = (b.textContent || '').trim();
        const r = /^(Sohbet|Mesaj)/.test(t) ? 'sohbet' : /^(Çıkar|İptal|Reddet)$/.test(t) ? 'kucuk' : b.classList.contains('pri') ? 'pri' : '';
        if (b.dataset.pz !== r) b.dataset.pz = r;
        if (r === 'sohbet' && !b.querySelector('svg')) b.insertAdjacentHTML('afterbegin', IK.sohbet);
      });
      // Profilime dön -> banner köşesi
      const geri = document.getElementById('pfBack'), bw = pv.querySelector('.pf-bwrap');
      if (geri && bw) { if (geri.parentNode !== bw) bw.appendChild(geri); geri.classList.add('pz-geri'); if (geri.textContent.indexOf('Profilime') > -1) geri.innerHTML = '&lsaquo; Profilim'; geri.setAttribute('aria-label', 'Profilime dön'); }
    } finally { calis = false; }
  }
  let rq = 0;
  const yakinda = () => { if (rq) return; rq = requestAnimationFrame(() => { rq = 0; duzen(); }); };
  new MutationObserver(ms => { if (calis) return; if (ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && !pz.contains(n)) || m.target.closest && m.target.closest('.pz-ana'))) yakinda(); })
    .observe(pv, { childList: true, subtree: true });
  window.addEventListener('lef-profile', yakinda);
  duzen();
})();

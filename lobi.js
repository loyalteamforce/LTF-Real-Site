/* ============================================================
   LOBİ — ana sayfa artık kaydırılan bir liste değil, tek ekranlık oyun lobisi:
   - sol üst: profil (dokununca Lefi menüsü açılır), sağ üst: puan + posta + ayarlar (ana-menu.js)
   - sol: görev izleyici (bugünkü günlük görevler), sağ: hızlı giriş sütunu
   - alt: etkinlik afişleri (ana-vitrin.js)
   - arka plan: assets/manifest.json 'bg/lobi' (yoksa düz gece rengi, gokyuzu.js)
   Eski ana sayfa bölümleri (puan kartı, duyurular, takvim, günlük görev listesi) silinmez, gizlenir;
   Lefi menüsünden alt ekranda açılır. Sunucu mantığına dokunulmaz.
   ============================================================ */
import { ikon } from './ikonlar.js';
const home = document.getElementById('v-ana-sayfa');
if (home) {
  const T = s => (window.__lefT ? window.__lefT(s) : s);
  const menu = () => import('./lefi-menu.js').then(m => m.ac()).catch(() => {});

  const css = document.createElement('style');
  css.textContent = `
#v-ana-sayfa.lobi.on{ display:flex; flex-direction:column; min-height:calc(100svh - 24px - 112px - env(safe-area-inset-bottom)); }
#v-ana-sayfa.lobi > :is(.ks-row,.dy-card,.x-bar,.av-dev,.x-card,#xtasks){ display:none; }
#v-ana-sayfa.lobi > .am-ust{ margin-bottom:6px; }
#v-ana-sayfa.lobi > .av-car{ margin-top:auto; width:min(100%,360px); margin-left:auto; }
.lb-sol{ width:min(260px,calc(100% - 76px)); display:flex; flex-direction:column; gap:14px; min-width:0; }
.lb-sol .pc-wrap{ margin:0; display:block; }
.lb-sol .pc-side, .lb-sol > :not(.lb-iz,.pc-wrap){ display:none !important; }
.lb-sol .pc-acts{ margin-top:8px; }
.am-av .lb-mi{ position:absolute; right:-1px; bottom:-1px; width:18px; height:18px; display:grid; place-items:center; border-radius:50%; background:var(--altin-1,#C9A43A); color:var(--murekkep-1,#141414); box-shadow:0 0 0 2px var(--gece-0,#0A0F22); }
.am-av{ overflow:visible !important; } .am-av img{ border-radius:50%; }
.am-av .lb-mi svg{ width:10px; height:10px; fill:none; stroke:currentColor; stroke-width:2.6; }
.lb-sahne{ flex:1; display:flex; justify-content:space-between; align-items:flex-start; gap:12px; min-height:300px; padding:8px 0 16px; }
.lb-iz{ width:100%; display:flex; flex-direction:column; gap:6px; padding:12px 14px; border:0; border-left:2px solid var(--altin-1,#C9A43A); border-radius:0 12px 12px 0;
  background:color-mix(in srgb,var(--gece-0,#0A0F22) 72%,transparent); color:var(--yazi-1); font:inherit; text-align:left; cursor:pointer; transition:transform 100ms ease-out; }
.lb-iz[hidden]{ display:none; }
.lb-iz:active{ transform:scale(.98); }
.lb-iz small{ display:flex; justify-content:space-between; font-size:11px; letter-spacing:.08em; text-transform:uppercase; color:var(--altin-1,#C9A43A); }
.lb-iz small em{ font-style:normal; color:var(--yazi-2); font-variant-numeric:tabular-nums; letter-spacing:0; }
.lb-iz b{ font-size:15px; font-weight:600; line-height:1.3; }
.lb-iz span{ font-size:12px; line-height:1.4; color:var(--yazi-2); }
.lb-iz i{ display:block; height:3px; border-radius:2px; background:color-mix(in srgb,var(--yazi-1) 12%,transparent); overflow:hidden; margin-top:4px; }
.lb-iz i::after{ content:""; display:block; height:100%; width:var(--o,0%); background:var(--altin-1,#C9A43A); transition:width .4s ease; }
.lb-sag{ display:flex; flex-direction:column; gap:12px; }
.lb-h{ position:relative; display:flex; flex-direction:column; align-items:center; gap:4px; width:60px; padding:0; border:0; background:none; color:var(--yazi-1); font:inherit; cursor:pointer; }
.lb-h i{ width:48px; height:48px; display:grid; place-items:center; border-radius:50%; border:1px solid color-mix(in srgb,var(--yazi-1) 16%,transparent);
  background:color-mix(in srgb,var(--gece-0,#0A0F22) 70%,transparent); transition:border-color .2s, transform 100ms ease-out; }
.lb-h:hover i{ border-color:var(--altin-2); } .lb-h:active i{ transform:scale(.95); }
.lb-h svg{ width:22px; height:22px; fill:none; stroke:currentColor; stroke-width:1.6; stroke-linecap:round; stroke-linejoin:round; }
.lb-h span{ font-size:11px; line-height:1.2; text-align:center; text-shadow:0 1px 2px rgba(0,0,0,.7); }
.lb-h u{ position:absolute; top:0; right:6px; width:9px; height:9px; border-radius:50%; background:var(--tehlike,#D9534F); box-shadow:0 0 0 2px var(--gece-0,#0A0F22); }
@media (max-width:360px){ .lb-sol{ width:calc(100% - 66px); } .lb-iz{ padding:10px 12px; } .lb-h{ width:54px; } .lb-h i{ width:44px; height:44px; } }`;
  document.head.appendChild(css);

  const HUD = [
    { ad: 'Etkinlikler', ik: 'bayrak', f: () => window.__lefEtkMerkez && window.__lefEtkMerkez.open() },
    { ad: 'Çekiliş', ik: 'yildiz', f: () => import('./afis.js').then(m => m.ac()) },
    { ad: 'Mesajlar', ik: 'yazisma', f: () => import('./mesaj.js').then(m => m.ac()), mesaj: 1 },   // puan kartı artık lobide görünür
    { ad: 'Görevler', ik: 'parsomen', f: () => window.__lefGorevler && window.__lefGorevler.open(), nokta: 1 },
    { ad: 'Sıralama', ik: 'kupa', f: () => window.__lefLeaderboard && window.__lefLeaderboard.open() },
    { ad: 'Menü', ik: 'izgara', f: menu, menu: 1 }
  ];

  const sahne = document.createElement('div'); sahne.className = 'lb-sahne';
  sahne.innerHTML = `<div class="lb-sol"><button type="button" class="lb-iz" data-ses-tur="tik"><small>${T('Günlük görevler')}<em></em></small><b></b><span></span><i></i></button></div><nav class="lb-sag" aria-label="${T('Hızlı giriş')}"></nav>`;
  const sag = sahne.querySelector('.lb-sag');
  HUD.forEach(h => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'lb-h'; b.setAttribute('data-ses-tur', 'tik');
    b.innerHTML = `<i>${ikon(h.ik)}</i><span></span>`; b.querySelector('span').textContent = T(h.ad);
    if (h.nokta) b.dataset.nokta = '1';
    if (h.mesaj) b.dataset.mesaj = '1';
    if (h.menu) { b.dataset.menu = '1'; if (window.__lefGirisBekliyor) b.insertAdjacentHTML('beforeend', '<u aria-hidden="true"></u>'); }
    b.addEventListener('click', () => { try { h.f(); } catch (_) {} });
    sag.appendChild(b);
  });
  const iz = sahne.querySelector('.lb-iz');
  iz.addEventListener('click', () => window.__lefGorevler && window.__lefGorevler.open());

  function izle() {
    const G = window.__lefGorevler, D = G && G.gunluk && G.gunluk();
    if (!D) { sahne.querySelector('.lb-iz').hidden = D === false; return; }   // giriş yoksa izleyici gizli
    sahne.querySelector('.lb-iz').hidden = false;
    const L = D.gorevler.map(x => Object.assign({}, x, G.GUN_TANIM[x.id] || { ad: x.id, ac: '' })), n = g => g.bitti;
    const bitti = L.filter(n).length;
    const hazir = L.some(g => g.bitti && !g.alindi) || (D.bonus.hazir && !D.bonus.alindi), sira = L.find(g => !n(g));
    iz.querySelector('em').textContent = bitti + '/' + L.length;
    iz.querySelector('b').textContent = sira ? T(sira.ad) : hazir ? T('Ödüller hazır') : D.bonus.alindi ? T('Bugünlük tamam') : T('Ödüller hazır');
    iz.querySelector('span').textContent = sira ? T(sira.ac) : hazir ? T('Görevler ekranından al') : T('Yarın yenilenir');
    iz.querySelector('i').style.setProperty('--o', Math.round(bitti / L.length * 100) + '%');
    const d = sag.querySelector('[data-nokta]'), u = d && d.querySelector('u');
    if (hazir && !u) d.insertAdjacentHTML('beforeend', '<u aria-hidden="true"></u>'); else if (!hazir && u) u.remove();
  }

  function tak() {
    home.classList.add('lobi');
    const ust = home.querySelector('.am-ust');
    if (ust && sahne.previousElementSibling !== ust) ust.after(sahne);
    else if (!ust && !sahne.isConnected) home.prepend(sahne);
    const car = home.querySelector('.av-car'); if (car && sahne.nextElementSibling !== car) sahne.after(car);
    // puan kartı (puan-karti.js) lobide görev izleyicinin altında durur
    const pc = home.querySelector(':scope > .pc-wrap'), sol = sahne.querySelector('.lb-sol');
    if (pc && !window.__pcDisarida) sol.appendChild(pc);
    const av = home.querySelector('.am-av');
    if (av && !av.querySelector('.lb-mi')) av.insertAdjacentHTML('beforeend', `<span class="lb-mi" aria-hidden="true">${ikon('izgara')}</span>`);
    const pr = home.querySelector('.am-pr'); if (pr) pr.setAttribute('aria-label', T('Menü'));
    izle();
  }
  // Profil düğmesi artık menüyü açar (profil menünün içinde). Yakalama evresinde durdurulur ki eski "profile git" çalışmasın.
  home.addEventListener('click', e => { if (e.target.closest('.am-pr')) { e.stopPropagation(); e.preventDefault(); menu(); } }, true);
  new MutationObserver(() => { if (!sahne.isConnected || sahne.previousElementSibling !== home.querySelector('.am-ust') || home.querySelector(':scope > .pc-wrap')) tak(); }).observe(home, { childList: true });
  // Mesajlar düğmesindeki okunmamış noktası (kart-uyum.js / mesaj.js bildirir)
  const mesajNokta = () => { const d = sag.querySelector('[data-mesaj]'), u = d && d.querySelector('u'); if (!d) return;
    if (window.__lefMesajBekliyor && !u) d.insertAdjacentHTML('beforeend', '<u aria-hidden="true"></u>'); else if (!window.__lefMesajBekliyor && u) u.remove(); };
  window.addEventListener('lef-mesaj-nokta', mesajNokta); mesajNokta();
  window.addEventListener('lef-gorev', izle);
  window.addEventListener('lef-gunluk', izle);
  window.addEventListener('hashchange', izle);
  tak(); setTimeout(tak, 800);
  // menü modülünü boşta önden yükle ki ilk dokunuş beklemesin
  (window.requestIdleCallback || (f => setTimeout(f, 1500)))(() => import('./lefi-menu.js').catch(() => {}));
  window.__lefLobi = { izle };
}

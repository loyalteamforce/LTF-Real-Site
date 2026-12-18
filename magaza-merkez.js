/* ============================================================
   MAĞAZA MERKEZİ — tek ekranda sekmeli mağaza
   - Puan: rozet / profil çerçevesi / profil teması rafları (magaza.js; parçalar sekmeye taşınır, kapanınca geri döner).
   - Yıldız Tozu: toz-magaza.js ac(hedef).
   - Etkinlik: etkinlik.js dukkan(hedef) — Kar Kristali mağazası (etkinlik bitince sekme gizlenir).
   - Satın almaların hepsi mevcut sunucu fonksiyonlarında (magaza_al, toz_al, etkinlik_magaza_al); burada yeni kural yok.
   - Menü > Mağaza; window.__lefMagazaMerkez.open('puan' | 'toz' | 'etkinlik').
   ============================================================ */
import { ac } from './alt-ekran.js';

const T = s => (window.__lefT ? window.__lefT(s) : s);
const ses = n => { try { window.__lefSes && window.__lefSes.play(n); } catch (_) {} };
const AYAR = 'lefMagazaSekme';

const css = document.createElement('style');
css.textContent = `
.mm{ display:flex; flex-direction:column; gap:16px; }
.mm-sek{ position:sticky; top:-16px; z-index:2; display:grid; grid-auto-flow:column; grid-auto-columns:1fr; gap:4px; padding:4px; margin-top:-4px; border-radius:999px; background:var(--gece-0,#0A0F22); box-shadow:0 0 0 1px color-mix(in srgb,var(--fildisi-1,#fff) 7%,transparent) inset; }
.mm-sek button{ height:36px; min-width:0; padding:0 6px; border-radius:999px; border:0; background:transparent; color:var(--yazi-2); font:inherit; font-size:14px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; cursor:pointer; }
.mm-sek button.on{ background:var(--fildisi-1,#f4efe2); color:var(--murekkep-1,#141414); }
.mm-sek button:focus-visible{ outline:2px solid var(--altin-1,#C9A43A); outline-offset:2px; }
.mm-ic{ min-height:50vh; }
.mm-ic > .mg2-bal{ display:none; }
.mm-ic > .mg2-msg:empty{ min-height:0; margin:0; }
.mm-ic > #mg2List > .mg2-h:first-child{ margin-top:4px; }
.mm-bos{ margin:24px 0; font-size:14px; color:var(--yazi-2); }
`;
document.head.appendChild(css);

const etkinlikVar = () => !(window.__lefEtkinlik && window.__lefEtkinlik.bitti && window.__lefEtkinlik.bitti());
const SEKME = () => [
  { id: 'puan', ad: 'Puan' },
  { id: 'toz', ad: 'Yıldız Tozu' },
  ...(etkinlikVar() ? [{ id: 'etkinlik', ad: 'Etkinlik' }] : [])
];

let acik = null, aktif = null;

function birak() {
  if (aktif === 'puan' && window.__lefMagaza) window.__lefMagaza.geri();
  if (aktif === 'etkinlik' && window.__lefEtkinlik && window.__lefEtkinlik.birak) window.__lefEtkinlik.birak();
  aktif = null;
}

async function goster(id) {
  if (!acik) return;
  const g = acik.govde, ic = g.querySelector('.mm-ic');
  if (aktif === id) return;
  birak();
  aktif = id;
  try { localStorage.setItem(AYAR, id); } catch (_) {}
  g.querySelectorAll('.mm-sek button').forEach(b => { const on = b.dataset.s === id; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
  ic.replaceChildren();
  ic.setAttribute('aria-labelledby', 'mmS-' + id);
  try {
    if (id === 'puan') {
      if (!window.__lefMagaza) await import('./magaza.js');
      if (!window.__lefMagaza) throw new Error('magaza');
      window.__lefMagaza.tasi(ic); window.__lefMagaza.yukle();
    } else if (id === 'toz') {
      const m = await import('./toz-magaza.js');
      if (aktif === id) await m.ac(ic);
    } else if (id === 'etkinlik') {
      if (!window.__lefEtkinlik) await import('./etkinlik.js');
      if (aktif === id) await window.__lefEtkinlik.dukkan(ic);
    }
  } catch (_) {
    if (aktif === id) ic.innerHTML = `<p class="mm-bos">${T('Bu bölüm şu an yüklenemedi.')}</p>`;
  }
}

export async function open(sekme) {
  if (acik) { if (sekme) goster(sekme); return; }
  const kap = document.createElement('div'); kap.className = 'mm';
  const L = SEKME();
  kap.innerHTML = `<div class="mm-sek" role="tablist">${L.map(s => `<button type="button" role="tab" id="mmS-${s.id}" data-s="${s.id}" aria-selected="false">${T(s.ad)}</button>`).join('')}</div><div class="mm-ic" role="tabpanel"></div>`;
  acik = ac({ baslik: 'Mağaza', icerik: kap, kapaninca: () => { birak(); acik = null; } });
  kap.querySelector('.mm-sek').addEventListener('click', e => { const b = e.target.closest('button[data-s]'); if (b && b.dataset.s !== aktif) { ses('tik'); goster(b.dataset.s); } });
  let son = sekme; if (!son) { try { son = localStorage.getItem(AYAR); } catch (_) {} }
  if (!L.some(s => s.id === son)) son = 'puan';
  goster(son);
}

window.__lefMagazaMerkez = { open, sekme: () => aktif };

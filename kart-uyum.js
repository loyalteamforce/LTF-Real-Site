/* ============================================================
   KART UYUMU: eski kart-cekilis.js yerine küçük köprü
   - window.__lefKart = { cardEl, koleksiyon, kartlar, temizle } (odul.js, etkinlik.js, egitim.js, lefi-menu.js kullanır)
   - Profilde "Kartlar" düğmesi (herkesin profilinde) → koleksiyon.js
   ============================================================ */
import { T, cardEl, katalog } from './kart-veri.js';

const koleksiyon = (id, ad) => import('./koleksiyon.js').then(m => m.ac(id, ad)).catch(() => {});
const kartlar = async () => (await katalog()).map(k => ({ id: k.id, ad: k.ad, rol: k.rol, hikaye: k.hikaye, nadirlik: k.nadirlik, donem: k.donem, seri: k.seri }));
window.__lefKart = { cardEl, koleksiyon, kartlar, temizle: () => {} };

function profilDugme() {
  const info = document.querySelector('#v-profil .pf-info'); if (!info) return;
  let b = document.querySelector('#v-profil .pf-kc') || info.querySelector('.pf-kc');   // profil-duzen.js düğmeyi taşıyabilir
  if (!b) {
    b = document.createElement('button'); b.type = 'button'; b.className = 'fx-open pf-kc';
    b.addEventListener('click', () => { const P = window.__lefProfile; if (!P) return; const nick = document.getElementById('pfNick'); koleksiyon(P.id, P.mine ? '' : (nick ? nick.textContent : '')); });
    info.appendChild(b);
  }
  b.innerHTML = '<svg viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="2.5" width="9" height="13" rx="1.5"/><path d="M14 5.5v9.5a1.5 1.5 0 0 1-1.5 1.5H6"/></svg><span></span>';
  b.querySelector('span').textContent = T('Kartlar');
}
addEventListener('lef-profile', profilDugme); profilDugme();

// #cekilis bağlantısı → çekiliş ekranı (eski bağlantılar #magaza'ya gidiyordu; mağaza artık ayrı)
function rota() {
  if (location.hash === '#cekilis') { history.replaceState(null, '', '#ana-sayfa'); import('./afis.js').then(m => m.ac()).catch(() => {}); }
}
addEventListener('hashchange', rota); rota();

// Menüdeki "Ortak yapım" kırmızı noktası: alınabilir etkinlik ödülü var mı (girişten birkaç saniye sonra, 10 dakikada bir)
const nokta = () => import('./ortak-yapim.js').then(m => m.herhangiNokta()).then(v => { window.__lefOYBekliyor = !!v; }).catch(() => {});
const mNokta = () => import('./mesaj.js').then(m => m.bekliyor()).then(v => { window.__lefMesajBekliyor = !!v; dispatchEvent(new Event('lef-mesaj-nokta')); }).catch(() => {});
setTimeout(() => { nokta(); mNokta(); }, 5000); setInterval(() => { if (!document.hidden) nokta(); }, 600000);

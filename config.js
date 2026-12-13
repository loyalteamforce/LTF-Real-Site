// ============================================================
// SUPABASE AYARLARI — Tüm site bu dosyadaki bağlantıyı kullanır.
// Bilgilerini değiştirmen gerekirse SADECE burayı güncelle.
// ============================================================
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = "https://mbyyuovlipbpioxtkjcp.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_LTLO2qA7KorZC944aF27fg_kKPJ-71Q";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
export const FUNCTIONS_URL = SUPABASE_URL + '/functions/v1'; // Ardevyl için
export { SUPABASE_ANON_KEY };

const EMAIL_DOMAIN = '@lefmembers.com';

export function usernameToEmail(username){
  return username.trim().toLowerCase().replace(/[^a-z0-9_.]/g, '') + EMAIL_DOMAIN;
}

export function escapeHtml(str){
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}

// Açılış ekranı: uzayda kırılan yıldız treni ve LTF arması (oturumda bir kez, dokununca geçilir).
import('./acilis.js').catch(() => {});
// Oyun menüsü kabuğu: gökyüzü, alt menü, sekme geçişi, ses/grafik ayarları (yalnızca uygulamada).
import('./oyun-kabuk.js').catch(() => {});

// Ana Sayfa kısayolu (Ardevyl) ve alt menü düzeni. Yüklenemese bile site normal çalışmaya devam eder.
import('./kisayollar.js').catch(() => {});
// Ana sayfa vitrini: öne çıkan afişler, giriş takvimi, okumaya devam et
import('./ana-vitrin.js').catch(() => {});
// Profil istatistik şeridi (puan, sıra, kart, arkadaş)
import('./profil-istatistik.js').catch(() => {});
import('./okuyucu.js').catch(() => {});
// Güncelleme notları kartı (sürüm değişince bir kez)
import('./yenilikler.js').catch(() => {});
// Posta kutusu, Kod kullan, Eşya alındı penceresi
import('./posta.js').catch(() => {});
import('./aktiflik.js').catch(() => {});

// Duyurular: Ana Sayfa'da son duyurular (Supabase > announcements tablosundan eklenir).
import('./duyurular.js').catch(() => {});

// Keşfet: üye arama (profildeki arama buraya taşındı).
import('./kesfet-arama.js').catch(() => {});

// Kart sekmesi: alt menüye Kart butonu ekler (kart seç, fiş animasyonu, LTF üye kartı).
import('./kart-sekme.js').catch(() => {});

// Hız ayarları: profil banner'ı ve fotoğrafı daha öncelikli yüklenir.
import('./hiz.js').catch(() => {});

// Profil teması (Mağaza'dan alınan arka plan) ve Profil tasarımı paneli (sadece Mağaza'dan alınanlar).
import('./profil-tema.js').catch(() => {});
import('./profil-cerceve.js').catch(() => {});
import('./dolap.js').catch(() => {});

// 3D: kitaplar, dönen öne çıkanlar halkası, kart eğilmesi, altın tozu, mağaza ve podyum.
import('./uc-boyut.js').catch(() => {});
// Ek 3D: eğilen kartlar, görünürken 3D açılma, podyum yükselişi, dönen menü simgesi, profil banner derinliği.
import('./hareket-3d.js').catch(() => {});
// Oyun tarzı animasyonlar: satın almada dilek açılışı, profil açılışı, liderlik ışık sütunu, sekme geçişi, hikâye başlık kartı.
import('./hoyo-fx.js').catch(() => {});
// Kart çekilişi: Mağaza'da Yıldız Çekilişi, kart koleksiyonu, profilde Kartlar düğmesi.
import('./kart-resim.js').catch(() => {});
import('./kart-cekilis.js').catch(() => {});
import('./kart-warp.js').catch(() => {});
// Sohbet: oyun tarzı mesaj ekranı ve Çıkartmalar (eski chat.js'in yerini aldı).
import('./sohbet.js').catch(() => {});
// Bildirimler: üstten gelen kartlar (arkadaşlık isteği, kabul, puan, mesaj); yukarı kaydırınca silinir.
import('./bildirim.js').catch(() => {});
// Profil düğmeleri tek düzenli blokta (Sohbet/Mesaj + Arkadaşlar üstte, Kartlar/Tasarım/Efekt/Puan kutular).
import('./profil-duzen.js').catch(() => {});
// Otomatik güncelleme: site yeniden yayınlanınca herkeste kendiliğinden en yeni sürüm açılır.
import('./guncelle.js').catch(() => {});
// Ayarlar: bölümler + yeni tercihler (bildirim, sohbet gizliliği, titreşim, animasyon, güncelleme).
import('./ayarlar.js').catch(() => {});
// Eğitim Salonu: oyun menüsü tarzı merkez ekran (Keşfet'te kutusu var).
import('./egitim.js').catch(() => {});
// Görevler: günlük/haftalık görev ekranı, aktiflik sandıkları.
import('./gorevler.js').catch(() => {});
// Ödül alma animasyonu (Görevler'de Al / sandık).
import('./odul.js').catch(() => {});
import('./odul-3d.js').catch(() => {});
import('./foto-ayar.js').catch(() => {});
// Sınırlı etkinlik paneli (Kış Masalları): etkinlik kartı ödülü.
import('./etkinlik.js').catch(() => {});
import('./etkinlik-merkezi.js').catch(() => {});
// Ses efektleri: düğme, sekme, panel, dilek açılışı, kart, satın alma, sohbet (Web Audio ile üretilir).
import('./ses.js').catch(() => {});

// Hikâye kitaplarının kapak resimleri (kodla çizilir, dosya indirmez).
import('./kapaklar.js').catch(() => {});

// Çevrimdışı destek (sw.js: önce ağ, bağlantı yoksa kayıtlı sürüm) + bağlantı durumu bildirimi.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  // Kayıt yalnız çevrim içiyken; sw.js tarayıcı önbelleğinden okunmaz; güncelleme hatası sessizce yutulur.
  window.addEventListener('load', () => {
    if (navigator.onLine === false) return;
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
      .then(r => { try { const u = r.update(); if (u && u.catch) u.catch(() => {}); } catch (e) {} })
      .catch(() => {});
  });
}
(() => {
  const T = s => (window.__lefT ? window.__lefT(s) : s);
  let el = null, t = 0;
  const goster = (yaz, kal) => {
    if (!el) {
      el = document.createElement('div');
      el.setAttribute('role', 'status');
      el.style.cssText = 'position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top));z-index:var(--z-bildirim,95);transform:translate(-50%,-140%);transition:transform var(--t-orta,.24s) var(--e-cik,ease);padding:9px 16px;border-radius:var(--r-panel,6px);background:rgba(16,22,43,.94);border:1px solid var(--cizgi-koyu,rgba(217,188,130,.22));border-top-color:var(--altin-1,#D9BC82);color:var(--yazi-1,#F1EBDD);font:600 12.5px/1.2 var(--sans,system-ui),sans-serif;letter-spacing:.02em;box-shadow:0 8px 24px rgba(0,0,0,.35);pointer-events:none;white-space:nowrap';
      document.body.appendChild(el);
    }
    el.textContent = T(yaz);
    requestAnimationFrame(() => { el.style.transform = 'translate(-50%,0)'; });
    clearTimeout(t);
    if (!kal) t = setTimeout(() => { el.style.transform = 'translate(-50%,-140%)'; }, 2600);
  };
  window.addEventListener('offline', () => goster('Çevrimdışısın · kayıtlı sürüm açık', true));
  window.addEventListener('online', () => goster('Bağlantı geri geldi'));
})();

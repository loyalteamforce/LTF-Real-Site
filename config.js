// ============================================================
// SİTE YÜKLEYİCİ — Supabase istemcisi config-temel.js'te; burada yeniden dışa verilir
// ve uygulama modülleri yüklenir. Bilgileri değiştirmek için config-temel.js'i güncelle.
// ============================================================
export { supabase, FUNCTIONS_URL, SUPABASE_ANON_KEY, usernameToEmail, escapeHtml } from './config-temel.js';
import './ag-durum.js';
// Alt menü düğmeleri modüllerce eklendikten sonra menü gösterilir (bkz. app.html #dock)
{ const h = document.documentElement, goster = () => h.classList.add('dock-hazir');
  if (document.readyState === 'complete') setTimeout(goster, 250); else addEventListener('load', () => setTimeout(goster, 250), { once: true });
  setTimeout(goster, 4000); }
// Kullanıcı eylemiyle açılan ağır modüller sayfa yüklendikten sonra boşta yüklenir (ilk boyama hızlanır).
const ertele = f => { const yap = () => { const ri = window.requestIdleCallback || (g => setTimeout(g, 200)); ri(() => { try { f().catch(() => {}); } catch (_) {} }, { timeout: 2500 }); };
  if (document.readyState === 'complete') yap(); else addEventListener('load', yap, { once: true }); };

// Açılış ekranı: uzayda kırılan yıldız treni ve LTF arması (oturumda bir kez, dokununca geçilir).
import('./acilis.js').catch(() => {});
// Oyun menüsü kabuğu: gökyüzü, alt menü, sekme geçişi, ses/grafik ayarları (yalnızca uygulamada).
import('./oyun-kabuk.js').catch(() => {});

// Ana Sayfa kısayolu (Ardevyl) ve alt menü düzeni. Yüklenemese bile site normal çalışmaya devam eder.
import('./kisayollar.js').catch(() => {});
// Ana sayfa vitrini: öne çıkan afişler, giriş takvimi, okumaya devam et
import('./ana-vitrin.js').catch(() => {});
// Ana menü üst çubuğu: profil, kaynak çubuğu, posta, ayarlar
import('./ana-menu.js').catch(() => {});
// Lobi: ana sayfa tek ekranlık oyun lobisi (görev izleyici, hızlı giriş sütunu); profil dokunuşu Lefi menüsünü açar.
import('./lobi.js').catch(() => {});
// Aylık giriş takvimi: ödül sunucudan (giris_al); günün ilk girişinde lobide bir kez açılır.
import('./giris-takvim.js').catch(() => {});
// Macera rütbesi: hesap seviyesi; XP ve rütbe ödülleri sunucuda (rutbe_durum / rutbe_odul_al).
import('./rutbe.js').catch(() => {});
// Profil istatistik şeridi (puan, sıra, kart, arkadaş)
import('./profil-istatistik.js').catch(() => {});
import('./okuyucu.js').catch(() => {});
// Hikâye görevleri: bölüm mühürleri ve ilk okuma ödülü (sunucu: hikaye-gorev-kurulum.sql)
import('./hikaye-gorev.js').catch(() => {});
// Mühür Kartı (ücretsiz sezon kartı; sunucu: muhur-karti-kurulum.sql) — menüdeki nokta için erken yüklenir
ertele(() => import('./muhur.js'));
ertele(() => import('./okuyucu-sahne.js'));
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
import('./ad-karti.js').catch(() => {});
import('./arkadas-vitrin.js').catch(() => {});
import('./basarim.js').catch(() => {});
import('./kesif.js').catch(() => {});
import('./lefi-rehber.js').catch(() => {});
import('./ortak-hedef.js').catch(() => {});
import('./rozet.js').catch(() => {});
import('./dukkan.js').catch(() => {});
import('./yukleme.js').catch(() => {});
import('./dolap.js').catch(() => {});

// Ek 3D: eğilen kartlar, görünürken 3D açılma, podyum yükselişi, dönen menü simgesi, profil banner derinliği.
ertele(() => import('./hareket-3d.js'));
// Kartlar: koleksiyon + kart ayrıntısı (koleksiyon.js), çekiliş afişleri (afis.js, kart-warp.js sineması),
// ortak yapım merkezi (ortak-yapim.js), profilde Kartlar düğmesi (kart-uyum.js).
// Resimler yalnız dosyadan (assets/manifest.json); dosyası olmayanın yerinde düz yer tutucu kalır.
import('./varlik.js').catch(() => {});
import('./kart-uyum.js').catch(() => {});
import('./koleksiyon.js').catch(() => {});
ertele(() => import('./afis.js'));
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
ertele(() => import('./egitim.js'));
// Görevler: günlük/haftalık görev ekranı, aktiflik sandıkları.
import('./gorevler.js').catch(() => {});
// Ödül alma animasyonu (Görevler'de Al / sandık).
import('./odul.js').catch(() => {});
import('./foto-ayar.js').catch(() => {});
// Sınırlı etkinlik paneli (Kış Masalları): etkinlik kartı ödülü.
import('./etkinlik.js').catch(() => {});
ertele(() => import('./etkinlik-merkezi.js'));
// Ses efektleri: düğme, sekme, panel, dilek açılışı, kart, satın alma, sohbet (Web Audio ile üretilir).
import('./ses.js').catch(() => {});




# Kararlar — kart sistemi, çekiliş, mağaza ve ortak yapım içerikleri

Dal: `rebuild-cards-shop`. Canlıya uygulanmadı, main'e birleştirilmedi.

## Çalışma ortamı
- Supabase dal (branch) açılamadı ("Branching is supported only on the Pro plan").
  Bu yüzden canlı veritabanı **yalnız okuma** amaçlı (şema ve sayımlar) kullanıldı.
  Bütün migrasyonlar yerel Postgres 16'da denendi (`tests/sql/calistir.sh`, `tests/sql/paralel.sh`).
- Arayüz testleri: yerel sunucu + sahte oturum. RPC'ler küçük bir köprü üzerinden **gerçek SQL fonksiyonlarına** gider
  (yerel `ltf_ui` veritabanı, `authenticated` rolü, test kullanıcısı). Gerçek kullanıcı verisi kullanılmadı.
- Yeni kütüphane yok. Çatı (framework) değişikliği yok. `bakim-kilidi.js` dokunulmadı.

## Veri modeli
- Mevcut tablolar genişletildi, yenisi gerekmedikçe tablo açılmadı.
  `kartlar` → `seri`, `afis_turu`, ek alanlar. `kart_sahip` → `rutbe`, `kaplama`, `favori`, `bag`.
- **Hiçbir kullanıcının sahip olduğu şey azalmaz.** `rutbe = least(6, adet-1)` sadece hesaplanır; `adet` değişmez.
  000 sayımları kaydeder, 012 karşılaştırır; tek fark varsa `KORUNMA HATASI` ile her şey geri alınır.
- Seviye tavanı rütbeye göre: [20, 40, 50, 60, 70, 80, 80].
- Envanter tek tabloda (`esya_tanim`, `envanter`, `esya_kayit`): Anı Parçası, Mühür taşları (1/2/3),
  Seyir Bileti (standart), Işık Bileti (sınırlı), Randevu Bileti, etkinlik jetonları, LotM öz ve formülleri, unvanlar.

## Çekiliş
- 5★ %0,6; yumuşak garanti 74'ten sonra artar, kesin garanti 90. 4★ her 10'da en az bir.
- Sınırlı afişlerde 50/50: kaybedilirse Kronik 5★, sonraki 5★ öne çıkan kesin.
  Sınırlı afişler **ortak sayaç** kullanır (`l_pity5`, `l_pity4`, `l_garanti`).
  Eski `pity_ss ≥ 90` olanların `l_garanti`si açık başlar (kimse kaybetmez).
- `afis_sec`: sınırlı afişte öne çıkan 5★ seçilir.
- Bilet varsa bilet, yoksa 160 puan / çekiliş. Fiyat değişmedi.
- Kopya kart: eski puan iadesi (5 / 40 / 160) + Yıldız Tozu korunur. LotM kopyaları rütbe için birikir.
- Şanslar ve sayaçlar "Ayrıntılar" ekranında açıkça yazılı; geçmiş ekranı afiş / nadirlik süzgeçli.

## Kart ilerleme
- Yükseliş: `tas-1/2/3` + puan. Seviye: `lv·(n−2)` Anı Parçası **veya** `5·lv·(n−2)` puan.
- Rütbe kopyalarla açılır (en fazla 6).
- Kaplamalar (`kart_kaplama`, `kaplama_sahip`): mağazadan ya da randevu mühründen.

## Etkinlik motoru
- Genel motor: `etk`, `etk_gorev`, `etk_alim`, `etk_ortak` (topluluk kademeleri).
- Etkinlik jetonu bitişte **2 puan / jeton** olarak çevrilir (kimsenin elinde boşa kalmaz).
- Görev bağlantıları: günlük görev +10 Anı; günlük bonus +30 Anı + 1 Mühür Kırığı; başarım +1 Seyir;
  etkinlik görevi +15 Anı; ortak kademe ≥ 4 → +1 Işık.

## Date A Live (hayran yapımı saygı)
- 11 kart, Mekânsal Sarsıntı (Spatial Quake) etkinliği, jeton: Sarsıntı Kristali.
- Randevu: günde 3 bilet, birikmez. Seçimler sunucuda puanlanır.
  3 randevu ve ≥ 70 puan → mühür: rütbe +1, randevu kaplaması, ad kartı, `unvan-muhurcu`.
- Not: randevu seçeneklerinin puanları istemcideki JSON'da görünür. Kozmetik bir mini oyun olduğu için kabul edildi;
  sunucu yine de doğrular (sıra, gün sınırı, tekrar).

## Lord of the Mysteries (hayran yapımı saygı)
- 9 kart, sekans yolları. İlerleme: formül + öz × (rütbe+1) + 2 Yardımcı Malzeme + kopya ya da toz.
- Haftalık Tarot toplantısı, Tingen macerası (sunucu doğrulamalı yol, sonlar), Tingen Pazarı (Sis Jetonu).

## Mağaza
- Sekmeler: öne çıkan, çekiliş, günlük, paket, malzeme, toz, kaplama, DAL, Tingen, etkinlik, istek listesi, geçmiş.
- Günlük indirimler `md5(gün)` ile döner (herkes aynı listeyi görür, tahmin edilemez değil ama değiştirilemez).
- Stok / dönem sınırı sunucuda (`shop_stock`, `shop_purchases`). Hız sınırı: mağaza 20/dk, çekiliş 30/dk.
- Aynı istek kimliği (`p_istek`) ikinci kez işlem yapmaz; danışma kilidi (advisory lock) paralel tıklamayı sıraya koyar.
- Hediye: yalnız kabul edilmiş arkadaşa, günde en fazla 3, posta ile gider.
- Geçiş hediyesi (bir kez, posta): 10 Işık Bileti, 300 Anı, 6 Mühür Kırığı, 3 Mühür Taşı.

## Gelen mesajlar ve hızlı okuma
- Konuşma ağacı sunucuda (`mesaj_kenar`, istemciye kapalı). `mesaj_bitir` yolu baştan sona doğrular.
- Ödül konuşma başına bir kez (`mesaj_kayit` birincil anahtarı). Kart gerektiren konuşma o karta sahip olunca açılır.
- Ek belgeler "Hızlı okuma" panelinde açılır.

## Görseller
- Görsel yalnız `assets/manifest.json`'dan. Kayıtsız görsel yerine düz yer tutucu (kod çizimi yok).
- Ortak yapım içeriklerinde resmi görsel, logo ya da metin yok. Her ortak afişte, mağaza sekmesinde ve
  ortak karakter mesajında saygı notu (TR + EN):
  "Hayran yapımı saygı içeriği. Orijinal yaratıcılar / yayıncılarla bağlantılı değildir ve onlarca onaylanmamıştır.
  Tüm karakterler sahiplerine aittir."

## Güvenlik
- Her ödül, sayaç ve rastgelelik sunucuda: SECURITY DEFINER RPC + RLS, idempotent, hız sınırlı.
- İç `_` fonksiyonları public / anon / authenticated'dan geri alındı.
- `samara_*` nesnelerine dokunulmadı.

## Kaldırılan dosyalar
kart-cekilis.js, karakter.js, cekilis-bilgi.js, magaza.js, toz-magaza.js, magaza-merkez.js — toplam 151.007 B (≈147,5 KB).
Görevleri afis.js, koleksiyon.js, kart-veri.js, dukkan.js, rozet.js ve kart-uyum.js'e taşındı.
